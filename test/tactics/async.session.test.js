/* global describe, it, expect, before, testIdentic */

const { SessionTactic } = require("../../lib/tactics/session");
const mock = {
  identic: testIdentic,
};

describe("async SessionTactic", function () {
  const tactic = new SessionTactic(async (user, req) => {
    return { id: user };
  });

  it("should be named session", function () {
    expect(tactic.name).to.equal("session");
  });

  describe("handling a request with an async login session", function () {
    const tactic = new SessionTactic(async (user, req) => {
      return { id: user };
    });

    let request,
      pass = false;

    before(function (done) {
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
        .authenticate();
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
  });

  describe("handling a request with an async login session serialized to 0", function () {
    const tactic = new SessionTactic(async (user, req) => {
      return { id: user };
    });

    let request,
      pass = false;

    before(function (done) {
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
          req.session["identic"].user = 0;
        })
        .authenticate();
    });

    it("should pass", function () {
      expect(pass).to.be.true;
    });

    it("should set user on request", function () {
      expect(request.user).to.be.an("object");
      expect(request.user.id).to.equal(0);
    });

    it("should maintain session", function () {
      expect(request.session["identic"]).to.be.an("object");
      expect(request.session["identic"].user).to.equal(0);
    });
  });

  describe("handling a request with an async login session that has been invalidated", function () {
    const tactic = new SessionTactic(async (user, req) => {
      return false;
    });

    let request,
      pass = false;

    before(function (done) {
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
        .authenticate();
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
  });

  describe("handling a request with an async login session and setting custom user property", function () {
    const tactic = new SessionTactic(async (user, req) => {
      return { id: user };
    });

    let request,
      pass = false;

    before(function (done) {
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
          req._userProperty = "currentUser";
          req.session = {};
          req.session["identic"] = {};
          req.session["identic"].user = "123456";
        })
        .authenticate();
    });

    it("should pass", function () {
      expect(pass).to.be.true;
    });

    it('should not set "user" on request', function () {
      expect(request.user).to.be.undefined;
    });

    it('should set "currentUser" on request', function () {
      expect(request.currentUser).to.be.an("object");
      expect(request.currentUser.id).to.equal("123456");
    });
  });

  describe("handling a request with an async login session that encounters an error when deserializing", function () {
    const tactic = new SessionTactic(async (user, req) => {
      throw new Error("something went wrong");
    });

    let request, error;

    before(function (done) {
      mock.identic
        .use(tactic)
        .error(function (err) {
          error = err;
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
        .authenticate();
    });

    it("should error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.message).to.equal("something went wrong");
    });

    it("should not set user on request", function () {
      expect(request.user).to.be.undefined;
    });

    it("should maintain session", function () {
      expect(request.session["identic"]).to.be.an("object");
      expect(request.session["identic"].user).to.equal("123456");
    });
  });
});
