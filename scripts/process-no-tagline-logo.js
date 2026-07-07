/**
 * process-no-tagline-logo.js
 * Removes the white background from Logo 3D.png (without tagline) and trims margins,
 * saving to logo-3d-no-tagline-transparent.png.
 */
const sharp = require('sharp');
const path = require('path');

const inputPath = path.join('C:', 'Users', 'ramak', 'Downloads', 'Logo 3D.png');
const tempPath = path.join(__dirname, '..', 'public', 'logo-3d-temp.png');
const outputPath = path.join(__dirname, '..', 'public', 'logo-3d-no-tagline-transparent.png');

const WHITE_THRESHOLD = 230;

async function processLogo() {
  console.log(`Processing no-tagline logo: ${inputPath}...`);
  const image = sharp(inputPath);
  const { width, height } = await image.metadata();

  const { data } = await image
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    if (r > WHITE_THRESHOLD && g > WHITE_THRESHOLD && b > WHITE_THRESHOLD) {
      data[i + 3] = 0; // Make transparent
    } else if (r > 210 && g > 210 && b > 210) {
      // Smooth edge anti-aliasing
      const brightness = Math.max(r, g, b);
      const alpha = Math.round(((255 - brightness) / (255 - 210)) * 255);
      data[i + 3] = alpha;
    }
  }

  // Write temporary transparent image
  await sharp(Buffer.from(data), {
    raw: { width, height, channels: 4 },
  })
    .png()
    .toFile(tempPath);

  // Crop the temporary image to get rid of margins
  await sharp(tempPath)
    .trim({ threshold: 10 })
    .png({ compressionLevel: 9 })
    .toFile(outputPath);

  // Clean up temp file
  const fs = require('fs');
  fs.unlinkSync(tempPath);

  const finalMetadata = await sharp(outputPath).metadata();
  console.log(`✓ Processed no-tagline logo saved to → ${outputPath}`);
  console.log(`  Dimensions: ${finalMetadata.width}px x ${finalMetadata.height}px`);
}

processLogo().catch(err => {
  console.error('Processing error:', err.message);
});
