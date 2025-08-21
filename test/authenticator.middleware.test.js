/* global describe, it, expect, before, connect */

const { Authenticator } = require("../lib/authenticator.js");
const { ConnectFramework } = require("../lib/framework/connect.js");

describe("Authenticator Middleware", function () {
  describe("#initialize", function () {
    it("should have correct arity", function () {
      const identic = new Authenticator(new ConnectFramework());
      expect(identic.initialize).to.have.length(1);
    });

    describe("handling a request", function () {
      const identic = new Authenticator(new ConnectFramework());
      let request, error;

      before(function (done) {
        /*chai.*/ connect
          .use(identic.initialize({ compat: true }))
          .req(function (req) {
            request = req;
            req.session = {};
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

      it("should not set user property on request", function () {
        expect(request._userProperty).to.be.undefined;
      });

      it("should not initialize namespace within session", function () {
        expect(request.session.identic).to.be.undefined;
      });

      it("should expose authenticator on internal request property", function () {
        expect(request._passport).to.be.an("object");
        expect(request._passport.instance).to.be.an.instanceOf(Authenticator);
        expect(request._passport.instance).to.equal(identic);
        expect(request._passport.instance._sm).to.be.an("object");
        expect(request._passport.instance._userProperty).to.equal("user");
      });
    });

    describe("handling a request with custom user property", function () {
      const identic = new Authenticator(new ConnectFramework());
      let request, error;

      before(function (done) {
        /*chai.*/ connect
          .use(
            identic.initialize({ userProperty: "currentUser", compat: true })
          )
          .req(function (req) {
            request = req;
            req.session = {};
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

      it("should set user property on request", function () {
        expect(request._userProperty).to.equal("currentUser");
      });

      it("should not initialize namespace within session", function () {
        expect(request.session.identic).to.be.undefined;
      });

      it("should expose authenticator on internal request property", function () {
        expect(request._passport).to.be.an("object");
        expect(request._passport.instance).to.be.an.instanceOf(Authenticator);
        expect(request._passport.instance).to.equal(identic);
        expect(request._passport.instance._sm).to.be.an("object");
        expect(request._passport.instance._userProperty).to.equal(
          "currentUser"
        );
      });
    });
  });

  describe("#authenticate", function () {
    it("should have correct arity", function () {
      const identic = new Authenticator(new ConnectFramework());
      expect(identic.authenticate).to.have.length(3);
    });

    describe("handling a request", function () {
      class Tactic {
        _success = () => {
          throw new Error("Succes function not initialized");
        };
        setSuccess(successFunction) {
          if (typeof successFunction === "function") {
            this._success = successFunction;
          } else {
            throw new Error("setSuccess called without a function argument");
          }
        }

        authenticate(req) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user);
        }
      }

      const identic = new Authenticator(new ConnectFramework());
      identic.use("success", new Tactic());

      let request, error;

      before(function (done) {
        /*chai.*/ connect
          .use(identic.authenticate("success"))
          .req(function (req) {
            request = req;

            req.logIn = function (user, options, callback) {
              this.user = user;
              callback();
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

    describe("handling a request with instantiated strategy", function () {
      class Tactic {
        _success = () => {
          throw new Error("Succes function not initialized");
        };
        setSuccess(successFunction) {
          if (typeof successFunction === "function") {
            this._success = successFunction;
          } else {
            throw new Error("setSuccess called without a function argument");
          }
        }

        authenticate(req) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user);
        }
      }

      const identic = new Authenticator(new ConnectFramework());

      let request, error;

      before(function (done) {
        /*chai.*/ connect
          .use(identic.authenticate(new Tactic()))
          .req(function (req) {
            request = req;

            req.logIn = function (user, options, callback) {
              this.user = user;
              callback();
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
  });

  describe("#authorize", function () {
    it("should have correct arity", function () {
      const identic = new Authenticator(new ConnectFramework());
      expect(identic.authorize).to.have.length(3);
    });

    describe("handling a request", function () {
      class Tactic {
        _success = () => {
          throw new Error("Succes function not initialized");
        };
        setSuccess(successFunction) {
          if (typeof successFunction === "function") {
            this._success = successFunction;
          } else {
            throw new Error("setSuccess called without a function argument");
          }
        }

        authenticate(req) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user);
        }
      }

      const identic = new Authenticator(new ConnectFramework());
      identic.use("success", new Tactic());

      let request, error;

      before(function (done) {
        /*chai.*/ connect
          .use(identic.authorize("success"))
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

    describe("handling a request with authInfo disabled", function () {
      class Tactic {
        _success = () => {
          throw new Error("Succes function not initialized");
        };
        setSuccess(successFunction) {
          if (typeof successFunction === "function") {
            this._success = successFunction;
          } else {
            throw new Error("setSuccess called without a function argument");
          }
        }

        authenticate(req) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user);
        }
      }

      const identic = new Authenticator(new ConnectFramework());
      identic.use("success", new Tactic());

      let request, error;

      before(function (done) {
        /*chai.*/ connect
          .use(identic.authorize("success", { authInfo: false }))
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
  });

  describe("#session", function () {
    it("should have correct arity", function () {
      const identic = new Authenticator(new ConnectFramework());
      expect(identic.session).to.have.length(1);
    });

    describe("handling a request", function () {
      const identic = new Authenticator(new ConnectFramework());
      identic.deserializeUser((user, done) => {
        done(null, { id: user });
      });

      let request, error;

      before(function (done) {
        /*chai.*/ connect
          .use(identic.session())
          .req(function (req) {
            request = req;

            req._passport = {};
            req._passport.instance = {};
            req.session = {};
            req.session["identic"] = {};
            req.session["identic"].user = "123456";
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
        expect(request.user.id).to.equal("123456");
      });

      it("should maintain session", function () {
        expect(request.session["identic"]).to.be.an("object");
        expect(request.session["identic"].user).to.equal("123456");
      });
    });

    describe("async handling a request", function () {
      const identic = new Authenticator(new ConnectFramework());
      identic.deserializeUser(async (user) => {
        return { id: user };
      });

      let request, error;

      before(function (done) {
        /*chai.*/ connect
          .use(identic.session())
          .req(function (req) {
            request = req;

            req._passport = {};
            req._passport.instance = {};
            req.session = {};
            req.session["identic"] = {};
            req.session["identic"].user = "123456";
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
        expect(request.user.id).to.equal("123456");
      });

      it("should maintain session", function () {
        expect(request.session["identic"]).to.be.an("object");
        expect(request.session["identic"].user).to.equal("123456");
      });
    });
  });
});
