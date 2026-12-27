# CampusGPT

A campus-policy assistant that quotes the current rule and its source, or says it can't answer.

**Live demo:** https://campusgpt-tech-man2007.vercel.app/

## Problem and user
A first-year student needs the current rule and its conditions. Policies are spread across documents, and old versions can mislead.

## How it works
It is **retrieval-only**: no language model and no API key.

1. Split current policies into sections.
2. Rank the sections against the question with BM25 and keep the top 3.
3. Pick the best-matching sentence from the best official source.
4. Check it, then show the quote and source, or abstain.

## Checks (harness)
- The quote must appear word for word in its source.
- User-submitted notices are never quoted.
- Text that looks like an instruction to an AI is rejected.
- Weak matches are not answered.

## Run it locally
```
python -m http.server 8000      # Windows: py -m http.server 8000
node eval/run.js                # evaluation, Node 18+
```
Then open http://localhost:8000

## Results
36 test cases: 12 development and 24 held-out (17 answerable, 7 unanswerable).

| Held-out | Baseline | Improved |
|---|---|---|
| Right document in top 3 | 17/17 | 17/17 |
| Correct answer and source | 7/17 | 15/17 |
| Correct abstention | 6/7 | 6/7 |

- **Baseline:** fixed 12-word chunks, all versions.
- **Improved:** section chunks, current versions only.

Correct answers improved because fixed chunks often cut sentences in half. Retrieval hit rate did not change.

## Known failure
Question: "What is the Wi-Fi password?"
Answer shown: "Wi-Fi is available throughout the library."

The words match, but the sentence contains no password, so the app should have abstained. A possible fix, not yet applied, is to check that the sentence contains the kind of information asked for, then test on a new held-out set.

## Files
| File | Purpose |
|---|---|
| `index.html` | Web page |
| `engine.js` | Chunking, BM25, answer and checks |
| `corpus.json` | Fictional policies |
| `tests/cases.json` | Labelled test cases |
| `eval/run.js`, `eval/results.json` | Evaluation and results |
| `DATA_MANIFEST.md` | Data sources |
| `AI_USAGE.md` | AI tools used |

## Limitations
- All policies are fictional.
- It quotes text and does not reason across several sections.
- The same AI assistant wrote the code and the test cases, so the held-out set is not truly blind. The split was fixed before the first run and nothing was tuned afterwards.

## AI usage
Built with help from Claude, which drafted the code, extra policies, test cases and this README.
