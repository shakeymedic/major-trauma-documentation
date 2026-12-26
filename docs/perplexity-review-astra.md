# EM Evidence | Major Trauma Tool v3.5: clinical and functional review

| ID | Type | Severity | Finding | Confidence |
|---|---|---|---|---|
| C01 | clinical | high | TXA prompt does not distinguish bleeding from head injury | High |
| C02 | clinical | high | Calcium instruction appears before any transfusion | High for the unconditional instruction; medium for the local interval |
| C03 | clinical | high | NEWS2 substitutes GCS for ACVPU | High |
| C04 | clinical | high | Unlabelled Scale 1 can understate NEWS2 by three points | High |
| C05 | clinical | high | Serial head-injury observations discard GCS components | High |
| C06 | clinical | high | Preverbal children have only adult GCS options | High |
| C07 | clinical | medium | Analgesia prompt presents three drugs without the recommended sequence | High |
| C08 | clinical | medium | An adult glucose alert becomes a definitive paediatric diagnosis | High for the label; medium for impact |
| B01 | bug | high | Plain-text copy can join numbers across lines | High |
| B02 | bug | high | An old tab can overwrite a different patient after Reset | High |
| B03 | bug | high | Manual-only records skip the new-patient prompt | High |
| B04 | bug | high | Opening an old record silently makes it recent | High |
| B05 | bug | high | First serial row presents copied vitals as a fresh measurement | High |
| B06 | bug | high | Trend arrows can show the opposite of the serial change | High for behaviour; medium for intended direction |
| B07 | bug | high | Normal shortcuts leave contradictory examination findings | High |
| B08 | bug | high | None Noted silently removes positive injuries | High |
| B09 | bug | high | The late-TXA warning disappears after 12 hours | High |
| B10 | bug | high | A cancelled custom TXA dose is silently reused | High |
| B11 | bug | high | Impossible observations produce a complete low-risk score | High |
| B12 | bug | high | Pupil presets replace size with reactivity | High |
| B13 | bug | medium | An active serial field is not yet auto-saved | High |
| B14 | bug | medium | Oxygen details can be visible but absent from the note | High |
| B15 | bug | medium | Unticking ECG Done can still document a completed ECG | High |
| B16 | bug | medium | A failed clipboard fallback reports success | High for the simulated failure path |
| B17 | bug | medium | Primary BP is clipped on a small phone | High in Chrome emulation |
| B18 | bug | high | All 49 secondary-survey finding tags are inaccessible by keyboard | High |
| B19 | bug | medium | Serial observation controls lack accessible names | High in Chrome’s accessibility tree |
| B20 | bug | medium | Keyboard focus escapes the saved-record dialogue | High |
| B21 | bug | medium | Service-worker activation deletes unrelated offline caches | High for deletion; impact depends on hosting |
| B22 | bug | low | Shock-index colouring uses rounded values | High |

**26 December 2026 | Revision `e01cc59` | 30 findings: 8 clinical, 22 bugs.** Start with the unconditional medication prompts, the NEWS2 assumptions and the risk of copying incorrect or previous-patient information. Severity reflects plausible consequences in an educational note-writing workflow, not observed patient harm. Confidence describes the evidence for the finding, not the probability of harm.

## Clinical findings

### C01: TXA prompt does not distinguish bleeding from head injury

`index.html:405–419,472–482,526–527`; `script.js:1016–1026,1179`

The instruction to give TXA is visible with MHP unticked and remains after recording 1 g. At GCS 12 with head injury selected, 150 minutes after injury, there was no indication that the head-injury window had closed. The separate prior-dose warning recognised the TXA button but not “Tranexamic acid 1 g IV” entered under other pre-hospital medicines. The 1 g and 2 g buttons record doses, not necessarily errors in themselves.

**Suggested fix:** Ask about active or suspected extracranial bleeding and previous TXA at the prompt. For major trauma with active or suspected active bleeding, use IV TXA promptly, not after 3 hours unless there is evidence of hyperfibrinolysis ([NICE NG39, 1.5.4–5](https://www.nice.org.uk/guidance/NG39/chapter/Recommendations)). For head injury with GCS ≤12 and no suspected active extracranial bleeding, say “consider”, before imaging and within 2 hours: IV bolus 2 g if ≥16, 15–30 mg/kg up to 2 g if younger ([NICE NG232, 1.3.17–18](https://www.nice.org.uk/guidance/ng232/chapter/Recommendations)). Separate dose already given, loading dose and infusion. Do not infer that no dose was given from an empty button.

### C02: Calcium instruction appears before any transfusion

`index.html:416–428`; `script.js:1530–1541,1562–1563`

The same banner says to give calcium on a blank record. A second prompt says “consider” at every even count of any products: one platelet entry plus one cryoprecipitate entry triggered it. The tally ignores ionised calcium, previous replacement and paediatric volume. This is not a finding that early empirical replacement is always wrong.

**Suggested fix:** Replace the standing instruction with monitoring and replacement under the applicable adult or paediatric major haemorrhage protocol. [RCUK Adult Quick Reference Handbook, card 3-6](https://www.resus.org.uk/sites/default/files/2024-05/RCUK%20Adult%20QRH%202024-05%20v1.pdf) says to check for hypocalcaemia; [NICE NG39, 1.5.25–26](https://www.nice.org.uk/guidance/NG39/chapter/Recommendations) distinguishes weight-based paediatric transfusion and separate protocols. If retaining a count reminder, specify a locally approved product/volume rule and reset criteria. For comparison, even the [UK Defence emergency transfusion protocol, calcium dosing](https://cgo.mod.uk/clinical-guidelines-for-operations/resuscitation-guidelines/emergency-transfusion/) distinguishes two whole-blood units from four components; it is not a civilian dosing standard.

### C03: NEWS2 substitutes GCS for ACVPU

`script.js:71–80,110,130,775–789,1191–1195`; `index.html:530–535,690–702`

A complete, otherwise normal row with GCS 14 returned 3, Low-medium. The algorithm assumes every GCS below 15 represents new altered consciousness. It cannot distinguish established baseline confusion in an alert patient from new confusion, or record new confusion independently of GCS. The primary AVPU selection is not used.

**Suggested fix:** Capture ACVPU for each row, including new confusion. Score A as 0 and CVPU as 3, assume confusion is new if uncertain, and allow reassessment when baseline is established. Leave the score incomplete without that assessment, rather than converting GCS ([RCP NEWS2 Chart 1](https://www.rcp.ac.uk/media/alxev00t/news2-chart-1_the-news-scoring-system_0_0.pdf); [RCP additional guidance, new confusion](https://www.rcp.ac.uk/media/umzn4ntq/news2_additional-guidance-002-_0.pdf)).

### C04: Unlabelled Scale 1 can understate NEWS2 by three points

`script.js:71–73,89–94,120–131,722–726,1193–1194`; `index.html:696–701`

At SpO2 98% on oxygen with other observations normal, the app returned 2, Low. This is correct on Scale 1. In someone with confirmed hypercapnic respiratory failure for whom Scale 2 has been prescribed, the same readings score 5, Medium: 3 for saturation plus 2 for oxygen. There is no scale choice or limitation in the table or note.

**Suggested fix:** Label the scale on screen and in the note. Default to Scale 1, and implement clinician-authorised Scale 2 with a documented target of 88–92%, or withhold the result when Scale 2 is required. Do not switch on COPD history alone ([RCP NEWS2, recommendations 25–28](https://www.rcp.ac.uk/media/a4ibkkbf/news2-final-report_0_0.pdf); [Chart 1](https://www.rcp.ac.uk/media/alxev00t/news2-chart-1_the-news-scoring-system_0_0.pdf)).

### C05: Serial head-injury observations discard GCS components

`index.html:690–702`; `script.js:742–743,775–789,1169–1172,1191–1192`

The primary entry has E/V/M, but the first serial row retains only their sum and later rows have only a total. The note prints e.g. “GCS 15” rather than 15/15 with components. A changing motor response can be hidden by an unchanged total. There is no serial limb-movement field and pupils are a single free-text field.

**Suggested fix:** Store E/V/M and NT at each assessment and output the components alongside any total out of 15. If used for neurological observation, record limb movement and bilateral pupil size and reactivity as well. Do not imply the generic row is a complete neurological chart ([NICE NG232, 1.3.1–3 and 1.9.10](https://www.nice.org.uk/guidance/ng232/chapter/Recommendations)).

### C06: Preverbal children have only adult GCS options

`index.html:169–172,546–575`; `script.js:874–877,1738–1740,1969–1989`

Entering age 1 leaves “Orientated”, “Confused”, “Words” and “Sounds” as the verbal alternatives to none/NT. Set Normal records V5 without a developmental assessment. NT is not a substitute for an age-appropriate assessment.

**Suggested fix:** Offer a paediatric GCS mode with the grimace alternative for preverbal children and identify the version in the note. Until supported, clearly limit the adult calculator and its normal shortcut ([NICE NG232, 1.3.4](https://www.nice.org.uk/guidance/ng232/chapter/Recommendations)).

### C07: Analgesia prompt presents three drugs without the recommended sequence

`index.html:516–520`

The prompt asks users to consider IV morphine, ketamine or fentanyl now, without distinguishing first-line and second-line treatment. This is a discrepancy in the teaching prompt, not a claim that fentanyl is contraindicated.

**Suggested fix:** Prompt regular assessment using an appropriate pain scale, titrated IV morphine first line and analgesic-dose ketamine second line. If no IV access, identify the intranasal options. Label any fentanyl alternative with its local protocol rather than attributing equivalence to NICE ([NICE NG39, 1.7.2–6](https://www.nice.org.uk/guidance/NG39/chapter/Recommendations)).

### C08: An adult glucose alert becomes a definitive paediatric diagnosis

`index.html:605`; `script.js:1004,1011,1173–1175`

At age 1 and glucose 3.9 mmol/L, the note automatically asserted “HYPOGLYCAEMIA”. The software has no symptom or diabetes distinction. A warning below 4 can be prudent, but a universal diagnosis is not the same as a safety threshold.

**Suggested fix:** Keep a cautious low-glucose warning and require clinical interpretation before inserting a diagnosis. [RCUK 2025 Paediatric Life Support, other metabolic derangements](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/paediatric-basic-life-support-guidelines) gives treatment thresholds of <3.9 mmol/L with symptoms and <3.0 if asymptomatic. Preserve the separate <4 rule for [children with type 1 diabetes](https://www.nice.org.uk/guidance/ng18/informationforpublic/type-1-diabetes-in-children-and-young-people/chapter/Low-blood-glucose-hypoglycaemia-in-type-1-diabetes) and [adults with diabetes in hospital, JBDS 01](https://abcd.care/sites/default/files/site_uploads/JBDS_Guidelines_Current/JBDS_01_Hypo_Guideline_with_QR_code_January_2023.pdf). Those treatment rules are not interchangeable.

## Functional, offline and accessibility findings

### B01: Plain-text copy can join numbers across lines

`script.js:1293–1307,1324–1336`; `index.html:978,988`

In the editable note, typing “Dose 1”, pressing Enter and typing “2 units” displayed two lines. Copy Plain Text put “Dose 12 units” on the clipboard. The walker handles BR but not the block elements created by Enter. The text flavour of rich copy uses the same walker.

**Suggested fix:** Preserve rendered line boundaries, including DIV, P and list boundaries. Test actual keyboard edits and compare the clipboard with visible text for both copy paths.

### B02: An old tab can overwrite a different patient after Reset

`script.js:208–227,1274,2109–2112`

Open a second tab on the same saved case. Reset in the first, then enter age 63. Edit the problem list in the old tab, which still has age 1. The first tab still displayed 63, but storage contained age 1 and the other tab’s problem list. The warning does not prevent writes.

**Suggested fix:** Give each record an identity and revision. Invalidate old writers on reset, check identity and revision before saving, and block stale writes pending explicit reconciliation. Preserve unsaved work separately.

### B03: Manual-only records skip the new-patient prompt

`script.js:537–541,1219,1272,2058–2064,2074–2086`

In the standalone file, manually editing only the initial note and reloading restored the old text without showing the saved-record prompt. Entering age 56 left that old note unchanged. The pristine check removes manual edits even though they lock the note.

**Suggested fix:** Treat either manually edited panel as record content. Prompt before reuse and test both panels with an otherwise untouched form.

### B04: Opening an old record silently makes it recent

`script.js:210–215,1274,2084–2106,2114–2116`

An artificially aged record showed the over-12-hour warning. Reloading without choosing Continue or editing anything removed the warning and prioritised Continue. Startup regenerates notes and updates the saved timestamp before the user decides.

**Suggested fix:** Separate rendering from persistence. Preserve the last actual clinical edit time during startup, resume and view-only activity. Test two consecutive reloads of a stale record.

### B05: First serial row presents copied vitals as a fresh measurement

`script.js:775–809,1190–1195`

Primary observations entered at 19:00 appeared as a 20:00 observation when Add Observation Row was pressed an hour later. The row carried a full score and no copied-value warning. Both first-row buttons call the same helper; only later copies have provenance.

**Suggested fix:** Make Add start blank. For an explicit copy, retain the source and actual observation time or mark the time unknown, and require confirmation of remeasurement before removing the warning.

### B06: Trend arrows can show the opposite of the serial change

`script.js:927–959`

After HR 80 in the primary survey and first row, a later row of 140 made the primary field show a down arrow with “Was 140”. The code compares the original field against the last appended row, not successive measurements in time order.

**Suggested fix:** Show the trend beside the latest measurement, comparing it with the preceding confirmed measurement by timestamp. If the control is only a comparison with the primary survey, label the two times explicitly.

### B07: Normal shortcuts leave contradictory examination findings

`script.js:59,62–63,1238–1259,1886–1903,2031–2052`

Right leg power 0/5 with absent sensation still allowed Mark remaining Normal to insert “Neurovascularly intact” for limbs. Adding “Guarding” after marking the abdomen normal produced “No guarding. Guarding”. Tags cancel normal status, but free text and structured neurology do not.

**Suggested fix:** Exclude relevant areas when structured deficits exist. On later conflicting changes, clear or reconfirm normal status, and ask whether additional text qualifies or replaces a normal examination. Test both entry orders.

### B08: None Noted silently removes positive injuries

`index.html:445–448`; `script.js:1480–1485,1960–1966`

After recording Chest (L), one tap on None Noted replaced the positive finding and all unassessed sites with negatives. There was no confirmation or undo, unlike the nearby circulation Set Normal control.

**Suggested fix:** Use the same guarded action for both controls. Show which positive sites would be lost and support undo.

### B09: The late-TXA warning disappears after 12 hours

`script.js:190–205,1016–1026`; `index.html:176–177`

With the clock fixed at 20:00, an incident at 16:59 triggered the warning, but a same-day incident at 07:00 did not. The nearest-midnight calculation maps +780 minutes to −660. It can also invert a prolonged stay’s event offsets.

**Suggested fix:** Store incident and intervention dates with times, calculate real elapsed time and ask for date confirmation if ambiguous. Test 180/181 and 720/721 minutes, overnight and delayed presentation. Preserve the [NICE NG39 1.5.5 exception](https://www.nice.org.uk/guidance/NG39/chapter/Recommendations).

### B10: A cancelled custom TXA dose is silently reused

`script.js:429–431,1133,1769–1779`

Choose Other, enter 450 mg, select None, then select Other again. The note immediately records 450 mg with a new timestamp before a new dose is entered. Cancelling clears only the time.

**Suggested fix:** Clear the custom dose in both model and input on cancellation, or explicitly confirm reuse. Keep a genuinely unknown dose distinct from a new administration.

### B11: Impossible observations produce a complete low-risk score

`script.js:75–81,89–94,110,130,735–755,1190–1195`

With otherwise normal values on air, entering SpO2 101% and GCS 16 directly into serial inputs generated “NEWS2: 0 - Low”. Neither value was marked invalid. A complete-looking score is misleading even when the erroneous raw values are visible.

**Suggested fix:** Validate in the scoring and export path, not just HTML attributes. Require saturation 0–100% and an integer GCS 3–15 when testable, flag invalid fields and withhold a complete band pending correction.

### B12: Pupil presets replace size with reactivity

`index.html:582–603`; `script.js:898–909,1175`

Selecting 5 mm then Fixed for the left pupil produced only “L Fixed”. Selecting size last likewise replaces rather than supplements the field. A user entering both observations through the presets loses the first one.

**Suggested fix:** Store size and reactivity separately for each eye and include both in the primary and serial records. Preserve an explicit untestable option.

### B13: An active serial field is not yet auto-saved

`script.js:735–755`; `index.html:62–65`

In the offline standalone file, entering HR 140 in a serial row and reloading before leaving the field lost the value. Storage still held an empty HR while Auto-save was visible. These inputs update on change, not input.

**Suggested fix:** Persist edits on input without rebuilding the row or shifting focus. Distinguish an unfinished entry from a validated observation, and test reload with focus still in the field.

### B14: Oxygen details can be visible but absent from the note

`script.js:1124–1125,1383–1388,1761,1917–1922`

Select Oxygen, enter 15 L, switch to Air, then back to Oxygen. The field still displayed 15 L but the note said only “Oxygen”. The Air handler clears the model but not the control.

**Suggested fix:** Clear or restore both together, including when deselecting the radio. Use one source of truth for the displayed value and output.

### B15: Unticking ECG Done can still document a completed ECG

`script.js:1212,1830–1839`

With findings entered, tick Done, then untick it. The box is clear but the note still reads “ECG: Done” with the original time because a retained time takes precedence.

**Suggested fix:** Clear the timestamp and reset the time control on cancellation. If findings remain, ask whether to retain them without asserting completion.

### B16: A failed clipboard fallback reports success

`script.js:1333–1349`

With the Clipboard API unavailable and the legacy copy command simulated to return false, the button still showed “Copied!”. The code tests for an exception but ignores the boolean result. Old clipboard contents could then be pasted.

**Suggested fix:** Require a true return before showing success, clean up the temporary field in a finally block, and show a manual-copy message on failure.

### B17: Primary BP is clipped on a small phone

`index.html:395–398`; `styles.css:146–150`

At 360 × 640 in the offline standalone file, 185/110 required 84 CSS pixels in a BP input with 53 pixels of client width. Even 120/80 overflowed at 320 and 360 in the multi-file version. The existing phone test checks the serial table, not this primary field.

**Suggested fix:** Let BP span a full row at narrow widths or split systolic and diastolic fields. Check the whole value after blur at 320, 360 and 390 pixels with offline fonts.

### B18: All 49 secondary-survey finding tags are inaccessible by keyboard

`script.js:843–853`; `styles.css:113–118`

The checkboxes have computed display:none. Focus did not move to the tested checkbox and the visible spans are not focusable controls. Keyboard users can select Normal but cannot toggle these abnormal findings in the same way.

**Suggested fix:** Use visually hidden, focusable native checkboxes with a visible focus ring on each label. Test Tab, Space and the checked state without a pointer.

### B19: Serial observation controls lack accessible names

`script.js:735–745`; `index.html:687–705`

The accessibility snapshot exposed unnamed HR, BP, RR, SpO2, temperature and GCS controls. The pupils field was named only “L/R” and removal only “×”. Table headings are visible but are not individual input names.

**Suggested fix:** Associate each input with its column and a row identifier or time. Name the remove button explicitly, and verify names after adding, copying and deleting rows.

### B20: Keyboard focus escapes the saved-record dialogue

`index.html:32–43,70–84`; `script.js:2077–2082,2101–2106`

After two Tab presses from the initially focused choice, focus moved to the background Zero navigation link while the modal was still visible. The modal attribute does not prevent background interaction.

**Suggested fix:** Use a native modal dialog or make the background inert, contain focus in both directions and restore it after a choice.

### B21: Service-worker activation deletes unrelated offline caches

`sw.js:22–28`

In a local origin containing the trauma cache and a separate synthetic sibling cache, reactivating the worker left only trauma-tool-v3.5. The filter deletes every cache except the current one, not just old versions of this app. This can break offline use of a sibling app on the same origin.

**Suggested fix:** Namespace by application and scope, delete only known obsolete trauma caches, and test that a sibling cache survives activation.

### B22: Shock-index colouring uses rounded values

`script.js:1048–1052`

HR 80 and SBP 115 give 0.69565, coloured amber as 0.70. HR 200 and SBP 201 give 0.99502, coloured red as 1.00. Both are below the code’s own respective thresholds before rounding.

**Suggested fix:** Compare the unrounded ratio against the intended thresholds, then format the display. Use sufficient precision near a boundary to explain the colour.

## Verification and clinical coverage

### Local tests

- **Existing suite: 38 passed, 0 failed.** Ran `tools/tests/run-tests.mjs` twice with the locked Playwright 1.56.1 and installed headless Chrome 159.0.8154.112. The bundled browser was absent, so the launch path was supplied in memory. The second run used a shorter action timeout. No app or test files were changed.
- **Additional checks: high confidence in the reproduced results.** Used synthetic records, controlled times and local browser contexts, with external requests blocked. The shipped multi-file app reloaded offline after worker activation and restored HR 80. The standalone file opened offline from disk. Its embedded script and custom CSS contain the current source verbatim. The existing suite blocks workers and checks the asset list, so the worker test was separate.
- **Screen and input checks:** Tested mobile layouts including 320, 360 and 390 CSS pixels, keyboard focus, Chrome’s accessibility tree and actual plain-text clipboard contents. B16 used a forced failure. References above use the maintainable source files rather than duplicate line numbers in the generated HTML.

### Clinical checks and limits of interpretation

I used the [RCUK 2025 guidelines, implemented in courses from January 2026](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/executive-summary-main-changes-2021-guidelines), then condition-specific UK guidance and the publishers of the scores. I distinguished instructions from fields that merely document care already given. The latter do not, by themselves, recommend giving every listed medicine or performing every listed procedure.

| Area and location | What was checked | Confidence |
|---|---|---|
| TXA and oxygen examples, `index.html:359,417,476–481` | The adult bleeding regimen in [RCUK adult QRH 3-6](https://www.resus.org.uk/sites/default/files/2024-05/RCUK%20Adult%20QRH%202024-05%20v1.pdf) is 1 g IV over 10 minutes then 1 g over 8 hours, not a generic 2 g bolus. The 450 mg example at 15 mg/kg implies 30 kg; it falls within the [RCUK paediatric haemorrhagic shock loading dose, 15–20 mg/kg, maximum 1 g](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/paediatric-basic-life-support-guidelines). The distinct 2 g head-injury indication is in C01. The reservoir-mask example is consistent with [RCUK ABCDE, Airway, usually 15 L/min](https://www.resus.org.uk/library/abcde-approach); write the flow unit in full. | High |
| NEWS2, `script.js:75–144,722–726` | All 42 numeric boundary/oxygen cases passed against [RCP Chart 1](https://www.rcp.ac.uk/media/alxev00t/news2-chart-1_the-news-scoring-system_0_0.pdf): RR 8/9, 11/12, 20/21, 24/25; SpO2 91/92, 93/94, 95/96; systolic BP 90/91, 100/101, 110/111, 219/220; pulse 40/41, 50/51, 90/91, 110/111, 130/131; temperature 35/35.1, 36/36.1, 38/38.1, 39/39.1; air 0, oxygen 2. This does not validate the consciousness proxy or scale selection. | High |
| NEWS2 bands and eligibility, same lines | Checked 0–4, single parameter scoring 3, 5–6 and ≥7 against [RCP Chart 2 and recommendations 1–2, 11](https://www.rcp.ac.uk/media/a4ibkkbf/news2-final-report_0_0.pdf). The app excludes recorded age under 16 and recorded pregnancy, but assumes eligibility when age is blank. Incomplete scores are permitted in some circumstances, not a general assurance of low risk ([RCP additional guidance §7](https://www.rcp.ac.uk/media/umzn4ntq/news2_additional-guidance-002-_0.pdf)). | High |
| GCS and power, `index.html:546–575`; `script.js:861–877,944,962–965` | All 336 combinations of E1–4, V1–5 and M1–6 including blank and NT in each group gave the expected sum or no total. Labels matched the [Glasgow assessment aid](https://www.glasgowcomascale.org/downloads/GCS-Assessment-Aid-English.pdf) and [NT guidance](https://www.glasgowcomascale.org/faq/). The red ≤8 threshold matches severe TBI. Amber includes 13; [NICE NG232, terms used](https://www.nice.org.uk/guidance/ng232/chapter/Recommendations) defines moderate as 9–12 and mild as 13–15. The colour is not labelled as a diagnostic category. Power 0–5 matches the [MRC scale](https://www.ukri.org/councils/mrc/facilities-and-resources/find-an-mrc-facility-or-resource/mrc-muscle-scale/). | High for scores; medium for colour intent |
| MAP and shock index, `script.js:1039–1052` | At 120/80 and HR 80, MAP 93 and SI 0.67 matched [RCEMLearning’s MAP approximation](https://www.rcemlearning.co.uk/reference/diagnosis-of-shock/) and [NICE NG39 evidence appendices, shock index](https://www.nice.org.uk/guidance/ng39/evidence/appendices-j-r-2308122832). The evidence discusses 0.5–0.7 as a normal range and 1 as a modelling boundary, not a mandated two-colour clinical rule. No SI colour under 16. See B22. | High for arithmetic; medium for interpretation |
| Separate adult alerts, `script.js:992–1012` | HR <40, >100 and >150 are broadly consistent with [RCUK rhythm teaching, extremes of rate and sinus rate](https://lms.resus.org.uk/modules/m10-v2-cardiac-arrest/10346/resources/chapter_11.pdf). SBP <90 is a shock example in [RCUK 2025 ALS](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/adult-advanced-life-support-guidelines). RR <8, 8–11, 21–24 and ≥25 surround the [RCUK ABCDE 12–20 range](https://www.resus.org.uk/library/abcde-approach). These are not NEWS2 bands. With HR 40, SBP 90 and RR 8, primary alerts were absent, absent and amber respectively, while the serial subtotal was 9. All three meet [RCEM/AACE adult pre-alert criteria](https://rcem.ac.uk/wp-content/uploads/2025/12/Pre-alert-guideline-RCEM-AACE-FINAL-V2.pdf), a different setting. I did not find a national trauma rule mandating these exact colours or isolated SBP >200. [NICE NG136 §1.5](https://www.nice.org.uk/guidance/ng136/chapter/Recommendations) concerns clinic BP, not a substitute trauma alarm. | High for observed differences; medium for applicability |
| Oxygenation and temperature, `script.js:1009–1010` | SpO2 <90 and 90–93 fit the examples in [RCUK paediatric Table 2 on air](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/paediatric-basic-life-support-guidelines), not every patient on oxygen. [RCUK ABCDE](https://www.resus.org.uk/library/abcde-approach) distinguishes usual 94–98% and hypercapnia-risk 88–92% targets. The app’s <35°C and ≥38°C match [NHS hypothermia](https://www.nhs.uk/conditions/hypothermia/) and [adult fever](https://www.nhs.uk/symptoms/fever-in-adults/). Below 36°C is a literal warning. ≥39°C is not a universal severity boundary; [NICE NG143 1.2.12–13](https://www.nice.org.uk/Guidance/Ng143/Chapter/Recommendations) uses age-specific fever risk thresholds. | High for comparisons; medium for generic colours |
| Preparation and senior review, `index.html:97–118,789–804,895–910` | The pre-arrival self, team and environment prompts fit the [RCEMLearning zero-point survey](https://www.rcemlearning.co.uk/modules/handover-skills-to-enhancing-the-phem-em-interface/lessons/zero-point-survey/topic/zero-point-survey/). Early help and a team approach fit [RCUK ABCDE](https://www.resus.org.uk/library/abcde-approach); check completeness with the trauma team leader under [NG39 1.8.7–9](https://www.nice.org.uk/guidance/NG39/chapter/Recommendations). The exact two sign-off points were treated as local workflow. | High for principles; medium for timing |
| Documentation choices, `index.html:263,927–938`; `script.js:69,668–679` | The unnamed RSI grade 1–4 is consistent with, but not explicitly identified as, [Cormack–Lehane, Table 2 footnote](https://kss.hee.nhs.uk/wp-content/uploads/sites/15/2023/11/Journal-Paper-1-RTD.pdf). The five 14–22 G colour pairs match [Salisbury NHS peripheral cannulation guidance](https://mg.salisbury.nhs.uk/media/1106/peripheral-iv-cannulation-policy-appendix-a.pdf). Tetanus status is not a prophylaxis algorithm; [UKHSA table 4](https://www.gov.uk/government/publications/tetanus-advice-for-health-professionals/guidance-on-the-management-of-suspected-tetanus-cases-and-the-assessment-and-management-of-tetanus-prone-wounds) also considers wound risk and immunisation history. | High for ranges; medium for RSI label |
| Time-critical prescribing checklist, `index.html:930–938`; `script.js:1267` | The boxes record prescriptions, not universal orders. Time criticality depends on the indication and patient ([NHS SPS](https://sps.nhs.uk/articles/defining-time-critical-medicines/)). In particular, distinguish anticoagulant reversal in haemorrhage ([NG39 1.5.6–12](https://www.nice.org.uk/guidance/NG39/chapter/Recommendations)), immediate ED prophylaxis for open fracture if not already given ([NG37 1.2.22](https://www.nice.org.uk/guidance/NG37/chapter/recommendations)) and risk-based sepsis treatment ([NG253 1.8.3](https://www.nice.org.uk/guidance/NG253/chapter/managing-suspected-sepsis)). No numerical doses were supplied for these entries. | High |

## Areas not checked

- **Devices and environments:** No physical Android handset, Android keyboard, TalkBack, iOS, other browser engines, installed-PWA upgrade across real releases, long-term storage eviction, printer or receiving clinical record system. Mobile results are Chrome emulation, not device certification.
- **Source access:** The [BNF](https://bnf.nice.org.uk/drugs/tranexamic-acid/), [BNFc](https://bnfc.nice.org.uk/drugs/tranexamic-acid/) and [NICE CKS](https://cks.nice.org.uk/topics/diabetes-type-2/diagnosis/when-to-suspect-hypoglycaemia/) pages returned geographical access notices, so their full text was not independently verified. No restricted TOXBASE content was accessed. No poisoning regimen was identified.
- **Local decisions:** No trust-specific haemorrhage, calcium, analgesia, observations or sign-off protocol was supplied. I did not validate the local alert colours as escalation criteria, assess individual patient prescriptions or infer indications from free text. This is not clinical sign-off.
- **Operational scope:** No production services, real patient records, live integrations or full assistive-technology audit. The review covers the checked-out version and the synthetic cases described here.
