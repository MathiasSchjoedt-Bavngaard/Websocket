import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

if (!fs.existsSync(distDir)) {
  console.error('Error: dist/ directory not found. Run "npm run build" first.');
  process.exit(1);
}

const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
const zipName = `${pkg.name}-${pkg.version}.zip`;
const outPath = path.join(rootDir, zipName);

if (fs.existsSync(outPath)) {
  fs.rmSync(outPath, { force: true });
}

if (process.platform === 'win32') {
  const escapedDist = path.join(distDir, '*').replace(/'/g, "''");
  const escapedOut = outPath.replace(/'/g, "''");
  execFileSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-Command',
      `Compress-Archive -Path '${escapedDist}' -DestinationPath '${escapedOut}' -Force`,
    ],
    { stdio: 'inherit' }
  );
} else {
  execFileSync('zip', ['-r', outPath, '.'], { cwd: distDir, stdio: 'inherit' });
}

const sizeKB = (fs.statSync(outPath).size / 1024).toFixed(1);
console.log(`Created ${zipName} (${sizeKB} KB)`);
