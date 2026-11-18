import {
  FunctionTool,
  Response,
  ResponseInput,
} from 'openai/resources/responses/responses';
import {
  getOpenAiInstance,
  LLM_Model,
  REASONING_EFFORT,
  WEB_SEARCH_TOOL,
} from '../services/openai.service';



export class LLMService {
  // Reuse the main bot's OpenAI client so both paths use the same API key.
  private openai = getOpenAiInstance().getClient();

  async askAi(
    input: ResponseInput,
    tools: FunctionTool[] = [],
    previousResponseId?: string,
  ): Promise<Response> {
    return this.openai.responses.create({
      model: LLM_Model.gpt_5,
      input,
      previous_response_id: previousResponseId,
      tools: [WEB_SEARCH_TOOL, ...tools],
      tool_choice: 'auto',
      reasoning: { effort: REASONING_EFFORT },
    });
  }
}
