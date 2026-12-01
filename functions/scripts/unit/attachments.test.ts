/** Unit tests for photos, documents and voice notes (no network). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Attachment, contentParts, historyText, kindOf, MAX_BYTES, refusal, splitPath } from '../../src/chat/attachments';

const file = (kind: Attachment['kind'], mime: string, size = 3): Attachment => ({ kind, mime, data: Buffer.alloc(size, 1) });

test('what kind of file it is, from WhatsApp’s type or the file name', () => {
  assert.deepEqual(kindOf('image/jpeg'), { kind: 'image', mime: 'image/jpeg' });
  assert.deepEqual(kindOf('audio/ogg; codecs=opus'), { kind: 'audio', mime: 'audio/ogg' });
  assert.deepEqual(kindOf('application/pdf', 'facture.pdf'), { kind: 'pdf', mime: 'application/pdf' });
  assert.deepEqual(kindOf(undefined, '/Users/me/Arnona 2026.PNG'), { kind: 'image', mime: 'image/png' });
  assert.deepEqual(kindOf(undefined, 'note.m4a'), { kind: 'audio', mime: 'audio/mp4' });
  assert.equal(kindOf('application/vnd.ms-excel', 'budget.xls'), undefined);
  assert.equal(kindOf('image/heic', 'photo.heic'), undefined);
});

test('size limits', () => {
  assert.equal(refusal(file('image', 'image/jpeg')), undefined);
  assert.equal(refusal(file('image', 'image/jpeg', MAX_BYTES.image + 1)), 'too_big');
  assert.equal(refusal(file('audio', 'audio/ogg', 0)), 'empty');
});

test('the model gets the text, then each photo or PDF; voice notes are not passed as files', () => {
  const parts = contentParts('C’est quoi ?', [file('image', 'image/png'), file('pdf', 'application/pdf'), file('audio', 'audio/ogg')]);
  assert.deepEqual(parts.map((p) => p.type), ['input_text', 'input_image', 'input_file']);
  assert.equal(parts[1].image_url, 'data:image/png;base64,AQEB');
  assert.equal(parts[2].file_data, 'data:application/pdf;base64,AQEB');
  assert.equal(parts[2].filename, 'document.pdf');
});

test('the history keeps a marker, not the file', () => {
  assert.equal(historyText('C’est quoi ?', [file('image', 'image/png')]), '[photo] C’est quoi ?');
  assert.equal(historyText('', [file('pdf', 'application/pdf')]), '[PDF document]');
  assert.equal(historyText('bonjour', []), 'bonjour');
  assert.equal(historyText('ce que j’ai dit', [file('audio', 'audio/ogg')]), 'ce que j’ai dit');
});

test('file paths typed or dragged into the terminal', () => {
  assert.deepEqual(splitPath('/tmp/a.jpg c’est quoi ?'), { path: '/tmp/a.jpg', rest: 'c’est quoi ?' });
  assert.deepEqual(splitPath('/Users/me/Arnona\\ 2026.png  what is this'), { path: '/Users/me/Arnona 2026.png', rest: 'what is this' });
  assert.deepEqual(splitPath("'/Users/me/My Bill.pdf' explain"), { path: '/Users/me/My Bill.pdf', rest: 'explain' });
  assert.deepEqual(splitPath('"~/Desktop/a b.jpg"'), { path: '~/Desktop/a b.jpg', rest: '' });
});
