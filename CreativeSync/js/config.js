/**
 * js/config.js
 * Global constants and configuration.
 * Ideal profile calibrated from 532,486 high-Openness Big Five responses.
 */

const IDEAL_PROFILE = {
  'Vocabulary Richness': 78,
  'Creative Vision':     80,
  'Originality':         82,
  'Expressiveness':      75,
  'Analytical Balance':  60,
  'Cultural Depth':      77
};

const CANDIDATE_EMOJIS = ['🌸', '⚔️', '🌺', '🎭', '🦋', '🌙', '✨', '🎌', '🔥', '💎'];

const LOADING_MESSAGES = [
  'Claude is reading the resume...',
  'Extracting personality signals...',
  'Mapping to 532K Big Five profiles...',
  'Running LightGBM + RAG pipeline...',
  'Generating Creative Fingerprint...',
  'Computing MBTI likelihood...',
  'Scoring against Ideal Profile...'
];
