const axios = require('axios');
const xml2js = require('xml2js');

class TallyHttpService {
    constructor() {
        this.baseURL = process.env.TALLY_HTTP_URL || 'http://localhost:9000';

        this.client = axios.create({
            baseURL: this.baseURL,
            timeout: 15000,
            headers: {
                'Content-Type': 'application/xml',
                'Accept': 'application/xml'
            }
        });
    }

    /* ================= SEND REQUEST ================= */
    async sendRequest(xmlData) {
        try {
            console.log('📤 Sending XML to Tally...');
            const response = await this.client.post('/', xmlData);
            console.log('📥 Response received from Tally');
            return response.data;
        } catch (error) {
            console.error('❌ Tally HTTP Error:', error.message);
            throw error;
        }
    }

    /* ================= XML TO JSON ================= */
    async parseXml(xmlData) {
        const parser = new xml2js.Parser({
            explicitArray: false,
            ignoreAttrs: false
        });
        return await parser.parseStringPromise(xmlData);
    }

    /* ================= COMPANY LIST ================= */
    async getCompanies() {
        const xml = `
        <ENVELOPE>
            <HEADER>
                <TALLYREQUEST>Export</TALLYREQUEST>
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

        const res = await this.sendRequest(xml);
        return this.parseXml(res);
    }

    /* ================= LEDGERS ================= */
    async getLedgers(company) {
        const xml = `
        <ENVELOPE>
            <HEADER>
                <VERSION>1</VERSION>
                <TALLYREQUEST>Export</TALLYREQUEST>
                <TYPE>Collection</TYPE>
                <ID>Ledger</ID>
            </HEADER>
            <BODY>
                <DESC>
                    <STATICVARIABLES>
                        <SVCURRENTCOMPANY>${company}</SVCURRENTCOMPANY>
                        <SVEXPORTFORMAT>$$SysName:XML</SVEXPORTFORMAT>
                    </STATICVARIABLES>
                    <TDL>
                        <TDLMESSAGE>
                            <COLLECTION NAME="Ledger">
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

        const res = await this.sendRequest(xml);
        return this.parseXml(res);
    }

    /* ================= CREATE SALES VOUCHER ================= */
   async createSalesVoucher(data) {
    const xml = `
  <ENVELOPE>
  <HEADER>
    <TALLYREQUEST>Import Data</TALLYREQUEST>
  </HEADER>

  <BODY>
    <IMPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>Vouchers</REPORTNAME>
        <STATICVARIABLES>
          <SVCURRENTCOMPANY>Demo</SVCURRENTCOMPANY>
        </STATICVARIABLES>
      </REQUESTDESC>

      <REQUESTDATA>
        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          <VOUCHER VCHTYPE="Sales" ACTION="Create">
            
            <!-- 🔴 THIS IS MANDATORY -->
            <PERSISTEDVIEW>Accounting Voucher View</PERSISTEDVIEW>

            <DATE>20250401</DATE>
            <VOUCHERTYPENAME>Sales</VOUCHERTYPENAME>
            <NARRATION>Test sale</NARRATION>
            <PARTYLEDGERNAME>Cash</PARTYLEDGERNAME>

            <!-- Sales Ledger -->
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>Sales</LEDGERNAME>
              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
              <AMOUNT>5000</AMOUNT>
            </ALLLEDGERENTRIES.LIST>

            <!-- Cash Ledger -->
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>Cash</LEDGERNAME>
              <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
              <AMOUNT>-5000</AMOUNT>
            </ALLLEDGERENTRIES.LIST>

          </VOUCHER>
        </TALLYMESSAGE>
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>

`;

    const response = await this.sendRequest(xml);
    return this.parseXml(response);
}

}

/* 🔥 EXPORT SINGLE INSTANCE */
module.exports = new TallyHttpService();
