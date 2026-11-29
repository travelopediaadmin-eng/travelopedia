const ftp = require('basic-ftp');
const path = require('path');
const fs = require('fs');

async function deployAll() {
  const client = new ftp.Client();
  client.ftp.verbose = true;
  client.ftp.timeout = 90000;

  try {
    console.log('Connecting to HostGator FTP...');
    await client.access({
      host: '119.18.54.171',
      user: 'travelo@thetravelopedia.com',
      password: 'Travelo@#$26',
      port: 21,
      secure: false
    });

    console.log('Connected! Starting targeted deploy to HostGator...');
    const deployDir = path.join(__dirname, '..', 'deploy_package');

    // 0. Clean up /admin/admin if created accidentally
    try {
      console.log('Checking /admin/admin cleanup...');
      await client.cd('/admin/admin');
      await client.clearWorkingDir();
      await client.cd('/admin');
      await client.removeDir('admin');
      console.log('Cleaned up accidental /admin/admin directory.');
    } catch (e) {
      // Ignore if not exists
    }

    // 1. Upload .htaccess and index.html at root
    console.log('\n--- 1. Uploading .htaccess and index.html ---');
    await client.cd('/');
    await client.uploadFrom(path.join(deployDir, '.htaccess'), '.htaccess');
    await client.uploadFrom(path.join(deployDir, 'index.html'), 'index.html');

    // 2. Upload api directory
    console.log('\n--- 2. Uploading api folder ---');
    if (fs.existsSync(path.join(deployDir, 'api'))) {
      await client.cd('/');
      await client.ensureDir('/api');
      await client.uploadFromDir(path.join(deployDir, 'api'));
    }

    // 2b. Upload data directory
    console.log('\n--- 2b. Uploading data folder (pre-seeded live storage) ---');
    const localDataDir = path.join(__dirname, '..', 'data');
    if (fs.existsSync(localDataDir)) {
      await client.cd('/');
      await client.ensureDir('/data');
      await client.uploadFromDir(localDataDir);
    }

    // 3. Upload admin folder completely
    console.log('\n--- 3. Uploading admin folder ---');
    await client.cd('/');
    await client.ensureDir('/admin');
    await client.uploadFromDir(path.join(deployDir, 'admin'));

    // 4. Upload portal, contact, custom-tour, account, etc.
    console.log('\n--- 4. Uploading public form pages ---');
    const pages = ['portal', 'contact', 'custom-tour', 'about', 'terms', 'privacy-policy', 'cancellation-policy', 'account'];
    for (const p of pages) {
      await client.cd('/');
      if (fs.existsSync(path.join(deployDir, `${p}.html`))) {
        await client.uploadFrom(path.join(deployDir, `${p}.html`), `${p}.html`);
      }
      if (fs.existsSync(path.join(deployDir, p))) {
        await client.ensureDir(`/${p}`);
        await client.uploadFromDir(path.join(deployDir, p));
      }
    }

    // 5. Upload _next/static/css (VITAL FOR STYLES)
    console.log('\n--- 5. Uploading _next/static/css ---');
    const staticDir = path.join(deployDir, '_next', 'static');
    await client.cd('/');
    await client.ensureDir('/_next/static/css');
    await client.uploadFromDir(path.join(staticDir, 'css'));

    // 6. Upload _next/static/chunks
    console.log('\n--- 6. Uploading _next/static/chunks ---');
    await client.cd('/');
    await client.ensureDir('/_next/static/chunks');
    await client.uploadFromDir(path.join(staticDir, 'chunks'));

    // 7. Upload _next/static/media
    if (fs.existsSync(path.join(staticDir, 'media'))) {
      console.log('\n--- 7. Uploading _next/static/media ---');
      await client.cd('/');
      await client.ensureDir('/_next/static/media');
      await client.uploadFromDir(path.join(staticDir, 'media'));
    }

    // 8. Upload build manifest folder (e.g. build ID folder)
    const entries = fs.readdirSync(staticDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory() && !['chunks', 'css', 'media'].includes(entry.name)) {
        console.log(`\n--- 8. Uploading build folder: _next/static/${entry.name} ---`);
        await client.cd('/');
        await client.ensureDir(`/_next/static/${entry.name}`);
        await client.uploadFromDir(path.join(staticDir, entry.name));
      }
    }

    console.log('\n======================================================');
    console.log('>>> COMPLETE DEPLOYMENT TO HOSTGATOR SUCCESSFUL! <<<');
    console.log('======================================================');
    return true;
  } catch (err) {
    console.error('Deployment error:', err.message);
    return false;
  } finally {
    client.close();
  }
}

async function run() {
  for (let attempt = 1; attempt <= 10; attempt++) {
    console.log(`\n=== Deployment Attempt ${attempt}/10 ===`);
    const success = await deployAll();
    if (success) {
      process.exit(0);
    }
    console.log('Waiting 8 seconds before retrying...');
    await new Promise(r => setTimeout(r, 8000));
  }
  process.exit(1);
}

run();
