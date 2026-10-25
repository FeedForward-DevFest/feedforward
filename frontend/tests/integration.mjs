// Run against real Vite/API servers; no intercepted browser API responses.
// Backend must use AI_PROVIDER=navigator with no key for the failure smoke.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = process.env.MAP_BASE_URL || 'http://127.0.0.1:5173';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pdf = Buffer.from('%PDF-1.4\n1 0 obj <</Type/Catalog/Pages 2 0 R>> endobj\n2 0 obj <</Type/Pages/Kids[3 0 R]/Count 1>> endobj\n3 0 obj <</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</Font<</F1 4 0 R>>>>/Contents 5 0 R>> endobj\n4 0 obj <</Type/Font/Subtype/Type1/BaseFont/Helvetica>> endobj\n5 0 obj <</Length 85>> stream\nBT /F1 12 Tf 72 720 Td (Attention connects representations. A study of learning.) Tj ET\nendstream endobj\ntrailer <</Root 1 0 R>>\n%%EOF');
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto(base);
  await page.getByRole('button', { name: 'Timeless', exact: true }).click();
  await page.getByRole('button', { name: 'Attention, without recurrence', exact: true }).click();
  const dive = page.getByRole('region', { name: 'NotebookLM deep dive' });
  await dive.getByRole('button', { name: 'Copy brief' }).waitFor();
  assert.match(await dive.getByLabel('Prepared study brief').inputValue(), /arxiv.org/);
  assert.match(await dive.getByLabel('Prepared study brief').inputValue(), /Easy overview:/);
  assert.equal(await dive.getByRole('link', { name: 'Open NotebookLM' }).getAttribute('href'), 'https://notebooklm.google.com/');
  await dive.getByRole('button', { name: 'Copy brief' }).click();
  await dive.getByRole('status').waitFor();
  await page.getByRole('navigation', { name: 'Concepts' }).getByRole('button', { name: 'Attention mechanism' }).click();
  await page.getByRole('button', { name: 'Reveal answer', exact: true }).click();
  await page.getByRole('form', { name: 'Knowledge quiz' }).getByLabel('Attention', { exact: true }).check();
  await page.getByRole('button', { name: 'Check answers', exact: true }).click();
  await page.getByText('Score: 1 / 1').waitFor();
  await page.getByRole('link', { name: 'Back to the feed' }).click();
  await page.getByLabel('Research PDF', { exact: true }).setInputFiles({ name: 'study.pdf', mimeType: 'application/pdf', buffer: pdf });
  await page.getByRole('button', { name: 'Upload PDF', exact: true }).click();
  await page.getByRole('heading', { name: 'Uploaded PDF', exact: true }).waitFor();
  const privateId = new URLSearchParams(new URL(page.url()).hash.slice(1)).get('document');
  assert.ok(privateId);
  const privateBrief = page.getByRole('region', { name: 'NotebookLM deep dive' }).getByLabel('Prepared study brief');
  await privateBrief.waitFor();
  assert.match(await privateBrief.inputValue(), /upload the same PDF to NotebookLM manually/);
  await page.getByRole('button', { name: 'Generate learning content', exact: true }).click();
  await page.getByRole('alert').filter({ hasText: 'Learning content generation failed' }).waitFor();
  const chat = page.getByRole('region', { name: 'Document questions' });
  await chat.getByLabel('Study question').fill('What is attention?');
  await chat.getByRole('button', { name: 'Ask question' }).click();
  await chat.getByRole('alert').filter({ hasText: 'AI model is unavailable' }).waitFor();
  const outsider = await browser.newContext();
  const response = await outsider.request.get(`${base}/api/documents/${privateId}`);
  assert.equal(response.status(), 404);
  await outsider.close();
  await page.getByRole('link', { name: 'Operations', exact: true }).click();
  await page.getByLabel('Admin token', { exact: true }).fill('wrong');
  await page.getByRole('button', { name: 'Refresh metrics' }).click();
  await page.getByRole('alert').filter({ hasText: 'not accepted' }).waitFor();
  if (process.env.ADMIN_METRICS_TOKEN) {
    await page.getByLabel('Admin token', { exact: true }).fill(process.env.ADMIN_METRICS_TOKEN);
    await page.getByRole('button', { name: 'Refresh metrics' }).click();
    await page.getByText('Jobs started', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Clear token' }).click();
    assert.equal(await page.getByText('Jobs started', { exact: true }).count(), 0);
    assert.equal(await page.getByLabel('Admin token', { exact: true }).inputValue(), '');
  }
  await page.setViewportSize({ width: 375, height: 812 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await page.getByRole('link', { name: 'Back to feed', exact: false }).click();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  assert.deepEqual(errors, []);
  await context.close();
  console.log('PASS: real feed/reader, map/revision, NotebookLM bundle, PDF upload, cookie/proxy ownership, generation/chat failure, protected metrics and mobile layout.');
} finally { await browser.close(); }
