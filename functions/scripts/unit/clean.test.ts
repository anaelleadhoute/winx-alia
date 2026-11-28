import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanAnswer } from '../../src/chat/clean';

test('web search citations are kept once, without the tracking tag', () => {
  const a = '- Pay online. ([tel-aviv.gov.il](https://www.tel-aviv.gov.il/a.aspx?utm_source=openai))\n' +
    '- Appeal in 30 days. ([tel-aviv.gov.il](https://www.tel-aviv.gov.il/b.aspx?x=1&utm_source=openai))\n' +
    'If you ignore it, fees follow. ([tel-aviv.gov.il](https://www.tel-aviv.gov.il/a.aspx?utm_source=openai))';
  assert.equal(
    cleanAnswer(a),
    '- Pay online. ([tel-aviv.gov.il](https://www.tel-aviv.gov.il/a.aspx))\n' +
      '- Appeal in 30 days. ([tel-aviv.gov.il](https://www.tel-aviv.gov.il/b.aspx?x=1))\n' +
      'If you ignore it, fees follow.',
  );
});

test('other parameters stay', () => {
  assert.equal(cleanAnswer('([x](https://a.il/p?utm_source=openai&id=5))'), '([x](https://a.il/p?id=5))');
  assert.equal(cleanAnswer('Plain answer, no links.'), 'Plain answer, no links.');
});
