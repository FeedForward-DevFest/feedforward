import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const base = process.env.MAP_BASE_URL || 'http://127.0.0.1:5173';
const paper = JSON.parse(await readFile(new URL('../../fixtures/sample_paper.json', import.meta.url)));
const others = JSON.parse(await readFile(new URL('../../fixtures/sample_additional_documents.json', import.meta.url)));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const document of [paper, ...others]) {
    await page.goto(`${base}/#document=${document.id}`);
    const guide = page.locator('.editorial-guide');
    await guide.getByText('THE DEEPER EXPLANATION').waitFor();
    assert.equal(await guide.locator('.guide-prose p').count(), 3, document.id);
    assert.equal(await guide.locator('figure.flow-figure ol li').count(), 4, document.id);
    assert.equal(await guide.getByRole('link').getAttribute('href'), document.original_url, document.id);
    assert.match(await guide.locator('.guide-source').innerText(), /Manually prepared/);
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.reload();
  await page.locator('.editorial-guide').waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  assert.deepEqual(errors, []);
  console.log('PASS: all nine public articles have three detailed paragraphs, a four-stage source-linked flow diagram, and mobile layout.');
} finally { await browser.close(); }
