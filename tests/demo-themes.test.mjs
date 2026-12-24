// @vitest-environment node
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import warm from '../demo/themes/demo-warm.js';
import cool from '../demo/themes/demo-cool.js';
import { contrastProblems } from '../scripts/lib/contrast.mjs';
import { generate, validate } from '../scripts/lib/tokens-css.mjs';
import { contract } from '../src/tokens/contract.ts';
import { contrastPairs } from '../src/tokens/contrast.ts';

// The temporary demo themes must satisfy the real contract, gamut check and contrast pairs, and stay out of the package.
describe('temporary demo themes', () => {
  const themes = [warm, cool];
  it('pass the real validators and generate CSS for every declared mode', () => {
    validate(contract, themes);
    assert.deepEqual(contrastProblems(contrastPairs, themes), []);
    const css = generate(contract, themes).map((o) => o.css).join('\n');
    for (const selector of ['demo-warm"][data-cin-mode="light"', 'demo-warm"][data-cin-mode="dark"', 'demo-warm"][data-cin-mode="system"', 'demo-cool"][data-cin-mode="dark"']) assert.ok(css.includes(selector), selector);
    assert.ok(!css.includes('demo-cool"][data-cin-mode="light"'));
  });
  it('are labelled temporary, prefixed demo-, and not part of the published package', () => {
    assert.ok(themes.every((t) => t.id.startsWith('demo-') && t.label.startsWith('Temporary development theme')));
    assert.deepEqual(JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).files, ['dist']);
  });
});
