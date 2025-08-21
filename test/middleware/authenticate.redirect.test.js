/* global describe, it, expect, before, connect */

const { authenticate } = require("../../lib/middleware/authenticate.js");
const { Identic, ConnectFramework } = require("../../lib/index.js");

const mock = {
  connect,
};

describe("middleware/authenticate", function () {
  describe("redirect", function () {
    class Tactic {
      authenticate(req) {
        this.redirect("http://www.example.com/idp");
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("redirect", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "redirect"))
        .req(function (req) {
          request = req;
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

    it("should redirect", function () {
      expect(response.statusCode).to.equal(302);
      expect(response.getHeader("Location")).to.equal(
        "http://www.example.com/idp"
      );
      expect(response.getHeader("Content-Length")).to.equal("0");
    });
  });

  describe("redirect with status", function () {
    class Tactic {
      authenticate(req) {
        this.redirect("http://www.example.com/idp", 303);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("redirect", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "redirect"))
        .req(function (req) {
          request = req;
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

    it("should redirect", function () {
      expect(response.statusCode).to.equal(303);
      expect(response.getHeader("Location")).to.equal(
        "http://www.example.com/idp"
      );
      expect(response.getHeader("Content-Length")).to.equal("0");
    });
  });

  describe("redirect using framework function", function () {
    class Tactic {
      authenticate(req) {
        this.redirect("http://www.example.com/idp");
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("redirect", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use("express", authenticate(identic, "redirect"))
        .req(function (req) {
          request = req;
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

    it("should redirect", function () {
      expect(response.statusCode).to.equal(302);
      expect(response.getHeader("Location")).to.equal(
        "http://www.example.com/idp"
      );
    });
  });

  describe("redirect with status using framework function", function () {
    class Tactic {
      authenticate(req) {
        this.redirect("http://www.example.com/idp", 303);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("redirect", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use("express", authenticate(identic, "redirect"))
        .req(function (req) {
          request = req;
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

    it("should redirect", function () {
      expect(response.statusCode).to.equal(303);
      expect(response.getHeader("Location")).to.equal(
        "http://www.example.com/idp"
      );
    });
  });
});
