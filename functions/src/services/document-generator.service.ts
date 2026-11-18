import { Language } from '../models/User';
import { getOpenAiInstance } from './openai.service';
import { generateDocumentPrompt } from './prompts';


export class DocumentGenerator {
  private openAI = getOpenAiInstance();
  async generateDocument(
    title: string,
    importantDetails: string,
  ): Promise<string> {
    const prompt = generateDocumentPrompt(
      Language.FRENCH,
      title,
      importantDetails,
    );
    return this.openAI.askWithoutContext(prompt!);
  }

}

export function getDocumentGenerator() {
  return new DocumentGenerator();
}
