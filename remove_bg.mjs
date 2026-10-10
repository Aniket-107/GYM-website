import { removeBackground } from '@imgly/background-removal-node';
import fs from 'fs';

async function processImage() {
  const inputPath = 'C:/Users/Asus/.gemini/antigravity-ide/brain/9ca630ca-0d9e-4444-b896-ee25109b66ae/.user_uploaded/media_1791533890686.jpg';
  const outputPath = 'public/hero_cutout.png';

  try {
    console.log('Starting background removal...');
    const fileURI = 'file:///' + inputPath;
    const blob = await removeBackground(fileURI);
    console.log('Background removed, saving...');
    const buffer = Buffer.from(await blob.arrayBuffer());
    fs.writeFileSync(outputPath, buffer);
    console.log('Done!');
  } catch (error) {
    console.error('Error:', error);
  }
}

processImage();
