/**
 * remove-logo-bg.js
 * Removes the white background from logo-3d.png using sharp.
 * Strategy: convert each pixel close to white (R>230, G>230, B>230) to transparent.
 */
const sharp = require('sharp');

const path = require('path');

const inputPath = path.join(__dirname, '..', 'public', 'logo-3d.png');
const outputPath = path.join(__dirname, '..', 'public', 'logo-3d-transparent.png');

// Threshold: pixels with all RGB channels above this value are considered "white background"
const WHITE_THRESHOLD = 230;

async function removeBg() {
  const image = sharp(inputPath);
  const { width, height } = await image.metadata();

  // Get raw RGBA pixel data (we'll add alpha channel)
  const { data } = await image
    .ensureAlpha()          // adds alpha=255 to every pixel (RGB→RGBA)
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Walk every pixel and set alpha=0 for near-white pixels
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    if (r > WHITE_THRESHOLD && g > WHITE_THRESHOLD && b > WHITE_THRESHOLD) {
      // Near-white: make fully transparent
      data[i + 3] = 0;
    } else if (r > 210 && g > 210 && b > 210) {
      // Light grey edge: partial transparency for anti-alias blend
      const brightness = Math.max(r, g, b);
      const alpha = Math.round(((255 - brightness) / (255 - 210)) * 255);
      data[i + 3] = alpha;
    }
    // All other pixels keep alpha=255 (opaque)
  }

  await sharp(Buffer.from(data), {
    raw: { width, height, channels: 4 },
  })
    .png({ compressionLevel: 9 })
    .toFile(outputPath);

  console.log(`✓ Saved transparent logo → ${outputPath}`);
  console.log(`  Width: ${width}px  Height: ${height}px`);
}

removeBg().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
