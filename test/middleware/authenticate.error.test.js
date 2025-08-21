/* global describe, it, expect, before, connect */

const { authenticate } = require("../../lib/middleware/authenticate.js");
const { Identic, ConnectFramework } = require("../../lib/index.js");

const mock = {
  connect,
};

describe("middleware/authenticate", function () {
  describe("error", function () {
    class Tactic {
      authenticate(req) {
        this.error(new Error("something is wrong"));
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("error", new Tactic());

    let request, error;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "error"))
        .req(function (req) {
          request = req;
        })
        .next(function (err) {
          error = err;
          done();
        })
        .dispatch();
    });

    it("should error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal("something is wrong");
    });

    it("should not set user", function () {
      expect(request.user).to.be.undefined;
    });
  });
});
