const httpService = require('../services/tallyHttpService');
const soapService = require('../services/tallySoapService');

class VoucherController {
    
    /**
     * Create Payment Voucher
     */
    async createPayment(req, res) {
        try {
            const { 
                date = new Date().toISOString().split('T')[0].replace(/-/g, ''),
                partyName, 
                amount, 
                paymentMode = 'Cash',
                narration = 'API Payment'
            } = req.body;

            if (!partyName || !amount) {
                return res.status(400).json({
                    success: false,
                    message: 'partyName and amount are required'
                });
            }

            const axios = require('axios');
            const xmlRequest = `
                <ENVELOPE>
                    <HEADER>
                        <VERSION>1</VERSION>
                        <TALLYREQUEST>Import</TALLYREQUEST>
                        <TYPE>Data</TYPE>
                        <ID>PaymentVoucher</ID>
                    </HEADER>
                    <BODY>
                        <DESC>
                            <STATICVARIABLES>
                                <SVCURRENTCOMPANY>${process.env.TALLY_COMPANY_NAME || 'Demo'}</SVCURRENTCOMPANY>
                            </STATICVARIABLES>
                        </DESC>
                        <DATA>
                            <TALLYMESSAGE>
                                <VOUCHER VCHTYPE="Payment" ACTION="Create">
                                    <DATE>${date}</DATE>
                                    <NARRATION>${narration}</NARRATION>
                                    <PARTYLEDGERNAME>${partyName}</PARTYLEDGERNAME>
                                    <VOUCHERTYPENAME>Payment</VOUCHERTYPENAME>
                                    <ALLLEDGERENTRIES.LIST>
                                        <LEDGERNAME>${paymentMode}</LEDGERNAME>
                                        <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
                                        <AMOUNT>-${amount}</AMOUNT>
                                    </ALLLEDGERENTRIES.LIST>
                                    <ALLLEDGERENTRIES.LIST>
                                        <LEDGERNAME>${partyName}</LEDGERNAME>
                                        <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
                                        <AMOUNT>${amount}</AMOUNT>
                                    </ALLLEDGERENTRIES.LIST>
                                </VOUCHER>
                            </TALLYMESSAGE>
                        </DATA>
                    </BODY>
                </ENVELOPE>
            `;

            const response = await axios.post('http://localhost:9000', xmlRequest, {
                headers: { 'Content-Type': 'application/xml' }
            });

            res.json({
                success: true,
                message: 'Payment voucher created',
                data: response.data,
                xml: xmlRequest
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Payment voucher creation failed',
                error: error.message
            });
        }
    }

    /**
     * Create Receipt Voucher
     */
    async createReceipt(req, res) {
        try {
            const { 
                date = new Date().toISOString().split('T')[0].replace(/-/g, ''),
                partyName, 
                amount, 
                receiptMode = 'Cash',
                narration = 'API Receipt'
            } = req.body;

            if (!partyName || !amount) {
                return res.status(400).json({
                    success: false,
                    message: 'partyName and amount are required'
                });
            }

            const axios = require('axios');
            const xmlRequest = `
                <ENVELOPE>
                    <HEADER>
                        <VERSION>1</VERSION>
                        <TALLYREQUEST>Import</TALLYREQUEST>
                        <TYPE>Data</TYPE>
                        <ID>ReceiptVoucher</ID>
                    </HEADER>
                    <BODY>
                        <DESC>
                            <STATICVARIABLES>
                                <SVCURRENTCOMPANY>${process.env.TALLY_COMPANY_NAME || 'Demo'}</SVCURRENTCOMPANY>
                            </STATICVARIABLES>
                        </DESC>
                        <DATA>
                            <TALLYMESSAGE>
                                <VOUCHER VCHTYPE="Receipt" ACTION="Create">
                                    <DATE>${date}</DATE>
                                    <NARRATION>${narration}</NARRATION>
                                    <PARTYLEDGERNAME>${partyName}</PARTYLEDGERNAME>
                                    <VOUCHERTYPENAME>Receipt</VOUCHERTYPENAME>
                                    <ALLLEDGERENTRIES.LIST>
                                        <LEDGERNAME>${receiptMode}</LEDGERNAME>
                                        <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
                                        <AMOUNT>${amount}</AMOUNT>
                                    </ALLLEDGERENTRIES.LIST>
                                    <ALLLEDGERENTRIES.LIST>
                                        <LEDGERNAME>${partyName}</LEDGERNAME>
                                        <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
                                        <AMOUNT>-${amount}</AMOUNT>
                                    </ALLLEDGERENTRIES.LIST>
                                </VOUCHER>
                            </TALLYMESSAGE>
                        </DATA>
                    </BODY>
                </ENVELOPE>
            `;

            const response = await axios.post('http://localhost:9000', xmlRequest, {
                headers: { 'Content-Type': 'application/xml' }
            });

            res.json({
                success: true,
                message: 'Receipt voucher created',
                data: response.data
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Receipt voucher creation failed',
                error: error.message
            });
        }
    }

    /**
     * Create Journal Voucher
     */
    async createJournal(req, res) {
        try {
            const { 
                date = new Date().toISOString().split('T')[0].replace(/-/g, ''),
                entries, // Array of {ledgerName, amount, type: 'dr'/'cr'}
                narration = 'API Journal'
            } = req.body;

            if (!entries || !Array.isArray(entries) || entries.length < 2) {
                return res.status(400).json({
                    success: false,
                    message: 'At least 2 journal entries required'
                });
            }

            let entriesXML = '';
            entries.forEach(entry => {
                const isDebit = entry.type === 'dr';
                entriesXML += `
                    <ALLLEDGERENTRIES.LIST>
                        <LEDGERNAME>${entry.ledgerName}</LEDGERNAME>
                        <ISDEEMEDPOSITIVE>${isDebit ? 'No' : 'Yes'}</ISDEEMEDPOSITIVE>
                        <AMOUNT>${isDebit ? entry.amount : '-' + entry.amount}</AMOUNT>
                    </ALLLEDGERENTRIES.LIST>
                `;
            });

            const axios = require('axios');
            const xmlRequest = `
                <ENVELOPE>
                    <HEADER>
                        <VERSION>1</VERSION>
                        <TALLYREQUEST>Import</TALLYREQUEST>
                        <TYPE>Data</TYPE>
                        <ID>JournalVoucher</ID>
                    </HEADER>
                    <BODY>
                        <DESC>
                            <STATICVARIABLES>
                                <SVCURRENTCOMPANY>${process.env.TALLY_COMPANY_NAME || 'Demo'}</SVCURRENTCOMPANY>
                            </STATICVARIABLES>
                        </DESC>
                        <DATA>
                            <TALLYMESSAGE>
                                <VOUCHER VCHTYPE="Journal" ACTION="Create">
                                    <DATE>${date}</DATE>
                                    <NARRATION>${narration}</NARRATION>
                                    <VOUCHERTYPENAME>Journal</VOUCHERTYPENAME>
                                    ${entriesXML}
                                </VOUCHER>
                            </TALLYMESSAGE>
                        </DATA>
                    </BODY>
                </ENVELOPE>
            `;

            const response = await axios.post('http://localhost:9000', xmlRequest, {
                headers: { 'Content-Type': 'application/xml' }
            });

            res.json({
                success: true,
                message: 'Journal voucher created',
                data: response.data
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Journal voucher creation failed',
                error: error.message
            });
        }
    }

    /**
     * Get voucher by number
     */
    async getVoucherByNumber(req, res) {
        try {
            const { voucherNumber } = req.params;
            
            const axios = require('axios');
            const xmlRequest = `
                <ENVELOPE>
                    <HEADER>
                        <VERSION>1</VERSION>
                        <TALLYREQUEST>Export</TALLYREQUEST>
                        <TYPE>Object</TYPE>
                        <ID>GetVoucher</ID>
                    </HEADER>
                    <BODY>
                        <DESC>
                            <STATICVARIABLES>
                                <SVCURRENTCOMPANY>${process.env.TALLY_COMPANY_NAME || 'Demo'}</SVCURRENTCOMPANY>
                                <SVEXPORTFORMAT>$$SysName:XML</SVEXPORTFORMAT>
                            </STATICVARIABLES>
                            <TDL>
                                <TDLMESSAGE>
                                    <OBJECT NAME="Voucher" TYPE="Voucher">
                                        <FILTER>$$VoucherNumber: = "${voucherNumber}"</FILTER>
                                        <METHOD>Date</METHOD>
                                        <METHOD>VoucherTypeName</METHOD>
                                        <METHOD>LedgerName</METHOD>
                                        <METHOD>Amount</METHOD>
                                    </OBJECT>
                                </TDLMESSAGE>
                            </TDL>
                        </DESC>
                    </BODY>
                </ENVELOPE>
            `;

            const response = await axios.post('http://localhost:9000', xmlRequest, {
                headers: { 'Content-Type': 'application/xml' }
            });

            res.json({
                success: true,
                message: 'Voucher details',
                voucherNumber,
                data: response.data
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Failed to get voucher',
                error: error.message
            });
        }
    }
}

module.exports = new VoucherController();