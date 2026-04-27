import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export async function writeItineraryFallback(filename, content) {
  const outputDir = path.resolve('./outputs');
  await mkdir(outputDir, { recursive: true });
  const fullPath = path.join(outputDir, filename);
  await writeFile(fullPath, content, 'utf-8');
  return fullPath;
}
