const fs = require('fs');
const path = require('path');

function findJsFiles(dir, results = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      findJsFiles(full, results);
    } else {
      if (/\.jsx?$/.test(entry.name)) results.push(full);
    }
  }
  return results;
}

const repoRoot = path.resolve(__dirname, '..');
const src = path.join(repoRoot, 'src');
let found = [];
try {
  if (fs.existsSync(src)) {
    found = findJsFiles(src);
  }
} catch (err) {
  console.error('Error scanning src:', err);
  process.exit(2);
}

if (found.length > 0) {
  console.error('\nERROR: .js/.jsx files detected in src:');
  for (const f of found) console.error(' -', f.replace(repoRoot + path.sep, ''));
  console.error('\nRemove these files before committing.');
  process.exit(1);
}

console.log('OK — no .js/.jsx files found in src.');
process.exit(0);
