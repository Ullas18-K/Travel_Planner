import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

export async function createMCPClient(serverName, command, args = []) {
  const transport = new StdioClientTransport({ command, args });
  const client = new Client({ name: `travel-planner-${serverName}`, version: '1.0.0' });
  await client.connect(transport);
  return client;
}

export async function callMCPTool(client, toolName, toolArgs = {}) {
  const result = await client.callTool({ name: toolName, arguments: toolArgs });
  return result.content?.[0]?.text ?? JSON.stringify(result.content);
}
