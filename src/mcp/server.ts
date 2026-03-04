import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { OikosSDK } from '../index.js';
import { toolDefinitions } from './tools.js';
import { DEFAULT_GUARDRAILS, type GuardrailConfig } from './guardrails.js';
import { summarize } from './summaries.js';

export interface OikosMCPServerConfig {
  chainId?: number;
  rpcUrl?: string;
  privateKey?: string;
  apiBaseUrl?: string;
  wsUrl?: string;
  dryRun?: boolean;
  maxSwapAmount?: string;
  maxBorrowAmount?: string;
}

function bigIntReplacer(_key: string, value: any) {
  return typeof value === 'bigint' ? value.toString() : value;
}

export function createOikosMCPServer(config: OikosMCPServerConfig = {}): Server {
  const sdk = new OikosSDK({
    chainId: config.chainId ?? 56,
    rpcUrl: config.rpcUrl ?? 'https://bsc-dataseed.bnbchain.org',
    privateKey: config.privateKey,
    apiBaseUrl: config.apiBaseUrl,
    wsUrl: config.wsUrl,
    simulateBeforeWrite: true,
  });

  const guardrails: GuardrailConfig = {
    dryRun: config.dryRun ?? DEFAULT_GUARDRAILS.dryRun,
    maxSwapAmount: config.maxSwapAmount ?? DEFAULT_GUARDRAILS.maxSwapAmount,
    maxBorrowAmount: config.maxBorrowAmount ?? DEFAULT_GUARDRAILS.maxBorrowAmount,
    maxDeploymentFee: DEFAULT_GUARDRAILS.maxDeploymentFee,
  };

  const server = new Server(
    { name: 'oikos-protocol', version: '1.0.0' },
    { capabilities: { tools: {} } },
  );

  // List tools handler
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: toolDefinitions.map((t) => ({
      name: t.name,
      description: t.description,
      inputSchema: t.inputSchema,
    })),
  }));

  // Call tool handler
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    const tool = toolDefinitions.find((t) => t.name === name);
    if (!tool) {
      return {
        content: [{ type: 'text' as const, text: `Unknown tool: ${name}` }],
        isError: true,
      };
    }

    try {
      const result = await tool.handler(sdk, args ?? {}, guardrails);
      const summary = summarize(tool.name, result);
      const raw = result === undefined ? 'null' : JSON.stringify(result, bigIntReplacer, 2) ?? 'null';
      return {
        content: [
          { type: 'text' as const, text: summary },
          { type: 'text' as const, text: `\nRaw data:\n${raw}` },
        ],
      };
    } catch (error: any) {
      return {
        content: [{ type: 'text' as const, text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  });

  return server;
}
