/**
 * process-tagline-logo.js
 * Removes the white background from logo-3d-tagline.png and trims margins,
 * overwriting logo-3d-transparent.png.
 */
const sharp = require('sharp');
const path = require('path');

const inputPath = path.join(__dirname, '..', 'public', 'logo-3d-tagline.png');
const tempPath = path.join(__dirname, '..', 'public', 'logo-3d-tagline-temp.png');
const outputPath = path.join(__dirname, '..', 'public', 'logo-3d-transparent.png');

const WHITE_THRESHOLD = 238; // Slightly higher threshold to preserve light blue glow

async function processLogo() {
  console.log(`Processing new logo: ${inputPath}...`);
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
    } else if (r > 215 && g > 215 && b > 215) {
      // Smooth edge anti-aliasing
      const brightness = Math.max(r, g, b);
      const alpha = Math.round(((255 - brightness) / (255 - 215)) * 255);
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
  console.log(`✓ Processed logo saved to → ${outputPath}`);
  console.log(`  Dimensions: ${finalMetadata.width}px x ${finalMetadata.height}px`);
}

processLogo().catch(err => {
  console.error('Processing error:', err.message);
});
