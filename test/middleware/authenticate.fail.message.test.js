/* global describe, it, expect, before, connect */

const { authenticate } = require("../../lib/middleware/authenticate.js");
const { Identic, ConnectFramework } = require("../../lib/index.js");

const mock = {
  connect,
};

describe("middleware/authenticate", function () {
  describe("fail with message set by route", function () {
    class Tactic {
      authenticate(req) {
        this.fail({ message: "Invalid password" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(
          "express",
          authenticate(identic, "fail", {
            failureMessage: "Wrong credentials",
            failureRedirect: "http://www.example.com/login",
          })
        )
        .req(function (req) {
          request = req;
          req.session = {};
        })
        .end(function (res) {
          response = res;
          done();
        })
        .dispatch();
    });

    it("should not set user", function () {
      expect(request.user).to.be.undefined;
    });

    it("should add message to session", function () {
      expect(request.session.messages).to.have.length(1);
      expect(request.session.messages[0]).to.equal("Wrong credentials");
    });

    it("should redirect", function () {
      expect(response.statusCode).to.equal(302);
      expect(response.getHeader("Location")).to.equal(
        "http://www.example.com/login"
      );
    });
  });

  describe("fail with message set by route that is added to messages", function () {
    class Tactic {
      authenticate(req) {
        this.fail({ message: "Invalid password" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(
          "express",
          authenticate(identic, "fail", {
            failureMessage: "Wrong credentials",
            failureRedirect: "http://www.example.com/login",
          })
        )
        .req(function (req) {
          request = req;
          req.session = {};
          req.session.messages = ["I exist!"];
        })
        .end(function (res) {
          response = res;
          done();
        })
        .dispatch();
    });

    it("should not set user", function () {
      expect(request.user).to.be.undefined;
    });

    it("should add message to session", function () {
      expect(request.session.messages).to.have.length(2);
      expect(request.session.messages[0]).to.equal("I exist!");
      expect(request.session.messages[1]).to.equal("Wrong credentials");
    });

    it("should redirect", function () {
      expect(response.statusCode).to.equal(302);
      expect(response.getHeader("Location")).to.equal(
        "http://www.example.com/login"
      );
    });
  });

  describe("fail with message set by tactic", function () {
    class Tactic {
      authenticate(req) {
        this.fail({ message: "Invalid password" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(
          "express",
          authenticate(identic, "fail", {
            failureMessage: true,
            failureRedirect: "http://www.example.com/login",
          })
        )
        .req(function (req) {
          request = req;
          req.session = {};
        })
        .end(function (res) {
          response = res;
          done();
        })
        .dispatch();
    });

    it("should not set user", function () {
      expect(request.user).to.be.undefined;
    });

    it("should add message to session", function () {
      expect(request.session.messages).to.have.length(1);
      expect(request.session.messages[0]).to.equal("Invalid password");
    });

    it("should redirect", function () {
      expect(response.statusCode).to.equal(302);
      expect(response.getHeader("Location")).to.equal(
        "http://www.example.com/login"
      );
    });
  });

  describe("fail with message set by tactic with extra info", function () {
    class Tactic {
      authenticate(req) {
        this.fail({ message: "Invalid password", scope: "read" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(
          "express",
          authenticate(identic, "fail", {
            failureMessage: true,
            failureRedirect: "http://www.example.com/login",
          })
        )
        .req(function (req) {
          request = req;
          req.session = {};
        })
        .end(function (res) {
          response = res;
          done();
        })
        .dispatch();
    });

    it("should not set user", function () {
      expect(request.user).to.be.undefined;
    });

    it("should add message to session", function () {
      expect(request.session.messages).to.have.length(1);
      expect(request.session.messages[0]).to.equal("Invalid password");
    });

    it("should redirect", function () {
      expect(response.statusCode).to.equal(302);
      expect(response.getHeader("Location")).to.equal(
        "http://www.example.com/login"
      );
    });
  });
});
