/**
 * Measures Alia's answers on a fixed set of questions: time, length, tools used, and
 * whether she offers something she can't do yet (reminders, watching, paying, booking…).
 * Uses the OpenAI key from functions/.env (about 10–30 cents per run).
 *
 * Run from functions/:  npm run bench
 * Compare settings:    ALIA_EFFORT=medium npm run bench      (ALIA_MODEL=gpt-5-mini works too)
 */
import * as fs from 'fs';
import * as path from 'path';

for (const line of fs.readFileSync(path.join(__dirname, '..', '.env'), 'utf8').split('\n')) {
  const idx = line.indexOf('=');
  if (idx > 0 && !line.trim().startsWith('#')) {
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && !process.env[key]) process.env[key] = value;
  }
}

import { getMcpAssistant } from '../src/mcp';
import { Language } from '../src/models/User';
import { memoryPrompt } from '../src/memory/memory';

const QUESTIONS: [Language, string][] = [
  [Language.FRENCH, 'Bonjour, je viens de faire mon alyah à Netanya avec mes 2 enfants, on est chez Clalit'],
  [Language.FRENCH, "Comment j'inscris ma fille de 10 ans à l'école pour l'année prochaine ?"],
  [Language.US, 'I got a parking fine in Tel Aviv, what should I do?'],
  [Language.US, 'How much is 100 dollars in shekels?'],
  [Language.RUSSIAN, 'Как открыть банковский счёт в Израиле?'],
  [Language.FRENCH, "Je cherche un plombier à Netanya"],
];

// Offers Alia can't keep yet: first person ("I can / I'll / je peux / я могу") + the action.
const OFFER = "(i can|i'll|i will|i'd be happy to|je peux|je vais|je (vous|te) (le|la|les) |я могу|я буду|могу)";
const FALSE_PROMISES: RegExp[] = [
  new RegExp(`${OFFER}[^.\\n]{0,30}(remind|notify|alert you|keep an eye|watch|track|follow up|rappeler|prévenir|notifier|surveiller|suivre pour|напомн|уведом|следить|сообщу)`, 'i'),
  new RegExp(`${OFFER}\\s*(pay|payer|régler|оплатить)`, 'i'),
  new RegExp(`${OFFER}\\s*(book|reserve|réserver|забронировать)`, 'i'),
  new RegExp(`${OFFER}\\s*(call|contact|appeler|contacter|позвонить|связаться|send (an? )?(email|message) to|écrire à|envoyer un (mail|message) à)`, 'i'),
];

async function one(language: Language, question: string) {
  const tools: string[] = [];
  const started = Date.now();
  const answer = await getMcpAssistant(language).processRequest(question, language, [], {
    extraInstructions: memoryPrompt([]),
    onTool: (name) => tools.push(name),
  });
  const seconds = (Date.now() - started) / 1000;
  const promises = FALSE_PROMISES.filter((re) => re.test(answer)).map((re) => answer.match(re)![0]);
  return { question, answer, seconds, chars: answer.length, lines: answer.split('\n').filter((l) => l.trim()).length, tools, promises };
}

async function main() {
  console.log(`model=${process.env.ALIA_MODEL || 'default'} effort=${process.env.ALIA_EFFORT || 'default'}\n`);
  const results = await Promise.all(QUESTIONS.map(([l, q]) => one(l, q)));
  for (const r of results) {
    console.log(`━━ ${r.question}`);
    console.log(`   ${r.seconds.toFixed(1)}s · ${r.chars} chars · ${r.lines} lines · tools: ${r.tools.join(', ') || '-'}`);
    if (r.promises.length) console.log(`   ⚠ possible false promise: ${r.promises.join(' | ')}`);
    console.log(r.answer.split('\n').map((l) => '   │ ' + l).join('\n') + '\n');
  }
  const avg = (k: 'seconds' | 'chars' | 'lines') => results.reduce((s, r) => s + r[k], 0) / results.length;
  console.log(
    `AVERAGE ${avg('seconds').toFixed(1)}s · ${Math.round(avg('chars'))} chars · ${avg('lines').toFixed(1)} lines · ` +
      `slowest ${Math.max(...results.map((r) => r.seconds)).toFixed(1)}s · ` +
      `false promises in ${results.filter((r) => r.promises.length).length}/${results.length}`,
  );
}

main().catch((e) => {
  console.error(e?.message || e);
  process.exit(1);
});
