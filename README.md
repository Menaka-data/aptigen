# AptiGen – AI-Powered Aptitude Question Generator

A completely frontend aptitude practice platform (HTML + CSS + JavaScript, LocalStorage). No backend, database, Node.js or build step.

## Folder structure
```
aptigen/
├── index.html            # single-page app shell (all views)
├── css/style.css         # light/dark themes, responsive layout
├── js/
│   ├── utils.js          # RNG, math helpers, MCQ builders, validation, SVG chart helpers
│   ├── topics.js         # 4 categories / 60 topics + formula reference
│   ├── gen-quant.js      # 21 quantitative generators
│   ├── gen-logical.js    # 18 logical-reasoning generators
│   ├── gen-verbal.js     # 14 verbal-ability generators (banks + grammar templates)
│   ├── gen-di.js         # 7 data-interpretation generators (tables, bar, pie, line…)
│   ├── engine.js         # template selection, validation, de-duplication, mock & daily builders
│   ├── storage.js        # LocalStorage (history, bookmarks, mistakes, settings)
│   ├── ai.js             # optional AI generation + answer re-validation
│   ├── pdf.js            # dependency-free PDF writer
│   ├── test.js           # exam interface, scoring, results & review
│   └── app.js            # router, dashboard, practice setup, formulas, bookmarks, history, settings
└── tests/
    ├── tests.html        # in-browser generator self-test
    └── stress.js         # same test from the command line (Node)
```

## Run locally
Open `index.html` in any modern browser (double-click). Or serve the folder: `python3 -m http.server 8000` and visit http://localhost:8000.

## Features
Topic-wise, Random, Mock (30/60 questions), Daily challenge (same set for the whole day), Review mistakes, Bookmarks, Practice history, Formula reference, Topic search, PDF export (full PDF with answer key and explanations, or a question-paper-only PDF to print), light/dark theme, optional negative marking, countdown timer, review marking, submit confirmation, resume-in-progress test.
Keyboard in the test: 1–4 or A–D select, ←/→ navigate, M marks for review.

## How the built-in generator works
1. **Registry** – each topic has a list of template functions (`APQ.reg('quant','Percentage',[…])`). Templates have a minimum difficulty; the engine prefers templates whose level equals the requested level.
2. **Randomised parameters** – a template draws numbers within ranges that grow with difficulty. When an answer must be “neat”, `R.until()` re-samples until it is (e.g. integer result).
3. **Programmatic answers** – the answer is computed in JavaScript (never typed in), and the explanation text is built from the same numbers.
4. **Distractors** – numeric options are produced near the true value (±10 %, ×2, ÷2, …) and deduplicated after formatting; text options come from curated wrong answers.
5. **Logic puzzles are solved, not scripted** – seating arrangements and ordering puzzles add random clues until a brute-force search over all permutations finds exactly one solution; syllogisms are checked against all 256 Venn-region models; inequality chains are resolved by relation composition.
6. **Validation** – every question must have 4 distinct non-empty options, a valid answer index, an explanation and no `NaN/undefined`. Failed questions are discarded and regenerated.
7. **De-duplication** – a key of (question text + data + correct option) is tracked per test; if a topic’s pool is smaller than requested, you get fewer questions and a message (never duplicates).
8. **Reproducibility** – the daily challenge swaps `Math.random` for a date-seeded PRNG.

## Optional AI integration
Open **AI & Settings**, choose a provider (OpenAI-compatible or Anthropic), paste a key, optionally set model/endpoint, Save, then pick **AI** as the question source on the Practice page.
* The model is asked for a JSON array (question, 4 options, correctIndex, explanation, formula, and for numerical topics a `computation` expression).
* Each item is validated structurally, and the `computation` is evaluated locally (whitelisted arithmetic only) and must match the correct option. Failures are dropped and topped up with built-in questions.
* **Security:** a key used in frontend JavaScript is visible to anyone with access to the page and to browser extensions. By default the key lives in `sessionStorage` (this tab only); “remember” stores it in LocalStorage. Use a restricted, low-limit key for personal use. Secure production use requires a backend or proxy that holds the key. Some providers also block direct browser calls (CORS).

## Testing
* Browser: open `tests/tests.html` and press **Run test**.
* Command line: `node tests/stress.js 100` (checks all 60 topics × 3 levels, then reports topics that cannot supply 30 unique questions).
* Manual checklist: generate each mode → start → answer, mark, bookmark → submit → check results, review tabs, PDF, history, dashboard, theme toggle, mobile width (~390 px).
