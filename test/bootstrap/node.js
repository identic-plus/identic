const chai = require("chai");
const chaiConnectMiddleware = require("chai-connect-middleware");
const connect = require("./connect.js");
const chaiIdenticPlugin = require("./tactic.js");

chai.use(chaiConnectMiddleware);
chai.use(chaiIdenticPlugin);

global.expect = chai.expect;
global.connect = connect;
global.testIdentic = chaiIdenticPlugin.identic;
