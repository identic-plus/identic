/* global describe, it, expect, before, connect */

const { authenticate } = require("../../lib/middleware/authenticate.js");
const { Identic, ConnectFramework } = require("../../lib/index.js");

const mock = {
  connect,
};

describe("middleware/authenticate", function () {
  describe("error with callback", function () {
    class Tactic {
      authenticate(req) {
        this.error(new Error("something is wrong"));
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("error", new Tactic());

    let request, error, user;

    before(function (done) {
      function callback(e, u) {
        error = e;
        user = u;
        done();
      }

      mock.connect
        .use(authenticate(identic, "error", callback))
        .req(function (req) {
          request = req;
        })
        .dispatch();
    });

    it("should pass error to callback", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal("something is wrong");
    });

    it("should pass user as undefined to callback", function () {
      expect(request.user).to.be.undefined;
    });

    it("should not set user on request", function () {
      expect(request.user).to.be.undefined;
    });
  });

  describe("error with callback and options passed to middleware", function () {
    class Tactic {
      authenticate(req) {
        this.error(new Error("something is wrong"));
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("error", new Tactic());

    let request, error, user;

    before(function (done) {
      function callback(e, u) {
        error = e;
        user = u;
        done();
      }

      mock.connect
        .use(authenticate(identic, "error", { foo: "bar" }, callback))
        .req(function (req) {
          request = req;
        })
        .dispatch();
    });

    it("should pass error to callback", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal("something is wrong");
    });

    it("should pass user as undefined to callback", function () {
      expect(request.user).to.be.undefined;
    });

    it("should not set user on request", function () {
      expect(request.user).to.be.undefined;
    });
  });
});
