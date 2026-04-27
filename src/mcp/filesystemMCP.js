import { createMCPClient, callMCPTool } from './client.js';
import path from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outputDir = path.resolve(__dirname, '../../outputs');

let client = null;

export async function initFilesystemMCP() {
  try {
    client = await createMCPClient(
      'filesystem',
      'npx',
      ['-y', '@modelcontextprotocol/server-filesystem', outputDir]
    );
  } catch (err) {
    console.warn('⚠️  Filesystem MCP initialization failed:', err.message);
    client = null;
  }
}

export async function writeItinerary(filename, content) {
  // MCP filesystem has issues - always use direct fallback
  console.log('  📝 Writing file directly (MCP disabled)...');
  console.log('  📂 Target file:', filename);
  
  try {
    const { writeItineraryFallback } = await import('../utils/itineraryWriter.js');
    const fullPath = await writeItineraryFallback(filename, content);
    console.log('  ✅ File saved successfully at:', fullPath);
    
    // Verify file exists
    if (existsSync(fullPath)) {
      console.log('  ✅ File verified on disk!');
    } else {
      console.log('  ⚠️  Warning: File may not have been saved');
    }
    
    return fullPath;
  } catch (err) {
    console.error('  ❌ File write failed:', err.message);
    throw err;
  }
}

export async function closeFilesystemMCP() {
  if (client) {
    try {
      await client.close();
    } catch (err) {
      console.warn('⚠️  Filesystem MCP close failed:', err.message);
    }
  }
}
