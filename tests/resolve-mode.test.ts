// @vitest-environment node
import { describe, expect, it } from 'vitest';
import type { Mode, ThemeManifest } from '../src/runtime/manifest.js';
import { candidateMode, resolveMode } from '../src/runtime/resolve-mode.js';
import type { ThemeDefinition } from '../src/tokens/contract.js';

const both = (defaultMode: 'light' | 'dark'): ThemeManifest => ({ id: 'both', modes: ['light', 'dark'], defaultMode });
const darkOnly: ThemeManifest = { id: 'solo', modes: ['dark'], defaultMode: 'dark' };
const lightOnly: ThemeManifest = { id: 'solo', modes: ['light'], defaultMode: 'light' };

// A theme definition carries everything a manifest needs.
const assignable: ThemeManifest = {} as ThemeDefinition;
void assignable;

type Row = [string, ThemeManifest, { mode?: unknown; preferredMode?: unknown }, Mode];

describe('resolveMode (ADR 0003 section 5)', () => {
  const rows: Row[] = [
    ['no inputs: the default mode (light)', both('light'), {}, 'light'],
    ['no inputs: the default mode (dark)', both('dark'), {}, 'dark'],
    ['explicit mode wins over preferredMode', both('light'), { mode: 'dark', preferredMode: 'light' }, 'dark'],
    ['preferredMode applies when mode is absent', both('light'), { preferredMode: 'dark' }, 'dark'],
    ['explicit system is a value, not a fallback: it beats preferredMode', both('light'), { mode: 'system', preferredMode: 'dark' }, 'system'],
    ['preferredMode system on a two-mode theme', both('dark'), { preferredMode: 'system' }, 'system'],
    ['system on a dark-only theme is dark', darkOnly, { mode: 'system' }, 'dark'],
    ['system on a light-only theme is light', lightOnly, { preferredMode: 'system' }, 'light'],
    ['unsupported explicit mode falls to preferredMode', darkOnly, { mode: 'light', preferredMode: 'dark' }, 'dark'],
    ['unsupported explicit mode and preferredMode fall to the default', darkOnly, { mode: 'light', preferredMode: 'light' }, 'dark'],
    ['unsupported explicit mode falls to a system preferredMode', lightOnly, { mode: 'dark', preferredMode: 'system' }, 'light'],
    ['an unsupported mode on a two-mode theme default is never produced', both('dark'), { mode: 'bogus', preferredMode: 'bogus' }, 'dark'],
  ];
  it.each(rows)('%s', (_name, manifest, inputs, expected) => {
    expect(resolveMode(manifest, inputs)).toBe(expected);
  });

  it.each([null, undefined, 0, 1, true, '', 'Dark', 'LIGHT', ' dark', 'auto', {}, [], ['dark']])(
    'invalid value %j is skipped, in either position',
    (bad) => {
      expect(resolveMode(both('light'), { mode: bad })).toBe('light');
      expect(resolveMode(both('light'), { mode: bad, preferredMode: 'dark' })).toBe('dark');
      expect(resolveMode(both('dark'), { preferredMode: bad })).toBe('dark');
    },
  );

  it('is pure: repeatable, order-independent of the manifest mode list, and leaves frozen inputs untouched', () => {
    const manifest = Object.freeze({ id: 'x', modes: Object.freeze(['dark', 'light'] as const), defaultMode: 'light' as const });
    const inputs = Object.freeze({ mode: 'system', preferredMode: 'dark' });
    expect(resolveMode(manifest, inputs)).toBe('system');
    expect(resolveMode(manifest, inputs)).toBe('system');
    expect(resolveMode({ ...manifest, modes: ['light', 'dark'] }, inputs)).toBe('system');
  });
});

describe('candidateMode', () => {
  it('reports the effective mode a single candidate yields, or undefined', () => {
    expect(candidateMode(both('light'), 'dark')).toBe('dark');
    expect(candidateMode(both('light'), 'system')).toBe('system');
    expect(candidateMode(darkOnly, 'system')).toBe('dark');
    expect(candidateMode(darkOnly, 'light')).toBeUndefined();
    expect(candidateMode(darkOnly, 'nope')).toBeUndefined();
    expect(candidateMode(darkOnly, undefined)).toBeUndefined();
  });
});
