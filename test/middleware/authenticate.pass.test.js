/* global describe, it, expect, before, connect */

const { authenticate } = require("../../lib/middleware/authenticate.js");
const { Identic, ConnectFramework } = require("../../lib/index.js");

const mock = {
  connect,
};

describe("middleware/authenticate", function () {
  describe("pass", function () {
    class Tactic {
      authenticate(req) {
        this.pass();
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("pass", new Tactic());

    let request, error;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "pass"))
        .req(function (req) {
          request = req;
        })
        .next(function (err) {
          error = err;
          done();
        })
        .dispatch();
    });

    it("should not error", function () {
      expect(error).to.be.undefined;
    });

    it("should not set user", function () {
      expect(request.user).to.be.undefined;
    });
  });
});
