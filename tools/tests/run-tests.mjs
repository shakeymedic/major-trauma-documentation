// Browser regression tests for the Major Trauma Tool.
// Usage (from the tools folder):  npm install && npm test
// Serves the site locally, runs each check in headless Chromium, and exits non-zero on any failure.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { buildTailwindCss } from '../build-standalone.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json' };

const server = createServer(async (req, res) => {
    try {
        const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
        const body = await readFile(join(ROOT, path === '/' ? 'index.html' : path));
        res.writeHead(200, { 'Content-Type': TYPES[extname(path)] || 'application/octet-stream' });
        res.end(body);
    } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, r));
const BASE = `http://localhost:${server.address().port}`;
const TAILWIND = buildTailwindCss();

const browser = await chromium.launch();
let failures = 0, passes = 0;

async function newPage(file = 'index.html') {
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'], serviceWorkers: 'block' });
    const page = await ctx.newPage();
    page.errors = [];
    page.dialogs = [];
    page.dialogAnswer = true;
    page.on('pageerror', e => page.errors.push(e.message));
    page.on('dialog', d => { page.dialogs.push(d.message()); page.dialogAnswer ? d.accept() : d.dismiss(); });
    // Serve Tailwind locally instead of the CDN; block other external requests so tests run offline
    await page.route('**/*', route => {
        const url = route.request().url();
        if (url.startsWith('https://cdn.tailwindcss.com')) {
            return route.fulfill({ contentType: 'application/javascript', body: `(function(){var s=document.createElement('style');s.textContent=${JSON.stringify(TAILWIND)};document.head.appendChild(s);})();` });
        }
        return url.startsWith(BASE) ? route.continue() : route.abort();
    });
    await page.goto(`${BASE}/${file}`);
    await page.waitForSelector('#initialNoteOutput b');
    return page;
}
const initial = page => page.$eval('#initialNoteOutput', el => el.innerText);
const secondary = page => page.$eval('#secondaryNoteOutput', el => el.innerText);
const lineOf = async (page, re) => (await initial(page)).split('\n').filter(l => re.test(l)).join(' // ');
async function reloadAndContinue(page) {
    await page.reload();
    await page.waitForSelector('#initialNoteOutput b');
    if (await page.isVisible('#resume-modal')) await page.click('#btnResumeContinue');
}

async function test(name, fn) {
    let page;
    try {
        page = await newPage();
        await fn(page);
        if (page.errors.length) throw new Error('Page errors: ' + page.errors.join('; '));
        passes++; console.log(`  ✓ ${name}`);
    } catch (e) {
        failures++; console.log(`  ✗ ${name}\n      ${e.message.split('\n').join('\n      ')}`);
    } finally { if (page) await page.context().close(); }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }
function includes(haystack, needle, msg) { assert(haystack.includes(needle), `${msg}\n      expected to contain: ${needle}\n      got: ${haystack}`); }
function excludes(haystack, needle, msg) { assert(!haystack.includes(needle), `${msg}\n      expected NOT to contain: ${needle}\n      got: ${haystack}`); }

console.log('Major Trauma Tool — browser tests');

await test('blank form documents nothing as normal', async page => {
    const i = await initial(page), s = await secondary(page);
    for (const bad of ['NKDA', 'Air entry equal', 'No chest wall injury', 'No concerning findings', 'GCS 15', 'AVPU Alert', 'Airway: Patent']) excludes(i, bad, 'initial note fabricates a finding');
    for (const bad of ['Normocephalic', 'PERLA', 'Pow 5/5', 'Intact']) excludes(s, bad, 'secondary note fabricates a finding');
    includes(i, 'Airway: Not assessed', 'airway');
    includes(i, 'Chest Findings: Not assessed', 'breathing findings');
    includes(i, 'Injury/Bleeding Screen: Not assessed', 'circulation screen');
    includes(i, 'AVPU Not assessed | GCS Not assessed', 'disability');
    includes(i, 'A: Not recorded', 'allergies');
    includes(s, 'Head: Not assessed', 'secondary survey');
    includes(s, 'Neurological Examination: Not assessed', 'neuro exam');
    excludes(i, 'VBG:', 'empty gas line should be omitted');
});

await test('partially assessed findings list the rest as not assessed', async page => {
    await page.click('#breathing_findings .lr-btn[data-f="Flail Segment"][data-s="L"]');
    await page.click('#breathing_findings .lr-btn[data-f="Crepitus"][data-s="None"]');
    const b = await lineOf(page, /Chest Findings/);
    includes(b, 'Chest Findings: Flail Segment (L)', 'positive finding');
    includes(b, 'No crepitus', 'explicit negative');
    includes(b, 'Not assessed: chest wall injury', 'unassessed listed');
    excludes(b, 'Air entry equal', 'no automatic air-entry statement');
});

await test('GCS: incomplete components are flagged, not totalled', async page => {
    await page.click('input[name="disability_gcsE"][value="3"] + div');
    includes(await lineOf(page, /Disability/), 'GCS incomplete (E3 V- M-)', 'partial GCS');
    await page.click('input[name="disability_gcsV"][value="4"] + div');
    await page.click('input[name="disability_gcsM"][value="6"] + div');
    includes(await lineOf(page, /Disability/), 'GCS 13/15 (E3 V4 M6)', 'full GCS');
});

await test('secondary survey: Normal must be chosen explicitly per area', async page => {
    await page.click('.ss-normal-btn[data-area="head"]');
    includes(await secondary(page), 'Head: Normocephalic', 'head marked normal');
    includes(await secondary(page), 'Face: Not assessed', 'face untouched');
    await page.click('.tag-checkbox[data-area="head"][value="Laceration"] + span');
    const s = await secondary(page);
    includes(s, 'Head: Laceration.', 'abnormal tag replaces normal');
    excludes(s, 'Normocephalic', 'normal removed when abnormal tag added');
    await page.click('#btnSsRemainingNormal');
    includes(await secondary(page), 'Face: No bony tenderness', 'remaining areas marked normal');
    includes(await secondary(page), 'Head: Laceration.', 'abnormal area left alone');
});

await test('neuro exam: Set All Normal and individual values', async page => {
    await page.selectOption('#neuro_plr', '3/5');
    includes(await secondary(page), 'R (Pow 3/5, Sen not assessed)', 'single value recorded');
    await page.click('#btnNeuroNormal');
    assert(page.dialogs.length === 1, 'should confirm before overwriting abnormal 3/5');
    includes(await secondary(page), 'Lower Limbs: L (Pow 5/5, Sen Intact) | R (Pow 5/5, Sen Intact)', 'all normal');
});

await test('NKDA only when chosen; real allergies shown in red', async page => {
    await page.click('#btnNKDA');
    includes(await lineOf(page, /AMPLE/), 'A: NKDA', 'NKDA button');
    await page.fill('#history_a', 'Penicillin');
    const style = await page.$eval('#initialNoteOutput', el => [...el.querySelectorAll('span')].find(s => s.textContent.includes('Penicillin')).getAttribute('style'));
    includes(style, 'color:#dc2626', 'allergy highlighted');
});

await test('free text is escaped (no swallowed "<" text, quotes survive re-render)', async page => {
    await page.fill('#airway_notes', 'Blood in airway <L side suctioned> & cleared');
    includes(await lineOf(page, /Airway:/), 'Blood in airway <L side suctioned> & cleared', 'text with < preserved');
    await page.click('#btnAddLine');
    await page.fill('#linesContainer input[type=text]', 'L 14" cannula');
    await page.dispatchEvent('#linesContainer input[type=text]', 'change');
    await page.click('#btnAddLine');
    assert(await page.$eval('#linesContainer input[type=text]', i => i.value) === 'L 14" cannula', 'quote in line detail truncated');
    await page.fill('#customSpecInput', '<img src=x onerror=alert(1)>');
    await page.click('#btnAddSpec');
    includes(await lineOf(page, /Specialties/), '<img src=x onerror=alert(1)>', 'specialty name shown literally');
});

await test('Set Normal never deletes treatments, oxygen, interventions or glucose', async page => {
    await page.click('[data-target="breathing_treatment_btns"]');
    await page.click('#breathing_treatment_btns [data-tx="Surgical chest drain inserted"]');
    await page.click('input[name="breathing_o2"][value="O2"] + div');
    await page.fill('#breathing_fio2', '15L NRB');
    await page.click('#btnNormalBreathing');
    let n = await initial(page);
    includes(n, 'Surgical chest drain inserted', 'breathing treatment kept');
    includes(n, 'Oxygen 15L NRB', 'oxygen kept');

    await page.click('[data-target="circ_treatment_btns"]');
    await page.click('#circ_treatment_btns [data-tx="Red Cells"]');
    await page.click('[data-text*="Binder"]');
    await page.check('input[name="txaGiven"][value="1g"]');
    await page.fill('#circ_notes', 'Pulses present');
    await page.click('#btnNormalCirc');
    n = await initial(page);
    includes(n, 'Red Cells', 'circulation treatment kept');
    includes(n, 'Pelvic Binder', 'binder kept');
    includes(n, 'TXA Given: 1g', 'TXA kept');
    includes(n, 'Pulses present', 'existing circulation notes kept');
    includes(n, 'No external bleeding', 'canned text appended');

    await page.fill('#disability_glucose', '2.9');
    await page.click('[data-target="disability_treatment_btns"]');
    await page.click('#disability_treatment_btns [data-tx="Mannitol"]');
    await page.check('#cspine_collar');
    await page.click('#btnNormalDisability');
    await page.click('#btnNormalAirway');
    n = await initial(page);
    includes(n, '2.9 mmol/L', 'glucose kept');
    includes(n, 'Mannitol', 'disability treatment kept');
    includes(n, 'C-Spine: Collar', 'collar kept');
    includes(n, 'Airway: Patent. No adjuncts.', 'normal airway wording (no "maintained with adjuncts")');
    includes(n, 'GCS 15/15 (E4 V5 M6)', 'normal disability');
});

await test('Set Normal asks before overwriting positive findings', async page => {
    await page.click('#circ_body_findings .lr-btn[data-f="Legs"][data-s="R"]');
    page.dialogAnswer = false;
    await page.click('#btnNormalCirc');
    assert(page.dialogs.length === 1, 'no confirmation shown');
    includes(await initial(page), 'Legs (R)', 'finding kept after cancelling');
});

await test('"None" adjunct can be deselected', async page => {
    await page.click('[data-adj="None"]');
    includes(await lineOf(page, /Airway:/), 'No adjuncts', 'None selected');
    await page.click('[data-adj="None"]');
    excludes(await lineOf(page, /Airway:/), 'No adjuncts', 'None deselected');
});

await test('Copy on the Initial note gives feedback on the Initial button', async page => {
    await page.click('#copyInitial');
    await page.waitForTimeout(100);
    includes(await page.textContent('#copyInitial'), 'Copied', 'initial button feedback');
    excludes(await page.textContent('#copySecondary'), 'Copied', 'secondary button untouched');
});

await test('arrival time can be edited without being reset to now', async page => {
    await page.click('#btn-arrival-now');
    await page.fill('#arrival_time', '10:00');
    await page.click('#arrival_time');
    includes(await lineOf(page, /Arrival/), 'Patient Arrival Time: 10:00', 'edited arrival kept after clicking the field');
});

const timeField = sel => `${sel} + input`;
await test('stamped times: one tap records, then only an edit can change the time', async page => {
    const tq = '.time-btn[data-for="Tourniquet"]';
    await page.click('.time-btn[data-for="KTD"]');
    assert(/^\d\d:\d\d$/.test(await page.inputValue(timeField('.time-btn[data-for="KTD"]'))), 'time not shown after time-button click');
    await page.click('[data-text*="Tourniquet"]');
    assert(!(await page.isVisible(tq)), 'Now button still there to overwrite the time');
    await page.fill(timeField(tq), '09:15');
    includes(await lineOf(page, /Interventions/), 'Tourniquet (@ 09:15)', 'edited time');
    await reloadAndContinue(page);
    assert(await page.inputValue(timeField(tq)) === '09:15', 'edited time not restored');
    await page.click('[data-text*="Tourniquet"]');
    assert(await page.isVisible(tq), 'Now button not back after deactivating');
    for (const [btn, re] of [['#btn-ecg-now', /ECG:/], ['button[data-checkpoint="primary"]', /Review \(Primary\)/]]) {
        await page.click(btn);
        await page.fill(timeField(btn), '08:05');
        includes(await lineOf(page, re), '08:05', `${btn} edited time in note`);
    }
});

await test('TXA: time without a dose is documented, a cancelled dose leaves no time behind', async page => {
    await page.click('#btn-txa-now');
    includes(await lineOf(page, /TXA Given/), 'dose not recorded', 'TXA time alone');
    await page.fill(timeField('#btn-txa-now'), '01:23');
    await page.check('input[name="txaGiven"][value="None"]');
    excludes(await initial(page), 'TXA Given', 'cancelled TXA');
    await page.check('input[name="txaGiven"][value="1g"]');
    excludes(await lineOf(page, /TXA Given/), '01:23', 'old time reused');
    await page.check('input[name="txaGiven"][value="Other dose"]');
    await page.fill('#txa_other', '450mg');
    includes(await lineOf(page, /TXA Given/), '450mg', 'other dose');
    await reloadAndContinue(page);
    includes(await lineOf(page, /TXA Given/), '450mg', 'other dose after reload');
    assert(await page.inputValue('#txa_other') === '450mg' && await page.isVisible('#txa_other'), 'other dose field not restored');
});

await test('TXA notices: given pre-hospital, and more than 3 hours after injury', async page => {
    assert(!(await page.isVisible('#txa_notice')), 'notice on a blank form');
    const ago = mins => new Date(Date.now() - mins * 60000).toTimeString().slice(0, 5);
    await page.fill('#timeOfIncident', ago(170));
    assert(!(await page.isVisible('#txa_notice')), 'late notice inside 3 hours');
    await page.fill('#timeOfIncident', ago(200));
    includes(await page.textContent('#txa_notice'), 'More than 3 hours', 'late notice');
    await page.click('.drug-btn[data-d="TXA"]');
    includes(await page.textContent('#txa_notice'), 'already recorded pre-hospital', 'pre-hospital notice');
});

await test('NEWS2 and adult alerts are not used under 16; NEWS2 not used in pregnancy', async page => {
    await page.fill('#circ_hr', '140');
    await page.fill('#circ_bp', '85/50');
    await page.fill('#breathing_rr', '30');
    await page.click('#btnAddObs');
    assert(await page.isVisible('#hr_alert') && await page.isVisible('#bp_alert'), 'adult alerts missing');
    includes(await lineOf(page, /RR 30 \| SpO2/), 'NEWS2 (Scale 1):', 'adult NEWS2');
    await page.fill('#age', '3');
    for (const id of ['hr', 'bp', 'rr']) assert(!(await page.isVisible(`#${id}_alert`)), `${id} adult alert shown for a child`);
    assert(await page.isVisible('.child-notice'), 'no explanation shown');
    includes(await page.textContent('#news2_cell_0'), 'under 16', 'table');
    includes(await initial(page), 'NEWS2 not calculated (under 16)', 'note');
    await page.fill('#age', '30');
    await page.selectOption('#pregnancy', 'Pregnant');
    excludes(await initial(page), 'NEWS2 (Scale 1)', 'pregnant');
    assert(await page.isVisible('#hr_alert'), 'adult alert lost in pregnancy');
});

await test('a systolic-only BP still raises the alert and shock index', async page => {
    await page.fill('#circ_hr', '130');
    await page.fill('#circ_bp', '70');
    assert(await page.isVisible('#bp_alert'), 'no hypotension alert');
    includes(await lineOf(page, /Circulation:/), 'SI: 1.86', 'shock index');
    excludes(await lineOf(page, /Circulation:/), 'MAP', 'MAP without a diastolic');
});

await test('blood products stay in the note if MHP is unticked', async page => {
    await page.check('#mhp_activated');
    await page.click('.blood-btn[data-product="rbc"]');
    await page.uncheck('#mhp_activated');
    includes(await initial(page), 'RBC x1', 'blood given');
});

await test('observation rows never invent oxygen status or fresh measurements', async page => {
    await page.click('#btnAddObs');
    includes(await lineOf(page, /^\[/), 'O2 status not recorded', 'oxygen');
    await page.fill('#obsBody tr:nth-child(1) td:nth-child(2) input', '88');
    await page.keyboard.press('Tab');
    await page.click('#btnCopyLastObs');
    includes((await initial(page)), 'not confirmed as re-measured', 'copied row');
    await page.click('.confirm-obs-btn');
    excludes((await initial(page)), 'not confirmed as re-measured', 'confirmed row');
});

await test('GCS: not testable components are documented without a total', async page => {
    for (const [k, v] of [['E', '4'], ['V', 'NT'], ['M', '6']]) await page.click(`label:has(input[name="disability_gcs${k}"][value="${v}"])`);
    includes(await lineOf(page, /Disability:/), 'E4 VNT M6 (NT = not testable, so no total)', 'GCS');
    const before = await lineOf(page, /Disability:/);
    await reloadAndContinue(page);
    assert(await lineOf(page, /Disability:/) === before, 'NT lost on reload');
});

await test('tapping a selected option again clears it', async page => {
    const tap = v => page.click(`label:has(input[name="airwayStatus"][value="${v}"])`);
    await tap('Compromised'); await tap('Patent');
    includes(await initial(page), 'Airway: Patent', 'changing');
    await tap('Patent');
    includes(await initial(page), 'Airway: Not assessed', 'clearing');
    await page.click('.disp-btn[data-val="Mortuary"]'); await page.click('.disp-btn[data-val="Mortuary"]');
    excludes(await secondary(page), 'Disposition', 'disposition');
});

await test('normal statements never contradict a recorded injury', async page => {
    await page.click('#btnNormalCirc');
    await page.click('#circ_body_findings .lr-btn[data-f="Abdomen"][data-s="Both"]');
    excludes(await initial(page), 'abdomen SNT', 'primary note');
    await page.click('#btnSsRemainingNormal');
    includes(await secondary(page), 'Abdomen: Not assessed', 'injured area marked normal');
    includes(await secondary(page), 'Head: Normocephalic', 'uninjured area');
    includes(page.dialogs.join(' '), 'Left out', 'explanation');
});

await test('"None Given" can be undone', async page => {
    await page.click('[data-target="circ_treatment_btns"]');
    await page.click('#circ_treatment_btns .treat-btn[data-tx="Calcium"]');
    await page.click('#circ_treatment_btns .treat-btn-none');
    excludes(await initial(page), 'Calcium', 'not cleared');
    await page.click('#undo-toast-btn');
    includes(await initial(page), 'Calcium', 'not restored');
    assert(await page.inputValue('#circ_treatmentGivenFree') === '', '"None" left behind');
});

await test('typed log roll findings reach the note', async page => {
    await page.fill('#logroll_findings', 'T7 step');
    includes(await secondary(page), 'T7 step', 'log roll');
});

await test('a recent record offers Continue first and confirms before deleting', async page => {
    await page.fill('#age', '45');
    await page.reload();
    await page.waitForSelector('#initialNoteOutput b');
    assert(await page.evaluate(() => document.activeElement.id) === 'btnResumeContinue', 'Continue is not the default');
    page.dialogAnswer = false;
    await page.click('#btnResumeNew');
    assert(await page.evaluate(() => JSON.parse(localStorage.getItem('wmebem_trauma_data')).atmist.age) === '45', 'record deleted without confirmation');
});

await test('a second tab warns the first', async page => {
    const other = await page.context().newPage();
    await other.goto(`${BASE}/index.html`);
    await other.fill('#age', '60');
    await page.waitForSelector('#other-tab-banner', { state: 'visible' });
});

await test('plain copy has ordinary letters only', async page => {
    await page.click('#copyInitialPlain');
    await page.waitForFunction(() => document.querySelector('#copyInitialPlain').textContent.includes('Copied'));
    includes(await page.evaluate(() => navigator.clipboard.readText()), 'PRIMARY SURVEY', 'plain text');
});

await test('everything the page needs is stored for offline use at install', async page => {
    const sw = await readFile(join(ROOT, 'sw.js'), 'utf8');
    const local = await page.evaluate(() => [...document.querySelectorAll('link[rel="stylesheet"], script[src], link[rel="manifest"]')].map(e => e.getAttribute('href') || e.getAttribute('src')).filter(u => !/^https?:/.test(u)));
    for (const f of local) includes(sw, `'./${f}'`, 'missing from the offline list');
});

await test('serial obs: empty row has no NEWS2, Tab keeps focus, single-3 is Low-medium', async page => {
    await page.click('#btnAddObs');
    await page.click('#btnAddObs');
    includes(await page.textContent('#news2_cell_1'), '\u2014', 'empty row scored');
    await page.click('#obsBody tr:nth-child(2) td:nth-child(2) input');
    await page.keyboard.type('95');
    await page.keyboard.press('Tab');
    assert(await page.evaluate(() => !!document.activeElement.closest('#obsBody')), 'focus lost after Tab');
    await page.keyboard.type('120/80');
    await page.keyboard.press('Tab');
    await page.keyboard.type('7'); // RR 7 scores 3 on its own
    await page.keyboard.press('Tab');
    includes(await page.textContent('#news2_cell_1'), 'Low-medium', 'single-parameter 3 band');
});

await test('observation boxes show the whole value on a phone', async page => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.fill('#circ_hr', '130'); await page.fill('#circ_bp', '185/110'); await page.fill('#exposure_temp', '36.5');
    await page.click('#btnAddObs');
    const cut = await page.$$eval('#obsBody input:not([type="time"])', els => els.filter(e => e.value && e.scrollWidth > e.clientWidth).map(e => e.value));
    assert(cut.length === 0, `values cut off: ${cut}`);
    const w = await page.$eval('#obsBody td:nth-child(2) input', e => e.getBoundingClientRect().width);
    assert(w >= 50, `heart rate box too narrow: ${w}px`);
});

await test('MAP/SI display clears when BP is cleared', async page => {
    await page.fill('#circ_bp', '120/80');
    assert(await page.isVisible('#calc_results'), 'MAP not shown');
    await page.fill('#circ_bp', '');
    assert(!(await page.isVisible('#calc_results')), 'stale MAP still shown');
});

await test('elapsed times: before arrival and across midnight', async page => {
    await page.evaluate(() => {
        const d = JSON.parse(localStorage.getItem('wmebem_trauma_data'));
        d.arrival.time = '23:50'; d.circulation.txa = '1g'; d.circulation.txaTime = '00:10';
        d.circulation.binder = true; d.circulation.binderTime = '23:30';
        localStorage.setItem('wmebem_trauma_data', JSON.stringify(d));
    });
    await reloadAndContinue(page);
    includes(await lineOf(page, /TXA/), '00:10 (+20min)', 'midnight crossover');
    includes(await lineOf(page, /Interventions/), '23:30 (20min before arrival)', 'event before arrival');
});

await test('manual edits to a note are kept and survive reload until discarded', async page => {
    await page.click('#initialNoteOutput');
    await page.keyboard.press('End');
    await page.keyboard.type(' MANUAL EDIT');
    await page.fill('#circ_hr', '88');
    includes(await initial(page), 'MANUAL EDIT', 'manual edit overwritten by form change');
    assert(await page.isVisible('#initialNoteEditedBanner'), 'edited banner not shown');
    await reloadAndContinue(page);
    includes(await initial(page), 'MANUAL EDIT', 'manual edit lost on reload');
    await page.click('#initialNoteEditedBanner .regen-btn');
    excludes(await initial(page), 'MANUAL EDIT', 'regenerate did not discard edit');
    includes(await lineOf(page, /Circulation:/), 'HR 88', 'regenerated note has form data');
});

await test('saved record prompts continue / new patient', async page => {
    assert(!(await page.isVisible('#resume-modal')), 'prompt shown for a blank record');
    await page.fill('#age', '45');
    await page.reload();
    await page.waitForSelector('#initialNoteOutput b');
    assert(await page.isVisible('#resume-modal'), 'no prompt for saved record');
    includes(await page.textContent('#resume-summary'), 'Age 45', 'summary');
    await page.click('#btnResumeNew');
    await page.waitForSelector('#initialNoteOutput b');
    assert(!(await page.isVisible('#resume-modal')), 'prompt shown after starting new');
    includes(await lineOf(page, /Age:/), 'Age: Not recorded', 'record not cleared');
});

await test('pre-hospital drugs are not stamped with the ED tap time', async page => {
    await page.click('.drug-btn[data-d="Morphine"]');
    const l = await lineOf(page, /Pre-Hosp Medications/);
    assert(/Morphine$/.test(l.trim()), `unexpected time on pre-hospital drug: ${l}`);
});

await test('full record round-trips through save/reload unchanged', async page => {
    await page.click('#btn-arrival-now');
    await page.fill('#paramedicHandover', 'Line one\nLine two');
    await page.click('.ph-btn[data-t="Pelvic Binder"]');
    await page.click('[data-adj="NPA"]');
    await page.fill('#breathing_rr', '28');
    await page.click('#breathing_findings .lr-btn[data-f="Flail Segment"][data-s="L"]');
    await page.fill('#circ_bp', '85/50');
    await page.check('#mhp_activated');
    await page.click('.blood-btn[data-product="rbc"]');
    await page.click('#btnNormalDisability');
    await page.click('#btnAddObs');
    await page.click('.ss-normal-btn[data-area="face"]');
    await page.selectOption('#neuro_plr', '3/5');
    await page.fill('#problemList', '1. Flail chest\n2. Open tib');
    const strip = t => t.replace(/Note generated: [^)]*/, '');
    const [i1, s1] = [strip(await initial(page)), strip(await secondary(page))];
    await reloadAndContinue(page);
    assert(strip(await initial(page)) === i1, 'initial note changed after reload');
    assert(strip(await secondary(page)) === s1, 'secondary note changed after reload');
    assert(await page.$eval('.ss-normal-btn[data-area="face"]', b => b.classList.contains('active')), 'Normal button state not restored');
});

await test('print shows only the notes', async page => {
    await page.emulateMedia({ media: 'print' });
    for (const sel of ['#sec-arrival', '#sec-breathing', '#sec-exposure', '#problemList', '#definitivePlan']) {
        assert(!(await page.isVisible(sel)), `${sel} printed`);
    }
    assert(await page.isVisible('#initialNoteOutput'), 'initial note not printed');
    assert(await page.isVisible('#secondaryNoteOutput'), 'secondary note not printed');
});

await test('standalone file is built from the current source', async page => {
    const sa = await newPage('majortrauma-standalone.html');
    try {
        includes(await sa.textContent('h1'), 'v3.5', 'standalone version');
        includes(await initial(sa), 'Airway: Not assessed', 'standalone uses current script');
        assert(sa.errors.length === 0, 'standalone errors: ' + sa.errors.join('; '));
    } finally { await sa.context().close(); }
});

// --- Faults from docs/perplexity-review-astra.md (the finding id is in each test name) ---
const STORE = 'wmebem_trauma_data';
const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), STORE);
const clipboard = page => page.evaluate(() => navigator.clipboard.readText());
const obsInput = (row, col) => `#obsBody tr:nth-child(${row}) td:nth-child(${col}) input`;
async function clearNote(page, sel) {
    await page.click(sel);
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Delete');
}

await test('B01: both copy buttons keep the line breaks typed into a note', async page => {
    await clearNote(page, '#initialNoteOutput');
    await page.keyboard.type('Dose 1');
    await page.keyboard.press('Enter');
    await page.keyboard.type('2 units');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await page.keyboard.type('After a gap');
    for (const id of ['copyInitialPlain', 'copyInitial']) {
        await page.evaluate(() => navigator.clipboard.writeText('old'));
        await page.click(`#${id}`);
        await page.waitForFunction(i => document.getElementById(i).textContent.includes('Copied'), id);
        // Rich copy writes bold text with bold Unicode characters; NFKC turns them back into ordinary letters
        const text = (await clipboard(page)).replace(/\r\n/g, '\n').normalize('NFKC');
        assert(text === 'Dose 1\n2 units\n\nAfter a gap', `${id} copied: ${JSON.stringify(text)}`);
    }
    await page.evaluate(() => { document.getElementById('initialNoteOutput').innerHTML = '<ul><li>One</li><li>2</li></ul><table><tbody><tr><td>3</td><td>4</td></tr><tr><td>5</td></tr></tbody></table>'; });
    await page.waitForFunction(() => !document.getElementById('copyInitialPlain').textContent.includes('Copied'));
    await page.click('#copyInitialPlain');
    await page.waitForFunction(() => document.getElementById('copyInitialPlain').textContent.includes('Copied'));
    const lists = (await clipboard(page)).replace(/\r\n/g, '\n');
    assert(lists === 'One\n2\n3\t4\n5', `lists and tables: ${JSON.stringify(lists)}`);
});

await test('B02: an old tab cannot overwrite or delete the record of the next patient', async page => {
    await page.fill('#age', '1');
    const old = await page.context().newPage();
    old.on('dialog', d => d.accept());
    await old.goto(`${BASE}/index.html`);
    await old.click('#btnResumeContinue');
    await page.click('#resetData');
    await page.waitForFunction(() => document.getElementById('age') && document.getElementById('age').value === '');
    await page.fill('#age', '63');
    await old.fill('#problemList', 'From the old tab');
    const s = await saved(page);
    assert(s.atmist.age === '63' && s.problemList === '', `stored age ${s.atmist.age}, problem list "${s.problemList}"`);
    assert(await old.isVisible('#other-tab-banner') && await old.isVisible('#saveFailed'), 'old tab does not say it has stopped saving');
    includes(await secondary(old), 'From the old tab', 'unsaved work should stay on screen');
    await old.click('#resetData');
    await old.waitForSelector('#resume-modal', { state: 'visible' });
    assert((await saved(page)).atmist.age === '63', 'Reset in the old tab deleted the new record');
    await page.fill('#age', '64');
    assert((await saved(page)).atmist.age === '64', 'current tab stopped saving');
});

for (const panel of ['initial', 'secondary']) await test(`B03: a record holding only a hand-edited ${panel} note still prompts`, async page => {
    await page.click(`#${panel}NoteOutput`);
    await page.keyboard.type('OLD PATIENT');
    await page.reload();
    await page.waitForSelector('#resume-modal', { state: 'visible', timeout: 3000 });
});

await test('B04: opening or continuing an old record does not make it look recent', async page => {
    await page.fill('#age', '45');
    const old = new Date(Date.now() - 13 * 3600000).toISOString();
    await page.evaluate(([k, t]) => { const d = JSON.parse(localStorage.getItem(k)); d._savedAt = t; localStorage.setItem(k, JSON.stringify(d)); }, [STORE, old]);
    for (let i = 1; i <= 3; i++) {
        await page.reload();
        await page.waitForSelector('#resume-modal', { state: 'visible' });
        assert(await page.isVisible('#resume-old-warning'), `old-record warning missing on reload ${i}`);
        if (i === 2) await page.click('#btnResumeContinue');
    }
    await page.click('#btnResumeContinue');
    await page.fill('#age', '46');
    assert((await saved(page))._savedAt > old, 'a real edit should update the saved time');
});

await test('B05: a first row filled from the primary survey says so until confirmed', async page => {
    for (const btn of ['#btnAddObs', '#btnCopyLastObs']) {
        await page.fill('#circ_hr', '88');
        await page.click(btn);
        includes(await lineOf(page, /^\[/), 'Copied from primary survey, not confirmed as re-measured', btn);
        await page.click('.confirm-obs-btn');
        excludes(await lineOf(page, /^\[/), 'not confirmed', 'confirmed row');
        await page.click('#obsBody tr:nth-child(1) td:last-child button');
    }
    await page.fill('#circ_hr', '');
    await page.click('#btnAddObs');
    excludes(await lineOf(page, /^\[/), 'Copied', 'an empty row copies nothing');
});

await test('B06: trend arrows follow the change from the primary survey to the latest observation', async page => {
    await page.fill('#circ_hr', '80');
    await page.click('#btnAddObs');
    assert(await page.textContent('#hr_trend') === '', 'an unconfirmed copy is not a trend');
    await page.click('.confirm-obs-btn');
    await page.click('#btnAddObs');
    await page.fill(obsInput(1, 1), '10:00'); await page.fill(obsInput(2, 1), '11:00'); await page.fill(obsInput(2, 2), '140');
    await page.keyboard.press('Tab');
    includes(await page.textContent('#hr_trend'), '↑ 140', '80 then 140');
    includes(await page.getAttribute('#hr_trend', 'title'), '11:00', 'time of the latest observation');
    // A row added afterwards for an earlier time is not the latest
    await page.click('#btnAddObs');
    await page.fill(obsInput(3, 1), '10:30'); await page.fill(obsInput(3, 2), '60');
    await page.keyboard.press('Tab');
    includes(await page.textContent('#hr_trend'), '↑ 140', 'late entry of an earlier reading');
});

await test('B07: normal statements do not sit beside a neurological deficit, whichever comes first', async page => {
    await page.selectOption('#neuro_plr', '0/5');
    await page.click('#btnSsRemainingNormal');
    includes(await secondary(page), 'Limbs: Not assessed', 'deficit first');
    includes(await secondary(page), 'Hands: Full range', 'a leg deficit does not affect the hands');
    await page.selectOption('#neuro_plr', '5/5');
    await page.click('.ss-normal-btn[data-area="limbs"]');
    includes(await secondary(page), 'Limbs: No gross deformity', 'normal with full power');
    await page.selectOption('#neuro_sul', 'Absent');
    includes(await secondary(page), 'Limbs: Not assessed', 'deficit second');
    includes(await secondary(page), 'Hands: Not assessed', 'arm deficit second');
    page.dialogAnswer = false;
    await page.click('.ss-normal-btn[data-area="limbs"]');
    includes(await secondary(page), 'Limbs: Not assessed', 'Normal needs confirming beside a deficit');
});

await test('B07: a primary survey injury found later removes the normal statement for that area', async page => {
    await page.click('#btnSsRemainingNormal');
    await page.click('#circ_body_findings .lr-btn[data-f="Abdomen"][data-s="Both"]');
    await page.click('#breathing_findings .lr-btn[data-f="Flail Segment"][data-s="L"]');
    includes(await secondary(page), 'Abdomen: Not assessed', 'abdomen');
    includes(await secondary(page), 'Chest: Not assessed', 'chest');
    includes(await secondary(page), 'Head: Normocephalic', 'other areas kept');
});

await test('B07: free text beside Normal asks whether it adds to or replaces the normal findings', async page => {
    const type = async t => { await page.fill('#ss_abdo', t); await page.dispatchEvent('#ss_abdo', 'change'); };
    await page.click('.ss-normal-btn[data-area="abdo"]');
    await type('Old scar');
    assert(page.dialogs.length === 1, 'no question asked');
    includes(await secondary(page), 'No guarding. Old scar', 'kept both when confirmed');
    page.dialogAnswer = false;
    await type('Guarding');
    includes(await secondary(page), 'Abdomen: Guarding', 'text kept');
    excludes(await secondary(page), 'No guarding', 'normal removed');
    await page.click('.ss-normal-btn[data-area="abdo"]');
    excludes(await secondary(page), 'No guarding', 'Normal over existing text needs confirming');
});

await test('B08: None Noted asks before clearing an injury, names it and can be undone', async page => {
    for (const btn of ['#btnNoInjurySites', '#btnNormalCirc']) {
        page.dialogs.length = 0;
        await page.click('#circ_body_findings .lr-btn[data-f="Chest"][data-s="L"]');
        page.dialogAnswer = false;
        await page.click(btn);
        includes(page.dialogs.join(), 'Chest (L)', `${btn} question`);
        includes(await initial(page), 'Injury/Bleeding Screen: Chest (L)', 'kept after cancelling');
        page.dialogAnswer = true;
        await page.click(btn);
        excludes(await initial(page), 'Chest (L)', 'cleared after confirming');
        await page.click('#undo-toast-btn');
        includes(await initial(page), 'Injury/Bleeding Screen: Chest (L)', 'restored');
        excludes(await initial(page), 'No external bleeding', 'normal wording removed again');
        assert(await page.$eval('#circ_body_findings .lr-btn[data-f="Chest"][data-s="L"]', b => b.classList.contains('active')), 'button not restored');
        await page.click('#circ_body_findings .lr-btn[data-f="Chest"][data-s="L"]');
    }
});

await test('B09: the late TXA warning lasts beyond 12 hours', async page => {
    await page.clock.setFixedTime(new Date(2026, 11, 26, 20, 0));
    for (const [time, late] of [['17:00', false], ['16:59', true], ['08:00', true], ['07:59', true], ['07:00', true], ['21:30', true]]) {
        await page.fill('#timeOfIncident', time);
        assert(await page.isVisible('#txa_notice') === late, `incident ${time}: warning should be ${late}`);
    }
    await page.fill('#timeOfIncident', '19:50');
    await page.clock.setFixedTime(new Date(2026, 11, 27, 19, 45));
    await page.fill('#age', '40');
    assert(await page.isVisible('#txa_notice'), 'incident recorded nearly 24 hours ago');
    await reloadAndContinue(page);
    assert(await page.isVisible('#txa_notice'), 'incident date lost on reload');
});

await test('B09: an event more than 12 hours after arrival is not shown as before arrival', async page => {
    await page.clock.setFixedTime(new Date(2026, 11, 26, 7, 0));
    await page.click('#btn-arrival-now');
    await page.click('[data-text*="Tourniquet"]');
    await page.fill(timeField('.time-btn[data-for="Tourniquet"]'), '06:40');
    await page.clock.setFixedTime(new Date(2026, 11, 26, 20, 0));
    await page.click('#btn-ecg-now');
    includes(await lineOf(page, /ECG:/), '20:00 (+780min)', 'ECG 13 hours after arrival');
    includes(await lineOf(page, /Interventions/), '06:40 (20min before arrival)', 'earlier event unchanged');
    await page.clock.setFixedTime(new Date(2026, 11, 27, 9, 0));
    await reloadAndContinue(page);
    includes(await lineOf(page, /ECG:/), '20:00 (+780min)', 'after reload next day');
    includes(await lineOf(page, /Interventions/), '06:40 (20min before arrival)', 'after reload next day');
});

await test('B10: a cancelled custom TXA dose is not reused', async page => {
    await page.check('input[name="txaGiven"][value="Other dose"]');
    await page.fill('#txa_other', '450mg');
    await page.check('input[name="txaGiven"][value="None"]');
    await page.check('input[name="txaGiven"][value="Other dose"]');
    assert(await page.inputValue('#txa_other') === '', 'old dose still in the field');
    includes(await lineOf(page, /TXA Given/), 'dose not recorded', 'note');
});

await test('B11: impossible observations are flagged and not scored', async page => {
    const row = { 2: '80', 3: '120/80', 4: '16', 5: '101', 7: '37', 8: '16' };
    await page.click('#btnAddObs');
    for (const [col, v] of Object.entries(row)) await page.fill(obsInput(1, col), v);
    await page.selectOption('#obsBody select', 'Air');
    excludes(await initial(page), 'NEWS2 (Scale 1)', 'scored');
    includes(await initial(page), 'NEWS2 not calculated (check SpO2, GCS)', 'note');
    includes(await page.textContent('#news2_cell_0'), 'Check SpO2, GCS', 'table');
    assert(await page.getAttribute(obsInput(1, 5), 'aria-invalid') === 'true' && await page.getAttribute(obsInput(1, 2), 'aria-invalid') !== 'true', 'invalid field not marked');
    for (const [col, bad, good] of [[8, '14.5', '15'], [8, '2', '15'], [5, '-1', '100'], [2, '-1', '80'], [4, '-1', '16'], [3, '-1/80', '120/80']]) {
        await page.fill(obsInput(1, 5), '100'); await page.fill(obsInput(1, 8), '15');
        await page.fill(obsInput(1, col), bad); await page.keyboard.press('Tab');
        includes(await page.textContent('#news2_cell_0'), 'Check', `column ${col} = ${bad}`);
        await page.fill(obsInput(1, col), good); await page.keyboard.press('Tab');
    }
    includes(await initial(page), 'NEWS2 (Scale 1): 0 - Low', 'scored once corrected');
    assert(await page.getAttribute(obsInput(1, 5), 'aria-invalid') === null, 'flag not cleared');
});

await test('B12: pupil presets keep both size and reactivity', async page => {
    const tap = (side, v) => page.click(`#pupil_${side}_presets [data-val="${v}"]`);
    await tap('left', '5mm'); await tap('left', 'Fixed');
    await tap('right', 'Sluggish'); await tap('right', '3mm');
    includes(await initial(page), 'L 5mm, Fixed | R 3mm, Sluggish', 'both orders');
    await tap('left', '4mm'); await tap('left', 'Sluggish');
    includes(await initial(page), 'L 4mm, Sluggish |', 'changing each part');
});

await test('B13: a serial observation is saved while the box still has focus', async page => {
    await page.click('#btnAddObs');
    await page.click(obsInput(1, 2));
    await page.keyboard.type('140');
    assert(await page.evaluate(() => document.activeElement.value) === '140', 'focus lost while typing');
    await page.reload();
    await page.waitForSelector('#initialNoteOutput b');
    assert(await page.inputValue(obsInput(1, 2)) === '140', 'value lost');
});

await test('B14: oxygen details shown on screen are the ones in the note', async page => {
    const o2 = v => page.click(`input[name="breathing_o2"][value="${v}"] + div`);
    await o2('O2'); await page.fill('#breathing_fio2', '15L NRB');
    await o2('Air'); await o2('O2');
    assert(await page.inputValue('#breathing_fio2') === '', 'old flow rate still shown');
    await page.fill('#breathing_fio2', '10L');
    await o2('O2'); await o2('O2');
    assert(await page.inputValue('#breathing_fio2') === '10L', 'deselecting by mistake lost the flow rate');
    includes(await lineOf(page, /Breathing:/), 'Oxygen 10L', 'note matches the field');
});

await test('B15: unticking ECG Done removes the time and the claim that it was done', async page => {
    await page.fill('#ecg_findings', 'Sinus rhythm');
    await page.check('#ecg_done');
    includes(await lineOf(page, /ECG:/), 'Done @', 'ticked');
    await page.uncheck('#ecg_done');
    const l = await lineOf(page, /ECG:/);
    excludes(l, 'Done', 'unticked');
    includes(l, 'Sinus rhythm', 'findings kept');
    assert(await page.isVisible('#btn-ecg-now'), 'time control not reset');
});

await test('B16: a failed copy never says Copied', async page => {
    await page.evaluate(() => {
        Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
        document.execCommand = () => false;
    });
    await page.click('#copyInitialPlain');
    await page.waitForTimeout(100);
    excludes(await page.textContent('#copyInitialPlain'), 'Copied', 'button');
    includes(page.dialogs.join(), 'Copy failed', 'message');
    assert(await page.evaluate(() => !document.querySelector('body > textarea')), 'temporary field left behind');
    await page.evaluate(() => { document.execCommand = () => true; });
    await page.click('#copyInitialPlain');
    await page.waitForTimeout(100);
    includes(await page.textContent('#copyInitialPlain'), 'Copied', 'working fallback');
});

for (const file of ['index.html', 'majortrauma-standalone.html']) await test(`B17: the primary survey shows a whole BP on a small phone (${file})`, async first => {
    const page = file === 'index.html' ? first : await newPage(file);
    try {
        await page.fill('#circ_hr', '180'); await page.fill('#circ_bp', '185/110'); await page.fill('#circ_capRefill', '2.5');
        for (const width of [320, 360, 390, 480, 540]) {
            await page.setViewportSize({ width, height: 640 });
            const cut = await page.$$eval('#circ_hr, #circ_bp, #circ_capRefill', els => els.filter(e => e.scrollWidth > e.clientWidth).map(e => `${e.id} ${e.scrollWidth}/${e.clientWidth}`));
            assert(cut.length === 0, `cut off at ${width}px: ${cut}`);
        }
    } finally { if (page !== first) await page.context().close(); }
});

await test('B18: secondary survey findings can be ticked from the keyboard', async page => {
    await page.focus('.ss-normal-btn[data-area="head"]');
    await page.keyboard.press('Tab');
    assert(await page.evaluate(() => document.activeElement.matches('.tag-checkbox[data-area="head"][value="Laceration"]')), 'Tab does not reach the first finding');
    assert(await page.$eval('.tag-checkbox:focus + span', e => getComputedStyle(e).outlineStyle) !== 'none', 'no visible focus');
    await page.keyboard.press('Space');
    includes(await secondary(page), 'Head: Laceration', 'Space');
    const n = await page.$$eval('.tag-checkbox', els => [els.length, els.filter(e => getComputedStyle(e).display === 'none').length]);
    assert(n[0] === 49 && n[1] === 0, `${n[1]} of ${n[0]} findings hidden from the keyboard`);
});

await test('B19: serial observation controls have names that follow the row', async page => {
    const check = async rows => {
        for (let r = 1; r <= rows; r++) {
            for (const what of ['time', 'heart rate', 'blood pressure', 'respiratory rate', 'oxygen saturation', 'oxygen', 'temperature', 'GCS', 'pupils']) {
                assert(await page.getByLabel(`Observation ${r} ${what}`, { exact: true }).count() === 1, `no control named "Observation ${r} ${what}"`);
            }
            assert(await page.getByRole('button', { name: `Remove observation ${r}`, exact: true }).count() === 1, `row ${r} remove button`);
        }
    };
    await page.click('#btnAddObs'); await page.click('#btnCopyLastObs'); await check(2);
    await page.getByRole('button', { name: 'Remove observation 1' }).click(); await check(1);
});

await test('B20: keyboard focus stays in the saved-record dialogue until a choice is made', async page => {
    await page.fill('#age', '45');
    await page.reload();
    await page.waitForSelector('#resume-modal', { state: 'visible' });
    for (const key of ['Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) {
        await page.keyboard.press(key);
        assert(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest('#resume-modal')), `${key} moved focus behind the dialogue`);
    }
    await page.click('#btnResumeContinue');
    await page.focus('#age');
    assert(await page.evaluate(() => document.activeElement.id) === 'age', 'form not usable afterwards');
});

await test('B21: activating the service worker keeps the caches of other apps', async () => {
    const ctx = await browser.newContext({ serviceWorkers: 'allow' });
    try {
        await ctx.route(url => !url.href.startsWith(BASE), route => route.abort());
        const page = await ctx.newPage();
        await page.goto(`${BASE}/manifest.json`); // same origin, but does not register the worker itself
        const names = await page.evaluate(async () => {
            await caches.open('sibling-app-v1');
            await caches.open('trauma-tool-v2.7');
            const reg = await navigator.serviceWorker.register('/sw.js');
            const worker = reg.installing || reg.waiting || reg.active;
            await new Promise(r => { const check = () => worker.state === 'activated' && r(); worker.addEventListener('statechange', check); check(); });
            return caches.keys();
        });
        includes(names.join(), 'sibling-app-v1', 'other app');
        includes(names.join(), 'trauma-tool-v3.5', 'current cache');
        excludes(names.join(), 'trauma-tool-v2.7', 'old cache of this app');
    } finally { await ctx.close(); }
});

await test('B22: shock index colour uses the exact ratio', async page => {
    const si = async (hr, bp) => {
        await page.fill('#circ_hr', hr); await page.fill('#circ_bp', bp);
        return page.$eval('#calc_results', el => { const s = [...el.querySelectorAll('span')].pop(); return `${s.textContent} ${s.getAttribute('style')}`; });
    };
    let r = await si('80', '115');
    excludes(r, 'color', 'just under 0.7'); includes(r, '0.695', 'shown so the colour makes sense');
    r = await si('200', '201');
    includes(r, '#b45309', 'just under 1'); includes(r, '0.995', 'shown so the colour makes sense');
    includes(await si('70', '100'), 'SI: 0.70 color:#b45309', 'exactly 0.7');
    includes(await si('100', '100'), 'SI: 1.00 color:#dc2626', 'exactly 1');
});

// --- Clinical wording from docs/perplexity-clinical-fixes.md (the finding id is in each test name) ---
await test('C01: the TXA prompt separates bleeding from head injury, with a dose per kg and a maximum', async page => {
    const t = await page.textContent('#sec-mhp');
    for (const s of ['active or suspected bleeding', 'not more than 3 h after injury unless hyperfibrinolysis', 'GCS 12 or less and no active extracranial bleeding suspected: consider', 'within 2 h of injury, before imaging', '2 g if 16 or over', '15–30 mg/kg (max 2 g) if under 16']) includes(t, s, 'TXA prompt');
});

await test('C02: calcium is a check, not a standing instruction to give it', async page => {
    const t = await page.textContent('#sec-mhp');
    includes(t, 'CHECK FOR HYPOCALCAEMIA', 'standing prompt');
    excludes(t, '& CALCIUM', 'standing instruction');
    excludes(t, 'CONSIDER CALCIUM', 'old reminder');
    await page.check('#mhp_activated');
    await page.click('.blood-btn[data-product="rbc"]');
    assert(!(await page.isVisible('#calciumReminder')), 'reminder at 1 unit');
    await page.click('.blood-btn[data-product="ffp"]');
    assert(await page.isVisible('#calciumReminder'), 'no reminder at 2 units');
    includes(await page.textContent('#calciumReminder'), 'CHECK IONISED CALCIUM', 'reminder');
});

await test('C03 and C04: NEWS2 states Scale 1 and how GCS is scored, on screen and in the note', async page => {
    const t = await page.textContent('#sec-obs');
    for (const s of ['NEWS2 (Scale 1)', 'Do not use this score if Scale 2 has been prescribed', 'GCS below 15 scores 3', 'Confusion confirmed as usual for the patient should not score']) includes(t, s, 'table');
    const caption = 'NEWS2 uses SpO2 Scale 1. GCS below 15 is scored as new confusion';
    await page.click('#btnAddObs');
    excludes(await initial(page), caption, 'nothing scored yet');
    const row = { 2: '80', 3: '120/80', 4: '16', 5: '98', 7: '37', 8: '15' };
    for (const [col, v] of Object.entries(row)) await page.fill(obsInput(1, col), v);
    await page.selectOption('#obsBody select', 'O2');
    includes(await initial(page), 'NEWS2 (Scale 1): 2 - Low', 'scoring unchanged');
    includes(await initial(page), caption, 'note');
    await page.fill(obsInput(1, 8), '14');
    includes(await initial(page), 'NEWS2 (Scale 1): 5 - Medium', 'scoring unchanged');
    await page.fill('#age', '3');
    excludes(await initial(page), caption, 'not used under 16');
});

await test('C05: serial observations are labelled a summary and GCS is out of 15', async page => {
    const t = await page.textContent('#sec-obs');
    for (const s of ['not a neurological observation chart', 'E, V and M with the GCS out of 15', 'limb movements']) includes(t, s, 'table');
    await page.click('#btnAddObs');
    excludes(await lineOf(page, /^\[/), '/15', 'blank GCS');
    await page.fill(obsInput(1, 8), '13');
    includes(await lineOf(page, /^\[/), 'GCS 13/15', 'note');
});

await test('C06: a child sees that the GCS options use adult wording', async page => {
    const notice = page.locator('.child-notice', { hasText: 'GCS options' });
    assert(!(await notice.isVisible()), 'shown before an age is entered');
    for (const [age, shown] of [['1', true], ['15', true], ['16', false]]) {
        await page.fill('#age', age);
        assert(await notice.isVisible() === shown, `age ${age}: notice should be ${shown}`);
    }
    includes(await notice.textContent(), 'grimace alternative to the verbal score', 'notice');
});

await browser.close();
server.close();
console.log(`\n${passes} passed, ${failures} failed`);
process.exit(failures ? 1 : 0);
