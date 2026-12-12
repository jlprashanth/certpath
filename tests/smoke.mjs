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

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const { webkit, chromium, devices } = require('playwright');

const PORT = 8000 + Math.floor(Math.random() * 900);
const BASE = `http://localhost:${PORT}/certpath/`;
const d1 = JSON.parse(readFileSync(join(ROOT, 'content/ccao-f/d1.json'), 'utf8'));
// The progress page counts questions across the whole course, not just Domain 1.
const course = JSON.parse(readFileSync(join(ROOT, 'content/ccao-f/course.json'), 'utf8'));
const totalQuestions = course.domainFiles
  .map((f) => JSON.parse(readFileSync(join(ROOT, 'content/ccao-f', f), 'utf8')).questions.length)
  .reduce((a, b) => a + b, 0);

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
    assert.equal(skillQs.length, 7, 'skill 1.1 has 7 questions');
    const sitting = skillQs.slice(0, Math.min(8, Math.max(5, skillQs.length)));
    assert.equal(sitting.length, 7, 'a first sitting shows all 7 questions of skill 1.1');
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
    await context.setOffline(false);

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
