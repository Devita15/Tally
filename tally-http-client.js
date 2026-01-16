const axios = require('axios');
const xml2js = require('xml2js');

class TallyHttpClient {
    constructor(baseURL) {
        this.baseURL = baseURL || process.env.TALLY_HTTP_URL || 'http://localhost:9000';
        this.client = axios.create({
            baseURL: this.baseURL,
            timeout: 10000,
            headers: {
                'Content-Type': 'application/xml',
                'Accept': 'application/xml'
            }
        });
    }

    /**
     * Send XML request to Tally
     */
    async sendRequest(xmlData) {
        try {
            console.log('Sending to Tally:', xmlData.substring(0, 200) + '...');
            const response = await this.client.post('/', xmlData);
            console.log('Tally Response Received');
            return response.data;
        } catch (error) {
            console.error('Tally HTTP Error:', error.message);
            if (error.response) {
                console.error('Response Data:', error.response.data);
            }
            throw error;
        }
    }

    /**
     * Parse XML to JSON
     */
    async parseXml(xmlData) {
        try {
            const parser = new xml2js.Parser({
                explicitArray: false,
                mergeAttrs: true
            });
            return await parser.parseStringPromise(xmlData);
        } catch (error) {
            console.error('XML Parse Error:', error.message);
            return xmlData; // Return raw XML if parsing fails
        }
    }

    /**
     * Get Company Information
     */
    async getCompanyInfo() {
        const xmlRequest = `
            <ENVELOPE>
                <HEADER>
                    <TALLYREQUEST>Export</TALLYREQUEST>
                    <TYPE>Data</TYPE>
                </HEADER>
                <BODY>
                    <EXPORTDATA>
                        <REQUESTDESC>
                            <REPORTNAME>List of Companies</REPORTNAME>
                        </REQUESTDESC>
                    </EXPORTDATA>
                </BODY>
            </ENVELOPE>
        `;
        
        const response = await this.sendRequest(xmlRequest);
        return await this.parseXml(response);
    }

    /**
     * Get Ledgers
     */
    async getLedgers(filters = {}) {
        const companyName = filters.company || process.env.TALLY_COMPANY_NAME || '';
        const companyTag = companyName ? `<SVCURRENTCOMPANY>${companyName}</SVCURRENTCOMPANY>` : '';
        
        const xmlRequest = `
            <ENVELOPE>
                <HEADER>
                    <VERSION>1</VERSION>
                    <TALLYREQUEST>Export</TALLYREQUEST>
                    <TYPE>Collection</TYPE>
                    <ID>Ledgers</ID>
                </HEADER>
                <BODY>
                    <DESC>
                        <STATICVARIABLES>
                            ${companyTag}
                            <SVEXPORTFORMAT>$$SysName:XML</SVEXPORTFORMAT>
                        </STATICVARIABLES>
                        <TDL>
                            <TDLMESSAGE>
                                <COLLECTION NAME="Ledgers">
                                    <TYPE>Ledger</TYPE>
                                    <NATIVEMETHOD>Name</NATIVEMETHOD>
                                    <NATIVEMETHOD>Parent</NATIVEMETHOD>
                                </COLLECTION>
                            </TDLMESSAGE>
                        </TDL>
                    </DESC>
                </BODY>
            </ENVELOPE>
        `;
        
        const response = await this.sendRequest(xmlRequest);
        return await this.parseXml(response);
    }

    /**
     * Create Sales Voucher - UPDATED & FIXED
     */
    async createSalesVoucher(voucherData) {
        // Get company name from data or env
        const companyName = voucherData.company || process.env.TALLY_COMPANY_NAME || '';
        const companyTag = companyName ? `<SVCURRENTCOMPANY>${companyName}</SVCURRENTCOMPANY>` : '';
        
        const xmlRequest = `
            <ENVELOPE>
                <HEADER>
                    <VERSION>1</VERSION>
                    <TALLYREQUEST>Import</TALLYREQUEST>
                    <TYPE>Data</TYPE>
                    <ID>Voucher</ID>
                </HEADER>
                <BODY>
                    <DESC>
                        <STATICVARIABLES>
                            ${companyTag}
                        </STATICVARIABLES>
                    </DESC>
                    <DATA>
                        <TALLYMESSAGE>
                            <VOUCHER VCHTYPE="Sales" ACTION="Create">
                                <DATE>${voucherData.date || '20240101'}</DATE>
                                <NARRATION>${voucherData.narration || 'API Sale'}</NARRATION>
                                <PARTYLEDGERNAME>${voucherData.partyName}</PARTYLEDGERNAME>
                                <VOUCHERTYPENAME>Sales</VOUCHERTYPENAME>
                                <ALLLEDGERENTRIES.LIST>
                                    <LEDGERNAME>${voucherData.ledgerName || 'Sales'}</LEDGERNAME>
                                    <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSitive>
                                    <AMOUNT>${voucherData.amount}</AMOUNT>
                                </ALLLEDGERENTRIES.LIST>
                                <ALLLEDGERENTRIES.LIST>
                                    <LEDGERNAME>${voucherData.partyName}</LEDGERNAME>
                                    <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
                                    <AMOUNT>-${voucherData.amount}</AMOUNT>
                                </ALLLEDGERENTRIES.LIST>
                            </VOUCHER>
                        </TALLYMESSAGE>
                    </DATA>
                </BODY>
            </ENVELOPE>
        `;
        
        const response = await this.sendRequest(xmlRequest);
        return await this.parseXml(response);
    }

    /**
     * Get Vouchers
     */
    async getVouchers(fromDate, toDate, voucherType = '') {
        const companyTag = `<SVCURRENTCOMPANY>${process.env.TALLY_COMPANY_NAME || 'Demo'}</SVCURRENTCOMPANY>`;
        
        const xmlRequest = `
            <ENVELOPE>
                <HEADER>
                    <VERSION>1</VERSION>
                    <TALLYREQUEST>Export</TALLYREQUEST>
                    <TYPE>Collection</TYPE>
                    <ID>Vouchers</ID>
                </HEADER>
                <BODY>
                    <DESC>
                        <STATICVARIABLES>
                            ${companyTag}
                            <SVEXPORTFORMAT>$$SysName:XML</SVEXPORTFORMAT>
                            ${fromDate ? `<SVFROMDATE>${fromDate}</SVFROMDATE>` : ''}
                            ${toDate ? `<SVTODATE>${toDate}</SVTODATE>` : ''}
                        </STATICVARIABLES>
                        <TDL>
                            <TDLMESSAGE>
                                <COLLECTION NAME="Vouchers">
                                    <TYPE>Voucher</TYPE>
                                    <NATIVEMETHOD>VoucherNumber</NATIVEMETHOD>
                                    <NATIVEMETHOD>Date</NATIVEMETHOD>
                                    <NATIVEMETHOD>VoucherTypeName</NATIVEMETHOD>
                                </COLLECTION>
                            </TDLMESSAGE>
                        </TDL>
                    </DESC>
                </BODY>
            </ENVELOPE>
        `;
        
        const response = await this.sendRequest(xmlRequest);
        return await this.parseXml(response);
    }
}

module.exports = TallyHttpClient;