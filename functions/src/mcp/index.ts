import { Language } from '../models/User';
import { AssistantService } from './assistant.service';
import { ContactTool } from './tools/contacts/contacts.tool';
import { GovServicesTool } from './tools/gov-services/gov-services.tool';
import { BenefitsTool } from './tools/benefits/benefits.tool';
import { BankingTool } from './tools/banking/banking.tool';
import { HealthcareTool } from './tools/healthcare/healthcare.tool';
import { TransportationTool } from './tools/transportation/transportation.tool';
import { ExchangeRatesTool } from './tools/exchange-rates/exchange-rates.tool';
import { HebcalTool } from './tools/hebcal/hebcal.tool';
import { SupermarketTool } from './tools/supermarket/supermarket.tool';
import { RestaurantsTool } from './tools/restaurants/restaurants.tool';
import { SuperPharmTool } from './tools/superpharm/superpharm.tool';
import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';

/**
 * MCP tool language based
 */
export interface McpTool {
  name: string;
  description: string;
  inputSchema: any;
  handler: (args: any) => Promise<CallToolResult>;
}

export class McpServer {
  private tools: McpTool[] = [];
  private language: Language;

  constructor(language: Language) {
    this.language = language;

    this.registerTools();
  }

  private registerTools() {
    const tools = [
      ContactTool,
      GovServicesTool,
      BenefitsTool,
      BankingTool,
      HealthcareTool,
      TransportationTool,
      ExchangeRatesTool,
      HebcalTool,
      SupermarketTool,
      RestaurantsTool,
      SuperPharmTool,
    ];

    tools.forEach((t) => this.tools.push(new t(this.language).getTool()));
  }

  registerTool(tool: McpTool) {
    this.tools.push(tool);
  }

  getTools(): McpTool[] {
    return this.tools;
  }

  async callTool(name: string, args: any): Promise<CallToolResult> {
    const tool = this.tools.find((t) => t.name === name);
    if (!tool) {
      throw new Error(`Tool ${name} not found`);
    }

    return tool.handler(args);
  }
}



export function getMcpAssistant(language: Language): AssistantService {
  const mcpServer = new McpServer(language);

  return new AssistantService(mcpServer);
}
