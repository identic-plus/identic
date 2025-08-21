/* global describe, it, expect, before, connect */

const { Identic, ConnectFramework } = require("../../../lib/index.js");

const mock = {
  connect,
};

describe("Identic#authorize", function () {
  describe("with unknown tactic", function () {
    const identic = new Identic(new ConnectFramework());

    let request, error;

    before(function (done) {
      mock.connect
        .use(identic.authorize("foo"))
        .req(function (req) {
          request = req;

          req.logIn = function (account, options, done) {
            this.account = account;
            done();
          };
        })
        .next(function (err) {
          error = err;
          done();
        })
        .dispatch();
    });

    it("should error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal('Unknown authentication tactic "foo"');
    });

    it("should not set account", function () {
      expect(request.account).to.be.undefined;
    });

    it("should not set authInfo", function () {
      expect(request.authInfo).to.be.undefined;
    });
  });
});
