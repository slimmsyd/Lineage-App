const sharp = require('sharp');

async function generateIcons() {
  const source = './public/original-logo.png'; // Your source logo

  // Generate favicon
  await sharp(source)
    .resize(32, 32)
    .toFile('./public/favicon.ico');

  // Generate icon
  await sharp(source)
    .resize(192, 192)
    .toFile('./public/icon.png');

  // Generate Apple icon
  await sharp(source)
    .resize(180, 180)
    .toFile('./public/apple-icon.png');

  // Generate OG image
  await sharp(source)
    .resize(1200, 630, {
      fit: 'contain',
      background: { r: 255, g: 255, b: 255, alpha: 1 }
    })
    .toFile('./public/og-image.png');
}

generateIcons().catch(console.error); 