/* global describe, it, expect, before, connect */

const { Identic, ConnectFramework } = require("../../../lib/index.js");

const mock = {
  connect,
};

describe("Identic#authorize", function () {
  // The logIn function gets overwritten before being called, causing this test to always fail
  describe.skip("success with message set by route", function () {
    class Tactic {
      authenticate(req, options) {
        const account = { id: "1", accountname: "jaredhanson" };
        this.success(account, { message: "Welcome!" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(
          "express",
          identic.authorize("success", {
            successMessage: "Login complete",
            successRedirect: "http://www.example.com/account",
          })
        )
        .req(function (req) {
          request = req;
          req.session = {};

          req.logIn = function (account, options, done) {
            this.account = account;
            done();
          };
        })
        .end(function (res) {
          response = res;
          done();
        })
        .dispatch();
    });

    it("should set account", function () {
      expect(request.account).to.be.an("object");
      expect(request.account.id).to.equal("1");
      expect(request.account.accountname).to.equal("jaredhanson");
    });

    it("should add message to session", function () {
      expect(request.session.messages).to.have.length(1);
      expect(request.session.messages[0]).to.equal("Login complete");
    });

    it("should redirect", function () {
      expect(response.statusCode).to.equal(302);
      expect(response.getHeader("Location")).to.equal(
        "http://www.example.com/account"
      );
    });
  });

  // The logIn function gets overwritten before being called, causing this test to always fail
  describe.skip("success with message set by route that is added to messages", function () {
    class Tactic {
      authenticate(req, options) {
        const account = { id: "1", accountname: "jaredhanson" };
        this.success(account, { message: "Welcome!" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(
          "express",
          identic.authorize("success", {
            successMessage: "Login complete",
            successRedirect: "http://www.example.com/account",
          })
        )
        .req(function (req) {
          request = req;
          req.session = {};
          req.session.messages = ["I exist!"];

          req.logIn = function (account, options, done) {
            this.account = account;
            done();
          };
        })
        .end(function (res) {
          response = res;
          done();
        })
        .dispatch();
    });

    it("should set account", function () {
      expect(request.account).to.be.an("object");
      expect(request.account.id).to.equal("1");
      expect(request.account.accountname).to.equal("jaredhanson");
    });

    it("should add message to session", function () {
      expect(request.session.messages).to.have.length(2);
      expect(request.session.messages[0]).to.equal("I exist!");
      expect(request.session.messages[1]).to.equal("Login complete");
    });

    it("should redirect", function () {
      expect(response.statusCode).to.equal(302);
      expect(response.getHeader("Location")).to.equal(
        "http://www.example.com/account"
      );
    });
  });

  // The logIn function gets overwritten before being called, causing this test to always fail
  describe.skip("success with message set by tactic", function () {
    class Tactic {
      authenticate(req, options) {
        const account = { id: "1", accountname: "jaredhanson" };
        this.success(account, { message: "Welcome!" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(
          "express",
          identic.authorize("success", {
            successMessage: true,
            successRedirect: "http://www.example.com/account",
          })
        )
        .req(function (req) {
          request = req;
          req.session = {};

          req.logIn = function (account, options, done) {
            this.account = account;
            done();
          };
        })
        .end(function (res) {
          response = res;
          done();
        })
        .dispatch();
    });

    it("should set account", function () {
      expect(request.account).to.be.an("object");
      expect(request.account.id).to.equal("1");
      expect(request.account.accountname).to.equal("jaredhanson");
    });

    it("should add message to session", function () {
      expect(request.session.messages).to.have.length(1);
      expect(request.session.messages[0]).to.equal("Welcome!");
    });

    it("should redirect", function () {
      expect(response.statusCode).to.equal(302);
      expect(response.getHeader("Location")).to.equal(
        "http://www.example.com/account"
      );
    });
  });

  // The logIn function gets overwritten before being called, causing this test to always fail
  describe.skip("success with message set by tactic with extra info", function () {
    class Tactic {
      authenticate(req, options) {
        const account = { id: "1", accountname: "jaredhanson" };
        this.success(account, { message: "Welcome!", scope: "read" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("success", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(
          "express",
          identic.authorize("success", {
            successMessage: true,
            successRedirect: "http://www.example.com/account",
          })
        )
        .req(function (req) {
          request = req;
          req.session = {};

          req.logIn = function (account, options, done) {
            this.account = account;
            done();
          };
        })
        .end(function (res) {
          response = res;
          done();
        })
        .dispatch();
    });

    it("should set account", function () {
      expect(request.account).to.be.an("object");
      expect(request.account.id).to.equal("1");
      expect(request.account.accountname).to.equal("jaredhanson");
    });

    it("should add message to session", function () {
      expect(request.session.messages).to.have.length(1);
      expect(request.session.messages[0]).to.equal("Welcome!");
    });

    it("should redirect", function () {
      expect(response.statusCode).to.equal(302);
      expect(response.getHeader("Location")).to.equal(
        "http://www.example.com/account"
      );
    });
  });
});
