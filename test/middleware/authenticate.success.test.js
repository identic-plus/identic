/* global describe, it, expect, before, connect */

const { authenticate } = require("../../lib/middleware/authenticate.js");
const { Identic, ConnectFramework } = require("../../lib/index.js");

const mock = {
  connect,
};

describe("middleware/authenticate", function () {
  describe("success", function () {
    class Tactic {
      authenticate(req) {
        const user = { id: "1", username: "jaredhanson" };
        this.success(user);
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
      expect(Object.keys(request.authInfo)).to.have.length(0);
    });
  });

  describe("success that assigns a specific property", function () {
    class Tactic {
      authenticate(req) {
        const user = { id: "1", username: "jaredhanson" };
        this.success(user);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, error;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "success", { assignProperty: "account" }))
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

    it("should not set user", function () {
      expect(request.user).to.be.undefined;
    });

    it("should set account", function () {
      expect(request.account).to.be.an("object");
      expect(request.account.id).to.equal("1");
      expect(request.account.username).to.equal("jaredhanson");
    });

    it("should set authInfo to empty object", function () {
      expect(request.authInfo).to.deep.equal({});
    });
  });

  describe("success that assigns a specific property with authInfo disabled", function () {
    class Tactic {
      authenticate(req) {
        const user = { id: "1", username: "jaredhanson" };
        this.success(user);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, error;

    before(function (done) {
      mock.connect
        .use(
          authenticate(identic, "success", {
            assignProperty: "account",
            authInfo: false,
          })
        )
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

    it("should not set user", function () {
      expect(request.user).to.be.undefined;
    });

    it("should set account", function () {
      expect(request.account).to.be.an("object");
      expect(request.account.id).to.equal("1");
      expect(request.account.username).to.equal("jaredhanson");
    });

    it("should not set authInfo", function () {
      expect(request.authInfo).to.be.undefined;
    });
  });

  describe("success with tactic-specific options", function () {
    class Tactic {
      authenticate(req, options) {
        const user = { id: "1", username: "jaredhanson" };
        if (options.scope == "email") {
          user.email = "jaredhanson@example.com";
        }
        this.success(user);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, error;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "success", { scope: "email" }))
        .req(function (req) {
          request = req;

          req.logIn = function (user, options, done) {
            if (options.scope != "email") {
              return done(new Error("invalid options"));
            }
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
      expect(request.user.email).to.equal("jaredhanson@example.com");
    });

    it("should set authInfo", function () {
      expect(request.authInfo).to.be.an("object");
      expect(Object.keys(request.authInfo)).to.have.length(0);
    });
  });

  describe("success with redirect", function () {
    class Tactic {
      authenticate(req, options) {
        const user = { id: "1", username: "jaredhanson" };
        this.success(user);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(
          "express",
          authenticate(identic, "success", {
            successRedirect: "http://www.example.com/account",
          })
        )
        .req(function (req) {
          request = req;

          req.logIn = function (user, options, done) {
            this.user = user;
            done();
          };
        })
        .end(function (res) {
          response = res;
          done();
        })
        .dispatch();
    });

    it("should set user", function () {
      expect(request.user).to.be.an("object");
      expect(request.user.id).to.equal("1");
      expect(request.user.username).to.equal("jaredhanson");
    });

    it("should set authInfo", function () {
      expect(request.authInfo).to.be.an("object");
      expect(Object.keys(request.authInfo)).to.have.length(0);
    });

    it("should redirect", function () {
      expect(response.statusCode).to.equal(302);
      expect(response.getHeader("Location")).to.equal(
        "http://www.example.com/account"
      );
    });
  });

  describe("success with return to previous location", function () {
    class Tactic {
      authenticate(req, options) {
        const user = { id: "1", username: "jaredhanson" };
        this.success(user);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(
          "express",
          authenticate(identic, "success", {
            successReturnToOrRedirect: "http://www.example.com/default",
          })
        )
        .req(function (req) {
          request = req;
          req.session = { returnTo: "http://www.example.com/return" };

          req.logIn = function (user, options, done) {
            this.user = user;
            done();
          };
        })
        .end(function (res) {
          response = res;
          done();
        })
        .dispatch();
    });

    it("should set user", function () {
      expect(request.user).to.be.an("object");
      expect(request.user.id).to.equal("1");
      expect(request.user.username).to.equal("jaredhanson");
    });

    it("should set authInfo", function () {
      expect(request.authInfo).to.be.an("object");
      expect(Object.keys(request.authInfo)).to.have.length(0);
    });

    it("should redirect", function () {
      expect(response.statusCode).to.equal(302);
      expect(response.getHeader("Location")).to.equal(
        "http://www.example.com/return"
      );
    });

    it("should move return to from session", function () {
      expect(request.session.returnTo).to.be.undefined;
    });
  });

  describe("success with return to default location", function () {
    class Tactic {
      authenticate(req, options) {
        const user = { id: "1", username: "jaredhanson" };
        this.success(user);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(
          "express",
          authenticate(identic, "success", {
            successReturnToOrRedirect: "http://www.example.com/default",
          })
        )
        .req(function (req) {
          request = req;

          req.logIn = function (user, options, done) {
            this.user = user;
            done();
          };
        })
        .end(function (res) {
          response = res;
          done();
        })
        .dispatch();
    });

    it("should set user", function () {
      expect(request.user).to.be.an("object");
      expect(request.user.id).to.equal("1");
      expect(request.user.username).to.equal("jaredhanson");
    });

    it("should set authInfo", function () {
      expect(request.authInfo).to.be.an("object");
      expect(Object.keys(request.authInfo)).to.have.length(0);
    });

    it("should redirect", function () {
      expect(response.statusCode).to.equal(302);
      expect(response.getHeader("Location")).to.equal(
        "http://www.example.com/default"
      );
    });
  });

  describe("success, but login that encounters an error", function () {
    class Tactic {
      authenticate(req) {
        const user = { id: "1", username: "jaredhanson" };
        this.success(user);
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
            done(new Error("something went wrong"));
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

    it("should not set user", function () {
      expect(request.user).to.be.undefined;
    });

    it("should not set authInfo", function () {
      expect(request.authInfo).to.be.undefined;
    });
  });
});
