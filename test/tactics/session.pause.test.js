/* global describe, it, expect, before, testIdentic */

const mock = {
  identic: testIdentic,
};

describe("SessionTactic Mock Pause", function () {
  describe("handling a request with a login session, mock pausing for deserialization", function () {
    const spy = [];

    const pause = function () {
      spy.push({ context: this, args: [].slice.call(arguments) });
      return {
        resume: function () {
          spy.push({ context: this, args: [].slice.call(arguments) });
        },
      };
    };

    const {
      SessionTactic,
      replaceSessionPauseFunction,
    } = require("../../lib/tactics/session.js");

    const tactic = new SessionTactic(function (user, req, done) {
      done(null, { id: user });
    });

    let request,
      pass = false;

    before(function (done) {
      replaceSessionPauseFunction(pause);
      mock.identic
        .use(tactic)
        .pass(function () {
          pass = true;
          done();
        })
        .request(function (req) {
          request = req;

          req._passport = {};
          req._passport.instance = {};
          req.session = {};
          req.session["identic"] = {};
          req.session["identic"].user = "123456";
        })
        .authenticate({ pauseStream: true });
    });

    it("should spy correctly", function () {
      expect(spy).to.have.length(2);
    });

    it("should pass", function () {
      expect(pass).to.be.true;
    });

    it("should set user on request", function () {
      expect(request.user).to.be.an("object");
      expect(request.user.id).to.equal("123456");
    });

    it("should maintain session", function () {
      expect(request.session["identic"]).to.be.an("object");
      expect(request.session["identic"].user).to.equal("123456");
    });

    it("should pause request", function () {
      const s0 = spy[0];
      expect(s0.args[0]).to.equal(request);
    });

    it("should resume request", function () {
      const s1 = spy[1];
      expect(s1.args[0]).to.equal(undefined);
    });
  });

  describe("handling a request with a login session that has been invalidated, mock pausing for deserialization", function () {
    const spy = [];

    const pause = function () {
      spy.push({ context: this, args: [].slice.call(arguments) });
      return {
        resume: function () {
          spy.push({ context: this, args: [].slice.call(arguments) });
        },
      };
    };

    const {
      SessionTactic,
      replaceSessionPauseFunction,
    } = require("../../lib/tactics/session.js");

    const tactic = new SessionTactic(function (user, req, done) {
      done(null, false);
    });

    let request,
      pass = false;

    before(function (done) {
      replaceSessionPauseFunction(pause);
      mock.identic
        .use(tactic)
        .pass(function () {
          pass = true;
          done();
        })
        .request(function (req) {
          request = req;

          req._passport = {};
          req._passport.instance = {};
          req.session = {};
          req.session["identic"] = {};
          req.session["identic"].user = "123456";
        })
        .authenticate({ pauseStream: true });
    });

    it("should spy correctly", function () {
      expect(spy).to.have.length(2);
    });

    it("should pass", function () {
      expect(pass).to.be.true;
    });

    it("should not set user on request", function () {
      expect(request.user).to.be.undefined;
    });

    it("should remove user from session", function () {
      expect(request.session["identic"]).to.be.an("object");
      expect(request.session["identic"].user).to.be.undefined;
    });

    it("should pause request", function () {
      const s0 = spy[0];
      expect(s0.args[0]).to.equal(request);
    });

    it("should resume request", function () {
      const s1 = spy[1];
      expect(s1.args[0]).to.equal(undefined);
    });
  });
});

describe("async SessionTactic Mock Pause", function () {
  describe("handling a request with a login session, mock pausing for deserialization", function () {
    const spy = [];

    const pause = function () {
      spy.push({ context: this, args: [].slice.call(arguments) });
      return {
        resume: function () {
          spy.push({ context: this, args: [].slice.call(arguments) });
        },
      };
    };

    const {
      SessionTactic,
      replaceSessionPauseFunction,
    } = require("../../lib/tactics/session.js");

    const tactic = new SessionTactic(async (user, req) => {
      return { id: user };
    });

    let request,
      pass = false;

    before(function (done) {
      replaceSessionPauseFunction(pause);
      mock.identic
        .use(tactic)
        .pass(function () {
          pass = true;
          done();
        })
        .request(function (req) {
          request = req;

          req._passport = {};
          req._passport.instance = {};
          req.session = {};
          req.session["identic"] = {};
          req.session["identic"].user = "123456";
        })
        .authenticate({ pauseStream: true });
    });

    it("should spy correctly", function () {
      expect(spy).to.have.length(2);
    });

    it("should pass", function () {
      expect(pass).to.be.true;
    });

    it("should set user on request", function () {
      expect(request.user).to.be.an("object");
      expect(request.user.id).to.equal("123456");
    });

    it("should maintain session", function () {
      expect(request.session["identic"]).to.be.an("object");
      expect(request.session["identic"].user).to.equal("123456");
    });

    it("should pause request", function () {
      const s0 = spy[0];
      expect(s0.args[0]).to.equal(request);
    });

    it("should resume request", function () {
      const s1 = spy[1];
      expect(s1.args[0]).to.equal(undefined);
    });
  });

  describe("handling a request with a login session that has been invalidated, mock pausing for deserialization", function () {
    const spy = [];

    const pause = function () {
      spy.push({ context: this, args: [].slice.call(arguments) });
      return {
        resume: function () {
          spy.push({ context: this, args: [].slice.call(arguments) });
        },
      };
    };

    const {
      SessionTactic,
      replaceSessionPauseFunction,
    } = require("../../lib/tactics/session.js");

    const tactic = new SessionTactic(async (user, req) => {
      return false;
    });

    let request,
      pass = false;

    before(function (done) {
      replaceSessionPauseFunction(pause);
      mock.identic
        .use(tactic)
        .pass(function () {
          pass = true;
          done();
        })
        .request(function (req) {
          request = req;

          req._passport = {};
          req._passport.instance = {};
          req.session = {};
          req.session["identic"] = {};
          req.session["identic"].user = "123456";
        })
        .authenticate({ pauseStream: true });
    });

    it("should spy correctly", function () {
      expect(spy).to.have.length(2);
    });

    it("should pass", function () {
      expect(pass).to.be.true;
    });

    it("should not set user on request", function () {
      expect(request.user).to.be.undefined;
    });

    it("should remove user from session", function () {
      expect(request.session["identic"]).to.be.an("object");
      expect(request.session["identic"].user).to.be.undefined;
    });

    it("should pause request", function () {
      const s0 = spy[0];
      expect(s0.args[0]).to.equal(request);
    });

    it("should resume request", function () {
      const s1 = spy[1];
      expect(s1.args[0]).to.equal(undefined);
    });
  });
});
