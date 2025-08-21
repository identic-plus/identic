/* global describe, it, expect, before, connect */

const { Identic, ConnectFramework } = require("../../../lib/index.js");

const mock = {
  connect,
};

describe("Identic#authorize", function () {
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
        .use(identic.authorize("pass"))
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

    it("should not set account", function () {
      expect(request.account).to.be.undefined;
    });
  });
});
