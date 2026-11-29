const https = require('https');

function check(url) {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log(url, '=> Status:', res.statusCode, 'Length:', data.length);
        if (data.startsWith('{') || data.startsWith('[')) {
          console.log('Sample JSON response:', data.slice(0, 100));
        }
        resolve({ url, status: res.statusCode, length: data.length });
      });
    }).on('error', (err) => {
      console.log(url, '=> Error:', err.message);
      resolve({ url, error: err.message });
    });
  });
}

async function main() {
  console.log('=== Checking API endpoints ===');
  await check('https://thetravelopedia.com/api/enquiries');
  await check('https://thetravelopedia.com/api/packages');
  await check('https://thetravelopedia.com/api/destinations');
  
  console.log('\n=== Checking Admin Pages ===');
  await check('https://thetravelopedia.com/admin/crm/');
  await check('https://thetravelopedia.com/admin/dashboard/');
  await check('https://thetravelopedia.com/admin/packages/new');
  await check('https://thetravelopedia.com/admin/packages/edit/pkg-1');
}
main();
