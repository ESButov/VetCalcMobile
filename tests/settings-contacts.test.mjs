import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  getSupportContacts,
  isSupportUrl,
  openSupportContact,
} from '../src/features/settings/contacts.ts';

test('ships with no invented or private contact destination', () => {
  assert.deepEqual(getSupportContacts(), []);
});

test('accepts a plain email address or an HTTPS support page', () => {
  assert.ok(isSupportUrl('mailto:support@example.com'));
  assert.ok(isSupportUrl('https://support.example.com/contact'));
  assert.ok(isSupportUrl('https://t.me/example_support'));
});

test('rejects malformed, unsupported and deceptive destinations', () => {
  for (const url of [
    '',
    'mail:team@example.com',
    'mailto:team',
    'mailto:team@example.com?bcc=other@example.com',
    'mailto:team@example.com%0D%0ABcc:other@example.com',
    'javascript:void(0)',
    'data:text/plain,example',
    'http://example.com',
    '//example.com',
    'https://',
    'https:///example.com',
    'https://example.com@attacker.example',
    'https://example.com\\contact',
    'https://example.com/%0A',
    'https://exa mple.com',
    'https://.example.com',
  ]) {
    assert.equal(isSupportUrl(url), false, url);
  }
});

test('filters invalid and duplicate entries in the approved configuration', () => {
  assert.deepEqual(
    getSupportContacts([
      { label: ' Email ', url: 'mailto:support@example.com' },
      { label: 'Duplicate', url: 'mailto:support@example.com' },
      { label: ' ', url: 'https://example.com' },
      { label: 'Unsupported', url: 'http://example.com' },
    ]),
    [{ label: 'Email', url: 'mailto:support@example.com' }],
  );
});

test('hands a valid link to the system once and reports a missing handler', async () => {
  const valid = { label: 'Support', url: 'mailto:support@example.com' };
  const opened = [];
  assert.equal(await openSupportContact(valid, async (url) => opened.push(url)), 'opened');
  assert.deepEqual(opened, [valid.url]);
  assert.equal(
    await openSupportContact(valid, async () => {
      throw new Error('No handler');
    }),
    'unavailable',
  );
  assert.equal(
    await openSupportContact({ ...valid, url: 'javascript:void(0)' }, async (url) =>
      opened.push(url),
    ),
    'invalid',
  );
  assert.deepEqual(opened, [valid.url]);
});
