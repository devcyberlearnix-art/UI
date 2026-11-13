import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const outDir = path.resolve('test-assets');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

async function generateAssets() {
  console.log('Generating test assets in', outDir);

  // 1. Desktop 16:9 Banner (1920x1080)
  const svgDesktop = `
    <svg width="1920" height="1080" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#2A1B28;stop-opacity:1" />
          <stop offset="50%" style="stop-color:#5B3E57;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#9A6B56;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="1920" height="1080" fill="url(#grad1)" />
      <circle cx="960" cy="540" r="350" fill="none" stroke="#FFFEFA" stroke-width="4" stroke-opacity="0.3" />
      <text x="960" y="520" font-family="sans-serif" font-size="72" font-weight="bold" fill="#FFFEFA" text-anchor="middle">ASIVO ARCHITECTURE 2026</text>
      <text x="960" y="600" font-family="sans-serif" font-size="36" fill="#EDE8E1" text-anchor="middle">Verified Cloud-Native Sagas &amp; Distributed Systems</text>
    </svg>
  `;
  await sharp(Buffer.from(svgDesktop))
    .png()
    .toFile(path.join(outDir, 'test-banner-desktop.png'));
  console.log('✓ Created test-banner-desktop.png (1920x1080)');

  // 2. Mobile 9:16 Banner (1080x1920)
  const svgMobile = `
    <svg width="1080" height="1920" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#151413;stop-opacity:1" />
          <stop offset="50%" style="stop-color:#5B3E57;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#3A2637;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#grad2)" />
      <circle cx="540" cy="960" r="300" fill="none" stroke="#FFFEFA" stroke-width="3" stroke-opacity="0.3" />
      <text x="540" y="930" font-family="sans-serif" font-size="64" font-weight="bold" fill="#FFFEFA" text-anchor="middle">ASIVO MOBILE</text>
      <text x="540" y="1010" font-family="sans-serif" font-size="32" fill="#EDE8E1" text-anchor="middle">9:16 Portrait Curriculum</text>
    </svg>
  `;
  await sharp(Buffer.from(svgMobile))
    .png()
    .toFile(path.join(outDir, 'test-banner-mobile.png'));
  console.log('✓ Created test-banner-mobile.png (1080x1920)');

  // 3. Oversized image (>5MB)
  // Create a 6MB raw buffer file
  const oversizedBuffer = Buffer.alloc(5.5 * 1024 * 1024, 0x42);
  fs.writeFileSync(path.join(outDir, 'test-oversized.jpg'), oversizedBuffer);
  console.log('✓ Created test-oversized.jpg (5.5MB)');

  // 4. Invalid text file
  fs.writeFileSync(path.join(outDir, 'test-invalid.txt'), 'This is not an image');
  console.log('✓ Created test-invalid.txt');
}

generateAssets().catch(console.error);

