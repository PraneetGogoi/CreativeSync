# 🌸 CreativeSync — AI Talent Matching Dashboard

An anime-themed recruiter dashboard powered by **Claude AI (Sonnet 4)** that analyzes candidate portfolios, cover letters, and writing samples against a creativity model trained on **532,486 Big Five personality profiles** + **MBTI LGBMClassifier**.


---

## 📁 Project Structure

```
CreativeSync/
│
├── index.html              ← Main HTML shell & layout
│
├── css/
│   └── styles.css          ← All styles (anime dark theme, animations, grid)
│
├── js/
│   ├── config.js           ← Constants: IDEAL_PROFILE, emojis, loading messages
│   ├── api.js              ← Claude API call + system prompt (scoring engine)
│   ├── samples.js          ← 5 built-in sample candidates
│   ├── render.js           ← All DOM rendering: radar, scores, verdict, leaderboard
│   ├── ui.js               ← Loading overlay, toast, drag-drop, sakura particles
│   └── main.js             ← App state, event handlers, orchestration
│
└── README.md               ← This file
```

---

## 🚀 How to Run

Just open `index.html` in any modern browser — **no build step, no server needed**.

```bash
open index.html
# or
python3 -m http.server 8080   # then visit http://localhost:8080
```

---

## 🧠 How It Works

### Analysis Pipeline (mirrors your `model.ipynb`)

1. **Text Input** — User uploads `.txt` files, pastes text, or loads sample candidates
2. **Claude API Call** (`js/api.js`) — Text is sent to `claude-sonnet-4-20250514` with a calibrated system prompt that acts as a creative talent analyst
3. **Scoring** — Claude returns structured JSON with:
   - `mlScore` — LightGBM proxy: vocabulary diversity, metaphorical language, emotional depth, originality
   - `ragScore` — RAG/cosine-similarity proxy: semantic match to high-Openness Big5 profiles
   - `finalScore = 0.6 × mlScore + 0.4 × ragScore` ← exact notebook formula
4. **Verdict** — `CREATIVE` if `finalScore ≥ 50`, else `NOT CREATIVE`
5. **Creative Fingerprint** — 6-axis radar chart vs the Ideal Profile (532K dataset)

### Scoring Calibration

| Profile Type | finalScore Range |
|---|---|
| Exceptional creative visionary | 80–92% |
| Strong creative professional | 65–80% |
| Mixed (analytical + creative) | 52–65% |
| Technical with personality | 45–55% |
| Pure bullet-point metrics | 35–45% |

---

## 📊 Radar Dimensions

| Axis | Description |
|---|---|
| Vocabulary Richness | Word variety & sophistication |
| Creative Vision | Clarity & ambition of creative ideas |
| Originality | Unique perspectives, unconventional thinking |
| Expressiveness | Emotional range, personal voice |
| Analytical Balance | Structured thinking (scored HIGH for analysts — it's a strength) |
| Cultural Depth | References to art, philosophy, literature, music |

**Gold dashed line** = Ideal Profile from 532,486 high-Openness Big5 respondents  
**Teal polygon** = Candidate score

---

## ✨ Features

- 🌸 Anime dark theme with floating sakura petals
- 📤 Upload `.txt` files or paste text directly
- 🤖 Real Claude AI analysis (not keyword matching)
- 🕸 Interactive SVG radar "Creative Fingerprint" chart
- 🏅 Ranked leaderboard with MBTI type + archetype
- 💡 AI-generated insight referencing specific resume details
- 🔑 Key signal phrases highlighted in text preview
- ✦ Strengths + Growth Areas per candidate

---

## 🔧 Customization

- **Change the Ideal Profile**: Edit `IDEAL_PROFILE` in `js/config.js`
- **Adjust scoring calibration**: Edit the `CALIBRATION` section in `js/api.js`
- **Add sample candidates**: Add objects to the `SAMPLES` array in `js/samples.js`
- **Modify the theme**: CSS variables are all in the `:root` block of `css/styles.css`
