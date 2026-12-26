# Clinical Adjudication of `docs/perplexity-review-astra.md`

Independent clinical adjudication of every finding marked `clinical` and rated `critical` or `high` in `docs/perplexity-review-astra.md`, checked against the current repository files (`index.html` and `script.js` at commit `97d45ca`) and primary UK clinical guidance.

Scope note: `docs/perplexity-review-astra.md` lists 8 clinical findings: 0 `critical`, 6 `high` (`C01`–`C06`, adjudicated below), and 2 `medium` (`C07` and `C08`, excluded as below the critical/high threshold). Commit `97d45ca` fixed functional bugs with no clinical changes, which shifted some line numbers in `script.js`; current line numbers are given alongside the review's original citations. This tool is an educational and note-writing aid for trained clinicians (`index.html:961–964`), not a medical device or prescribing system, and severity is judged strictly on that basis.

## Summary

### Counts per verdict

- **CONFIRMED:** 3 (`C01`, `C02`, `C04`)
- **REAL BUT OVERSTATED:** 3 (`C03`, `C05`, `C06`)
- **WRONG:** 0
- **CANNOT VERIFY:** 0

### Urgent items (could plausibly harm a patient now)

- **None.** No finding reaches `urgent` for a trained clinician using an educational note-writing aid in a UK emergency department, because clinical prescribing, blood-product protocols, and ward/resuscitation escalation rely on trust protocols, blood gases, and hospital observation systems rather than this note generator alone. Five findings are rated **important** (`C01`, `C02`, `C04`, `C05`, `C06`) and one is rated **minor** (`C03`).

### Overview table

| ID | Finding | Verdict | UK ED Severity | Overall Confidence |
|---|---|---|---|---|
| C01 | TXA prompt does not distinguish bleeding from head injury | CONFIRMED | important | High |
| C02 | Calcium instruction appears before any transfusion | CONFIRMED | important | High |
| C03 | NEWS2 substitutes GCS for ACVPU | REAL BUT OVERSTATED (medium/low) | minor | High |
| C04 | Unlabelled Scale 1 can understate NEWS2 by three points | CONFIRMED | important | High |
| C05 | Serial head-injury observations discard GCS components | REAL BUT OVERSTATED (medium) | important | High |
| C06 | Preverbal children have only adult GCS options | REAL BUT OVERSTATED (medium) | important | High |

---

## C01: TXA prompt does not distinguish bleeding from head injury

### 1. Code verification

- **Files checked:** `index.html:217,228,405–419,472–482,526–527,964`; `script.js:1092–1105,1267` (shifted from `1016–1026,1179` in the review).
- **Assessment:** The code matches what `C01` claims. Inside `#sec-mhp` ("Major Haemorrhage Protocol"), outside the hidden `#mhpDetails` container, `index.html:417` displays unconditionally even with `ACTIVATED` unticked and after TXA is recorded: `"⚠️ PROMPT: GIVE TRANEXAMIC ACID (ASAP — not more than 3 h after injury unless hyperfibrinolysis) & CALCIUM ⚠️"`. Below it, `TXA Given` (`index.html:472–481`) offers `None`, `1g`, `2g`, and `Other`. In `script.js:1092–1105`, `updateTxaNotice()` checks only the structured pre-hospital `TXA` chip (`p.atmist.phDrugs.find(d => d.name === 'TXA')`), not free text in `#ph_drugs_free` (`"Other medications given..."`), and warns only at `mins > 180` (`"More than 3 hours since the recorded time of incident..."`). The `"Head Injury Suspected"` checkbox (`index.html:526–527`) only writes `"⚠️ Head Injury Suspected"` to the note (`script.js:1267`) and never triggers a 2-hour head-injury notice, even though the footer (`index.html:964`) states that clinical prompts follow both NICE NG39 (2016) and NICE NG232 (2023).
- **Confidence:** High.

### 2. Source verification

- **NICE NG39 (2016), recommendations 1.5.4–1.5.5** ([NICE NG39](https://www.nice.org.uk/guidance/ng39/chapter/Recommendations)) — opened directly. Supports the claim: 1.5.4 recommends IV tranexamic acid as soon as possible in major trauma with `"active or suspected active bleeding"`, and 1.5.5 advises against it after 3 hours `"unless there is evidence of hyperfibrinolysis"`.
- **NICE NG232 (2023), recommendations 1.3.17–1.3.18** ([NICE NG232](https://www.nice.org.uk/guidance/ng232/chapter/Recommendations)) — opened directly. Supports the claim: for head injury with GCS 12 or less in people `"not thought to have active extracranial bleeding"`, 1.3.17 says to consider a 2 g IV bolus (aged 16+) or 15–30 mg/kg up to 2 g (under 16) `"within 2 hours of the injury"` and before imaging; 1.3.18 directs suspected extracranial bleeding back to NG39.
- **RCUK Adult Quick Reference Handbook (May 2024), card 3-6** ([RCUK Adult QRH](https://www.resus.org.uk/sites/default/files/2024-05/RCUK%20Adult%20QRH%202024-05%20v1.pdf)) and **RCUK 2025 Paediatric Life Support** ([RCUK 2025 PLS](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/paediatric-basic-life-support-guidelines)) — opened directly. Both support bleeding-specific regimens (adults: 1 g IV over 10 min then 1 g over 8 h; children requiring transfusion or with life-threatening haemorrhage: 15–20 mg/kg max 1 g loading then 2 mg/kg/h max 1 g over at least 8 h, within 3 h).
- **BNF / BNFc** ([BNF tranexamic acid](https://bnf.nice.org.uk/drugs/tranexamic-acid/), [BNFc tranexamic acid](https://bnfc.nice.org.uk/drugs/tranexamic-acid/)) — could not be opened (geo-restricted to UK access); not guessed.
- **Confidence:** High (NICE NG39, NICE NG232, and RCUK primary guidance verified directly).

### 3. Verdict

- **CONFIRMED.** In an educational trauma aid whose footer explicitly states it follows NICE NG39 and NICE NG232, an always-visible red directive to give TXA that omits the active-bleeding indication and fails to distinguish NG232's 2-hour, 2 g isolated head-injury pathway (while offering `1g` and `2g` buttons) is a genuine high-priority clinical wording defect. (The secondary sub-point that `#txa_notice` does not parse free-text pre-hospital drugs is a minor limitation on its own.)
- **Confidence:** High.

### 4. UK ED clinician severity

- **important.** Not `urgent`, because the banner sits inside the Major Haemorrhage Protocol section, the over-3-hour NG39 warning already works, and trained UK ED clinicians verify pre-hospital medicines from handover/PRF and prescribe from clinical judgement and local guidance rather than an unactivated note banner.
- **Confidence:** High.

### 5. Smallest correct wording change

Replace `index.html:417` with wording that scopes TXA to its indication and distinguishes NICE NG39 bleeding from NICE NG232 isolated head injury (and handle calcium separately per C02):

> `PROMPT (if active/suspected bleeding): Give IV TXA ASAP within 3 h (not >3 h unless hyperfibrinolysis; NICE NG39) — check prior pre-hospital dose. For isolated head injury with GCS ≤12 and no suspected extracranial bleeding, consider IV TXA bolus within 2 h before imaging (2 g if ≥16 y; 15–30 mg/kg max 2 g if <16 y; NICE NG232).`

Sources: [NICE NG39, 1.5.4–1.5.5](https://www.nice.org.uk/guidance/ng39/chapter/Recommendations); [NICE NG232, 1.3.17–1.3.18](https://www.nice.org.uk/guidance/ng232/chapter/Recommendations).

- **Confidence:** High.

---

## C02: Calcium instruction appears before any transfusion

### 1. Code verification

- **Files checked:** `index.html:405–434`; `script.js:1639–1673` (shifted from `1530–1541,1562–1563`).
- **Assessment:** The code matches what `C02` claims. The always-visible red banner (`index.html:417`) instructs `"⚠️ PROMPT: GIVE TRANEXAMIC ACID (...) & CALCIUM ⚠️"` on a blank record even with MHP unticked and zero blood products entered. Inside `#mhpDetails`, `index.html:422` shows `"⚠️ CONSIDER CALCIUM — Blood product tally reached a multiple of 2 units ⚠️"`, toggled by `script.js:1672` (`total === 0 || total % 2 !== 0`), where `total` sums `rbc`, `ffp`, `plt`, and `cryo` combined (`script.js:1645–1654`). Thus 1 platelet entry plus 1 cryoprecipitate entry triggers it, and the logic ignores ionised calcium (`#vbgInitial_ionisedCa`), prior calcium recorded under Circulation treatments, and paediatric weight-based volumes.
- **Confidence:** High.

### 2. Source verification

- **RCUK Adult QRH (May 2024), card 3-6 (Massive haemorrhage)** ([RCUK Adult QRH](https://www.resus.org.uk/sites/default/files/2024-05/RCUK%20Adult%20QRH%202024-05%20v1.pdf)) — opened directly. Supports the claim: Step 5 instructs `"Check for hypocalcaemia"` (listing 10 mL IV 10% calcium chloride or 30 mL IV 10% calcium gluconate in the drug box), not unconditional pre-transfusion calcium or an every-2-components rule.
- **British Society for Haematology (BSH) Major Haemorrhage Guideline (2022)** ([BSH 2022](https://agupubs.onlinelibrary.wiley.com/doi/full/10.1111/bjh.18275)) — opened directly. Supports the claim: states `"Calcium levels should be monitored and supplemented as appropriate."`
- **NICE NG39 (2016), recommendations 1.5.25–1.5.26** ([NICE NG39](https://www.nice.org.uk/guidance/ng39/chapter/Recommendations)) — opened directly. Supports the claim: specifies weight-based transfusion volumes for under-16s (1.5.25) and separate adult and paediatric hospital major haemorrhage protocols (1.5.26), with no fixed 2-unit calcium rule.
- **RCUK 2025 Adult ALS** ([RCUK 2025 Adult ALS PDF](https://www.resus.org.uk/print/pdf/node/36438)) and **RCUK 2025 Paediatric Life Support** ([RCUK 2025 PLS](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/paediatric-basic-life-support-guidelines)) — opened/verified directly. Adult ALS advises `"Do not routinely give calcium"` during cardiac arrest, and PLS advises `"Do not use calcium in children in cardiac arrest."`
- **UK Defence Medical Command CGO — Emergency Transfusion (updated July 2026)** ([UK Defence CGO](https://cgo.mod.uk/clinical-guidelines-for-operations/resuscitation-guidelines/emergency-transfusion/)) — opened directly. Supports the review's comparison: even this military forward protocol (not a UK civilian standard) reassesses calcium `"after four units of blood components"` (or two units of whole blood) and advises confirming ionised calcium early to `"prevent iatrogenic hypercalcaemia"`.
- **Confidence:** High.

### 3. Verdict

- **CONFIRMED.** An unconditional imperative to give calcium on an unactivated MHP section, paired with an unvalidated reminder every 2 mixed units (including platelets and cryoprecipitate) that ignores ionised calcium and paediatric protocols, has no basis in UK civilian guidance and misstates standard UK MHP practice.
- **Confidence:** High.

### 4. UK ED clinician severity

- **important.** Not `urgent`, because the top banner sits visually under the Major Haemorrhage Protocol heading, the tally banner uses `"CONSIDER"`, and trained UK ED clinicians check blood-gas ionised calcium and follow their trust's adult or paediatric MHP rather than administering IV calcium chloride solely from a note-writing aid. Even so, because IV calcium carries real risks (extravasation injury, hypercalcaemia, arrhythmia, and harm if given routinely in cardiac arrest), fixing this wording is a clear priority.
- **Confidence:** High.

### 5. Smallest correct wording change

Remove `& CALCIUM` from the standing banner at `index.html:417`, and change `index.html:422` (or replace the fixed 2-unit trigger with a visible MHP monitoring reminder) to:

> `CHECK IONISED CALCIUM — Monitor levels and replace hypocalcaemia per local adult or paediatric MHP (avoid empirical over-replacement).`

Sources: [RCUK Adult QRH, card 3-6](https://www.resus.org.uk/sites/default/files/2024-05/RCUK%20Adult%20QRH%202024-05%20v1.pdf); [BSH Major Haemorrhage Guideline 2022](https://agupubs.onlinelibrary.wiley.com/doi/full/10.1111/bjh.18275); [NICE NG39, 1.5.25–1.5.26](https://www.nice.org.uk/guidance/ng39/chapter/Recommendations).

- **Confidence:** High.

---

## C03: NEWS2 substitutes GCS for ACVPU

### 1. Code verification

- **Files checked:** `index.html:530–535,690–702`; `script.js:85–149,836–854,1278–1286` (shifted from `71–80,110,130,775–789,1191–1195`).
- **Assessment:** The code matches what `C03` claims. `script.js:128` computes `if (!isNaN(gcs)) parts.consciousness = gcs < 15 ? 3 : 0;` and `script.js:148` treats that as a complete NEWS2 consciousness parameter. A code comment at `script.js:87–88` explicitly notes this GCS proxy, but neither the UI table (`index.html:690–702`, which has `GCS` and no `ACVPU`/`New confusion` column) nor the generated note (`script.js:1283`: `"NEWS2: ${news.total}... - ${news.band}"`) discloses it. Primary survey `A / V / P / U` (`index.html:530–535`, which itself omits `C`) is not used in `calcNews2`. A normal row with GCS 14 returns `3 Low-medium`, with no way to mark confirmed chronic baseline confusion as 0.
- **Confidence:** High.

### 2. Source verification

- **RCP NEWS2 Chart 1 (2017)** ([RCP Chart 1](https://www.rcp.ac.uk/media/alxev00t/news2-chart-1_the-news-scoring-system_0_0.pdf)) — opened directly. Supports the claim: consciousness is scored `Alert` = 0 and `CVPU` = 3.
- **RCP NEWS2 Executive Summary / Report (December 2017)** ([RCP Executive Summary](https://rcp.ac.uk/media/ctulqqbn/news2-executive-summary_0.pdf); [RCP Final Report](https://www.rcp.ac.uk/media/a4ibkkbf/news2-final-report_0_0.pdf)) — opened directly. Supports the claim that ACVPU includes `"new confusion"`, that chronic baseline confusion receives `"no score if chronic"`, and that digital tools should keep `"standardised scoring systems and alert thresholds"` unaltered. Importantly, however, the report's own footnote (p. 4) equates new-onset confusion to GCS verbal 3 or 4 (i.e. GCS < 15).
- **RCP NEWS2 Additional Implementation Guidance (March 2020), §2** ([RCP 2020 Guidance](https://www.rcp.ac.uk/media/umzn4ntq/news2_additional-guidance-002-_0.pdf)) — opened directly. Notes acute altered mental state manifests as new confusion, delirium, or GCS < 15, and states that if baseline is unclear, confusion should be `"assumed to be new until confirmed to be otherwise"`, returning to normal scoring once confirmed chronic.
- **Confidence:** High.

### 3. Verdict

- **REAL BUT OVERSTATED (lower severity: low/minor).** The deviation from RCP's ACVPU specification is real and undisclosed in the output. However, rating it `high` overstates its clinical impact in acute major trauma: on arrival, baseline mental state is usually unconfirmed, so GCS < 15 scoring 3 matches RCP's own rule to assume confusion is new until proven otherwise and fails safe (over-scoring confirmed chronic baseline GCS 14 rather than missing acute deterioration). Under-scoring could only occur if a clinician recorded a confused patient as GCS 15, which contradicts GCS V4 (`Confused`).
- **Confidence:** High.

### 4. UK ED clinician severity

- **minor.** Fails safe in acute trauma resuscitation; trained UK ED clinicians track GCS directly and use hospital e-obs charts for formal NEWS2 escalation. The main risk is modest over-scoring of known chronic cognitive impairment in the exported note.
- **Confidence:** High.

### 5. Smallest correct wording change

Without redesigning the observation table, label the proxy visibly beside the table header (`index.html:701`) and in the generated note (`script.js:1283`) so the clinician knows how consciousness was scored:

> Table note / output label: `NEWS2 (Scale 1; consciousness estimated from GCS <15 — verify ACVPU/new confusion if chronic baseline <15)`

Sources: [RCP NEWS2 Chart 1](https://www.rcp.ac.uk/media/alxev00t/news2-chart-1_the-news-scoring-system_0_0.pdf); [RCP NEWS2 Additional Implementation Guidance, §2](https://www.rcp.ac.uk/media/umzn4ntq/news2_additional-guidance-002-_0.pdf).

- **Confidence:** High.

---

## C04: Unlabelled Scale 1 can understate NEWS2 by three points

### 1. Code verification

- **Files checked:** `index.html:696–701`; `script.js:86,107–112,138–149,770–776,1281–1283` (shifted from `71–73,89–94,120–131,722–726,1193–1194`).
- **Assessment:** The code matches what `C04` claims. `script.js:107–112` hardcodes SpO2 Scale 1 (`<=91` = 3, `<=93` = 2, `<=95` = 1, `>=96` = 0) and `script.js:138` adds 2 for supplemental oxygen. Scale 1 is mentioned only in a code comment (`script.js:86`), never in the table headers (`index.html:696–701`), the badge (`script.js:775`), or the generated note (`script.js:1283`). At SpO2 98% on oxygen with normal other observations, the app indeed outputs `2 Low`, whereas on Scale 2 the score is `5 Medium` (3 for SpO2 >=97% on O2 plus 2 for O2) — a 3-point understatement that crosses RCP's key threshold of 5.
- **Confidence:** High.

### 2. Source verification

- **RCP NEWS2 Chart 1 (2017)** ([RCP Chart 1](https://www.rcp.ac.uk/media/alxev00t/news2-chart-1_the-news-scoring-system_0_0.pdf)) — opened directly. Fully supports the arithmetic: Scale 2 scores SpO2 `≥97 on oxygen` as `3` plus `2` for oxygen = `5` (Medium), compared with `0 + 2 = 2` (Low) on Scale 1.
- **RCP NEWS2 Final Report / Executive Summary (December 2017), recommendations 25–28** ([RCP Final Report](https://www.rcp.ac.uk/media/a4ibkkbf/news2-final-report_0_0.pdf); [RCP Executive Summary](https://rcp.ac.uk/media/ctulqqbn/news2-executive-summary_0.pdf)) — opened directly. Supports the claim: Scale 2 is for patients with confirmed hypercapnic respiratory failure and a clinician-authorised 88–92% target (Recs 25–26); Scale 1 applies otherwise (Rec 27); and the unused scale should be `"clearly crossed out across the chart"` (Rec 28).
- **RCP NEWS2 Additional Implementation Guidance (March 2020), §5** ([RCP 2020 Guidance](https://www.rcp.ac.uk/media/umzn4ntq/news2_additional-guidance-002-_0.pdf)) — opened directly. Reaffirms that using Scale 2 on COPD history alone without confirmed hypercapnic respiratory failure is `"not in line with NEWS2 guidance"`.
- **Confidence:** High.

### 3. Verdict

- **CONFIRMED.** Unlike `C03`, this fails towards false reassurance (understating a Scale 2 patient's score by 3 points from Medium down to Low) and exports an unqualified `"NEWS2"` score into clinical documentation in direct breach of RCP's requirement to identify the oxygen scale unambiguously.
- **Confidence:** High.

### 4. UK ED clinician severity

- **important.** Not `urgent`, because formal ED deterioration tracking uses hospital e-obs/NEWS2 charts and trained clinicians see `SpO2 98% (O2)` and blood gas pCO2 alongside the score. However, older trauma patients with hypercapnic respiratory failure are common in UK EDs, so silently printing `"NEWS2: 2 - Low"` without `"Scale 1"` is a substantive clinical documentation error.
- **Confidence:** High.

### 5. Smallest correct wording change

Label the column (`index.html:701`), badge/table caption, and generated note (`script.js:1283`) explicitly as Scale 1, with a short caveat:

> Column header: `NEWS2 (Scale 1)`
> Table caption: `NEWS2 is calculated on SpO2 Scale 1 only — do not use for patients with clinician-authorised Scale 2 (target 88–92%, confirmed hypercapnic respiratory failure).`
> Note output: `NEWS2 (Scale 1): <total> - <band>`

Sources: [RCP NEWS2 Chart 1](https://www.rcp.ac.uk/media/alxev00t/news2-chart-1_the-news-scoring-system_0_0.pdf); [RCP NEWS2 Final Report, Recs 25–28](https://www.rcp.ac.uk/media/a4ibkkbf/news2-final-report_0_0.pdf); [RCP NEWS2 Additional Implementation Guidance, §5](https://www.rcp.ac.uk/media/umzn4ntq/news2_additional-guidance-002-_0.pdf).

- **Confidence:** High.

---

## C05: Serial head-injury observations discard GCS components

### 1. Code verification

- **Files checked:** `index.html:546–576,686–705`; `script.js:794–795,836–854,1254–1260,1278–1286` (shifted from `742–743,775–789,1169–1172,1191–1192`).
- **Assessment:** The code matches what `C05` claims. Primary survey Disability captures E, V, and M (including `NT`) and outputs `GCS 15 (E4 V5 M6)` (missing `/15`, `script.js:1257`). In `Serial Observations` (`index.html:686–705`), `firstObsFromPrimarySurvey()` copies only `gcsTotal(p.disability)` (`script.js:838,848`), discarding E/V/M (and dropping GCS to blank if any component is `NT`). Each serial row renders GCS as `<input type="number">` (`script.js:794`, preventing `NT` or E/V/M entry) and Pupils as a single text box (`placeholder="L/R"`, `script.js:795`), with no limb-movement field. The note prints `GCS 15` (`script.js:1279`) without `/15` or components.
- **Confidence:** High.

### 2. Source verification

- **NICE NG232 (2023), recommendations 1.3.1–1.3.3, 1.4.16, 1.9.10, 1.9.13** ([NICE NG232](https://www.nice.org.uk/guidance/ng232/chapter/Recommendations)) — opened directly.
  - 1.3.1–1.3.3 directly support the GCS claim: monitoring and exchange of information must be based on the three separate E/V/M responses; total GCS must be given `"as a score out of 15"`; and individual components must `"always accompany the total score"` in all communications and every patient record. 1.4.16 and 1.9.13 stress paying greater attention to motor score deterioration, which a sum-only total can mask.
  - 1.9.10 specifies GCS, pupil size and reactivity, limb movements, and vital signs specifically `"For people admitted for head injury observation"` — a narrower context than a resuscitation-bay summary table.
- **Glasgow Coma Scale FAQ** ([GCS FAQ](https://www.glasgowcomascale.org/faq/)) — opened directly. Supports the claim: states the `"three responses of the Scale should always be described"` rather than the sum score alone, and advises recording `NT` rather than a number when untestable.
- **Confidence:** High.

### 3. Verdict

- **REAL BUT OVERSTATED (lower severity: medium/important).** Discarding E/V/M components (and blocking `NT` and `/15`) in serial observations is a real breach of NICE NG232 1.3.1–1.3.3 that can hide a motor drop in handover notes. However, `C05` overstates the severity by judging a general trauma-bay `"Serial Observations"` summary table against formal inpatient head-injury observation chart requirements (NG232 1.9.10); the primary survey already records E/V/M, and UK EDs use dedicated hospital neurological observation charts for head-injury monitoring.
- **Confidence:** High.

### 4. UK ED clinician severity

- **important.** Losing E/V/M components in serial trauma-bay notes can obscure neurological trend during handover, though trained clinicians document formal head-injury neuro-obs on the trust's dedicated neuro-obs chart/EPR rather than relying on this summary table alone.
- **Confidence:** High.

### 5. Smallest correct wording change

Add a clear scope note beneath the `Serial Observations` heading (`index.html:686`) and format totals out of 15 (`script.js:1257,1279`) until E/V/M columns are supported:

> Section note (`index.html:686`): `Summary vitals log only — not a head-injury neurological observation chart. Record full GCS components (E/V/M out of 15), bilateral pupil size/reactivity, and limb movements on the formal neuro-obs chart (NICE NG232).`
> Primary note (`script.js:1257`): `${gcsTot}/15 (E${d.gcsE} V${d.gcsV} M${d.gcsM})`

Sources: [NICE NG232, 1.3.1–1.3.3 and 1.9.10](https://www.nice.org.uk/guidance/ng232/chapter/Recommendations); [Glasgow Coma Scale FAQ](https://www.glasgowcomascale.org/faq/).

- **Confidence:** High.

---

## C06: Preverbal children have only adult GCS options

### 1. Code verification

- **Files checked:** `index.html:169–172,402,546–577`; `script.js:940–943,1088,1852–1853,2090–2111` (shifted from `874–877,1738–1740,1969–1989`).
- **Assessment:** The code matches what `C06` claims. Entering an infant/toddler age (e.g. `1` in `#age`, `index.html:171`) activates a blue `.child-notice` banner in Circulation (`index.html:402`: `"Under 16: adult HR, BP, RR and shock index alerts and NEWS2 are switched off. Use age-specific ranges."`), but no notice appears in Disability. The GCS radio buttons (`index.html:546–577`) remain strictly adult (`Orientated`, `Confused`, `Words`, `Sounds`, `Obeys`), and clicking Disability `"Set Normal"` (`script.js:2090–2111`) unconditionally populates `E4 V5 M6` (`GCS 15`) with no age check or prompt.
- **Confidence:** High.

### 2. Source verification

- **NICE NG232 (2023), recommendations 1.3.4, 1.5.10, 1.8.12, 1.10.4** ([NICE NG232](https://www.nice.org.uk/guidance/ng232/chapter/Recommendations)) — opened directly. Supports the claim: 1.3.4 states the paediatric GCS should `"include a 'grimace' alternative to the verbal score"` for preverbal children; 1.8.12 and 1.10.4 require the paediatric modification for preverbal and non-verbal children; and 1.5.10 uses paediatric GCS < 15 (under 1 year) as an immediate 1-hour CT head criterion.
- **RCUK 2025 Paediatric Life Support** ([RCUK 2025 PLS](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/paediatric-basic-life-support-guidelines)) — opened directly. Under Disability, specifies assessing conscious level with AVPU or the paediatric GCS.
- **Glasgow Coma Scale FAQ** ([GCS FAQ](https://www.glasgowcomascale.org/faq/)) — opened directly. Confirms standard adult descriptors (`Orientated`, `Obeys`) apply without modification only above 5 years of age, and that `NT` denotes untestable components (such as intubation), not age-inappropriate wording.
- **Confidence:** High.

### 3. Verdict

- **REAL BUT OVERSTATED (lower severity: medium/important).** The absence of paediatric GCS options and an under-16/preverbal warning in Disability — especially when Circulation already shows an under-16 banner and `"Set Normal"` silently records `E4 V5 M6` for an infant — is a real clinical usability and documentation gap. However, rating it `high` overstates bedside risk for trained UK ED clinicians, who know adult verbal descriptors do not apply to preverbal children and can use AVPU (present immediately above GCS) or age-appropriate charts.
- **Confidence:** High.

### 4. UK ED clinician severity

- **important.** Unlikely to mislead a trained clinician's actual assessment of a toddler, but silently writing `GCS 15 (E4 V5 M6)` via `"Set Normal"` without labelling the adult scale creates inaccurate paediatric documentation in a setting where infant GCS < 15 is a CT head threshold (NICE NG232 1.5.10).
- **Confidence:** High.

### 5. Smallest correct wording change

Add a matching `.child-notice` banner in Disability (`index.html`, above line 538) and clarify the adult scale label until a paediatric grimace scale is implemented:

> Disability `.child-notice`: `Adult GCS descriptors shown — for preverbal or young children, assess using the paediatric GCS (including grimace alternative) and document age-appropriate findings rather than using Set Normal (NICE NG232).`

Sources: [NICE NG232, 1.3.4 and 1.5.10](https://www.nice.org.uk/guidance/ng232/chapter/Recommendations); [RCUK 2025 Paediatric Life Support](https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/paediatric-basic-life-support-guidelines); [Glasgow Coma Scale FAQ](https://www.glasgowcomascale.org/faq/).

- **Confidence:** High.
