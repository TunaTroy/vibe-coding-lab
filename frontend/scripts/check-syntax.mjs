import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { transform } from 'esbuild';

const sourceRoot = path.resolve('src');
const sourceFiles = [];

async function collectSourceFiles(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await collectSourceFiles(entryPath);
    } else if (/\.(js|jsx|mjs|cjs)$/.test(entry.name)) {
      sourceFiles.push(entryPath);
    }
  }
}

await collectSourceFiles(sourceRoot);

for (const filePath of sourceFiles) {
  await transform(await readFile(filePath, 'utf8'), {
    loader: 'jsx',
    sourcefile: filePath,
  });
}

console.log(`Syntax OK: ${sourceFiles.length} frontend source files`);
