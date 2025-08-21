/* global describe, it, expect, before, connect */

const { authenticate } = require("../../lib/middleware/authenticate.js");
const { Identic, ConnectFramework } = require("../../lib/index.js");

const mock = {
  connect,
};

describe("middleware/authenticate", function () {
  describe("success with callback", function () {
    class Tactic {
      authenticate(req) {
        const user = { id: "1", username: "jaredhanson" };
        this.success(user, { message: "Hello" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, error, user, info;

    before(function (done) {
      function callback(e, u, i) {
        error = e;
        user = u;
        info = i;
        done();
      }

      mock.connect
        .use(authenticate(identic, "success", callback))
        .req(function (req) {
          request = req;
        })
        .dispatch();
    });

    it("should not error", function () {
      expect(error).to.be.null;
    });

    it("should pass user to callback", function () {
      expect(user).to.be.an("object");
      expect(user.id).to.equal("1");
      expect(user.username).to.equal("jaredhanson");
    });

    it("should pass info to callback", function () {
      expect(info).to.be.an("object");
      expect(info.message).to.equal("Hello");
    });

    it("should not set user on request", function () {
      expect(request.user).to.be.undefined;
    });

    it("should not set authInfo on request", function () {
      expect(request.authInfo).to.be.undefined;
    });
  });

  describe("success with callback and options passed to middleware", function () {
    class Tactic {
      authenticate(req) {
        const user = { id: "1", username: "jaredhanson" };
        this.success(user, { message: "Hello" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, error, user, info;

    before(function (done) {
      function callback(e, u, i) {
        error = e;
        user = u;
        info = i;
        done();
      }

      mock.connect
        .use(authenticate(identic, "success", { foo: "bar" }, callback))
        .req(function (req) {
          request = req;
        })
        .dispatch();
    });

    it("should not error", function () {
      expect(error).to.be.null;
    });

    it("should pass user to callback", function () {
      expect(user).to.be.an("object");
      expect(user.id).to.equal("1");
      expect(user.username).to.equal("jaredhanson");
    });

    it("should pass info to callback", function () {
      expect(info).to.be.an("object");
      expect(info.message).to.equal("Hello");
    });

    it("should not set user on request", function () {
      expect(request.user).to.be.undefined;
    });

    it("should not set authInfo on request", function () {
      expect(request.authInfo).to.be.undefined;
    });
  });
});
