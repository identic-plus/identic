const chaiConnectMiddleware = require("chai-connect-middleware");

const mockChai = {};

chaiConnectMiddleware(mockChai, mockChai);

module.exports = mockChai.connect;
