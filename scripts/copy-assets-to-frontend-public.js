// scripts/copy-assets-to-frontend-public.js
// Copies frontend/src/assets/ttu-logo.jpeg to frontend/public/ttu-logo.jpeg
const fs = require('fs');
const path = require('path');

const repoRoot = path.join(__dirname, '..');
const srcPath = path.join(repoRoot, 'frontend', 'src', 'assets', 'ttu-logo.jpeg');
const destDir = path.join(repoRoot, 'frontend', 'public');
const destPath = path.join(destDir, 'ttu-logo.jpeg');

if (!fs.existsSync(srcPath)) {
  console.error('Source image not found:', srcPath);
  process.exit(1);
}

if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

fs.copyFileSync(srcPath, destPath);
console.log('Copied', srcPath, '->', destPath);
