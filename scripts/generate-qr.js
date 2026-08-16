import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';

// Target URL: Passed via argument (e.g. node scripts/generate-qr.js https://my-app.vercel.app)
const targetUrl = process.argv[2] || process.env.URL || 'https://my-video-invitation.vercel.app';
const outputSvgPath = path.join(process.cwd(), 'invitation-qr-code.svg');
const outputHtmlPath = path.join(process.cwd(), 'download-qr.html');

console.log('\n================================================================');
console.log(' ✨  AYA\'S 1ST BIRTHDAY AND CHRISTENING - TERMINAL QR CODE GENERATOR ');
console.log('================================================================\n');
console.log(` 📌 Target Vercel URL: \x1b[36m${targetUrl}\x1b[0m\n`);

async function run() {
  try {
    // 1. Print QR Code directly in the terminal
    const terminalQR = await QRCode.toString(targetUrl, { type: 'terminal', small: true });
    console.log(' Scan directly from your terminal:\n');
    console.log(terminalQR);
    console.log('\n----------------------------------------------------------------');

    // 2. Write SVG QR code file (vector format, perfect for print & high-res PNG conversion)
    const svgData = await QRCode.toString(targetUrl, {
      type: 'svg',
      margin: 2,
      color: {
        dark: '#0a0d14',
        light: '#ffffff'
      },
      errorCorrectionLevel: 'H'
    });

    fs.writeFileSync(outputSvgPath, svgData, 'utf8');
    console.log(` [✓] Vector SVG Saved: \x1b[32m${outputSvgPath}\x1b[0m`);

    // 3. Create standalone local HTML generator for instant 1024px PNG download
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Download High-Res QR Code</title>
  <script src="https://cdn.jsdelivr.net/npm/qrcode@1.5.4/build/qrcode.min.js"></script>
  <style>
    body { font-family: system-ui, sans-serif; background: #0b0d11; color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
    .card { background: #14171f; padding: 2rem; border-radius: 16px; border: 1px solid rgba(226,192,105,0.3); text-align: center; max-width: 400px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
    h2 { color: #e2c069; margin-top: 0; }
    canvas { background: #fff; padding: 12px; border-radius: 12px; margin: 1rem 0; }
    button { background: linear-gradient(135deg, #f5de9c, #e2c069, #b89535); color: #000; font-weight: bold; border: none; padding: 0.8rem 1.5rem; border-radius: 8px; cursor: pointer; font-size: 1rem; }
    button:hover { opacity: 0.9; }
  </style>
</head>
<body>
  <div class="card">
    <h2>Invitation QR Code Generator</h2>
    <p>Target URL: <br><strong style="color:#e2c069">${targetUrl}</strong></p>
    <canvas id="qrCanvas"></canvas>
    <br>
    <button onclick="downloadPNG()">Download 1024px PNG</button>
  </div>
  <script>
    const canvas = document.getElementById('qrCanvas');
    QRCode.toCanvas(canvas, "${targetUrl}", { width: 260, margin: 2, errorCorrectionLevel: 'H' });

    function downloadPNG() {
      const expCanvas = document.createElement('canvas');
      QRCode.toCanvas(expCanvas, "${targetUrl}", { width: 1024, margin: 2, errorCorrectionLevel: 'H' }, function() {
        const link = document.createElement('a');
        link.download = 'invitation-qr-code.png';
        link.href = expCanvas.toDataURL('image/png');
        link.click();
      });
    }
  </script>
</body>
</html>`;

    fs.writeFileSync(outputHtmlPath, htmlContent, 'utf8');
    console.log(` [✓] Standalone Downloader HTML Saved: \x1b[32m${outputHtmlPath}\x1b[0m`);

    console.log('\n================================================================');
    console.log(' Success! Your QR generator script execution is complete.');
    console.log(' To generate for a custom Vercel URL, run:');
    console.log('   node scripts/generate-qr.js https://your-actual-app.vercel.app');
    console.log('================================================================\n');

    process.exit(0);
  } catch (err) {
    console.error('Error generating QR code:', err);
    process.exit(1);
  }
}

run();
