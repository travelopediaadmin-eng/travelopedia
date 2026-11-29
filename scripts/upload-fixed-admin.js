const ftp = require('basic-ftp');
const path = require('path');
const fs = require('fs');

async function robustUpload() {
  const client = new ftp.Client();
  client.ftp.verbose = true;
  client.ftp.timeout = 60000; // 60s timeout

  try {
    console.log('Connecting to HostGator FTP...');
    await client.access({
      host: '119.18.54.171',
      user: 'travelo@thetravelopedia.com',
      password: 'Travelo@#$26',
      port: 21,
      secure: false
    });

    console.log('Connected! Uploading remaining files...');
    const deployDir = path.join(__dirname, '..', 'deploy_package');

    // 1. Upload admin folder
    console.log('\n--- 1. Uploading admin folder ---');
    await client.uploadFromDir(path.join(deployDir, 'admin'), 'admin');

    // 2. Upload api folder
    console.log('\n--- 2. Uploading api folder (PHP live endpoints) ---');
    if (fs.existsSync(path.join(deployDir, 'api'))) {
      await client.uploadFromDir(path.join(deployDir, 'api'), 'api');
    }

    // 3. Upload _next static chunks
    console.log('\n--- 3. Uploading _next static chunks ---');
    await client.uploadFromDir(path.join(deployDir, '_next', 'static', 'chunks'), '_next/static/chunks');

    // 4. Upload portal, contact, custom-tour pages
    console.log('\n--- 4. Uploading portal, contact, custom-tour ---');
    const pagesToUpload = ['portal', 'contact', 'custom-tour'];
    for (const p of pagesToUpload) {
      if (fs.existsSync(path.join(deployDir, `${p}.html`))) {
        await client.uploadFrom(path.join(deployDir, `${p}.html`), `${p}.html`);
      }
      if (fs.existsSync(path.join(deployDir, p))) {
        await client.uploadFromDir(path.join(deployDir, p), p);
      }
    }

    // 5. Upload root html files and .htaccess
    console.log('\n--- 5. Uploading index.html and .htaccess ---');
    await client.uploadFrom(path.join(deployDir, 'index.html'), 'index.html');
    await client.uploadFrom(path.join(deployDir, '.htaccess'), '.htaccess');

    console.log('\n=== ALL FILES SUCCESSFULLY UPLOADED AND LIVE! ===');
  } catch (err) {
    console.error('Upload error:', err);
  } finally {
    client.close();
  }
}

robustUpload();
