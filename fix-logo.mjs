import { Jimp } from 'jimp';

async function fix() {
  const image = await Jimp.read('public/logo.png');
  image.scan(0, 0, image.bitmap.width, image.bitmap.height, function(x, y, idx) {
    var red   = this.bitmap.data[idx + 0];
    var green = this.bitmap.data[idx + 1];
    var blue  = this.bitmap.data[idx + 2];
    var alpha = this.bitmap.data[idx + 3];
    
    // Teal color has high green/blue and lower red
    // Grey has similar R, G, B. 
    // The background is a checkerboard of dark greys (e.g., #2C2C2C and #212121)
    const isGrey = Math.abs(red - green) < 20 && Math.abs(green - blue) < 20;
    
    if (isGrey) {
      // Make it transparent
      this.bitmap.data[idx + 3] = 0;
    }
  });
  image.write('public/logo.png');
  console.log('Done!');
}
fix();
