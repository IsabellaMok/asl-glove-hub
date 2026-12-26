// Node-RED settings for this project. `npm start` uses this file.
const path = require('path');

module.exports = {
    flowFile: 'flows.json',
    flowFilePretty: true,          // readable changes on GitHub
    credentialSecret: false,       // this project stores no passwords
    uiPort: process.env.PORT || 1880,
    httpStatic: [{ path: path.join(__dirname, 'public'), root: '/assets/' }],   // dashboard font, works offline
    telemetry: { enabled: false, updateNotification: false }
};
