# EM Evidence | Major Trauma Tool: fixes from the review

26 December 2026. Covers every finding in `docs/perplexity-review-astra.md`, the only review report in `docs/` (there is no `perplexity-security-*.md` file). Starting revision: `edab8a3`. Nothing has been committed, pushed or deployed.

## Summary

| Outcome | Count | Findings |
|---|---|---|
| Fixed | 22 | B01 to B22 |
| Not real | 0 | None |
| Needs owner decision | 8 | C01 to C08 |

- **Tests:** 65 passed, 0 failed (38 existing, 27 new). All 27 new tests failed on the original code.
- **Build:** `npm run build` succeeded and `majortrauma-standalone.html` was rebuilt from the changed source.
- **Clinical content:** no dose, threshold, scoring band, triage rule or guideline wording was changed.
- **Database rules:** this project has no database, so there are no security rules to publish.

## Fixed

All tests are in `tools/tests/run-tests.mjs` and start with the finding id. `majortrauma-standalone.html` is generated, so it changed with every fix except B21 (`sw.js` is not part of it). Confidence is how sure I am that the fault was real and is now fixed.

| ID | Severity | What changed | Files | Tests added | Confidence |
|---|---|---|---|---|---|
| B01 | High | Both copy buttons keep line breaks made with Enter, and those in pasted lists and tables. | `script.js` | 1 | High |
| B02 | High | A tab stops saving once another tab has changed or cleared the record. It says so, keeps its entries on screen, and its Reset cannot delete the newer record. | `script.js`, `index.html` | 1 | High |
| B03 | High | A record holding only a hand-edited note now brings up the saved-record prompt. | `script.js` | 2 (one per note) | High |
| B04 | High | Opening or continuing a record no longer updates its saved time. Only an edit does. | `script.js` | 1 | High |
| B05 | High | A first row filled from the primary survey is marked "Copied from primary survey, not confirmed as re-measured" until confirmed. | `script.js` | 1 | High |
| B06 | High | The arrow shows the change from the primary survey to the latest confirmed observation by time, with its value (for example "↑ 140"). | `script.js`, `styles.css` | 1 | High for the fault; medium that this is the intended comparison |
| B07 | High | A limb deficit or primary survey injury removes a conflicting Normal, and "Mark remaining Normal" skips limbs with a deficit. Free text beside Normal prompts a question, in either order. | `script.js` | 3 | High |
| B08 | High | None Noted and Set Normal (Circulation) both name the injuries that would be cleared, ask first and offer Undo. | `script.js` | 1 | High |
| B09 | High | The incident and each timed event now keep their date, so the late-TXA warning and the times since arrival work beyond 12 hours. The 3-hour rule is unchanged. | `script.js` | 2 | High, within the limit noted below |
| B10 | High | Choosing None clears the custom TXA dose as well as its time. | `script.js` | 1 | High |
| B11 | High | SpO2 outside 0 to 100, GCS that is not a whole number from 3 to 15, and negative HR, BP or RR are flagged, and NEWS2 is withheld until corrected. | `script.js`, `styles.css` | 1 | High |
| B12 | High | Pupil presets keep both size and reactivity, for example "5mm, Fixed". | `script.js` | 1 | High |
| B13 | Medium | Serial observations are saved on each keystroke. | `script.js` | 1 | High |
| B14 | Medium | Choosing Air clears the oxygen details on screen as well as in the note. | `script.js` | 1 | High |
| B15 | Medium | Unticking ECG Done clears its time and the word "Done". Findings are kept. | `script.js` | 1 | High |
| B16 | Medium | A refused copy shows the failure message, never "Copied!". | `script.js` | 1 | High for the simulated failure |
| B17 | Medium | On screens up to 540px wide, capillary refill moves to a second line so the whole BP shows. | `index.html`, `styles.css` | 2 (hosted and standalone) | High in Chrome at 320 to 540px; not tried on a real phone |
| B18 | High | All 49 secondary survey findings can be reached and ticked by keyboard, with a visible focus ring. | `script.js`, `styles.css` | 1 | High |
| B19 | Medium | Every serial observation control has a name that includes its row number. | `script.js` | 1 | High for the names; not tried with a screen reader |
| B20 | Medium | The page behind the saved-record prompt is inactive until a choice is made. | `script.js` | 1 | High |
| B21 | Medium | The service worker deletes only old caches starting `trauma-tool-v`. | `sw.js` | 1 | High; a sister app using the same prefix on the same address would still be affected |
| B22 | Low | Shock index colour uses the exact ratio. Just below a threshold, a third decimal place is shown. | `script.js` | 1 | High |

### Behaviour to know about

- **B02:** if a tab is left behind, use "Load the latest here". It warns first if that tab has unsaved entries.
- **B05:** the review suggested that Add Observation Row should start blank. I kept the existing prefill, because it was deliberate, and labelled it instead.
- **B09:** the form still asks only for a time. It assumes the most recent date that fits, allowing for a clock up to an hour slow, so an incident more than about 23 hours before entry can be dated wrongly. Asking for a date would need your decision. Event times already in older saved records have no date and keep the previous 12-hour method.

## Needs owner decision

I confirmed that the code behaves as described in each case (high confidence). I did not re-check the guideline references, so the clinical recommendation remains the review's.

| ID | Severity | Confirmed in the code | Decision needed |
|---|---|---|---|
| C01 | High | The "give TXA" prompt always shows and does not separate bleeding from isolated head injury. The prior-dose notice recognises only the TXA button, not free text. | Wording and time windows for each indication, and whether to record loading dose and infusion separately. |
| C02 | High | The same banner always says to give calcium. The reminder appears at every even total of any blood products. | Banner wording, and which local product or volume rule should trigger the reminder. |
| C03 | High | NEWS2 scores any GCS below 15 as new altered consciousness. AVPU is not used. | Whether to add ACVPU, including new confusion, to each row. |
| C04 | High | NEWS2 always uses SpO2 Scale 1, with no label on screen or in the note. | Whether to label it only, or add a clinician-selected Scale 2. |
| C05 | High | Serial rows keep only a GCS total, one pupils box and no limb movement. | Whether these rows should serve as neurological observations, and which fields to add. |
| C06 | High | GCS options are adult at every age, and Set Normal records V5. | Whether to add a paediatric GCS or limit the adult one by age. |
| C07 | Medium | The prompt lists morphine, ketamine and fentanyl without an order. | Analgesia wording and sequence. |
| C08 | Medium | Any glucose below 4.0 prints "HYPOGLYCAEMIA" in the note at every age. | Wording and thresholds for children, and whether the note should state a diagnosis. |

## Also noticed, not changed

These were not in the review.

- The VBG/ABG choices are hidden from the keyboard in the same way as B18 (`index.html:666-667, 815-816`). High confidence.
- The "Exact site" box for lines saves only when you leave it, as in B13 (`script.js:739`). High confidence.
- The version is still shown as v3.5. Whether to raise it for release is your choice.

## Final results

| Check | Result |
|---|---|
| `npm ci` (in `tools/`) | Succeeded, 0 vulnerabilities reported |
| `npm test` before any change | 38 passed, 0 failed |
| `npm test` with the new tests, original code | 38 passed, 27 failed |
| `npm run build` | Succeeded, `majortrauma-standalone.html` 389 KB |
| `npm test` after all fixes | 65 passed, 0 failed |

The tests ran in the installed Chrome 159, because the browser version pinned by Playwright was not on this machine. The automatic GitHub checks will use the pinned version when the change is pushed. The tests used made-up records and blocked external requests.
