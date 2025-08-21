/* global describe, it, expect, before, connect */

const { Identic, ConnectFramework } = require("../../../lib/index.js");

const mock = {
  connect,
};

describe("Identic#authorize", function () {
  describe("success with callback", function () {
    class Tactic {
      authenticate(req) {
        const account = { id: "1", accountname: "jaredhanson" };
        this.success(account, { message: "Hello" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, error, account, info;

    before(function (done) {
      function callback(e, u, i) {
        error = e;
        account = u;
        info = i;
        done();
      }

      mock.connect
        .use(identic.authorize("success", callback))
        .req(function (req) {
          request = req;
        })
        .dispatch();
    });

    it("should not error", function () {
      expect(error).to.be.null;
    });

    it("should pass account to callback", function () {
      expect(account).to.be.an("object");
      expect(account.id).to.equal("1");
      expect(account.accountname).to.equal("jaredhanson");
    });

    it("should pass info to callback", function () {
      expect(info).to.be.an("object");
      expect(info.message).to.equal("Hello");
    });

    it("should not set account on request", function () {
      expect(request.account).to.be.undefined;
    });

    it("should not set authInfo on request", function () {
      expect(request.authInfo).to.be.undefined;
    });
  });

  describe("success with callback and options passed to middleware", function () {
    class Tactic {
      authenticate(req) {
        const account = { id: "1", accountname: "jaredhanson" };
        this.success(account, { message: "Hello" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, error, account, info;

    before(function (done) {
      function callback(e, u, i) {
        error = e;
        account = u;
        info = i;
        done();
      }

      mock.connect
        .use(identic.authorize("success", { foo: "bar" }, callback))
        .req(function (req) {
          request = req;
        })
        .dispatch();
    });

    it("should not error", function () {
      expect(error).to.be.null;
    });

    it("should pass account to callback", function () {
      expect(account).to.be.an("object");
      expect(account.id).to.equal("1");
      expect(account.accountname).to.equal("jaredhanson");
    });

    it("should pass info to callback", function () {
      expect(info).to.be.an("object");
      expect(info.message).to.equal("Hello");
    });

    it("should not set account on request", function () {
      expect(request.account).to.be.undefined;
    });

    it("should not set authInfo on request", function () {
      expect(request.authInfo).to.be.undefined;
    });
  });
});
