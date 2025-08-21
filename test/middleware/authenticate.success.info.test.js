/* global describe, it, expect, before, connect */

const { authenticate } = require("../../lib/middleware/authenticate.js");
const { Identic, ConnectFramework } = require("../../lib/index.js");

const mock = {
  connect,
};

describe("middleware/authenticate", function () {
  describe("success with info", function () {
    class Tactic {
      authenticate(req) {
        const user = { id: "1", username: "jaredhanson" };
        this.success(user, { clientId: "123", scope: "read" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, error;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "success"))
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
      expect(request.user.id).to.equal("1");
      expect(request.user.username).to.equal("jaredhanson");
    });

    it("should set authInfo", function () {
      expect(request.authInfo).to.be.an("object");
      expect(Object.keys(request.authInfo)).to.have.length(2);
      expect(request.authInfo.clientId).to.equal("123");
      expect(request.authInfo.scope).to.equal("read");
    });
  });

  describe("success with info and message", function () {
    class Tactic {
      authenticate(req) {
        const user = { id: "1", username: "jaredhanson" };
        this.success(user, { clientId: "123", scope: "read" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, error;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "success", { successMessage: true }))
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
      expect(request.user.id).to.equal("1");
      expect(request.user.username).to.equal("jaredhanson");
    });

    it("should set authInfo", function () {
      expect(request.authInfo).to.be.an("object");
      expect(Object.keys(request.authInfo)).to.have.length(2);
      expect(request.authInfo.clientId).to.equal("123");
      expect(request.authInfo.scope).to.equal("read");
    });
  });

  describe("success with info that is transformed", function () {
    class Tactic {
      authenticate(req) {
        const user = { id: "1", username: "jaredhanson" };
        this.success(user, { clientId: "123", scope: "read" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());
    identic.transformAuthInfo(function (info, done) {
      done(null, {
        clientId: info.clientId,
        client: { name: "Foo" },
        scope: info.scope,
      });
    });

    let request, error;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "success"))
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
      expect(request.user.id).to.equal("1");
      expect(request.user.username).to.equal("jaredhanson");
    });

    it("should set authInfo", function () {
      expect(request.authInfo).to.be.an("object");
      expect(Object.keys(request.authInfo)).to.have.length(3);
      expect(request.authInfo.clientId).to.equal("123");
      expect(request.authInfo.client.name).to.equal("Foo");
      expect(request.authInfo.scope).to.equal("read");
    });
  });

  describe("success with info, but transform that encounters an error", function () {
    class Tactic {
      authenticate(req) {
        const user = { id: "1", username: "jaredhanson" };
        this.success(user, { clientId: "123", scope: "read" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());
    identic.transformAuthInfo(function (info, done) {
      done(new Error("something went wrong"));
    });

    let request, error;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "success"))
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
      expect(error.message).to.equal("something went wrong");
    });

    it("should set user", function () {
      expect(request.user).to.be.an("object");
      expect(request.user.id).to.equal("1");
      expect(request.user.username).to.equal("jaredhanson");
    });

    it("should not set authInfo", function () {
      expect(request.authInfo).to.be.undefined;
    });
  });

  describe("success with info, but option that disables info", function () {
    class Tactic {
      authenticate(req) {
        const user = { id: "1", username: "jaredhanson" };
        this.success(user, { clientId: "123", scope: "read" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, error;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "success", { authInfo: false }))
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
      expect(request.user.id).to.equal("1");
      expect(request.user.username).to.equal("jaredhanson");
    });

    it("should not set authInfo", function () {
      expect(request.authInfo).to.be.undefined;
    });
  });
});

describe("async middleware/authenticate", function () {
  describe("async success with info", function () {
    class Tactic {
      authenticate(req) {
        const user = { id: "1", username: "jaredhanson" };
        this.success(user, { clientId: "123", scope: "read" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, error;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "success"))
        .req(function (req) {
          request = req;

          req.logIn = async function (user, options) {
            this.user = user;
            return;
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
      expect(request.user.id).to.equal("1");
      expect(request.user.username).to.equal("jaredhanson");
    });

    it("should set authInfo", function () {
      expect(request.authInfo).to.be.an("object");
      expect(Object.keys(request.authInfo)).to.have.length(2);
      expect(request.authInfo.clientId).to.equal("123");
      expect(request.authInfo.scope).to.equal("read");
    });
  });

  describe("success with info that is transformed async", function () {
    class Tactic {
      authenticate(req) {
        const user = { id: "1", username: "jaredhanson" };
        this.success(user, { clientId: "123", scope: "read" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());
    identic.transformAuthInfo(async (info) => {
      return {
        clientId: info.clientId,
        client: { name: "Foo" },
        scope: info.scope,
      };
    });

    let request, error;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "success"))
        .req(function (req) {
          request = req;

          req.logIn = async function (user, options) {
            this.user = user;
            return;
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
      expect(request.user.id).to.equal("1");
      expect(request.user.username).to.equal("jaredhanson");
    });

    it("should set authInfo", function () {
      expect(request.authInfo).to.be.an("object");
      expect(Object.keys(request.authInfo)).to.have.length(3);
      expect(request.authInfo.clientId).to.equal("123");
      expect(request.authInfo.client.name).to.equal("Foo");
      expect(request.authInfo.scope).to.equal("read");
    });
  });

  describe("success with info, but async transform that encounters an error", function () {
    class Tactic {
      authenticate(req) {
        const user = { id: "1", username: "jaredhanson" };
        this.success(user, { clientId: "123", scope: "read" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());
    identic.transformAuthInfo(async (info) => {
      throw new Error("something went wrong");
    });

    let request, error;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "success"))
        .req(function (req) {
          request = req;

          req.logIn = async function (user, options) {
            this.user = user;
            return;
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
      expect(error.message).to.equal("something went wrong");
    });

    it("should set user", function () {
      expect(request.user).to.be.an("object");
      expect(request.user.id).to.equal("1");
      expect(request.user.username).to.equal("jaredhanson");
    });

    it("should not set authInfo", function () {
      expect(request.authInfo).to.be.undefined;
    });
  });

  describe("async success with info, but option that disables info", function () {
    class Tactic {
      authenticate(req) {
        const user = { id: "1", username: "jaredhanson" };
        this.success(user, { clientId: "123", scope: "read" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, error;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "success", { authInfo: false }))
        .req(function (req) {
          request = req;

          req.logIn = async function (user, options) {
            this.user = user;
            return;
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
      expect(request.user.id).to.equal("1");
      expect(request.user.username).to.equal("jaredhanson");
    });

    it("should not set authInfo", function () {
      expect(request.authInfo).to.be.undefined;
    });
  });
});
