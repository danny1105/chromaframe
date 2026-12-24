// TEST FIXTURE ONLY: a six-token contract for generator tests. Not the production contract; never shipped.
export const fixtureContract = {
  tokens: [
    { name: 'color-surface-page', kind: 'color' },
    { name: 'color-text-primary', kind: 'color' },
    { name: 'color-action-primary-bg', kind: 'color' },
    { name: 'color-focus-ring', kind: 'color' },
    { name: 'radius-control', kind: 'value' },
    { name: 'font-family-body', kind: 'value' },
  ],
};

// Pairs for the fixture contract (test data).
export const fixturePairs = [
  { fg: 'color-text-primary', bg: 'color-surface-page', min: 4.5, basis: 'contract' },
  { fg: 'color-action-primary-bg', bg: 'color-surface-page', min: 3, basis: 'component' },
];
