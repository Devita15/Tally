const axios = require('axios');

async function test() {
    console.log('🧪 Testing Tally Direct Connection...\n');
    
    try {
        // 1. Test direct endpoint
        console.log('1. Testing direct connection...');
        const directRes = await axios.post('http://localhost:3000/test-tally-direct');
        console.log('✅ Direct test:', directRes.data.message);
        console.log('Response:', directRes.data.response.substring(0, 200));
        
        // 2. Test API endpoint
        console.log('\n2. Testing API endpoint...');
        const apiRes = await axios.post('http://localhost:3000/api/tally/vouchers', {
            partyName: 'Cash',
            amount: '10000',
            date: '20240101',
            narration: 'API Test',
            company: 'Demo'
        });
        
        console.log('✅ API test:', apiRes.data.message);
        console.log('Success:', apiRes.data.success);
        
    } catch (error) {
        console.error('\n❌ TEST FAILED:');
        console.error('Error:', error.message);
        
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        }
        
        console.log('\n🔧 Check these:');
        console.log('1. Is Tally Prime running?');
        console.log('2. Is "Demo" company selected?');
        console.log('3. Are API services enabled in Tally (F12)?');
        console.log('4. Open browser: http://localhost:9000');
    }
}

test();