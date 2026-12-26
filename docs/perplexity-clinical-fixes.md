# EM Evidence | Major Trauma Tool: clinical wording fixes (draft for owner review)

26 December 2026. Starting revision: `f9c33a5`. Nothing has been committed, pushed or deployed.

Covers the findings marked CONFIRMED or REAL BUT OVERSTATED in `docs/perplexity-clinical-adjudication-gemini.md` (C01 to C06). Every source linked in the first table was opened and read for this work on 26 December 2026.

- **Outcome:** 6 changed, 2 not changed.
- **Calculations:** no score, threshold or trigger was changed. These are wording and label changes only.
- **Tests:** 70 passed, 0 failed (65 before, 5 new). The standalone file was rebuilt from the changed source.

## Changed

Confidence is how sure I am that the new words agree with the source.

| ID | Old on-screen words | New words | Source and section | Confidence |
|---|---|---|---|---|
| C01 | "PROMPT: GIVE TRANEXAMIC ACID (ASAP — not more than 3 h after injury unless hyperfibrinolysis) & CALCIUM" | "PROMPT (active or suspected bleeding): GIVE IV TRANEXAMIC ACID (ASAP — not more than 3 h after injury unless hyperfibrinolysis) & CHECK FOR HYPOCALCAEMIA"<br><br>New second line: "Head injury with GCS 12 or less and no active extracranial bleeding suspected: consider instead an IV tranexamic acid bolus ASAP within 2 h of injury, before imaging. 2 g if 16 or over; 15–30 mg/kg (max 2 g) if under 16." | Bleeding: [NICE NG39, 1.5.4 and 1.5.5](https://www.nice.org.uk/guidance/ng39/chapter/Recommendations) ("active or suspected active bleeding").<br>Head injury: [NICE NG232, 1.3.17 and 1.3.18](https://www.nice.org.uk/guidance/ng232/chapter/Recommendations) ("within 2 hours of the injury") | High |
| C02 | Standing prompt: "& CALCIUM"<br><br>Reminder: "CONSIDER CALCIUM — Blood product tally reached a multiple of 2 units" | Standing prompt: "& CHECK FOR HYPOCALCAEMIA"<br><br>Reminder: "CHECK IONISED CALCIUM — Monitor, and replace as needed per the local adult or paediatric major haemorrhage protocol" | [RCUK Adult Quick Reference Handbook, May 2024, card 3-6, medical management step](https://www.resus.org.uk/sites/default/files/2024-05/RCUK%20Adult%20QRH%202024-05%20v1.pdf) ("Check for hypocalcaemia").<br>[BSH major haemorrhage guideline 2022, section D, Other haemostatic agents](https://onlinelibrary.wiley.com/doi/full/10.1111/bjh.18275) ("monitored and supplemented as appropriate").<br>Separate adult and child protocols: [NICE NG39, 1.5.26](https://www.nice.org.uk/guidance/ng39/chapter/Recommendations) | High for the wording. The timing of the reminder has no source: see decision 1 |
| C03 | Table: nothing about how consciousness is scored<br><br>Note: nothing | Above the table: "GCS below 15 scores 3, as new confusion or reduced consciousness. Confusion confirmed as usual for the patient should not score."<br><br>Note, once a row is scored: "NEWS2 uses SpO2 Scale 1. GCS below 15 is scored as new confusion or reduced consciousness." | [RCP NEWS2 additional guidance 2020, section 2, New confusion](https://www.rcp.ac.uk/media/umzn4ntq/news2_additional-guidance-002-_0.pdf) ("assumed to be new until confirmed to be otherwise").<br>[RCP NEWS2 report 2017, recommendations 29 and 30](https://www.rcp.ac.uk/media/a4ibkkbf/news2-final-report_0_0.pdf) | High |
| C04 | Column: "NEWS2"<br><br>Note: "NEWS2: 2 - Low" | Column: "NEWS2 (Scale 1)"<br><br>Above the table: "NEWS2 here uses SpO2 Scale 1 only. Do not use this score if Scale 2 has been prescribed (confirmed hypercapnic respiratory failure, target 88–92%)."<br><br>Note: "NEWS2 (Scale 1): 2 - Low" | [RCP NEWS2 report 2017, recommendations 26 to 28](https://www.rcp.ac.uk/media/a4ibkkbf/news2-final-report_0_0.pdf).<br>[RCP NEWS2 additional guidance 2020, section 5, Oxygen scales](https://www.rcp.ac.uk/media/umzn4ntq/news2_additional-guidance-002-_0.pdf) | High |
| C05 | Table: no statement of its limits<br><br>Note, primary survey: "GCS 15 (E4 V5 M6)"<br><br>Note, serial row: "GCS 15" | Above the table: "Summary only, not a neurological observation chart. For a head injury, also record E, V and M with the GCS out of 15, pupil size and reactivity, and limb movements on the neuro-obs chart."<br><br>Note: "GCS 15/15 (E4 V5 M6)" and "GCS 15/15" | [NICE NG232, 1.3.1 to 1.3.3 and 1.9.10](https://www.nice.org.uk/guidance/ng232/chapter/Recommendations) ("score out of 15") | High for the words. Partial fix: see decision 2 |
| C06 | No notice in Disability | Under 16 only: "Under 16: the GCS options below use adult wording. If the child is preverbal or non-verbal, use the paediatric GCS (grimace alternative to the verbal score) and do not use Set Normal, which records an adult GCS of 15." | [NICE NG232, 1.3.4 and 1.10.4](https://www.nice.org.uk/guidance/ng232/chapter/Recommendations).<br>[Glasgow Coma Scale FAQ, question 2](https://www.glasgowcomascale.org/faq/) | High for the paediatric GCS advice. The Set Normal advice describes what this app does and is not from a guideline |

### Where I departed from the second check's suggested wording

- **C02, standing prompt:** it suggested removing calcium altogether. I kept it as a check, because the RCUK card lists that check beside tranexamic acid.
- **C02, reminder:** I left out "avoid empirical over-replacement", because none of the UK sources I opened says it.
- **C01:** I left out "check prior pre-hospital dose". The app already shows a notice when pre-hospital TXA is recorded with its button.

## Not changed

| ID | Outcome | Reason |
|---|---|---|
| C07 | Not changed: not adjudicated | Rated medium, so the second check did not cover it. The analgesia prompt still reads "consider IV Morphine, Ketamine, or Fentanyl now". |
| C08 | Not changed: not adjudicated | Rated medium, so the second check did not cover it. Glucose below 4.0 still prints "HYPOGLYCAEMIA" at every age. |

**Owner's settled decision, no atropine after heart transplant:** no change needed. This tool does not mention atropine or heart transplant anywhere, so there is no place to state it (high confidence, whole-source search). No finding challenged the decision.

The B findings (B01 to B22) are software faults outside this task and are covered in `docs/perplexity-fixes.md`.

## Decisions for the owner

1. **C02, reminder timing:** it still appears at every even total of any blood products and hides again at odd totals. I found no UK source for that interval. Should it stay visible for as long as the protocol is active?
2. **C05, serial GCS:** NICE NG232 1.3.3 says the components should always accompany the total. Serial rows still hold only a total, so the note cannot show them. Fixing this needs new E, V and M fields.
3. **C01, bleeding dose:** the prompt now gives the head injury dose but, as before, no bleeding dose. The RCUK adult card gives 1 g over 10 minutes, then 1 g over 8 hours. Would you like that added so that 2 g is not read across to bleeding?
4. **C01, timed warning:** the automatic late-TXA warning still works only from the 3-hour bleeding limit. There is no automatic warning at 2 hours for head injury.
5. **C06, note text:** if Set Normal is used for a child anyway, the note still shows a GCS of 15/15 without saying that it is the adult scale.

## Files and checks

- **App:** `index.html`, `script.js`, and `majortrauma-standalone.html` (generated by the build).
- **Tests:** `tools/tests/run-tests.mjs`. Five new tests, named by finding. Six existing checks were updated to the new labels, including two "must not appear" checks that would otherwise have passed whatever the app did.
- **Test browser:** Chromium 1243, with its path supplied on the command line because the suite does not read `CHROMIUM_PATH`.
- **Layout:** the changed cards were viewed in the standalone file at 1400 px and 360 px. No new sideways overflow. At 360 px the page was already 7 px too wide before these changes.
- **Not available:** the BNF page was blocked outside the UK, so no change relies on it.
- **Version number:** left at v3.5.

## Source check by Claude (26 Dec 2026)

Every cited source was read before publishing, and every change matches: NICE NG39 1.5.4 to 1.5.5 and NICE NG232 1.3.17 (head injury TXA: GCS 12 or less, no active extracranial bleeding, 2 g if 16 or over, 15–30 mg/kg max 2 g under 16, within 2 h, before imaging), RCUK Adult QRH 2024 ("Check for hypocalcaemia"), RCP NEWS2 2017 recommendations 26 to 30 and 2020 additional guidance (new confusion including any acute reduction in GCS scores 3; Scale 2 only for confirmed hypercapnic respiratory failure), NICE NG232 1.3.1 to 1.3.4, and the GCS FAQ (modified verbal assessment in young children). The BSH 2022 page could not be opened, but the calcium wording rests on the RCUK QRH and local protocol. Nothing dropped.
