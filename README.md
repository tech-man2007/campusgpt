# CampusGPT
A policy assistant for first-year students. It quotes the current rule and its source, or abstains.
It is **retrieval-only**: BM25 search plus quote selection, with no language model and no API key.

## Run
- App: `python -m http.server 8000`, then open http://localhost:8000
- Evaluation (Node 18+): `node eval/run.js`

## Results
| Held-out (17 answerable, 7 unanswerable) | Baseline: fixed 12-word chunks, all versions | Improved: section chunks, current only |
|---|---|---|
| hit@3 | 17/17 | 17/17 |
| Correct answer and source | 7/17 | 15/17 |
| Correct abstention | 6/7 | 6/7 |

The gain is in correctness: fixed chunks often cut a sentence in half. hit@3 did not change.

## Harness
Quote must be verbatim in its source; user-submitted notices are never quoted; instruction-like text is rejected; weak matches abstain.

## One failure
"What is the Wi-Fi password for the library?" returns "Wi-Fi is available throughout the library."
The words match, but the sentence has no password. Word overlap cannot tell these apart.
Possible fix, not applied: require the type of information asked for, then test on a new held-out set.

## Limitations
The policies are fictional. One author (an AI assistant) wrote both the test cases and the code, so the held-out set is not truly blind. The split was fixed before the first run and nothing was tuned afterwards.
