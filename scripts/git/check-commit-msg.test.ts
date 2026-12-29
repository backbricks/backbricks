import { describe, expect, test } from 'bun:test';

import { checkCommitMessage } from './check-commit-msg.ts';

describe('checkCommitMessage', () => {
  test('accepts a Conventional Commit without trailers', () => {
    expect(checkCommitMessage('fix(uploads): reject empty files [P3]')).toEqual([]);
  });

  test('accepts an optional sign-off', () => {
    expect(
      checkCommitMessage(
        'feat(forms): add honeypot field [P2.4]\n\nBody.\n\nSigned-off-by: Jane Doe <jane@example.com>\n',
      ),
    ).toEqual([]);
  });

  test('accepts a type without scope and a breaking-change marker', () => {
    expect(checkCommitMessage('chore!: drop Node 18')).toEqual([]);
  });

  test('ignores git comments when checking the subject', () => {
    expect(checkCommitMessage('# comment\n\ndocs: fix typo\n')).toEqual([]);
    expect(checkCommitMessage('# docs: comment only\n')).toHaveLength(1);
  });

  test('rejects an invalid subject even with a sign-off', () => {
    const problems = checkCommitMessage(
      'Update stuff\n\nSigned-off-by: Jane Doe <jane@example.com>',
    );
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('Conventional Commit');
  });

  test('rejects an unknown type', () => {
    expect(checkCommitMessage('feature: x')).toHaveLength(1);
  });

  test('accepts git-generated merge and fixup subjects', () => {
    expect(checkCommitMessage("Merge branch 'main' into feat/x")).toEqual([]);
    expect(checkCommitMessage('fixup! feat(forms): add honeypot')).toEqual([]);
  });
});
