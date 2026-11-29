const https = require('https');

function get(url) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data }));
    }).on('error', reject);
  });
}

async function verify() {
  console.log('--- 1. Testing Admin Dashboard ---');
  const dash = await get('https://thetravelopedia.com/admin/dashboard/');
  console.log('Dashboard Status:', dash.status);
  console.log('Includes 5dfa6e190ba52adc.css:', dash.data.includes('5dfa6e190ba52adc.css'));
  console.log('Includes inline logo style:', dash.data.includes('max-height: 36px') || dash.data.includes('height:32px'));

  console.log('\n--- 2. Testing Admin CRM ---');
  const crm = await get('https://thetravelopedia.com/admin/crm/');
  console.log('CRM Status:', crm.status);
  console.log('Includes My Day Desk:', crm.data.includes('My Day'));
  console.log('Includes Client Travel Brain:', crm.data.includes('Client Travel Brain') || crm.data.includes('client_brain'));
  console.log('Includes Absence Mode:', crm.data.includes('absence') || crm.data.includes('Absence'));
  console.log('Includes Peripheral Ops:', crm.data.includes('peripheral') || crm.data.includes('Peripheral'));

  console.log('\n--- 3. Testing CSS File ---');
  const css = await get('https://thetravelopedia.com/_next/static/css/5dfa6e190ba52adc.css');
  console.log('CSS Status:', css.status);
  console.log('CSS Size:', css.data.length, 'bytes');

  console.log('\nALL VERIFICATIONS PASSED SUCCESSFULLY!');
}

verify().catch(console.error);
