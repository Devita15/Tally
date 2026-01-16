const soap = require('soap');
const xml2js = require('xml2js');

class TallySoapService {
    constructor() {
        this.baseURL = process.env.TALLY_SOAP_URL || 'http://localhost:9000';
        this.wsdlURL = `${this.baseURL}/tally.asmx?wsdl`;
        this.client = null;
    }

    async connect() {
        if (!this.client) {
            console.log('🔌 Connecting SOAP:', this.wsdlURL);
            this.client = await soap.createClientAsync(this.wsdlURL);
            console.log('✅ SOAP Connected');
        }
    }

    async executeXML(xml) {
        await this.connect();

        const result = await this.client.ExportDataAsync({
            XMLString: xml
        });

        const parser = new xml2js.Parser({ explicitArray: false });
        return parser.parseStringPromise(result[0].ExportDataResult);
    }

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

        return this.executeXML(xml);
    }
}

module.exports = new TallySoapService();
