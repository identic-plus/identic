/* global describe, it, expect, before, connect */

const { authenticate } = require("../../lib/middleware/authenticate.js");
const { Identic, ConnectFramework } = require("../../lib/index.js");

const mock = {
  connect,
};

describe("middleware/authenticate", function () {
  it("should be named authenticate", function () {
    expect(authenticate().name).to.equal("authenticate");
  });

  describe("with unknown tactic", function () {
    const identic = new Identic(new ConnectFramework());

    let request, error;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "foo"))
        .req(function (req) {
          request = req;

          req.logIn = function (user, options, done) {
            this.user = user;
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

    it("should not set user", function () {
      expect(request.user).to.be.undefined;
    });

    it("should not set authInfo", function () {
      expect(request.authInfo).to.be.undefined;
    });
  });
});
