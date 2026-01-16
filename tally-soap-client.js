const soap = require('soap');
const xml2js = require('xml2js');

class TallySoapClient {
    constructor(baseURL) {
        this.baseURL = baseURL || process.env.TALLY_SOAP_URL || 'http://localhost:9000';
        this.wsdlURL = `${this.baseURL}/tally.asmx?wsdl`;
        this.connected = false;
    }

    async connect() {
        try {
            console.log('Connecting to Tally SOAP at:', this.wsdlURL);
            this.client = await soap.createClientAsync(this.wsdlURL);
            this.connected = true;
            console.log('✅ SOAP Connected');
            return true;
        } catch (error) {
            console.error('❌ SOAP Connection Error:', error.message);
            this.connected = false;
            throw error;
        }
    }

    /**
     * Execute Tally XML Request
     */
    async executeXML(xmlData) {
        try {
            if (!this.connected) {
                await this.connect();
            }
            
            console.log('SOAP Request:', xmlData.substring(0, 200) + '...');
            
            const result = await this.client.ExportDataAsync({
                XMLString: xmlData
            });
            
            const parser = new xml2js.Parser({ explicitArray: false });
            const parsedResult = await parser.parseStringPromise(result[0].ExportDataResult);
            
            return parsedResult;
        } catch (error) {
            console.error('SOAP Execution Error:', error.message);
            
            // Return error in same format
            return {
                ERROR: error.message,
                success: false
            };
        }
    }

    /**
     * Get Company List
     */
    async getCompanyList() {
        const xmlRequest = `
            <ENVELOPE>
                <HEADER>
                    <TALLYREQUEST>Export Data</TALLYREQUEST>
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
        
        return await this.executeXML(xmlRequest);
    }

    /**
     * Get Ledgers
     */
    async getLedgers() {
        const xmlRequest = `
            <ENVELOPE>
                <HEADER>
                    <TALLYREQUEST>Export Data</TALLYREQUEST>
                </HEADER>
                <BODY>
                    <EXPORTDATA>
                        <REQUESTDESC>
                            <REPORTNAME>List of Accounts</REPORTNAME>
                            <STATICVARIABLES>
                                <SVEXPORTFORMAT>$$SysName:XML</SVEXPORTFORMAT>
                            </STATICVARIABLES>
                        </REQUESTDESC>
                    </EXPORTDATA>
                </BODY>
            </ENVELOPE>
        `;
        
        return await this.executeXML(xmlRequest);
    }

    /**
     * Test Connection
     */
    async testConnection() {
        try {
            const result = await this.getCompanyList();
            return {
                success: true,
                message: 'SOAP Connection Working',
                data: result
            };
        } catch (error) {
            return {
                success: false,
                message: 'SOAP Connection Failed',
                error: error.message
            };
        }
    }
}

module.exports = TallySoapClient;