const httpService = require('../services/tallyHttpService');

class TallyController {
    
    // Test connection
    async testConnections(req, res) {
        try {
            console.log('🔌 Testing Tally connection...');
            
            const httpResult = await httpService.testConnection();
            
            res.json({
                success: true,
                timestamp: new Date().toISOString(),
                result: httpResult,
                config: {
                    company: process.env.TALLY_COMPANY_NAME,
                    url: process.env.TALLY_HTTP_URL,
                    note: 'Using Tally Prime HTTP API'
                }
            });
        } catch (error) {
            console.error('Connection test error:', error);
            res.status(500).json({
                success: false,
                message: 'Connection test failed',
                error: error.message
            });
        }
    }

    // Get company info
    async getCompanyInfo(req, res) {
        try {
            const result = await httpService.testConnection();
            res.json(result);
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Failed to get company info',
                error: error.message
            });
        }
    }

    // Get ledgers
    async getLedgers(req, res) {
        try {
            const { fromDate, toDate, company } = req.query;
            
            const filters = { 
                fromDate, 
                toDate, 
                company: company || process.env.TALLY_COMPANY_NAME 
            };
            
            const httpResult = await httpService.getLedgers(filters);
            
            res.json({
                success: true,
                message: 'Ledgers fetched',
                http: httpResult,
                filters: filters
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Failed to fetch ledgers',
                error: error.message
            });
        }
    }

    // Create voucher
    async createVoucher(req, res) {
        try {
            const voucherData = req.body;
            
            // Validate
            if (!voucherData.partyName || !voucherData.amount) {
                return res.status(400).json({
                    success: false,
                    message: 'Missing required fields: partyName, amount'
                });
            }
            
            // Add company name if not provided
            if (!voucherData.company) {
                voucherData.company = process.env.TALLY_COMPANY_NAME;
            }
            
            console.log('📝 Creating voucher:', voucherData);
            
            // Use HTTP API (Tally Prime)
            const result = await httpService.createSalesVoucher(voucherData);
            
            res.json({
                success: result.success,
                message: result.message,
                method: 'HTTP',
                data: result.data,
                rawData: result.rawData,
                originalData: voucherData
            });
            
        } catch (error) {
            console.error('💥 Controller Error:', error);
            res.status(500).json({
                success: false,
                message: 'Voucher creation failed',
                error: error.message,
                solution: [
                    '1. Check if "Demo" company is open in Tally',
                    '2. Verify ledger names exist in Tally',
                    '3. Check Tally API settings'
                ]
            });
        }
    }

    // Get vouchers
    async getVouchers(req, res) {
        try {
            const { fromDate, toDate, voucherType } = req.query;
            
            const result = await httpService.getVouchers({
                fromDate,
                toDate,
                voucherType
            });
            
            res.json(result);
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Failed to fetch vouchers',
                error: error.message
            });
        }
    }
}

module.exports = new TallyController();