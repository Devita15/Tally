const express = require('express');
const router = express.Router();
const tallyController = require('../controllers/tallyController');

// Test connection
router.get('/test', tallyController.testConnections);

// Company Information
router.get('/company', tallyController.getCompanyInfo);

// Ledger Operations
router.get('/ledgers', tallyController.getLedgers);

// Voucher Operations
router.get('/vouchers', tallyController.getVouchers);
router.post('/vouchers', tallyController.createVoucher);

// Health check
router.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        service: 'Tally Prime API',
        company: process.env.TALLY_COMPANY_NAME || 'Demo',
        api: 'HTTP'
    });
});

// Simple test
router.get('/ping', (req, res) => {
    res.json({
        message: 'Tally API is running',
        time: new Date().toISOString()
    });
});

module.exports = router;