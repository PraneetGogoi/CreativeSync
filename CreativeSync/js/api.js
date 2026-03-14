/**
 * js/api.js
 * Calls the Anthropic API (claude-sonnet-4) to deeply analyze
 * a candidate's text against the Big Five + MBTI creativity model.
 */

async function analyzeWithClaude(text, name) {
  const SYSTEM = `You are a fair and accurate creative talent analyst trained on 532,486 Big Five personality profiles and the MBTI creativity classification model (LGBMClassifier).

IMPORTANT: You must respond with ONLY a raw JSON object starting with { — absolutely no markdown, no backticks, no text before or after.

SCORING RULES — follow these precisely:
- mlScore (0-100): Score based on vocabulary diversity, metaphorical language, personal voice, emotional depth, originality of ideas, expressive writing. A person with any personal voice or creative interest scores 50+. A clearly creative professional scores 70-85.
- ragScore (0-100): Semantic match to high-Openness Big5 profiles. Look for curiosity, imagination, aesthetic sensitivity, openness to new ideas. Anyone showing genuine interests or personal passions scores 55+.
- finalScore = round(0.6 * mlScore + 0.4 * ragScore)
- verdict = "CREATIVE" if finalScore >= 50, else "NOT CREATIVE"

CALIBRATION (strictly follow these ranges):
- Someone with a strong creative portfolio, vivid writing, interdisciplinary work: mlScore 72-88, ragScore 70-85
- Someone with clear creative profession (designer/writer/artist/musician): mlScore 65-78, ragScore 65-80
- Mixed profile — analytical job but shows personal creative interests: mlScore 52-65, ragScore 50-65
- Pure technical resume, friendly tone, some personality: mlScore 45-55, ragScore 42-55
- Pure technical resume, zero personality, only bullet-point metrics: mlScore 35-45, ragScore 30-42
- NEVER score anyone below 30 unless the text is literally just numbers and job titles

For radarScores (0-100 each):
- Vocabulary Richness: 50+ for any varied writing, 70+ for notably rich vocabulary
- Creative Vision: 60+ for anyone with clear creative direction or goals
- Originality: 55+ for any personal perspective or unique framing
- Expressiveness: 50+ for any emotional language or personal voice
- Analytical Balance: score HIGH (65-85) for structured thinkers — this rewards complementary skills, not penalizes
- Cultural Depth: 50+ for references to art/culture/literature/philosophy; 30-45 if none present

Return exactly this JSON:
{"finalScore":INT,"mlScore":INT,"ragScore":INT,"verdict":"CREATIVE or NOT CREATIVE","mbtiLikely":"TYPE","personalityArchetype":"archetype","radarScores":{"Vocabulary Richness":INT,"Creative Vision":INT,"Originality":INT,"Expressiveness":INT,"Analytical Balance":INT,"Cultural Depth":INT},"strengths":["s1","s2","s3"],"gaps":["g1","g2"],"aiInsight":"2-3 sentences referencing specific details","keySignals":["phrase1","phrase2","phrase3","phrase4","phrase5"],"totalWords":INT,"uniqueWords":INT,"creativeCount":INT,"analyticalCount":INT,"avgSentLen":FLOAT,"exclamations":INT,"questions":INT}`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1200,
      system: SYSTEM,
      messages: [
        {
          role: 'user',
          content: `Analyze this candidate fairly and generously. Find every real creative signal.\n\nCandidate: "${name}"\n\nText:\n${text.slice(0, 3500)}`
        },
        {
          // Assistant prefill — forces immediate JSON output, no preamble possible
          role: 'assistant',
          content: '{'
        }
      ]
    })
  });

  const data = await response.json();
  if (data.error) throw new Error(data.error.message);

  // Reconstruct JSON — prefill already added "{", so prepend it back
  const raw = '{' + (data.content?.[0]?.text || '').replace(/```json|```/gi, '').trim();
  const lastBrace = raw.lastIndexOf('}');
  const clean = lastBrace !== -1 ? raw.slice(0, lastBrace + 1) : raw + '}';
  return JSON.parse(clean);
}
