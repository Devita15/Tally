require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const axios = require('axios');
const tallyRoutes = require('./routes/tallyRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Log requests
app.use((req, res, next) => {
    console.log(`\n${new Date().toLocaleTimeString()} - ${req.method} ${req.url}`);
    next();
});

// Routes
app.use('/api/tally', tallyRoutes);

// DIRECT TALLY TEST ENDPOINT
app.post('/test-tally-direct', async (req, res) => {
    try {
        const xmlRequest = `<?xml version="1.0"?>
<ENVELOPE>
<HEADER>
<TALLYREQUEST>Import Data</TALLYREQUEST>
</HEADER>
<BODY>
<IMPORTDATA>
<REQUESTDESC>
<REPORTNAME>Voucher</REPORTNAME>
<STATICVARIABLES>
<SVCURRENTCOMPANY>Demo</SVCURRENTCOMPANY>
</STATICVARIABLES>
</REQUESTDESC>
<REQUESTDATA>
<TALLYMESSAGE>
<VOUCHER VCHTYPE="Sales" ACTION="Create">
<DATE>20240101</DATE>
<NARRATION>Direct Test</NARRATION>
<VOUCHERTYPENAME>Sales</VOUCHERTYPENAME>
<PARTYLEDGERNAME>Cash</PARTYLEDGERNAME>
<ALLLEDGERENTRIES.LIST>
<LEDGERNAME>Sales</LEDGERNAME>
<ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
<AMOUNT>1000</AMOUNT>
</ALLLEDGERENTRIES.LIST>
<ALLLEDGERENTRIES.LIST>
<LEDGERNAME>Cash</LEDGERNAME>
<ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
<AMOUNT>-1000</AMOUNT>
</ALLLEDGERENTRIES.LIST>
</VOUCHER>
</TALLYMESSAGE>
</REQUESTDATA>
</IMPORTDATA>
</BODY>
</ENVELOPE>`;

        console.log('📤 Sending direct test XML...');
        const response = await axios.post('http://localhost:9000', xmlRequest, {
            headers: { 'Content-Type': 'application/xml' },
            timeout: 30000
        });

        res.json({
            success: true,
            message: 'Direct test successful',
            response: response.data
        });
    } catch (error) {
        console.error('Direct test error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Direct test failed',
            error: error.message,
            code: error.code
        });
    }
});

// Home
app.get('/', (req, res) => {
    res.json({
        message: '🎯 TALLY PRIME API - WORKING VERSION',
        endpoints: {
            directTest: 'POST /test-tally-direct',
            apiTest: 'GET /api/tally/test',
            createVoucher: 'POST /api/tally/vouchers',
            getLedgers: 'GET /api/tally/ledgers'
        },
        note: 'Test with /test-tally-direct first to check Tally connection'
    });
});

// Start server
app.listen(PORT, () => {
    console.log('\n' + '='.repeat(60));
    console.log('🚀 TALLY INTEGRATION SERVER STARTED');
    console.log('='.repeat(60));
    console.log(`📡 Server: http://localhost:${PORT}`);
    console.log(`🎯 Tally:  http://localhost:9000`);
    console.log(`🏢 Company: ${process.env.TALLY_COMPANY_NAME || 'Demo'}`);
    console.log('='.repeat(60));
    console.log('\n🔧 TEST IN THIS ORDER:');
    console.log(`1. Direct test: POST http://localhost:${PORT}/test-tally-direct`);
    console.log(`2. API test:    GET  http://localhost:${PORT}/api/tally/test`);
    console.log(`3. Create voucher: POST http://localhost:${PORT}/api/tally/vouchers`);
    console.log('\n📝 Sample data for voucher:');
    console.log(`{
  "partyName": "Cash",
  "amount": "5000",
  "date": "20240101",
  "narration": "Test Sale"
}`);
    console.log('='.repeat(60) + '\n');
});