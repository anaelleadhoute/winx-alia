/**
 * Local smoke test for the MCP tool assistant.
 * Sends a few messages straight to the assistant and prints the answers.
 * No Firebase, no WhatsApp — just OpenAI + the tools.
 *
 * Run from the functions/ folder:
 *   npx tsx scripts/try-assistant.ts "your question here" [fr|us|ru]
 * With no arguments, it runs a short built-in demo.
 */
import * as fs from 'fs';
import * as path from 'path';

// Load the OpenAI key from .secret.local into the environment before anything else.
const secretPath = path.join(__dirname, '..', '.secret.local');
for (const line of fs.readFileSync(secretPath, 'utf8').split('\n')) {
  const idx = line.indexOf('=');
  if (idx > 0) {
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && !process.env[key]) process.env[key] = value;
  }
}

import { getMcpAssistant } from '../src/mcp';
import { Language } from '../src/models/User';

const LANGS: Record<string, Language> = {
  fr: Language.FRENCH,
  us: Language.US,
  ru: Language.RUSSIAN,
};

async function ask(text: string, language: Language) {
  console.log(`\n\u001b[36m> (${language}) ${text}\u001b[0m`);
  try {
    const answer = await getMcpAssistant(language).processRequest(text, language, []);
    console.log(answer);
  } catch (err: any) {
    console.error('FAILED:', err.message);
  }
}

async function main() {
  const [, , question, langArg] = process.argv;

  if (question) {
    await ask(question, LANGS[langArg || 'us'] || Language.US);
    return;
  }

  // Built-in demo covering several tools and all three languages.
  await ask('Combien font 500 euros en shekels ?', Language.FRENCH);
  await ask('I need a plumber in Netanya, do you have a contact?', Language.US);
  await ask('Как работает система здравоохранения в Израиле?', Language.RUSSIAN);
}

main().then(() => process.exit(0));
