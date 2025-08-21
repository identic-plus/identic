/* global describe, it, expect, before, connect */

const { initialize } = require("../../lib/middleware/initialize.js");
const { Identic, ConnectFramework } = require("../../lib/index.js");

const mock = {
  connect,
};

describe("middleware/initialize", function () {
  it("should be named initialize", function () {
    expect(initialize().name).to.equal("initialize");
  });

  describe("handling a request without a session", function () {
    const identic = new Identic(new ConnectFramework());
    let request, error;

    before(function (done) {
      mock.connect
        .use(initialize(identic, { compat: true }))
        .req(function (req) {
          request = req;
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

    it("should expose authenticator on internal request property", function () {
      expect(request._passport).to.be.an("object");
      expect(request._passport.instance).to.be.an.instanceOf(Identic);
      expect(request._passport.instance).to.equal(identic);
      expect(request._passport.instance._sm).to.be.an("object");
      expect(request._passport.instance._userProperty).to.equal("user");
    });
  });

  describe("handling a request with a new session", function () {
    const identic = new Identic(new ConnectFramework());
    let request, error;

    before(function (done) {
      mock.connect
        .use(initialize(identic, { compat: true }))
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

    it("should not initialize namespace within session", function () {
      expect(request.session.identic).to.be.undefined;
    });

    it("should expose authenticator on internal request property", function () {
      expect(request._passport).to.be.an("object");
      expect(request._passport.instance).to.be.an.instanceOf(Identic);
      expect(request._passport.instance).to.equal(identic);
      expect(request._passport.instance._sm).to.be.an("object");
      expect(request._passport.instance._userProperty).to.equal("user");
    });
  });

  describe("handling a request with an existing session", function () {
    const identic = new Identic(new ConnectFramework());
    let request, error;

    before(function (done) {
      mock.connect
        .use(initialize(identic, { compat: true }))
        .req(function (req) {
          request = req;

          req.session = {};
          req.session.identic = {};
          req.session.identic.user = "123456";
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

    it("should maintain data within session", function () {
      expect(request.session.identic).to.be.an("object");
      expect(Object.keys(request.session.identic)).to.have.length(1);
      expect(request.session.identic.user).to.equal("123456");
    });

    it("should expose authenticator on internal request property", function () {
      expect(request._passport).to.be.an("object");
      expect(request._passport.instance).to.be.an.instanceOf(Identic);
      expect(request._passport.instance).to.equal(identic);
      expect(request._passport.instance._sm).to.be.an("object");
      expect(request._passport.instance._userProperty).to.equal("user");
    });
  });

  describe("handling a request with an existing session using custom session key", function () {
    const identic = new Identic(new ConnectFramework());
    identic._key = "authentication";
    let request, error;

    before(function (done) {
      mock.connect
        .use(initialize(identic, { compat: true }))
        .req(function (req) {
          request = req;

          req.session = {};
          req.session.authentication = {};
          req.session.authentication.user = "123456";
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

    it("should maintain data within session", function () {
      expect(request.session.authentication).to.be.an("object");
      expect(Object.keys(request.session.authentication)).to.have.length(1);
      expect(request.session.authentication.user).to.equal("123456");
    });

    it("should expose authenticator on internal request property", function () {
      expect(request._passport).to.be.an("object");
      expect(request._passport.instance).to.be.an.instanceOf(Identic);
      expect(request._passport.instance).to.equal(identic);
      expect(request._passport.instance._sm).to.be.an("object");
      expect(request._passport.instance._userProperty).to.equal("user");
    });
  });

  describe("handling a request with a new session without compat mode", function () {
    const identic = new Identic(new ConnectFramework());
    let request, error;

    before(function (done) {
      mock.connect
        .use(initialize(identic))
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

    it("should not initialize namespace within session", function () {
      expect(request.session.identic).to.be.undefined;
    });

    it("should expose authenticator on internal request property", function () {
      expect(request._passport).to.be.undefined;
    });
  });
});
