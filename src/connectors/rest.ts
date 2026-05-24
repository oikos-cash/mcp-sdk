import { createServer, type IncomingMessage, type ServerResponse, type Server } from 'http';
import { OikosSDK } from '../index.js';
import { toolDefinitions, type ToolDef } from '../mcp/tools.js';
import { DEFAULT_GUARDRAILS, type GuardrailConfig } from '../mcp/guardrails.js';
import { summarize } from '../mcp/summaries.js';

export interface OikosRestConfig {
  chainId?: number;
  rpcUrl?: string;
  privateKey?: string;
  apiBaseUrl?: string;
  wsUrl?: string;
  dryRun?: boolean;
  maxSwapAmount?: string;
  maxBorrowAmount?: string;
  /** Optional Bearer token required on POST /tools/* requests. If unset, no auth. */
  authToken?: string;
  /** Path prefix for the API, default "" (root). E.g. "/api" yields "/api/tools". */
  basePath?: string;
  /** Hostname/IP exposed in the OpenAPI server URL. Default "localhost". */
  publicHost?: string;
  /** Public port for the OpenAPI server URL. Default matches listen port. */
  publicPort?: number;
  /** "http" | "https" for the OpenAPI server URL. Default "http". */
  publicScheme?: 'http' | 'https';
}

function bigIntReplacer(_key: string, value: any) {
  return typeof value === 'bigint' ? value.toString() : value;
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(body, bigIntReplacer, 2));
}

function sendCors(res: ServerResponse): void {
  res.writeHead(204, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  });
  res.end();
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf-8');
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (e: any) {
        reject(new Error(`Invalid JSON body: ${e.message}`));
      }
    });
    req.on('error', reject);
  });
}

/**
 * Convert the SDK tool registry into an OpenAPI 3.0 specification.
 * Each tool becomes a POST endpoint at `${basePath}/tools/{name}`.
 */
export function generateOpenApiSpec(
  tools: ToolDef[],
  opts: { basePath?: string; serverUrl?: string; title?: string; version?: string } = {},
): Record<string, any> {
  const basePath = opts.basePath ?? '';
  const paths: Record<string, any> = {};

  for (const tool of tools) {
    const isWrite = tool.category === 'write';
    paths[`${basePath}/tools/${tool.name}`] = {
      post: {
        operationId: tool.name,
        summary: tool.description,
        tags: [isWrite ? 'write' : 'read'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: tool.inputSchema,
            },
          },
        },
        responses: {
          '200': {
            description: 'Tool result',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    summary: { type: 'string', description: 'Human-readable summary' },
                    result: { description: 'Raw tool output (any shape)' },
                  },
                },
              },
            },
          },
          '400': { description: 'Bad request / invalid input' },
          '401': { description: 'Missing or invalid Bearer token' },
          '500': { description: 'Tool execution failed' },
        },
        ...(isWrite ? { 'x-write': true } : {}),
      },
    };
  }

  paths[`${basePath}/tools`] = {
    get: {
      operationId: 'listTools',
      summary: 'List all available tools',
      tags: ['meta'],
      responses: {
        '200': {
          description: 'Tool list',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  tools: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        name: { type: 'string' },
                        description: { type: 'string' },
                        category: { type: 'string', enum: ['read', 'write'] },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  };

  paths[`${basePath}/health`] = {
    get: {
      operationId: 'health',
      summary: 'Health check',
      tags: ['meta'],
      responses: { '200': { description: 'OK' } },
    },
  };

  return {
    openapi: '3.0.3',
    info: {
      title: opts.title ?? 'Oikos Protocol REST API',
      version: opts.version ?? '1.0.0',
      description:
        'HTTP wrapper around the Oikos SDK tool registry. Each tool is a POST endpoint accepting a JSON body matching its input schema.',
    },
    servers: opts.serverUrl ? [{ url: opts.serverUrl }] : undefined,
    tags: [
      { name: 'read', description: 'Read-only queries (no transactions)' },
      { name: 'write', description: 'Write operations (transactions, deployments)' },
      { name: 'meta', description: 'Server metadata' },
    ],
    paths,
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
        },
      },
    },
  };
}

/**
 * Mount the Oikos REST routes on a handler. Returns a request handler
 * compatible with `http.createServer`.
 *
 * Routes:
 *   GET    {basePath}/health
 *   GET    {basePath}/openapi.json
 *   GET    {basePath}/tools
 *   POST   {basePath}/tools/:name
 */
export function createRestHandler(
  sdk: OikosSDK,
  guardrails: GuardrailConfig,
  opts: {
    authToken?: string;
    basePath?: string;
    publicHost?: string;
    publicPort?: number;
    publicScheme?: 'http' | 'https';
  } = {},
): (req: IncomingMessage, res: ServerResponse) => void {
  const basePath = opts.basePath ?? '';
  const toolByName = new Map(toolDefinitions.map((t) => [t.name, t]));

  return async (req, res) => {
    try {
      if (req.method === 'OPTIONS') {
        return sendCors(res);
      }

      const url = new URL(req.url ?? '/', 'http://internal');
      let pathname = url.pathname;
      if (basePath && pathname.startsWith(basePath)) {
        pathname = pathname.slice(basePath.length);
      }

      if (req.method === 'GET' && pathname === '/health') {
        return sendJson(res, 200, { status: 'ok', chainId: sdk.chainId });
      }

      if (req.method === 'GET' && pathname === '/openapi.json') {
        const port = opts.publicPort ?? (req.socket as any).localPort ?? 3000;
        const host = opts.publicHost ?? 'localhost';
        const scheme = opts.publicScheme ?? 'http';
        const serverUrl = `${scheme}://${host}:${port}${basePath}`;
        return sendJson(res, 200, generateOpenApiSpec(toolDefinitions, { basePath, serverUrl }));
      }

      if (req.method === 'GET' && pathname === '/tools') {
        return sendJson(res, 200, {
          tools: toolDefinitions.map((t) => ({
            name: t.name,
            description: t.description,
            category: t.category,
          })),
        });
      }

      const toolMatch = pathname.match(/^\/tools\/([a-zA-Z0-9_]+)$/);
      if (req.method === 'POST' && toolMatch) {
        if (opts.authToken) {
          const auth = req.headers.authorization ?? '';
          if (auth !== `Bearer ${opts.authToken}`) {
            return sendJson(res, 401, { error: 'Unauthorized' });
          }
        }

        const name = toolMatch[1];
        const tool = toolByName.get(name);
        if (!tool) {
          return sendJson(res, 404, { error: `Unknown tool: ${name}` });
        }

        let args: any;
        try {
          args = await readJsonBody(req);
        } catch (e: any) {
          return sendJson(res, 400, { error: e.message });
        }

        try {
          const result = await tool.handler(sdk, args ?? {}, guardrails);
          return sendJson(res, 200, {
            summary: summarize(tool.name, result),
            result: result ?? null,
          });
        } catch (e: any) {
          return sendJson(res, 500, { error: e.message ?? String(e) });
        }
      }

      sendJson(res, 404, { error: 'Not found' });
    } catch (e: any) {
      sendJson(res, 500, { error: e.message ?? 'Internal error' });
    }
  };
}

/**
 * Build a fully configured HTTP server from an OikosRestConfig.
 * The server is returned unlistened — call `.listen(port)` to start it.
 */
export function createRestServer(config: OikosRestConfig = {}): Server {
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

  const handler = createRestHandler(sdk, guardrails, {
    authToken: config.authToken,
    basePath: config.basePath,
    publicHost: config.publicHost,
    publicPort: config.publicPort,
    publicScheme: config.publicScheme,
  });

  return createServer(handler);
}
