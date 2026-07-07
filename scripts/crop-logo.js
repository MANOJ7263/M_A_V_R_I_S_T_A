/**
 * crop-logo.js
 * Automatically crops the transparent logo to its non-transparent bounding box
 * so there is no unnecessary whitespace padding.
 */
const sharp = require('sharp');
const path = require('path');

const inputPath = path.join(__dirname, '..', 'public', 'logo-3d-transparent.png');
const outputPath = path.join(__dirname, '..', 'public', 'logo-3d-cropped.png');

async function cropLogo() {
  const image = sharp(inputPath);
  
  // sharp trim() trims pixels matching the border color (transparent in our case)
  await image
    .trim({ threshold: 10 }) // trim transparent background
    .png({ compressionLevel: 9 })
    .toFile(outputPath);

  const croppedMetadata = await sharp(outputPath).metadata();
  console.log(`✓ Trimmed and saved cropped logo → ${outputPath}`);
  console.log(`  New Width: ${croppedMetadata.width}px  New Height: ${croppedMetadata.height}px`);
}

cropLogo().catch(err => {
  console.error('Crop Error:', err.message);
});
