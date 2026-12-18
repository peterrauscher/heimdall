import { expect, test } from 'bun:test';
import { policy, prepare, submission } from './heimdall';

const rules = `
model: opencode-go/deepseek-v4.1-flash:low
max_findings: 3
ignore: ['**/dist/**']
path_instructions:
  'app/**': Check authentication
  'app/*.tsx': Check accessibility
`;
const config = policy(rules);
const patch = {
  filename: 'app/login.tsx', changes: 3,
  patch: '@@ -3,2 +3,2 @@\n context\n-old\n+new\n@@ -9,0 +10 @@\n+tail\n\\ No newline at end of file',
};

test('filters generated patches before review and combines all matching repo rules', () => {
  const { patches } = prepare([
    { filename: 'app/dist/generated.js', changes: 120000 }, patch,
    { ...patch, filename: 'backend/main.rs' },
  ], config);
  expect(patches.map(file => [file.path, file.instructions])).toEqual([
    ['app/login.tsx', ['Check authentication', 'Check accessibility']], ['backend/main.rs', []],
  ]);
});

test('maps findings to deleted and added lines across hunks and files without letting the model choose a path', () => {
  const { locations } = prepare([patch, { filename: 'second', changes: 1, patch: '@@ -0,0 +1 @@\n+x' }], config);
  const review = submission('head', locations, [1, 2, 3, 4].map(id => ({ id, comment: 'Bug' })));
  expect(review.comments).toEqual([
    { path: patch.filename, line: 4, side: 'LEFT', body: 'Bug' },
    { path: patch.filename, line: 4, side: 'RIGHT', body: 'Bug' },
    { path: patch.filename, line: 10, side: 'RIGHT', body: 'Bug' },
    { path: 'second', line: 1, side: 'RIGHT', body: 'Bug' },
  ]);
  expect(() => submission('head', locations, [{ id: 5, comment: 'Bug' }])).toThrow('Invalid');
});

test('a binary-only change cannot pass as a clean text review', () => {
  const { locations } = prepare([{ filename: 'image.png', changes: 0 }], config);
  expect(submission('head', locations, []).body).toContain('heimdall:skipped');
  const clean = submission('head', prepare([patch], config).locations, []);
  expect(clean.body).toContain('No actionable regressions');
  expect(clean.event).toBe('COMMENT');
});

test('refuses incomplete patches, over-budget reviews and mistyped configuration', () => {
  expect(() => prepare([{ ...patch, patch: undefined }], config)).toThrow('omitted');
  expect(() => prepare([{ ...patch, changes: 4 }], config)).toThrow('Incomplete');
  expect(() => prepare([{ ...patch, patch: 'x'.repeat(100001) }], config)).toThrow('100k');
  expect(() => policy(rules.replace('max_findings', 'max_finding'))).toThrow('Invalid');
  expect(() => policy(rules.replace('3', '0'))).toThrow('Invalid');
});
