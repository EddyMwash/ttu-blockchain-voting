// scripts/sync-candidate-images.js
// Copies images from frontend/src/assets/candidates -> frontend/public/candidates
const fs = require('fs');
const path = require('path');

const repoRoot = path.join(__dirname, '..');
const srcDir = path.join(repoRoot, 'frontend', 'src', 'assets', 'candidates');
const destDir = path.join(repoRoot, 'frontend', 'public', 'candidates');

if (!fs.existsSync(srcDir)) {
  console.error('Source folder does not exist:', srcDir);
  console.error('Create the folder and place candidate images there (jpg/png/gif).');
  process.exit(1);
}

if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });

const files = fs.readdirSync(srcDir).filter(f => /\.(png|jpe?g|gif|webp)$/i.test(f));
if (files.length === 0) {
  console.log('No image files found in', srcDir);
  process.exit(0);
}

for (const f of files) {
  const s = path.join(srcDir, f);
  const d = path.join(destDir, f);
  fs.copyFileSync(s, d);
  console.log('Copied', f);
}
console.log('All candidate images synced to frontend/public/candidates');
