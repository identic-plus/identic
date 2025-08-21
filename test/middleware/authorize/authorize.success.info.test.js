/* global describe, it, expect, before, connect */

const { Identic, ConnectFramework } = require("../../../lib/index.js");

const mock = {
  connect,
};

describe("Identic#authorize", function () {
  describe("success with info", function () {
    class Tactic {
      authenticate(req) {
        const account = { id: "1", accountname: "jaredhanson" };
        this.success(account, { clientId: "123", scope: "read" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, error;

    before(function (done) {
      mock.connect
        .use(identic.authorize("success"))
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
      expect(request.account.id).to.equal("1");
      expect(request.account.accountname).to.equal("jaredhanson");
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
        const account = { id: "1", accountname: "jaredhanson" };
        this.success(account, { clientId: "123", scope: "read" });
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
        .use(identic.authorize("success"))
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
      expect(request.account.id).to.equal("1");
      expect(request.account.accountname).to.equal("jaredhanson");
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
        const account = { id: "1", accountname: "jaredhanson" };
        this.success(account, { clientId: "123", scope: "read" });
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
        .use(identic.authorize("success"))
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

    it("should error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal("something went wrong");
    });

    it("should set account", function () {
      expect(request.account).to.be.an("object");
      expect(request.account.id).to.equal("1");
      expect(request.account.accountname).to.equal("jaredhanson");
    });

    it("should not set authInfo", function () {
      expect(request.authInfo).to.be.undefined;
    });
  });

  describe("success with info, but option that disables info", function () {
    class Tactic {
      authenticate(req) {
        const account = { id: "1", accountname: "jaredhanson" };
        this.success(account, { clientId: "123", scope: "read" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, error;

    before(function (done) {
      mock.connect
        .use(identic.authorize("success", { authInfo: false }))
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
      expect(request.account.id).to.equal("1");
      expect(request.account.accountname).to.equal("jaredhanson");
    });

    it("should not set authInfo", function () {
      expect(request.authInfo).to.be.undefined;
    });
  });
});

describe("async Identic#authorize", function () {
  describe("async success with info", function () {
    class Tactic {
      authenticate(req) {
        const account = { id: "1", accountname: "jaredhanson" };
        this.success(account, { clientId: "123", scope: "read" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, error;

    before(function (done) {
      mock.connect
        .use(identic.authorize("success"))
        .req(function (req) {
          request = req;

          req.logIn = async function (account, options) {
            this.account = account;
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

    it("should set account", function () {
      expect(request.account).to.be.an("object");
      expect(request.account.id).to.equal("1");
      expect(request.account.accountname).to.equal("jaredhanson");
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
        const account = { id: "1", accountname: "jaredhanson" };
        this.success(account, { clientId: "123", scope: "read" });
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
        .use(identic.authorize("success"))
        .req(function (req) {
          request = req;

          req.logIn = async function (account, options) {
            this.account = account;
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

    it("should set account", function () {
      expect(request.account).to.be.an("object");
      expect(request.account.id).to.equal("1");
      expect(request.account.accountname).to.equal("jaredhanson");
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
        const account = { id: "1", accountname: "jaredhanson" };
        this.success(account, { clientId: "123", scope: "read" });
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
        .use(identic.authorize("success"))
        .req(function (req) {
          request = req;

          req.logIn = async function (account, options) {
            this.account = account;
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

    it("should set account", function () {
      expect(request.account).to.be.an("object");
      expect(request.account.id).to.equal("1");
      expect(request.account.accountname).to.equal("jaredhanson");
    });

    it("should not set authInfo", function () {
      expect(request.authInfo).to.be.undefined;
    });
  });

  describe("async success with info, but option that disables info", function () {
    class Tactic {
      authenticate(req) {
        const account = { id: "1", accountname: "jaredhanson" };
        this.success(account, { clientId: "123", scope: "read" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, error;

    before(function (done) {
      mock.connect
        .use(identic.authorize("success", { authInfo: false }))
        .req(function (req) {
          request = req;

          req.logIn = async function (account, options) {
            this.account = account;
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

    it("should set account", function () {
      expect(request.account).to.be.an("object");
      expect(request.account.id).to.equal("1");
      expect(request.account.accountname).to.equal("jaredhanson");
    });

    it("should not set authInfo", function () {
      expect(request.authInfo).to.be.undefined;
    });
  });
});
