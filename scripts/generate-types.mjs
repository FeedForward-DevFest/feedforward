import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const { compile } = require('json-schema-to-typescript');
const schema = JSON.parse(await readFile(new URL('../contracts/models.schema.json', import.meta.url), 'utf8'));
const output = await compile(schema, 'Contracts', { bannerComment: '/* Generated from backend Pydantic contracts. Do not edit. */', additionalProperties: false });
const target = new URL('../frontend/src/types/contracts.ts', import.meta.url);
if (process.argv.includes('--check')) {
  if (await readFile(target, 'utf8') !== output) throw new Error('TypeScript contracts are stale; run npm run types:generate');
  console.log('TypeScript contracts match JSON Schema.');
} else await writeFile(target, output);
