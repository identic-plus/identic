const chaiPassportStrategy = require("chai-passport-strategy");

const mockChai = {};

chaiPassportStrategy(mockChai, mockChai);

module.exports = chaiPassportStrategy;
module.exports.identic = mockChai.passport;
