import 'dotenv/config';
import { createRestServer } from '../src/connectors/rest.js';

const port = parseInt(process.env.OIKOS_REST_PORT ?? '3000');
const host = process.env.OIKOS_REST_HOST ?? '0.0.0.0';

const server = createRestServer({
  chainId: parseInt(process.env.OIKOS_CHAIN_ID ?? '56'),
  rpcUrl: process.env.OIKOS_RPC_URL ?? 'https://bsc-dataseed.bnbchain.org',
  privateKey: process.env.OIKOS_PRIVATE_KEY,
  apiBaseUrl: process.env.OIKOS_API_URL,
  dryRun: process.env.OIKOS_DRY_RUN !== 'false',
  maxSwapAmount: process.env.OIKOS_MAX_SWAP_AMOUNT ?? '1.0',
  maxBorrowAmount: process.env.OIKOS_MAX_BORROW_AMOUNT ?? '5.0',
  authToken: process.env.OIKOS_REST_AUTH_TOKEN,
  basePath: process.env.OIKOS_REST_BASE_PATH ?? '',
  publicHost: process.env.OIKOS_REST_PUBLIC_HOST,
  publicPort: process.env.OIKOS_REST_PUBLIC_PORT ? parseInt(process.env.OIKOS_REST_PUBLIC_PORT) : port,
  publicScheme: (process.env.OIKOS_REST_PUBLIC_SCHEME as 'http' | 'https' | undefined) ?? 'http',
});

server.listen(port, host, () => {
  // eslint-disable-next-line no-console
  console.log(`Oikos REST server listening on http://${host}:${port}`);
  // eslint-disable-next-line no-console
  console.log(`OpenAPI spec: http://${host}:${port}/openapi.json`);
});
