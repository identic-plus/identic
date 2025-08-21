/* global describe, it, expect */

const { SessionManager } = require("../lib/sessionManager.js");

describe("sessionManager", function () {
  it("should export constructor", function () {
    expect(SessionManager).to.be.a("function");
  });

  describe("should throw error when constructed without any arguments", function () {
    let sm, error;

    before(function (done) {
      try {
        sm = new SessionManager();
      } catch (err) {
        error = err;
      }
      done();
    });

    it("should be undefined", function () {
      expect(sm).to.be.undefined;
    });

    it("should throw an error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal(
        "Must create SessionTactic with a deserializeUser function"
      );
    });
  });

  describe("should be constructable without setting options", function () {
    let sm, error;

    before(function (done) {
      try {
        sm = new SessionManager((fn, req, done) => {});
      } catch (err) {
        error = err;
      }
      done();
    });

    it("should be an instance of SessionManager", function () {
      expect(sm).to.be.an.instanceOf(SessionManager);
    });

    it("should not throw an error", function () {
      expect(error).to.be.undefined;
    });
  });
});

describe("sessionManager#logIn", function () {
  describe("should throw error logging in async without session support", function () {
    let serializedUser;
    const sm = new SessionManager(async (user, req) => {
      serializedUser = user.username;
      return user.username;
    });
    const user = { username: "daxgar" };

    let error;

    before(async function () {
      const req = {};
      try {
        await sm.logIn(req, user);
      } catch (err) {
        error = err;
      }
    });

    it("should leave serializedUser undefined", function () {
      expect(serializedUser).to.be.undefined;
    });

    it("should throw an error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal(
        "Login sessions require session support. Did you forget to use `express-session` middleware?"
      );
    });
  });

  describe("should throw error logging in without session support", function () {
    let serializedUser;
    const sm = new SessionManager((user, req, done) => {
      serializedUser = user.username;
      done(null, user.username);
    });
    const user = { username: "daxgar" };

    let error;

    before(function (done) {
      const req = {};
      sm.logIn(req, user, null, (err) => {
        if (err) {
          error = err;
        }
        done();
      });
    });

    it("should leave serializedUser undefined", function () {
      expect(serializedUser).to.be.undefined;
    });

    it("should throw an error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal(
        "Login sessions require session support. Did you forget to use `express-session` middleware?"
      );
    });
  });

  describe("async error during request.session.regenerate", function () {
    let serializedUser;
    const sm = new SessionManager(async (user, req) => {
      serializedUser = user.username;
      return user.username;
    });
    const user = { username: "daxgar" };

    let error;

    before(async function () {
      const req = {};
      req.session = {};
      req.session.regenerate = (callback) => {
        callback(new Error("Error regenerating session!"));
      };

      try {
        await sm.logIn(req, user);
      } catch (err) {
        error = err;
      }
    });

    it("should leave serializedUser undefined", function () {
      expect(serializedUser).to.be.undefined;
    });

    it("should throw an error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal("Error regenerating session!");
    });
  });

  describe("error during request.session.regenerate", function () {
    let serializedUser;
    const sm = new SessionManager((user, req, done) => {
      serializedUser = user.username;
      done(null, user.username);
    });
    const user = { username: "daxgar" };

    let error;

    before(function (done) {
      const req = {};
      req.session = {};
      req.session.regenerate = (callback) => {
        callback(new Error("Error regenerating session!"));
      };

      sm.logIn(req, user, null, (err) => {
        if (err) {
          error = err;
        }
        done();
      });
    });

    it("should leave serializedUser undefined", function () {
      expect(serializedUser).to.be.undefined;
    });

    it("should throw an error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal("Error regenerating session!");
    });
  });

  describe("async error during request.session.save", function () {
    let serializedUser;
    const sm = new SessionManager(async (user, req) => {
      serializedUser = user.username;
      return user.username;
    });
    const user = { username: "daxgar" },
      req = {};

    let error;

    before(async function () {
      req.session = {};
      req.session.regenerate = (callback) => {
        callback(null);
      };
      req.session.save = (callback) => {
        callback(new Error("Error saving session!"));
      };

      try {
        await sm.logIn(req, user);
      } catch (err) {
        error = err;
      }
    });

    it("should set serializedUser", function () {
      expect(serializedUser).to.equal("daxgar");
    });

    it("should set user in session", function () {
      expect(req.session["identic"].user).to.be.a.string;
      expect(req.session["identic"].user).to.equal("daxgar");
    });

    it("should throw an error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal("Error saving session!");
    });
  });

  describe("error during request.session.save", function () {
    let serializedUser;
    const sm = new SessionManager((user, req, done) => {
      serializedUser = user.username;
      done(null, user.username);
    });
    const user = { username: "daxgar" },
      req = {};

    let error;

    before(function (done) {
      req.session = {};
      req.session.regenerate = (callback) => {
        callback(null);
      };
      req.session.save = (callback) => {
        callback(new Error("Error saving session!"));
      };

      sm.logIn(req, user, null, (err) => {
        if (err) {
          error = err;
        }
        done();
      });
    });

    it("should set serializedUser", function () {
      expect(serializedUser).to.equal("daxgar");
    });

    it("should set user in session", function () {
      expect(req.session["identic"].user).to.be.a.string;
      expect(req.session["identic"].user).to.equal("daxgar");
    });

    it("should throw an error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal("Error saving session!");
    });
  });

  describe("async logging in", function () {
    let serializedUser;
    const sm = new SessionManager(async (user, req) => {
      serializedUser = user.username;
      return user.username;
    });
    const user = { username: "daxgar" },
      req = {};

    let error;

    before(async function () {
      req.session = {};
      req.session.regenerate = (callback) => {
        callback(null);
      };
      req.session.save = (callback) => {
        callback(null);
      };

      try {
        await sm.logIn(req, user);
      } catch (err) {
        error = err;
      }
    });

    it("should set serializedUser", function () {
      expect(serializedUser).to.equal("daxgar");
    });

    it("should set user in session", function () {
      expect(req.session["identic"].user).to.be.a.string;
      expect(req.session["identic"].user).to.equal("daxgar");
    });

    it("should not error", function () {
      expect(error).to.be.undefined;
    });
  });

  describe("logging in", function () {
    let serializedUser;
    const sm = new SessionManager((user, req, done) => {
      serializedUser = user.username;
      done(null, user.username);
    });
    const user = { username: "daxgar" },
      req = {};

    let error;

    before(function (done) {
      req.session = {};
      req.session.regenerate = (callback) => {
        callback(null);
      };
      req.session.save = (callback) => {
        callback(null);
      };

      sm.logIn(req, user, null, (err) => {
        if (err) {
          error = err;
        }
        done();
      });
    });

    it("should set serializedUser", function () {
      expect(serializedUser).to.equal("daxgar");
    });

    it("should set user in session", function () {
      expect(req.session["identic"].user).to.be.a.string;
      expect(req.session["identic"].user).to.equal("daxgar");
    });

    it("should not error", function () {
      expect(error).to.be.undefined;
    });
  });

  describe("async error serializing user", function () {
    let serializedUser;
    const sm = new SessionManager(async (user, req) => {
      throw new Error("Error serializing user!");
    });
    const user = { username: "daxgar" },
      req = {};

    let error;

    before(async function () {
      req.session = {};
      req.session["identic"] = {};
      req.session.regenerate = (callback) => {
        callback(null);
      };
      req.session.save = (callback) => {
        callback(null);
      };

      try {
        await sm.logIn(req, user);
      } catch (err) {
        error = err;
      }
    });

    it("should not set serializedUser", function () {
      expect(serializedUser).to.be.undefined;
    });

    it("should not set user in session", function () {
      expect(req.session["identic"].user).to.be.undefined;
    });

    it("should throw an error", function () {
      expect(error).to.be.instanceOf(Error);
      expect(error.message).to.equal("Error serializing user!");
    });
  });

  describe("error serializing user", function () {
    let serializedUser;
    const sm = new SessionManager((user, req, done) => {
      done(new Error("Error serializing user!"));
    });
    const user = { username: "daxgar" },
      req = {};

    let error;

    before(function (done) {
      req.session = {};
      req.session["identic"] = {};
      req.session.regenerate = (callback) => {
        callback(null);
      };
      req.session.save = (callback) => {
        callback(null);
      };

      sm.logIn(req, user, null, (err) => {
        if (err) {
          error = err;
        }
        done();
      });
    });

    it("should not set serializedUser", function () {
      expect(serializedUser).to.be.undefined;
    });

    it("should not set user in session", function () {
      expect(req.session["identic"].user).to.be.undefined;
    });

    it("should throw an error", function () {
      expect(error).to.be.instanceOf(Error);
      expect(error.message).to.equal("Error serializing user!");
    });
  });
});

describe("sessionManager#logOut", function () {
  describe("should throw error logging out async without session support", function () {
    const sm = new SessionManager(async (user, req) => {
      return;
    });

    let error;

    before(async function () {
      const req = {};
      try {
        await sm.logOut(req);
      } catch (err) {
        error = err;
      }
    });

    it("should throw an error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal(
        "Login sessions require session support. Did you forget to use `express-session` middleware?"
      );
    });
  });

  describe("should throw error logging out without session support", function () {
    const sm = new SessionManager((user, req, done) => {
      done();
    });

    let error;

    before(function (done) {
      const req = {};
      sm.logOut(req, null, (err) => {
        if (err) {
          error = err;
        }
        done();
      });
    });

    it("should throw an error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal(
        "Login sessions require session support. Did you forget to use `express-session` middleware?"
      );
    });
  });

  describe("async error during request.session.save", function () {
    const sm = new SessionManager(async (user, req) => {
      return;
    });

    let error;
    const req = {};

    before(async function () {
      req.session = {};
      req.session["identic"] = {};
      req.session["identic"].user = "daxgar";
      req.session.save = (callback) => {
        callback(new Error("Error saving session!"));
      };

      try {
        await sm.logOut(req);
      } catch (err) {
        error = err;
      }
    });

    it("should clear existing session", function () {
      expect(req.session["identic"].user).to.be.undefined;
    });

    it("should throw an error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal("Error saving session!");
    });
  });

  describe("error during request.session.save", function () {
    const sm = new SessionManager((user, req, done) => {
      done();
    });

    let error;
    const req = {};

    before(function (done) {
      req.session = {};
      req.session["identic"] = {};
      req.session["identic"].user = "daxgar";
      req.session.save = (callback) => {
        callback(new Error("Error saving session!"));
      };

      sm.logOut(req, null, (err) => {
        if (err) {
          error = err;
        }
        done();
      });
    });

    it("should clear existing session", function () {
      expect(req.session["identic"].user).to.be.undefined;
    });

    it("should throw an error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal("Error saving session!");
    });
  });

  describe("async error during request.session.regenerate", function () {
    const sm = new SessionManager(async (user, req) => {
      return;
    });

    let error;
    const req = {};

    before(async function () {
      req.session = {};
      req.session["identic"] = {};
      req.session["identic"].user = "daxgar";
      req.session.save = (callback) => {
        callback(null);
      };
      req.session.regenerate = (callback) => {
        callback(new Error("Error regenerating session!"));
      };

      try {
        await sm.logOut(req);
      } catch (err) {
        error = err;
      }
    });

    it("should clear existing session", function () {
      expect(req.session["identic"].user).to.be.undefined;
    });

    it("should throw an error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal("Error regenerating session!");
    });
  });

  describe("error during request.session.regenerate", function () {
    const sm = new SessionManager((user, req, done) => {
      done();
    });

    let error;
    const req = {};

    before(function (done) {
      req.session = {};
      req.session["identic"] = {};
      req.session["identic"].user = "daxgar";
      req.session.save = (callback) => {
        callback(null);
      };
      req.session.regenerate = (callback) => {
        callback(new Error("Error regenerating session!"));
      };

      sm.logOut(req, null, (err) => {
        if (err) {
          error = err;
        }
        done();
      });
    });

    it("should clear existing session", function () {
      expect(req.session["identic"].user).to.be.undefined;
    });

    it("should throw an error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal("Error regenerating session!");
    });
  });

  describe("async logging out", function () {
    const sm = new SessionManager(async (user, req) => {
      return;
    });

    let error;
    const req = {};

    before(async function () {
      req.session = {};
      req.session["identic"] = {};
      req.session["identic"].user = "daxgar";
      req.session.regenerate = (callback) => {
        callback(null);
      };
      req.session.save = (callback) => {
        callback(null);
      };

      try {
        await sm.logOut(req);
      } catch (err) {
        error = err;
      }
    });

    it("should clear existing session", function () {
      expect(req.session["identic"].user).to.be.undefined;
    });

    it("should not error", function () {
      expect(error).to.be.undefined;
    });
  });

  describe("logging out", function () {
    const sm = new SessionManager((user, req, done) => {
      done();
    });

    let error;
    const req = {};

    before(function (done) {
      req.session = {};
      req.session["identic"] = {};
      req.session["identic"].user = "daxgar";
      req.session.regenerate = (callback) => {
        callback(null);
      };
      req.session.save = (callback) => {
        callback(null);
      };

      sm.logOut(req, null, (err) => {
        if (err) {
          error = err;
        }
        done();
      });
    });

    it("should clear existing session", function () {
      expect(req.session["identic"].user).to.be.undefined;
    });

    it("should not error", function () {
      expect(error).to.be.undefined;
    });
  });
});
