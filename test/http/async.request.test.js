/* global describe, it, expect, before */

const request = require("../../lib/http/request.js");
const { Identic, ConnectFramework } = require("../../lib/index.js");

describe("async http.ServerRequest", function () {
  describe("#login", function () {
    describe("async not establishing a session", function () {
      const identic = new Identic(new ConnectFramework());

      const req = new Object();
      req.login = request.login;
      req.isAuthenticated = request.isAuthenticated;
      req.isUnauthenticated = request.isUnauthenticated;
      req._passport = {};
      req._passport.instance = identic;
      req.session = {};
      req.session["identic"] = {};

      let error;

      before(async function () {
        const user = { id: "1", username: "root" };

        try {
          await req.login(user, { session: false });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.undefined;
      });

      it("should be authenticated", function () {
        expect(req.isAuthenticated()).to.be.true;
        expect(req.isUnauthenticated()).to.be.false;
      });

      it("should set user", function () {
        expect(req.user).to.be.an("object");
        expect(req.user.id).to.equal("1");
        expect(req.user.username).to.equal("root");
      });

      it("should not serialize user", function () {
        expect(req.session["identic"].user).to.be.undefined;
      });
    });

    describe("async not establishing a session and setting custom user property", function () {
      const identic = new Identic(new ConnectFramework());

      const req = new Object();
      req.login = request.login;
      req.isAuthenticated = request.isAuthenticated;
      req.isUnauthenticated = request.isUnauthenticated;
      req._passport = {};
      req._passport.instance = identic;
      req.session = {};
      req.session["identic"] = {};
      req._userProperty = "currentUser";

      let error;

      before(async function () {
        const user = { id: "1", username: "root" };

        try {
          await req.login(user, { session: false });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.undefined;
      });

      it("should be authenticated", function () {
        expect(req.isAuthenticated()).to.be.true;
        expect(req.isUnauthenticated()).to.be.false;
      });

      it("should not set user", function () {
        expect(req.user).to.be.undefined;
      });

      it("should set custom user", function () {
        expect(req.currentUser).to.be.an("object");
        expect(req.currentUser.id).to.equal("1");
        expect(req.currentUser.username).to.equal("root");
      });

      it("should not serialize user", function () {
        expect(req.session["identic"].user).to.be.undefined;
      });
    });

    describe("async not establishing a session, without identic.initialize() middleware", function () {
      const req = new Object();
      req.login = request.login;
      req.isAuthenticated = request.isAuthenticated;
      req.isUnauthenticated = request.isUnauthenticated;

      let error;

      before(async function () {
        const user = { id: "1", username: "root" };

        try {
          await req.login(user, { session: false });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.undefined;
      });

      it("should be authenticated", function () {
        expect(req.isAuthenticated()).to.be.true;
        expect(req.isUnauthenticated()).to.be.false;
      });

      it("should set user", function () {
        expect(req.user).to.be.an("object");
        expect(req.user.id).to.equal("1");
        expect(req.user.username).to.equal("root");
      });
    });

    describe("async establishing a session", function () {
      const identic = new Identic(new ConnectFramework());
      identic.serializeUser(async (user) => {
        return user.id;
      });

      const req = new Object();
      req.login = request.login;
      req.isAuthenticated = request.isAuthenticated;
      req.isUnauthenticated = request.isUnauthenticated;
      req._passport = {};
      req._passport.instance = identic;
      req._sessionManager = identic._sm;
      req.session = { id: "1" };
      req.session.regenerate = function (cb) {
        req.session = { id: "2" };
        req.session.save = function (cb) {
          process.nextTick(cb);
        };
        process.nextTick(cb);
      };

      let error;

      before(async function () {
        const user = { id: "1", username: "root" };

        try {
          await req.login(user);
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.undefined;
      });

      it("should be authenticated", function () {
        expect(req.isAuthenticated()).to.be.true;
        expect(req.isUnauthenticated()).to.be.false;
      });

      it("should regenerate session", function () {
        expect(req.session.id).to.equal("2");
      });

      it("should set user", function () {
        expect(req.user).to.be.an("object");
        expect(req.user.id).to.equal("1");
        expect(req.user.username).to.equal("root");
      });

      it("should serialize user", function () {
        expect(req.session["identic"].user).to.equal("1");
      });
    });

    describe("async establishing a session and not keeping previous session data", function () {
      const identic = new Identic(new ConnectFramework());
      identic.serializeUser(async (user) => {
        return user.id;
      });

      const req = new Object();
      req.login = request.login;
      req.isAuthenticated = request.isAuthenticated;
      req.isUnauthenticated = request.isUnauthenticated;
      req._passport = {};
      req._passport.instance = identic;
      req._sessionManager = identic._sm;
      req.session = { cart: ["1", "2"] };
      Object.defineProperty(req.session, "id", { value: "1" });
      req.session.regenerate = function (cb) {
        req.session = { id: "2" };
        req.session.save = function (cb) {
          process.nextTick(cb);
        };
        process.nextTick(cb);
      };

      let error;

      before(async function () {
        const user = { id: "1", username: "root" };

        try {
          await req.login(user);
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.undefined;
      });

      it("should be authenticated", function () {
        expect(req.isAuthenticated()).to.be.true;
        expect(req.isUnauthenticated()).to.be.false;
      });

      it("should regenerate session", function () {
        expect(req.session.id).to.equal("2");
      });

      it("should not keep session data", function () {
        expect(req.session.cart).to.be.undefined;
      });

      it("should set user", function () {
        expect(req.user).to.be.an("object");
        expect(req.user.id).to.equal("1");
        expect(req.user.username).to.equal("root");
      });

      it("should serialize user", function () {
        expect(req.session["identic"].user).to.equal("1");
      });
    });

    describe("async establishing a session and keeping previous session data", function () {
      const identic = new Identic(new ConnectFramework());
      identic.serializeUser(async (user) => {
        return user.id;
      });

      const req = new Object();
      req.login = request.login;
      req.isAuthenticated = request.isAuthenticated;
      req.isUnauthenticated = request.isUnauthenticated;
      req._passport = {};
      req._passport.instance = identic;
      req._sessionManager = identic._sm;
      req.session = { cart: ["1", "2"] };
      Object.defineProperty(req.session, "id", { value: "1" });
      req.session.regenerate = function (cb) {
        req.session = { id: "2" };
        req.session.save = function (cb) {
          process.nextTick(cb);
        };
        process.nextTick(cb);
      };

      let error;

      before(async function () {
        const user = { id: "1", username: "root" };

        try {
          await req.login(user, { keepSessionInfo: true });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.undefined;
      });

      it("should be authenticated", function () {
        expect(req.isAuthenticated()).to.be.true;
        expect(req.isUnauthenticated()).to.be.false;
      });

      it("should regenerate session", function () {
        expect(req.session.id).to.equal("2");
      });

      it("should keep session data", function () {
        expect(req.session.cart).to.deep.equal(["1", "2"]);
      });

      it("should set user", function () {
        expect(req.user).to.be.an("object");
        expect(req.user.id).to.equal("1");
        expect(req.user.username).to.equal("root");
      });

      it("should serialize user", function () {
        expect(req.session["identic"].user).to.equal("1");
      });
    });

    describe("async establishing a session and setting custom user property", function () {
      const identic = new Identic(new ConnectFramework());
      identic.serializeUser(async (user) => {
        return user.id;
      });

      const req = new Object();
      req.login = request.login;
      req.isAuthenticated = request.isAuthenticated;
      req.isUnauthenticated = request.isUnauthenticated;
      req._passport = {};
      req._passport.instance = identic;
      req._sessionManager = identic._sm;
      req.session = { id: "1" };
      req.session.regenerate = function (cb) {
        req.session = { id: "2" };
        req.session.save = function (cb) {
          process.nextTick(cb);
        };
        process.nextTick(cb);
      };
      req._userProperty = "currentUser";

      let error;

      before(async function () {
        const user = { id: "1", username: "root" };

        try {
          await req.login(user);
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.undefined;
      });

      it("should be authenticated", function () {
        expect(req.isAuthenticated()).to.be.true;
        expect(req.isUnauthenticated()).to.be.false;
      });

      it("should regenerate session", function () {
        expect(req.session.id).to.equal("2");
      });

      it("should not set user", function () {
        expect(req.user).to.be.undefined;
      });

      it("should set custom user", function () {
        expect(req.currentUser).to.be.an("object");
        expect(req.currentUser.id).to.equal("1");
        expect(req.currentUser.username).to.equal("root");
      });

      it("should serialize user", function () {
        expect(req.session["identic"].user).to.equal("1");
      });
    });

    describe("async encountering an error when regenerating session", function () {
      const identic = new Identic(new ConnectFramework());
      identic.serializeUser(async (user) => {
        return user.id;
      });

      const req = new Object();
      req.login = request.login;
      req.isAuthenticated = request.isAuthenticated;
      req.isUnauthenticated = request.isUnauthenticated;
      req._passport = {};
      req._passport.instance = identic;
      req._sessionManager = identic._sm;
      req.session = { id: "1" };
      req.session["identic"] = {};
      req.session.regenerate = function (cb) {
        process.nextTick(function () {
          cb(new Error("something went wrong"));
        });
      };

      let error;

      before(async function () {
        const user = { id: "1", username: "root" };

        try {
          await req.login(user);
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal("something went wrong");
      });

      it("should not be authenticated", function () {
        expect(req.isAuthenticated()).to.be.false;
        expect(req.isUnauthenticated()).to.be.true;
      });

      it("should not regenerate session", function () {
        expect(req.session.id).to.equal("1");
      });

      it("should not set user", function () {
        expect(req.user).to.be.null;
      });

      it("should not serialize user", function () {
        expect(req.session["identic"].user).to.be.undefined;
      });
    });

    describe("async encountering an error when serializing to session", function () {
      const identic = new Identic(new ConnectFramework());
      identic.serializeUser(async (user) => {
        throw new Error("something went wrong");
      });

      const req = new Object();
      req.login = request.login;
      req.isAuthenticated = request.isAuthenticated;
      req.isUnauthenticated = request.isUnauthenticated;
      req._passport = {};
      req._passport.instance = identic;
      req._sessionManager = identic._sm;
      req.session = { id: "1" };
      req.session["identic"] = {};
      req.session.regenerate = function (cb) {
        req.session = { id: "2" };
        process.nextTick(cb);
      };

      let error;

      before(async function () {
        const user = { id: "1", username: "root" };

        try {
          await req.login(user);
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal("something went wrong");
      });

      it("should not be authenticated", function () {
        expect(req.isAuthenticated()).to.be.false;
        expect(req.isUnauthenticated()).to.be.true;
      });

      it("should regenerate session", function () {
        expect(req.session.id).to.equal("2");
      });

      it("should not set user", function () {
        expect(req.user).to.be.null;
      });

      it("should not serialize user", function () {
        expect(req.session["identic"]).to.be.undefined;
      });
    });

    describe("async encountering an error when saving session", function () {
      const identic = new Identic(new ConnectFramework());
      identic.serializeUser(async (user) => {
        return user.id;
      });

      const req = new Object();
      req.login = request.login;
      req.isAuthenticated = request.isAuthenticated;
      req.isUnauthenticated = request.isUnauthenticated;
      req._passport = {};
      req._passport.instance = identic;
      req._sessionManager = identic._sm;
      req.session = { id: "1" };
      req.session["identic"] = {};
      req.session.regenerate = function (cb) {
        req.session = { id: "2" };
        req.session.save = function (cb) {
          process.nextTick(function () {
            cb(new Error("something went wrong"));
          });
        };
        process.nextTick(cb);
      };

      let error;

      before(async function () {
        const user = { id: "1", username: "root" };

        try {
          await req.login(user);
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal("something went wrong");
      });

      it("should not be authenticated", function () {
        expect(req.isAuthenticated()).to.be.false;
        expect(req.isUnauthenticated()).to.be.true;
      });

      it("should not regenerate session", function () {
        expect(req.session.id).to.equal("2");
      });

      it("should not set user", function () {
        expect(req.user).to.be.null;
      });

      it("should not serialize user", function () {
        expect(req.session["identic"].user).to.equal("1");
      });
    });

    // // Should not have worry about this test, since async functions are now supported
    // describe('establishing a session, but not passing a callback argument', function() {
    //   const identic = new Identic(new ConnectFramework());
    //   identic.serializeUser(function(user, done) {
    //     done(null, user.id);
    //   });

    //   const req = new Object();
    //   req.login = request.login;
    //   req._passport = {};
    //   req._passport.instance = identic;
    //   req._sessionManager = identic._sm;
    //   req.session = {};
    //   req.session['identic'] = {};

    //   const user = { id: '1', username: 'root' };

    //   it('should throw an exception', function() {
    //     expect(function() {
    //       req.login(user);
    //     }).to.throw(Error, 'req#login requires a callback function');
    //   });
    // });

    describe("async establishing a session without session support", function () {
      const identic = new Identic(new ConnectFramework());
      identic.serializeUser(async (user, done) => {
        return user.id;
      });

      const req = new Object();
      req.login = request.login;
      req._passport = {};
      req._passport.instance = identic;
      req._sessionManager = identic._sm;

      let error;

      before(async function () {
        const user = { id: "1", username: "root" };

        try {
          await req.login(user);
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal(
          "Login sessions require session support. Did you forget to use `express-session` middleware?"
        );
      });
    });
  });

  describe("#logout", function () {
    describe("async existing session", function () {
      const identic = new Identic(new ConnectFramework());

      const req = new Object();
      req.logout = request.logout;
      req.isAuthenticated = request.isAuthenticated;
      req.isUnauthenticated = request.isUnauthenticated;
      req.user = { id: "1", username: "root" };
      req._passport = {};
      req._passport.instance = identic;
      req._sessionManager = identic._sm;
      req.session = { id: "1" };
      req.session["identic"] = {};
      req.session["identic"].user = "1";
      req.session.save = function (cb) {
        expect(req.session["identic"].user).to.be.undefined;
        process.nextTick(cb);
      };
      req.session.regenerate = function (cb) {
        req.session = { id: "2" };
        process.nextTick(cb);
      };

      let error;

      before(async function () {
        try {
          await req.logout();
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.undefined;
      });

      it("should not be authenticated", function () {
        expect(req.isAuthenticated()).to.be.false;
        expect(req.isUnauthenticated()).to.be.true;
      });

      it("should clear user", function () {
        expect(req.user).to.be.null;
      });

      it("should clear serialized user", function () {
        expect(req.session["identic"]).to.be.undefined;
      });
    });

    describe("async existing session and not keeping session data", function () {
      const identic = new Identic(new ConnectFramework());

      const req = new Object();
      req.logout = request.logout;
      req.isAuthenticated = request.isAuthenticated;
      req.isUnauthenticated = request.isUnauthenticated;
      req.user = { id: "1", username: "root" };
      req._passport = {};
      req._passport.instance = identic;
      req._sessionManager = identic._sm;
      req.session = { cart: ["1", "2"] };
      Object.defineProperty(req.session, "id", { value: "1" });
      req.session["identic"] = {};
      req.session["identic"].user = "1";
      req.session.save = function (cb) {
        expect(req.session["identic"].user).to.be.undefined;
        process.nextTick(cb);
      };
      req.session.regenerate = function (cb) {
        req.session = { id: "2" };
        process.nextTick(cb);
      };

      let error;

      before(async function () {
        try {
          await req.logout();
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.undefined;
      });

      it("should not be authenticated", function () {
        expect(req.isAuthenticated()).to.be.false;
        expect(req.isUnauthenticated()).to.be.true;
      });

      it("should clear user", function () {
        expect(req.user).to.be.null;
      });

      it("should clear serialized user", function () {
        expect(req.session["identic"]).to.be.undefined;
      });

      it("should keep session data", function () {
        expect(req.session.cart).to.be.undefined;
      });
    });

    describe("async existing session and keeping session data", function () {
      const identic = new Identic(new ConnectFramework());

      const req = new Object();
      req.logout = request.logout;
      req.isAuthenticated = request.isAuthenticated;
      req.isUnauthenticated = request.isUnauthenticated;
      req.user = { id: "1", username: "root" };
      req._passport = {};
      req._passport.instance = identic;
      req._sessionManager = identic._sm;
      req.session = { cart: ["1", "2"] };
      Object.defineProperty(req.session, "id", { value: "1" });
      req.session["identic"] = {};
      req.session["identic"].user = "1";
      req.session.save = function (cb) {
        expect(req.session["identic"].user).to.be.undefined;
        process.nextTick(cb);
      };
      req.session.regenerate = function (cb) {
        req.session = { id: "2" };
        process.nextTick(cb);
      };

      let error;

      before(async function () {
        try {
          await req.logout({ keepSessionInfo: true });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.undefined;
      });

      it("should not be authenticated", function () {
        expect(req.isAuthenticated()).to.be.false;
        expect(req.isUnauthenticated()).to.be.true;
      });

      it("should clear user", function () {
        expect(req.user).to.be.null;
      });

      it("should clear serialized user", function () {
        expect(req.session["identic"].user).to.be.undefined;
      });

      it("should keep session data", function () {
        expect(req.session.cart).to.deep.equal(["1", "2"]);
      });
    });

    describe("async existing session and clearing custom user property", function () {
      const identic = new Identic(new ConnectFramework());

      const req = new Object();
      req.logout = request.logout;
      req.isAuthenticated = request.isAuthenticated;
      req.isUnauthenticated = request.isUnauthenticated;
      req.currentUser = { id: "1", username: "root" };
      req._passport = {};
      req._passport.instance = identic;
      req._userProperty = "currentUser";
      req._sessionManager = identic._sm;
      req.session = { id: "1" };
      req.session["identic"] = {};
      req.session["identic"].user = "1";
      req.session.save = function (cb) {
        expect(req.session["identic"].user).to.be.undefined;
        process.nextTick(cb);
      };
      req.session.regenerate = function (cb) {
        req.session = { id: "2" };
        process.nextTick(cb);
      };

      let error;

      before(async function () {
        try {
          await req.logout();
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.undefined;
      });

      it("should not be authenticated", function () {
        expect(req.isAuthenticated()).to.be.false;
        expect(req.isUnauthenticated()).to.be.true;
      });

      it("should clear user", function () {
        expect(req.currentUser).to.be.null;
      });

      it("should clear serialized user", function () {
        expect(req.session["identic"]).to.be.undefined;
      });
    });

    describe("async existing session, without identic.initialize() middleware", function () {
      const req = new Object();
      req.logout = request.logout;
      req.isAuthenticated = request.isAuthenticated;
      req.isUnauthenticated = request.isUnauthenticated;
      req.user = { id: "1", username: "root" };

      let error;

      before(async function () {
        try {
          await req.logout();
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.undefined;
      });

      it("should not be authenticated", function () {
        expect(req.isAuthenticated()).to.be.false;
        expect(req.isUnauthenticated()).to.be.true;
      });

      it("should clear user", function () {
        expect(req.user).to.be.null;
      });
    });

    describe("async encountering an error saving existing session", function () {
      const identic = new Identic(new ConnectFramework());

      const req = new Object();
      req.logout = request.logout;
      req.isAuthenticated = request.isAuthenticated;
      req.isUnauthenticated = request.isUnauthenticated;
      req.user = { id: "1", username: "root" };
      req._passport = {};
      req._passport.instance = identic;
      req._sessionManager = identic._sm;
      req.session = { id: "1" };
      req.session["identic"] = {};
      req.session["identic"].user = "1";
      req.session.save = function (cb) {
        expect(req.session["identic"].user).to.be.undefined;
        process.nextTick(function () {
          cb(new Error("something went wrong"));
        });
      };
      req.session.regenerate = function (cb) {
        req.session = { id: "2" };
        process.nextTick(cb);
      };

      let error;

      before(async function () {
        try {
          await req.logout();
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal("something went wrong");
      });

      it("should not be authenticated", function () {
        expect(req.isAuthenticated()).to.be.false;
        expect(req.isUnauthenticated()).to.be.true;
      });

      it("should clear user", function () {
        expect(req.user).to.be.null;
      });

      it("should clear serialized user", function () {
        expect(req.session["identic"].user).to.be.undefined;
      });
    });

    describe("async encountering an error regenerating session", function () {
      const identic = new Identic(new ConnectFramework());

      const req = new Object();
      req.logout = request.logout;
      req.isAuthenticated = request.isAuthenticated;
      req.isUnauthenticated = request.isUnauthenticated;
      req.user = { id: "1", username: "root" };
      req._passport = {};
      req._passport.instance = identic;
      req._sessionManager = identic._sm;
      req.session = { id: "1" };
      req.session["identic"] = {};
      req.session["identic"].user = "1";
      req.session.save = function (cb) {
        expect(req.session["identic"].user).to.be.undefined;
        process.nextTick(cb);
      };
      req.session.regenerate = function (cb) {
        process.nextTick(function () {
          cb(new Error("something went wrong"));
        });
      };

      let error;

      before(async function () {
        try {
          await req.logout();
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal("something went wrong");
      });

      it("should not be authenticated", function () {
        expect(req.isAuthenticated()).to.be.false;
        expect(req.isUnauthenticated()).to.be.true;
      });

      it("should clear user", function () {
        expect(req.user).to.be.null;
      });

      it("should clear serialized user", function () {
        expect(req.session["identic"].user).to.be.undefined;
      });
    });

    describe("async without session support", function () {
      const identic = new Identic(new ConnectFramework());
      identic.serializeUser(async (user) => {
        return user.id;
      });

      const req = new Object();
      req.logout = request.logout;
      req._passport = {};
      req._passport.instance = identic;
      req._sessionManager = identic._sm;

      let error;

      before(async function () {
        try {
          await req.logout();
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal(
          "Login sessions require session support. Did you forget to use `express-session` middleware?"
        );
      });
    });
  });
});
