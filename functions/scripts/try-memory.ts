/**
 * Live check of memory, without Firestore or WhatsApp: runs the learning pass on a few sample
 * exchanges, then asks the assistant a follow-up question with what it learned.
 * Uses the OpenAI key from functions/.env (costs a few cents).
 *
 * Run from functions/:  npm run try:memory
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

import { Memory, memoryPrompt } from '../src/memory/memory';
import { learnFrom } from '../src/memory/learn';
import { getMcpAssistant } from '../src/mcp';
import { Language } from '../src/models/User';

const EXCHANGES: [string, string][] = [
  [
    "Aide-moi pour inscrire ma fille a l'ecole. elle a 10 ans, Kita he, tel aviv",
    "Pour l'inscription à Tel Aviv, passez par le site de la mairie (Digitel)…",
  ],
  [
    'Mon numéro de teudat zehut est 123456782, et on est chez Maccabi',
    "Merci ! Pour Maccabi, vous pouvez prendre rendez-vous dans l'application…",
  ],
  ['What is the dollar rate today?', 'Today the Bank of Israel rate is 3.65 ₪ per dollar.'],
  ['Actually we just moved to Netanya last week', 'Welcome to Netanya! You will need to update your address…'],
];

async function main() {
  let memories: Memory[] = [];
  let n = 0;
  for (const [user, answer] of EXCHANGES) {
    const c = await learnFrom(memories, user, answer);
    for (const r of c.remove) memories = memories.filter((m) => m.id !== r);
    for (const u of c.update) memories = memories.map((m) => (m.id === u.id ? { ...m, text: u.text } : m));
    for (const a of c.add) memories.push({ id: `m${++n}`, text: a.text, kind: a.kind, createdAt: 0, updatedAt: 0 });
    console.log(`\n> ${user}\n  changes: ${JSON.stringify(c)}`);
  }
  console.log('\nMemory now:\n' + memories.map((m) => `  [${m.id}] (${m.kind}) ${m.text}`).join('\n'));

  const question = 'Comment je l’inscris pour l’année prochaine ?';
  console.log(`\n> ${question}`);
  const reply = await getMcpAssistant(Language.FRENCH).processRequest(question, Language.FRENCH, [], {
    extraInstructions: memoryPrompt(memories),
  });
  console.log(reply);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
