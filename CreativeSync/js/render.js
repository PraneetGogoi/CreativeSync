/**
 * js/render.js
 * All DOM rendering functions:
 *   renderCandidateList, renderRadar, renderScores,
 *   renderVerdict, renderTextAnalysis, updateLeaderboard
 */

/* ── Helpers ── */
function scoreColor(score) {
  if (score >= 70) return 'var(--neon-teal)';
  if (score >= 50) return 'var(--gold)';
  return 'var(--sakura)';
}

function overlapPercent(features) {
  return Math.round(
    Object.keys(IDEAL_PROFILE).reduce((sum, k) => {
      const cs = features.radarScores?.[k] || 0;
      const id = IDEAL_PROFILE[k];
      return sum + Math.min(cs, id) / id;
    }, 0) / Object.keys(IDEAL_PROFILE).length * 100
  );
}

/* ── Candidate Roster ── */
function renderCandidateList() {
  const list = document.getElementById('candidateList');
  document.getElementById('candidateCount').textContent = candidates.length;

  if (!candidates.length) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🌙</div>
        <p>No candidates yet.<br/>Load samples or upload files.</p>
      </div>`;
    return;
  }

  list.innerHTML = candidates.map((c, i) => `
    <div class="candidate-card ${selected === i ? 'active' : ''}" onclick="selectCandidate(${i})">
      <div class="candidate-avatar"
           style="background:linear-gradient(135deg,${scoreColor(c.features.finalScore)}22,${scoreColor(c.features.finalScore)}44);">
        ${c.emoji}
      </div>
      <div class="candidate-info">
        <div class="candidate-name">${c.name}</div>
        <div class="candidate-meta">
          ${c.features.totalWords || '?'} words
          · ${c.features.mbtiLikely || ''}
          · ${c.features.personalityArchetype || ''}
        </div>
      </div>
      <div class="candidate-score">
        <div class="score-value" style="color:${scoreColor(c.features.finalScore)}">
          ${c.features.finalScore}%
        </div>
        <div class="verdict-badge ${c.verdict === 'CREATIVE' ? 'verdict-creative' : 'verdict-not'}">
          ${c.verdict === 'CREATIVE' ? '🎨 CREATIVE' : '🔢 ANALYST'}
        </div>
      </div>
    </div>
  `).join('');
}

/* ── Radar Chart (SVG) ── */
function renderRadar(c) {
  document.getElementById('radarEmpty').style.display  = 'none';
  document.getElementById('radarContent').style.display = 'block';

  const svg  = document.getElementById('radarCanvas');
  const dims = Object.keys(IDEAL_PROFILE);
  const N = dims.length, cx = 210, cy = 170, R = 120, levels = 5;
  const candData  = dims.map(d => c.features.radarScores?.[d] || 0);
  const idealData = dims.map(d => IDEAL_PROFILE[d]);

  const angle = i  => (Math.PI * 2 / N) * i - Math.PI / 2;
  const point = (v, i, r) => {
    const a = angle(i);
    return [cx + r * (v / 100) * Math.cos(a), cy + r * (v / 100) * Math.sin(a)];
  };

  let html = `<defs>
    <radialGradient id="cGrad" cx="50%" cy="50%">
      <stop offset="0%"   stop-color="#00C9A7" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#00C9A7" stop-opacity="0.05"/>
    </radialGradient>
    <radialGradient id="iGrad" cx="50%" cy="50%">
      <stop offset="0%"   stop-color="#FFC75F" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="#FFC75F" stop-opacity="0.02"/>
    </radialGradient>
  </defs>`;

  // Grid rings
  for (let l = 1; l <= levels; l++) {
    const pts = dims.map((_, i) => point(l * 20, i, R).join(',')).join(' ');
    html += `<polygon points="${pts}" fill="none" stroke="rgba(132,94,194,0.15)" stroke-width="1"/>`;
  }

  // Axis lines
  dims.forEach((_, i) => {
    const [x, y] = point(100, i, R);
    html += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(132,94,194,0.2)" stroke-width="1"/>`;
  });

  // Ideal polygon (dashed gold)
  const iPts = idealData.map((v, i) => point(v, i, R).join(',')).join(' ');
  html += `<polygon points="${iPts}" fill="url(#iGrad)" stroke="#FFC75F" stroke-width="1.5" stroke-dasharray="5,3" opacity="0.9"/>`;

  // Candidate polygon (teal fill)
  const cPts = candData.map((v, i) => point(v, i, R).join(',')).join(' ');
  html += `<polygon points="${cPts}" fill="url(#cGrad)" stroke="#00C9A7" stroke-width="2"/>`;

  // Candidate dots
  candData.forEach((v, i) => {
    const [x, y] = point(v, i, R);
    html += `<circle cx="${x}" cy="${y}" r="4"  fill="#00C9A7" stroke="var(--panel)" stroke-width="2"/>`;
    html += `<circle cx="${x}" cy="${y}" r="8"  fill="none"    stroke="#00C9A7" stroke-width="1" opacity="0.3"/>`;
  });

  // Labels
  dims.forEach((d, i) => {
    const [x, y] = point(100, i, R + 20);
    const score = candData[i], ideal = idealData[i];
    html += `<text x="${x}" y="${y}"    text-anchor="middle" dominant-baseline="middle"
               font-family="'Zen Dots',sans-serif" font-size="9"
               fill="${score >= ideal ? '#00C9A7' : '#FF6F9B'}" letter-spacing="0.5">${d}</text>`;
    html += `<text x="${x}" y="${y+13}" text-anchor="middle" dominant-baseline="middle"
               font-family="'Exo 2',sans-serif" font-size="10" fill="#8880aa">
               ${score}% / ${ideal}%</text>`;
  });

  // Center glow
  const glowColor = c.features.finalScore >= 50 ? '#00C9A7' : '#FF6F9B';
  html += `<circle cx="${cx}" cy="${cy}" r="6"  fill="${glowColor}" opacity="0.8"/>`;
  html += `<circle cx="${cx}" cy="${cy}" r="14" fill="none" stroke="${glowColor}" stroke-width="1" opacity="0.4"/>`;

  svg.innerHTML = html;
}

/* ── NLP Feature Scores ── */
function renderScores(c) {
  const f = c.features;
  const bars = [
    { label: 'Final Score',     val: f.finalScore,                        color: 'linear-gradient(90deg,#00C9A7,#80DEEA)' },
    { label: 'ML Confidence',   val: f.mlScore,                           color: 'linear-gradient(90deg,#845EC2,#B39DDB)' },
    { label: 'RAG Match',       val: f.ragScore,                          color: 'linear-gradient(90deg,#FF9671,#FFB347)' },
    { label: 'Creative Vision', val: f.radarScores?.['Creative Vision']  || 0, color: 'linear-gradient(90deg,#FF6F9B,#FF9EC4)' },
    { label: 'Originality',     val: f.radarScores?.['Originality']      || 0, color: 'linear-gradient(90deg,#FFC75F,#FFE082)' },
    { label: 'Cultural Depth',  val: f.radarScores?.['Cultural Depth']   || 0, color: 'linear-gradient(90deg,#845EC2,#A07DD4)' },
  ];

  document.getElementById('scoresContent').innerHTML = `
    <div class="score-bars">
      ${bars.map(b => `
        <div class="score-bar-row">
          <div class="score-bar-header">
            <span class="score-bar-label">${b.label}</span>
            <span class="score-bar-val" style="color:${scoreColor(b.val)}">${Math.min(100, Math.round(b.val))}%</span>
          </div>
          <div class="score-bar-track">
            <div class="score-bar-fill"
                 style="width:${Math.min(100, Math.max(0, Math.round(b.val)))}%; background:${b.color};"></div>
          </div>
        </div>
      `).join('')}
    </div>
    <div style="margin-top:14px; display:grid; grid-template-columns:1fr 1fr; gap:10px; text-align:center;">
      <div style="background:var(--panel2); border-radius:10px; padding:10px; border:1px solid var(--border);">
        <div style="font-family:'Zen Dots'; font-size:16px; color:var(--neon-teal);">${f.totalWords || '?'}</div>
        <div style="font-size:10px; color:var(--text-dim); letter-spacing:1px; margin-top:3px;">TOTAL WORDS</div>
      </div>
      <div style="background:var(--panel2); border-radius:10px; padding:10px; border:1px solid var(--border);">
        <div style="font-family:'Zen Dots'; font-size:16px; color:var(--gold);">${f.mbtiLikely || '?'}</div>
        <div style="font-size:10px; color:var(--text-dim); letter-spacing:1px; margin-top:3px;">MBTI TYPE</div>
      </div>
    </div>
  `;
}

/* ── AI Verdict ── */
function renderVerdict(c) {
  const f          = c.features;
  const isCreative = c.verdict === 'CREATIVE';
  const overlap    = overlapPercent(f);
  const strengths  = (f.strengths || []).map(s => `<li style="margin-bottom:5px;">✦ ${s}</li>`).join('');
  const gaps       = (f.gaps || []).map(g => `<li style="margin-bottom:5px; color:var(--sakura);">△ ${g}</li>`).join('');

  document.getElementById('verdictContent').innerHTML = `
    <div style="text-align:center; padding:8px 0 12px;">
      <div style="font-size:36px; margin-bottom:6px;">${isCreative ? '🎨' : '📊'}</div>
      <div style="font-family:'Zen Dots',sans-serif; font-size:11px; letter-spacing:2px;
                  color:var(--text-dim); margin-bottom:4px;">${f.personalityArchetype || ''}</div>
      <div style="font-family:'Zen Dots',sans-serif; font-size:26px;
                  color:${isCreative ? 'var(--neon-teal)' : 'var(--sakura)'};">${f.finalScore}%</div>
      <div class="verdict-badge ${isCreative ? 'verdict-creative' : 'verdict-not'}"
           style="font-size:12px; padding:5px 14px; display:inline-block; margin-top:6px;">
        ${isCreative ? '✨ CREATIVE MATCH' : '🔢 ANALYTICAL PROFILE'}
      </div>
    </div>

    <div style="background:var(--panel2); border-radius:10px; padding:11px 13px;
                border:1px solid var(--border); margin-bottom:10px;">
      <div style="font-size:10px; letter-spacing:2px; color:var(--text-dim); margin-bottom:5px;">
        IDEAL PROFILE OVERLAP
      </div>
      <div class="score-bar-track" style="height:7px;">
        <div class="score-bar-fill"
             style="width:${overlap}%; background:linear-gradient(90deg,var(--gold),var(--sakura));"></div>
      </div>
      <div style="font-family:'Zen Dots'; font-size:13px; color:var(--gold); margin-top:5px; text-align:right;">
        ${overlap}% match vs 532K profiles
      </div>
    </div>

    ${f.aiInsight ? `
    <div style="font-size:11px; color:var(--text-dim); line-height:1.75;
                background:rgba(132,94,194,0.07); border-left:2px solid var(--purple);
                padding:10px 12px; border-radius:0 8px 8px 0; margin-bottom:10px;">
      ${f.aiInsight}
    </div>` : ''}

    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; font-size:11px;">
      <div>
        <div style="color:var(--neon-teal); font-size:10px; letter-spacing:1.5px; margin-bottom:6px;">STRENGTHS</div>
        <ul style="list-style:none; color:var(--text);">${strengths}</ul>
      </div>
      <div>
        <div style="color:var(--sakura); font-size:10px; letter-spacing:1.5px; margin-bottom:6px;">GROWTH AREAS</div>
        <ul style="list-style:none;">${gaps}</ul>
      </div>
    </div>
  `;
}

/* ── Text Analysis ── */
function renderTextAnalysis(c) {
  const f          = c.features;
  const text       = c.text || '[No text — file upload]';
  const keySignals = f.keySignals || [];

  // Highlight Claude-detected key signals in the preview
  let highlighted = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  keySignals.forEach(sig => {
    const esc = sig.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      highlighted = highlighted.replace(
        new RegExp(`(${esc})`, 'gi'),
        '<span class="highlight-creative">$1</span>'
      );
    } catch (e) { /* skip bad regex */ }
  });

  document.getElementById('textContent').innerHTML = `
    <div style="margin-bottom:10px; display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
      <span class="feature-chip chip-creative"   style="font-size:11px;">🎨 ${f.creativeCount   || 0} creative</span>
      <span class="feature-chip chip-analytical" style="font-size:11px;">📊 ${f.analyticalCount || 0} analytical</span>
      <span style="font-size:11px; color:var(--purple); background:rgba(132,94,194,0.1);
                   padding:3px 8px; border-radius:5px;">⚡ ${f.mbtiLikely || '?'}</span>
    </div>

    ${keySignals.length ? `
    <div style="margin-bottom:8px; display:flex; flex-wrap:wrap; gap:4px;">
      <span style="font-size:10px; color:var(--text-dim); width:100%; margin-bottom:2px;">
        🔑 KEY SIGNALS (Claude-detected):
      </span>
      ${keySignals.map(s => `<span class="feature-chip chip-creative" style="font-size:10px;">「${s}」</span>`).join('')}
    </div>` : ''}

    <div class="text-preview">
      ${highlighted.slice(0, 800)}${text.length > 800 ? '…' : ''}
    </div>
    <div style="margin-top:8px; font-size:10px; color:var(--text-dim); letter-spacing:1px;">
      🟢 Claude-identified creative signals highlighted
    </div>
  `;
}

/* ── Leaderboard ── */
function updateLeaderboard() {
  if (!candidates.length) return;

  const sorted     = [...candidates].sort((a, b) => b.features.finalScore - a.features.finalScore);
  const rankColors = ['#FFC75F', '#C0C0C0', '#CD7F32'];

  document.getElementById('leaderboardContent').innerHTML = `
    <table class="comp-table">
      <thead>
        <tr>
          <th>RANK</th>
          <th>CANDIDATE</th>
          <th>ARCHETYPE</th>
          <th>MBTI</th>
          <th>FINAL SCORE</th>
          <th>ML CONF.</th>
          <th>RAG MATCH</th>
          <th>VERDICT</th>
          <th>OVERLAP</th>
        </tr>
      </thead>
      <tbody>
        ${sorted.map((c, i) => {
          const f          = c.features;
          const overlap    = overlapPercent(f);
          const rankStyle  = i < 3 ? `color:${rankColors[i]};font-weight:900;` : 'color:var(--text-dim);';
          const rankLabel  = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`;
          return `
          <tr>
            <td style="${rankStyle} font-family:'Zen Dots'; font-size:13px;">${rankLabel}</td>
            <td>
              <div style="display:flex; align-items:center; gap:8px;">
                <span style="font-size:15px;">${c.emoji}</span>
                <span style="font-weight:600;">${c.name}</span>
              </div>
            </td>
            <td style="color:var(--text-dim); font-size:11px; font-style:italic;">${f.personalityArchetype || '—'}</td>
            <td style="font-family:'Zen Dots'; font-size:12px; color:var(--purple);">${f.mbtiLikely || '?'}</td>
            <td style="font-family:'Zen Dots'; color:${scoreColor(f.finalScore)};">${f.finalScore}%</td>
            <td style="color:var(--purple);">${f.mlScore}%</td>
            <td style="color:var(--gold);">${f.ragScore}%</td>
            <td>
              <span class="verdict-badge ${c.verdict === 'CREATIVE' ? 'verdict-creative' : 'verdict-not'}">
                ${c.verdict === 'CREATIVE' ? '🎨' : '📊'} ${c.verdict}
              </span>
            </td>
            <td>
              <div style="display:flex; align-items:center; gap:6px;">
                <div class="score-bar-track" style="width:50px; height:5px; display:inline-block;">
                  <div class="score-bar-fill"
                       style="width:${overlap}%; background:linear-gradient(90deg,var(--gold),var(--sakura));"></div>
                </div>
                <span style="font-size:11px; color:var(--gold);">${overlap}%</span>
              </div>
            </td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
  `;
}
