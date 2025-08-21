/* global describe, it, expect, before, connect */

const { Identic, ConnectFramework } = require("../../../lib/index.js");

const mock = {
  connect,
};

describe("Identic#authorize", function () {
  describe("error with callback", function () {
    class Tactic {
      authenticate(req) {
        this.error(new Error("something is wrong"));
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("error", new Tactic());

    let request, error, account;

    before(function (done) {
      function callback(e, u) {
        error = e;
        account = u;
        done();
      }

      mock.connect
        .use(identic.authorize("error", callback))
        .req(function (req) {
          request = req;
        })
        .dispatch();
    });

    it("should pass error to callback", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal("something is wrong");
    });

    it("should pass account as undefined to callback", function () {
      expect(request.account).to.be.undefined;
    });

    it("should not set account on request", function () {
      expect(request.account).to.be.undefined;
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

    let request, error, account;

    before(function (done) {
      function callback(e, u) {
        error = e;
        account = u;
        done();
      }

      mock.connect
        .use(identic.authorize("error", { foo: "bar" }, callback))
        .req(function (req) {
          request = req;
        })
        .dispatch();
    });

    it("should pass error to callback", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal("something is wrong");
    });

    it("should pass account as undefined to callback", function () {
      expect(request.account).to.be.undefined;
    });

    it("should not set account on request", function () {
      expect(request.account).to.be.undefined;
    });
  });
});
