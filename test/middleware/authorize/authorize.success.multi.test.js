/* global describe, it, expect, before, connect */

const { Identic, ConnectFramework } = require("../../../lib/index.js");

const mock = {
  connect,
};

describe("Identic#authorize", function () {
  describe("with multiple tactics, the first of which succeeds", function () {
    class TacticA {
      authenticate(req) {
        this.success({ accountname: "bob-a" });
      }
    }

    class TacticB {
      authenticate(req) {
        this.success({ accountname: "bob-b" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("a", new TacticA());
    identic.use("b", new TacticB());

    let request, error;

    before(function (done) {
      mock.connect
        .use(identic.authorize(["a", "b"]))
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

    it("should not error", function () {
      expect(error).to.be.undefined;
    });

    it("should set account", function () {
      expect(request.account).to.be.an("object");
      expect(request.account.accountname).to.equal("bob-a");
    });
  });

  describe("with multiple tactics, the second of which succeeds", function () {
    class TacticA {
      authenticate(req) {
        this.fail("A challenge");
      }
    }

    class TacticB {
      authenticate(req) {
        this.success({ accountname: "bob-b" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("a", new TacticA());
    identic.use("b", new TacticB());

    let request, error;

    before(function (done) {
      mock.connect
        .use(identic.authorize(["a", "b"]))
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

    it("should not error", function () {
      expect(error).to.be.undefined;
    });

    it("should set account", function () {
      expect(request.account).to.be.an("object");
      expect(request.account.accountname).to.equal("bob-b");
    });
  });
});
