#!/usr/bin/env node
// End-to-end smoke test: iPhone emulation, sample skill flow, export/import
// round trip, and an offline reload.
//
// Run: node tests/smoke.mjs
// Needs Playwright (npm i -D playwright, then npx playwright install webkit).
// Uses WebKit when it is installed (closest to iPhone Safari), otherwise
// falls back to Chromium with the same iPhone viewport and touch settings.
import { spawn } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { keepEndings, PICKER_EVERYWHERE } from '../js/translate.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const { webkit, chromium, devices } = require('playwright');

const PORT = 8000 + Math.floor(Math.random() * 900);
const BASE = `http://localhost:${PORT}/certpath/`;
const d1 = JSON.parse(readFileSync(join(ROOT, 'content/ccao-f/d1.json'), 'utf8'));
const translated = Object.fromEntries(['te', 'ta'].map((l) => [l, JSON.parse(readFileSync(join(ROOT, `content/ccao-f/${l}/d1.json`), 'utf8'))]));
// The progress page counts questions across the whole course, not just Domain 1.
const course = JSON.parse(readFileSync(join(ROOT, 'content/ccao-f/course.json'), 'utf8'));
const totalQuestions = course.domainFiles
  .map((f) => JSON.parse(readFileSync(join(ROOT, 'content/ccao-f', f), 'utf8')).questions.length)
  .reduce((a, b) => a + b, 0);
// CCAR-F: domains land one per session, so some may have no content yet.
const ccar = JSON.parse(readFileSync(join(ROOT, 'content/ccar-f/course.json'), 'utf8'));
const ccarFiles = ccar.domainFiles.map((f) => JSON.parse(readFileSync(join(ROOT, 'content/ccar-f', f), 'utf8')));
const ccarEmptyDomains = ccarFiles.filter((f) => f.lessons.length + f.questions.length === 0).length;

function pickBrowser() {
  if (process.env.BROWSER !== 'chromium') {
    try {
      if (existsSync(webkit.executablePath())) return { type: webkit, name: 'webkit' };
    } catch { /* not installed */ }
  }
  return { type: chromium, name: 'chromium' };
}

async function startServer() {
  const proc = spawn(process.execPath, [join(ROOT, 'scripts/serve.mjs'), String(PORT)], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((resolve, reject) => {
    proc.stdout.on('data', (b) => { if (String(b).includes('CertPath at')) resolve(); });
    proc.on('exit', (code) => reject(new Error(`server exited (${code})`)));
  });
  return proc;
}

const step = (msg) => console.log(`  ✓ ${msg}`);

async function run() {
  const server = await startServer();
  const { type, name } = pickBrowser();
  console.log(`Smoke test on ${name} (iPhone 13 emulation)${name === 'chromium' ? ' — WebKit not installed, using Chromium' : ''}`);
  const iphone = { ...devices['iPhone 13'] };
  if (name === 'chromium') delete iphone.defaultBrowserType;
  const browser = await type.launch();
  const context = await browser.newContext({ ...iphone, serviceWorkers: 'allow' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  try {
    // ---- Home and service worker ----
    await page.goto(BASE);
    await page.getByRole('heading', { name: 'Your courses' }).waitFor();
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) {
        await new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }));
      }
    });
    step('home renders and the service worker controls the page');
    assert.equal(await page.locator('.course-card.is-disabled').count(), 1, 'one coming-soon course (CCDV-F)');
    await page.getByRole('link', { name: /CCAR-F/ }).waitFor();
    step('CCAR-F is an active course on the home screen');

    // ---- Safari tip: only when navigator.standalone is false; dismissal is remembered ----
    assert.equal(await page.locator('.tip').count(), 0, 'no tip outside iPhone Safari');
    const tipPage = await context.newPage();
    await tipPage.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: false }));
    await tipPage.goto(BASE);
    await tipPage.getByText('Open CertPath from your Home Screen').waitFor();
    await tipPage.getByRole('button', { name: 'Got it' }).click();
    assert.equal(await tipPage.locator('.tip').count(), 0, 'tip goes away when dismissed');
    await tipPage.reload();
    await tipPage.getByRole('heading', { name: 'Your courses' }).waitFor();
    assert.equal(await tipPage.locator('.tip').count(), 0, 'dismissal is remembered');
    await tipPage.close();
    step('Safari tip shows in browser mode, and dismissal is remembered');

    // ---- Course page ----
    await page.getByRole('link', { name: /CCAO-F/ }).click();
    await page.getByRole('heading', { name: /Associate – Foundations/ }).waitFor();
    await page.getByText('The AI Fluency 4Ds').waitFor();
    step('course page shows facts, 4Ds and domains');

    // ---- Skill flow: lesson → questions → summary ----
    // A first sitting shows max(5, unseen) of the first skill's questions, at most 8
    // (all unseen, so in course order).
    const lesson = d1.lessons[0];
    const skillQs = d1.questions.filter((q) => q.skillId === lesson.skillId);
    assert.equal(skillQs.length, 8, 'skill 1.1 has 8 questions');
    const sitting = skillQs.slice(0, Math.min(8, Math.max(5, skillQs.length)));
    assert.equal(sitting.length, 8, 'a first sitting shows all 8 questions of skill 1.1');
    await page.getByRole('link', { name: /Start/ }).click();
    await page.getByRole('heading', { name: lesson.title }).waitFor();
    // New lesson layout: the big idea first, then 2–3 examples with only the first one open.
    await page.locator('.big-idea').getByText(lesson.sections.inShort).waitFor();
    await page.getByRole('heading', { name: 'The big idea' }).waitFor();
    const examples = page.locator('details.example-item');
    assert.equal(await examples.count(), lesson.sections.examples.length, 'one item per example');
    const openStates = await examples.evaluateAll((els) => els.map((el) => el.open));
    assert.deepEqual(openStates, lesson.sections.examples.map((_, i) => i === 0), 'only the first example starts open');
    await page.getByText(lesson.sections.examples[0].why).waitFor();
    assert.equal(await page.getByText(lesson.sections.examples[1].why).isVisible(), false, 'closed examples hide their body');
    await page.locator('details.example-item summary', { hasText: lesson.sections.examples[1].title }).click();
    await page.getByText(lesson.sections.examples[1].why).waitFor();
    step('lesson: big idea first, examples collapsible with the first open');
    await page.getByRole('button', { name: new RegExp(`Start questions \\(${sitting.length}\\)`) }).click();
    step(`lesson screen; first sitting has ${sitting.length} questions`);

    for (const [i, q] of sitting.entries()) {
      await page.locator('.stem', { hasText: q.stem.slice(0, 40) }).waitFor();
      const submit = page.getByRole('button', { name: 'Submit' });
      assert.equal(await submit.isDisabled(), true, 'Submit starts disabled');
      // First question: answer wrong on purpose (to feed the review queue). The rest: answer right.
      const choose = i === 0 ? [q.options.find((o) => !o.correct)] : q.options.filter((o) => o.correct);
      if (q.selectCount > 1) {
        await page.getByText(`Select ${['', 'ONE', 'TWO', 'THREE'][q.selectCount]} answers`).waitFor();
      }
      for (const [k, o] of choose.entries()) {
        if (q.selectCount > 1 && k > 0) assert.equal(await submit.isDisabled(), true, 'Submit disabled until selectCount chosen');
        await page.getByText(o.text, { exact: true }).click();
      }
      assert.equal(await submit.isDisabled(), false, 'Submit enabled with exactly selectCount chosen');
      await submit.click();
      await page.getByRole('heading', { name: i === 0 ? /Not quite/ : /Correct!/ }).waitFor();
      assert.equal(await page.locator('.why').count(), q.options.length, 'every option shows its why');
      await page.getByText(q.takeaway).waitFor();
      await page.getByRole('button', { name: i === sitting.length - 1 ? 'See summary' : 'Next question' }).click();
    }
    step('questions: Select N enforced, every option explained, takeaway shown');
    await page.getByText(`You got ${sitting.length - 1} of ${sitting.length} right.`).waitFor();
    await page.getByRole('heading', { name: 'Remember' }).waitFor();
    await page.locator('.remember').getByText(lesson.sections.inShort).waitFor();
    step('skill summary, with the big idea under Remember');

    // ---- Mission ----
    await page.getByRole('link', { name: 'Try the mission' }).click();
    await page.getByRole('heading', { name: d1.missions[0].title }).waitFor();
    await page.getByText(d1.missions[0].checklist[0]).click();
    await page.getByRole('button', { name: 'Mark done' }).click();
    await page.getByRole('button', { name: 'Mark not done' }).waitFor();
    step('mission checklist and Mark done');

    // ---- CCAR-F course page: scenarios collapsed, no framework card, empty domains say Coming soon ----
    await page.goto(`${BASE}#/course/ccar-f`);
    await page.getByRole('heading', { name: /Architect – Foundations/ }).waitFor();
    const scen = page.locator('details.scenarios');
    assert.equal(await scen.evaluate((el) => el.open), false, 'scenarios start collapsed');
    await scen.locator('summary').click();
    await page.getByRole('heading', { name: 'Scenario 1: Customer Support Resolution Agent' }).waitFor();
    assert.equal(await scen.locator('.scenario-list > li').count(), ccar.scenarios.length, 'all scenarios listed');
    assert.equal(await page.locator('.framework').count(), 0, 'no framework card for a course without one');
    assert.equal(await page.locator('.domain.is-coming-soon').count(), ccarEmptyDomains, 'domains without content say Coming soon');
    step(`CCAR-F course page: ${ccar.scenarios.length} scenarios collapsed, no framework card, ${ccarEmptyDomains} domains coming soon`);

    // ---- Rich text: code blocks and a scenario label, rendered by the app's own modules ----
    const rendered = await page.evaluate(async () => {
      const { paragraphs, inlineRich } = await import('./js/dom.js');
      const { questionView } = await import('./js/views/question.js');
      const box = document.createElement('div');
      box.id = 'rich-test';
      box.style.width = '300px';
      box.append(...paragraphs('Check `stop_reason`:\n\n```json\n{"stop_reason": "tool_use", "content": [{"type": "tool_use", "name": "lookup_order", "input": {"order_id": "A-1001"}}]}\n```\n\nThen <b>stop</b>.'));
      const label = document.createElement('label');
      label.append(...inlineRich('Run:\n```bash\nclaude -p "review"\n```'));
      box.append(label);
      const q = questionView({
        question: { id: 'x', stem: 'Stem with `code`.', selectCount: 1, options: [{ id: 'a', text: 'A', correct: true, why: 'w' }, { id: 'b', text: 'B', correct: false, why: 'w' }], takeaway: 't' },
        eyebrow: 'Q', scenario: 'Scenario 3: Multi-Agent Research System', onSubmit: () => ({}), nextLabel: 'n', onNext: () => {},
      });
      box.append(q.node);
      document.body.append(box);
      const pre = box.querySelector('.code-block pre.code-scroll code');
      const scroll = box.querySelector('.code-block .code-scroll');
      const out = {
        inlineCode: box.querySelector('p code.code-inline')?.textContent,
        lang: box.querySelector('.code-lang')?.textContent,
        json: pre ? JSON.parse(pre.textContent).content[0].name : null,
        overflowX: getComputedStyle(scroll).overflowX,
        scrolls: scroll.scrollWidth > scroll.clientWidth,
        mono: /mono|menlo|consolas/i.test(getComputedStyle(pre).fontFamily),
        escaped: box.querySelector('b') === null && box.textContent.includes('<b>stop</b>'),
        phrasingBlock: label.querySelector('span.code-block code')?.textContent,
        noPreInLabel: label.querySelector('pre') === null,
        scenario: box.querySelector('.scenario-label')?.textContent,
        scenarioBeforeStem: box.querySelector('.scenario-label + .stem') !== null,
      };
      box.remove();
      return out;
    });
    assert.deepEqual(rendered, {
      inlineCode: 'stop_reason', lang: 'json', json: 'lookup_order', overflowX: 'auto', scrolls: true, mono: true,
      escaped: true, phrasingBlock: 'claude -p "review"', noPreInLabel: true,
      scenario: 'Scenario 3: Multi-Agent Research System', scenarioBeforeStem: true,
    });
    step('code renders escaped and monospace, long lines scroll sideways; scenario label sits above the stem');

    // ---- CCAR-F real content: a lesson with code, and a question with its scenario label ----
    const firstCcarLesson = ccarFiles.flatMap((f) => f.lessons)[0];
    if (firstCcarLesson) {
      const skillQs = ccarFiles.flatMap((f) => f.questions).filter((q) => q.skillId === firstCcarLesson.skillId);
      await page.goto(`${BASE}#/course/ccar-f/skill/${firstCcarLesson.skillId}`);
      await page.getByRole('heading', { name: firstCcarLesson.title }).waitFor();
      assert.ok(await page.locator('.lesson .code-block pre code').count() > 0, 'the lesson shows at least one code block');
      assert.ok(await page.locator('.lesson code.code-inline').count() > 0, 'the lesson shows inline code');
      await page.getByRole('button', { name: /Start questions/ }).click();
      const sc = ccar.scenarios.find((x) => x.id === skillQs[0].scenario);
      await page.locator('.scenario-label', { hasText: `Scenario ${sc.id}: ${sc.title}` }).waitFor();
      step(`CCAR-F skill ${firstCcarLesson.skillId}: lesson code renders; question shows "Scenario ${sc.id}: ${sc.title}"`);
    }

    // ---- Review queue ----
    await page.goto(`${BASE}#/course/ccao-f/review`);
    await page.getByText('1 coming up later').waitFor();
    step('missed question is in the review queue');

    // ---- Export → reset → import ----
    await page.goto(`${BASE}#/settings`);
    const code = await page.locator('#export-code').inputValue();
    assert.match(code, /^CERTPATH1:/);
    await page.getByRole('button', { name: 'Reset all progress' }).click();
    await page.getByRole('button', { name: 'Yes, delete everything' }).click();
    await page.goto(`${BASE}#/course/ccao-f/progress`);
    await page.getByText(`0 of ${totalQuestions}`, { exact: true }).waitFor();
    await page.goto(`${BASE}#/settings`);
    await page.locator('#import-code').fill(code);
    await page.getByRole('button', { name: 'Import', exact: true }).click();
    await page.getByRole('button', { name: 'Yes, replace' }).click();
    await page.goto(`${BASE}#/course/ccao-f/progress`);
    await page.getByText(`${sitting.length} of ${totalQuestions}`, { exact: true }).waitFor();
    const pct = Math.round((100 * (sitting.length - 1)) / sitting.length);
    await page.locator('.report-pct', { hasText: `${pct}% correct` }).waitFor();
    step('export → reset → import restores progress');

    // ---- Offline ----
    await context.setOffline(true);
    await page.goto(BASE);
    await page.getByRole('heading', { name: 'Your courses' }).waitFor();
    await page.getByRole('link', { name: /CCAO-F/ }).click();
    // The first sitting covered every question in skill 1.1, so Continue opens skill 1.2.
    const nextLesson = d1.lessons.find((l) => l.skillId !== d1.lessons[0].skillId);
    await page.getByRole('link', { name: /Continue|Start/ }).first().click();
    await page.getByRole('heading', { name: nextLesson.title }).waitFor();
    await page.reload();
    await page.getByRole('heading', { name: nextLesson.title }).waitFor();
    step('works offline after the first load (navigate + reload)');

    // ---- Lesson language (still offline: translations are cached with the content) ----
    const exported = await page.evaluate(() => localStorage.getItem('certpath.progress'));
    await page.goto(`${BASE}#/settings`);
    await page.getByRole('radio', { name: 'Tenglish' }).check();
    assert.equal(await page.evaluate(() => localStorage.getItem('certpath.progress')), exported, 'the language is not part of progress');
    await page.goto(`${BASE}#/course/ccao-f/skill/${lesson.skillId}`);
    await page.reload();
    const te = translated.te.lessons[lesson.id];
    const ta = translated.ta.lessons[lesson.id];
    await page.getByRole('heading', { name: te.title }).waitFor();
    assert.equal(await page.locator('.big-idea p').getAttribute('lang'), 'te-Latn');
    await page.getByText('Draft Tenglish translation').waitFor();
    const pickLanguage = async (name) => {
      await page.goto(`${BASE}#/settings`);
      await page.getByRole('radio', { name, exact: true }).check();
    };
    if (PICKER_EVERYWHERE) {
      // Switching on the lesson redraws in place: focus and open examples are kept.
      await page.locator('details.example-item summary').nth(2).click();
      await page.getByRole('radio', { name: 'Tenglish' }).focus();
      await page.keyboard.press('ArrowRight');
    } else {
      // Trial: only Settings has the picker.
      assert.equal(await page.locator('.lang-picker').count(), 0, 'no picker on a lesson');
      await page.goto(BASE);
      await page.getByRole('heading', { name: 'Your courses' }).waitFor();
      assert.equal(await page.locator('.lang-picker').count(), 0, 'no picker on Home');
      await pickLanguage('Tanglish');
      await page.getByText(/^Trial:/).waitFor();
      await page.goto(`${BASE}#/course/ccao-f/skill/${lesson.skillId}`);
    }
    await page.getByRole('heading', { name: keepEndings(ta.title) }).waitFor();
    await page.locator('.big-idea').getByText(keepEndings(ta.sections.inShort)).waitFor();
    if (PICKER_EVERYWHERE) {
      assert.equal(await page.evaluate(() => document.activeElement.value), 'ta', 'the picker keeps focus');
      assert.deepEqual(await page.locator('details.example-item').evaluateAll((els) => els.map((el) => el.open)), [true, false, true]);
    }
    // Question and options in English, explanations in Tanglish.
    await page.getByRole('button', { name: /Start questions/ }).click();
    const stem = await page.locator('.stem').innerText();
    const asked = d1.questions.find((q) => q.stem === stem);
    assert.ok(asked, 'the question stays in English');
    for (const o of asked.options.filter((x) => x.correct)) await page.getByText(o.text, { exact: true }).click();
    await page.getByRole('button', { name: 'Submit' }).click();
    await page.getByRole('heading', { name: /Correct!/ }).waitFor();
    for (const o of asked.options) await page.locator('.why').getByText(keepEndings(translated.ta.questions[asked.id].whys[o.id]), { exact: true }).waitFor();
    await page.locator('.takeaway').getByText(keepEndings(translated.ta.questions[asked.id].takeaway)).waitFor();
    // A domain that isn't translated yet falls back to English and says so.
    await page.goto(`${BASE}#/course/ccar-f/skill/${ccar.skills[0].id}`);
    await page.getByText('This lesson isn’t in Tanglish yet').waitFor();
    await pickLanguage('English');
    await page.goto(`${BASE}#/course/ccao-f/skill/${lesson.skillId}`);
    await page.getByRole('heading', { name: lesson.title }).waitFor();
    assert.equal(await page.locator('.lesson [lang$="-Latn"], .lesson .draft-note').count(), 0, 'English lessons have no translated text or notes');
    step('lesson language: Tenglish and Tanglish offline, English questions, English fallback');
    await context.setOffline(false);

    // ---- Mock exam ----
    const total = course.exam.items.total;
    const answerCurrent = async () => {
      const boxes = page.locator('.mock-question input[type=checkbox]');
      const n = (await boxes.count()) > 0 ? 2 : 1;
      const inputs = page.locator('.mock-question input');
      for (let k = 0; k < n; k++) await inputs.nth(k).check();
    };
    const historyRows = async () => page.locator('.mock-history > li').count();
    const startMock = async () => {
      await page.goto(`${BASE}#/course/ccao-f/mock`);
      await page.getByRole('button', { name: 'Start mock exam' }).click();
      await page.getByRole('heading', { name: `Question 1 of ${total}` }).waitFor();
    };
    const reviewSize = () => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('certpath.progress')).courses['ccao-f'].review).length);

    // Discard: Submit with nothing answered (and nothing in the history or review list changes).
    await page.goto(`${BASE}#/course/ccao-f`);
    await page.getByRole('link', { name: /Mock exam/ }).click();
    await page.getByRole('heading', { name: 'Mock exam', level: 1 }).waitFor();
    const reviewBefore = await reviewSize();
    await page.getByRole('button', { name: 'Start mock exam' }).click();
    await page.getByRole('heading', { name: `Question 1 of ${total}` }).waitFor();
    assert.match(await page.locator('.mock-clock-time').textContent(), /^\d:\d\d:\d\d$/);
    await page.getByRole('button', { name: 'All questions' }).click();
    await page.getByRole('button', { name: 'Submit exam' }).click();
    await page.getByText(/this attempt will be discarded/).waitFor();
    await page.getByRole('button', { name: 'Discard this attempt' }).click();
    await page.getByRole('button', { name: 'Start mock exam' }).waitFor();
    await page.getByText(/Mock exam discarded/).waitFor();
    assert.equal(await historyRows(), 0, 'a discarded attempt leaves no history row');
    assert.equal(await reviewSize(), reviewBefore, 'a discarded attempt leaves the review list alone');

    // Discard: End now from the intro, with nothing answered.
    await page.getByRole('button', { name: 'Start mock exam' }).click();
    await page.getByRole('heading', { name: `Question 1 of ${total}` }).waitFor();
    await page.reload();
    await page.getByRole('button', { name: 'End now and see results' }).click();
    await page.getByRole('button', { name: 'Discard this attempt' }).click();
    await page.getByRole('button', { name: 'Start mock exam' }).waitFor();
    assert.equal(await historyRows(), 0);

    // Discard: time runs out with nothing answered (deadline moved into the past, then reopened).
    await startMock();
    await page.evaluate(() => {
      const s = JSON.parse(localStorage.getItem('certpath.progress'));
      const a = s.courses['ccao-f'].mocks.active;
      a.startedAt = new Date(Date.now() - 121 * 60_000).toISOString();
      a.deadline = new Date(Date.now() - 60_000).toISOString();
      localStorage.setItem('certpath.progress', JSON.stringify(s));
    });
    await page.goto(`${BASE}#/course/ccao-f`);
    await page.reload();
    await page.goto(`${BASE}#/course/ccao-f/mock`);
    await page.getByRole('button', { name: 'Start mock exam' }).waitFor();
    assert.equal(await historyRows(), 0, 'an empty attempt that ran out of time is discarded too');
    assert.equal(await reviewSize(), reviewBefore);
    step('mock exam: an attempt with nothing answered is discarded (Submit, End now, time out)');

    // Scored: answer 2, flag one, reload and resume, submit.
    await startMock();
    await answerCurrent();
    await page.getByRole('button', { name: /Flag for review/ }).click();
    await page.reload();
    await page.getByRole('button', { name: 'Resume' }).click();
    await page.getByRole('heading', { name: `Question 1 of ${total}` }).waitFor();
    assert.ok(await page.locator('.mock-question input:checked').count() >= 1, 'the answer survived a reload');
    await page.getByRole('button', { name: /^Next/ }).click();
    await page.getByRole('heading', { name: `Question 2 of ${total}` }).waitFor();
    await answerCurrent();
    await page.getByRole('button', { name: 'All questions' }).click();
    await page.getByText(new RegExp(`^2 answered · ${total - 2} unanswered · 1 flagged$`)).waitFor();
    await page.getByRole('button', { name: 'Submit exam' }).click();
    await page.getByRole('button', { name: 'Submit and see results' }).click();
    await page.getByRole('heading', { name: 'Mock exam results' }).waitFor();
    const addedText = await page.getByText(/added to your review list/).textContent().catch(() => '0');
    const added = Number(addedText.match(/\d+/)?.[0] ?? 0);
    assert.ok(added <= 2, `only answered questions can join the review list (got ${added})`);
    assert.ok(await reviewSize() - reviewBefore <= 2, 'blank questions are not recorded');
    assert.equal(await page.locator('.mock-domain').count(), course.domains.length, 'a result row for every domain');
    assert.equal(await page.locator('.mock-review-list > li').count(), total);
    await page.getByRole('button', { name: 'Take another mock' }).click();
    assert.equal(await historyRows(), 1, 'the scored attempt is in the history');
    step(`mock exam: answers survive a reload; 2 answered → ${added} added to review; results by domain with every question explained`);

    assert.deepEqual(errors, [], `page errors: ${errors.join('\n')}`);
    console.log('Smoke test passed.');
  } finally {
    await browser.close();
    server.kill();
  }
}

run().catch((e) => {
  console.error('Smoke test FAILED:', e.message);
  process.exit(1);
});
