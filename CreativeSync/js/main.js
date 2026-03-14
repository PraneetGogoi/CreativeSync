/**
 * js/main.js
 * Application state and core event handlers.
 * Orchestrates API calls, candidate management, and view updates.
 */

/* ── App State ── */
let candidates = [];
let selected   = null;

/* ── Load Sample Candidates ── */
async function loadSamples() {
  candidates = [];
  showToast('🌸 Loading 5 sample candidates...');

  for (let i = 0; i < SAMPLES.length; i++) {
    const s = SAMPLES[i];
    showLoading(true);
    showLoadingMsg(`Analyzing ${s.name} (${i + 1}/${SAMPLES.length})...`);
    try {
      const features = await analyzeWithClaude(s.text, s.name);
      candidates.push({ ...s, emoji: CANDIDATE_EMOJIS[i], features, verdict: features.verdict });
      renderCandidateList(); // update roster after each one loads
    } catch (e) {
      console.error(`Error analyzing ${s.name}:`, e);
      showToast(`⚠️ Error analyzing ${s.name}`);
    }
  }

  showLoading(false);
  if (candidates.length > 0) selectCandidate(0);
  updateLeaderboard();
  showToast(`✨ ${candidates.length} candidates analyzed by Claude AI`);
}

/* ── File Upload Handler ── */
function handleFileUpload(e) {
  const files = Array.from(e.target.files);
  if (!files.length) return;

  let pending = files.length;

  files.forEach(file => {
    const reader  = new FileReader();
    reader.onload = async ev => {
      const text  = ev.target.result;
      const name  = file.name.replace(/\.[^/.]+$/, '');
      showLoading(true);
      showLoadingMsg(`Analyzing "${name}" with Claude AI...`);
      try {
        const features = await analyzeWithClaude(text, name);
        const emoji    = CANDIDATE_EMOJIS[candidates.length % CANDIDATE_EMOJIS.length];
        candidates.push({ name, text, emoji, features, verdict: features.verdict });
      } catch (e) {
        console.error(e);
        showToast(`⚠️ Error analyzing ${name}`);
      }
      pending--;
      if (pending === 0) {
        showLoading(false);
        renderCandidateList();
        selectCandidate(candidates.length - 1);
        updateLeaderboard();
        showToast(`📂 ${files.length} file(s) analyzed by Claude AI`);
      }
    };
    reader.readAsText(file);
  });
}

/* ── Paste Modal ── */
function showPasteModal() {
  const ps = document.getElementById('pasteSection');
  ps.style.display = ps.style.display === 'none' ? 'block' : 'none';
}

async function analyzeFromPaste() {
  const name = document.getElementById('pasteName').value.trim() || `Candidate ${candidates.length + 1}`;
  const text = document.getElementById('pasteText').value.trim();
  if (!text) { showToast('⚠️ Please enter some text first'); return; }

  showLoading(true);
  showLoadingMsg(`Claude is reading "${name}"...`);

  try {
    const features = await analyzeWithClaude(text, name);
    const emoji    = CANDIDATE_EMOJIS[candidates.length % CANDIDATE_EMOJIS.length];
    candidates.push({ name, text, emoji, features, verdict: features.verdict });
    renderCandidateList();
    selectCandidate(candidates.length - 1);
    updateLeaderboard();
    document.getElementById('pasteSection').style.display = 'none';
    document.getElementById('pasteName').value = '';
    document.getElementById('pasteText').value = '';
    showToast(`🎌 "${name}" analyzed by Claude!`);
  } catch (e) {
    console.error(e);
    showToast('⚠️ Analysis failed — check console');
  }

  showLoading(false);
}

/* ── Select & Display Candidate ── */
function selectCandidate(i) {
  selected = i;
  renderCandidateList();
  const c = candidates[i];
  renderRadar(c);
  renderScores(c);
  renderVerdict(c);
  renderTextAnalysis(c);
}

/* ── Clear All ── */
function clearAll() {
  candidates = [];
  selected   = null;
  renderCandidateList();
  document.getElementById('radarEmpty').style.display   = 'block';
  document.getElementById('radarContent').style.display = 'none';
  document.getElementById('scoresContent').innerHTML = `
    <div class="empty-state" style="padding:30px 10px;">
      <div class="empty-state-icon">📈</div><p>Awaiting analysis</p>
    </div>`;
  document.getElementById('verdictContent').innerHTML = `
    <div class="empty-state" style="padding:30px 10px;">
      <div class="empty-state-icon">🔮</div><p>Select candidate</p>
    </div>`;
  document.getElementById('textContent').innerHTML = `
    <div class="empty-state" style="padding:30px 10px;">
      <div class="empty-state-icon">📜</div><p>Awaiting text</p>
    </div>`;
  document.getElementById('leaderboardContent').innerHTML = `
    <div class="empty-state" style="padding:24px;">
      <div class="empty-state-icon">🎌</div><p>Analyze candidates to see rankings</p>
    </div>`;
  document.getElementById('candidateCount').textContent = '0';
}
