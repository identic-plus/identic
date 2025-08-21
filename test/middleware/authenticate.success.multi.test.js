/* global describe, it, expect, before, connect */

const { authenticate } = require("../../lib/middleware/authenticate.js");
const { Identic, ConnectFramework } = require("../../lib/index.js");

const mock = {
  connect,
};

describe("middleware/authenticate", function () {
  describe("with multiple tactics, the first of which succeeds", function () {
    class TacticA {
      authenticate(req) {
        this.success({ username: "bob-a" });
      }
    }

    class TacticB {
      authenticate(req) {
        this.success({ username: "bob-b" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("a", new TacticA());
    identic.use("b", new TacticB());

    let request, error;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, ["a", "b"]))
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

    it("should not error", function () {
      expect(error).to.be.undefined;
    });

    it("should set user", function () {
      expect(request.user).to.be.an("object");
      expect(request.user.username).to.equal("bob-a");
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
        this.success({ username: "bob-b" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("a", new TacticA());
    identic.use("b", new TacticB());

    let request, error;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, ["a", "b"]))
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

    it("should not error", function () {
      expect(error).to.be.undefined;
    });

    it("should set user", function () {
      expect(request.user).to.be.an("object");
      expect(request.user.username).to.equal("bob-b");
    });
  });
});
