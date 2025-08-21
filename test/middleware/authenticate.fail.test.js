/* global describe, it, expect, before, connect */

const { authenticate } = require("../../lib/middleware/authenticate.js");
const { Identic, ConnectFramework } = require("../../lib/index.js");

const mock = {
  connect,
};

describe("middleware/authenticate", function () {
  describe("authenticate without using tactics", function () {
    class Tactic {
      authenticate(req) {
        this.fail();
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(authenticate(identic))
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

    it("should respond", function () {
      expect(response.statusCode).to.equal(401);
      expect(response.getHeader("WWW-Authenticate")).to.be.undefined;
      expect(response.body).to.equal("Unauthorized");
    });
  });

  describe("fail", function () {
    class Tactic {
      authenticate(req) {
        this.fail();
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "fail"))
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

    it("should respond", function () {
      expect(response.statusCode).to.equal(401);
      expect(response.getHeader("WWW-Authenticate")).to.be.undefined;
      expect(response.body).to.equal("Unauthorized");
    });
  });

  describe("fail with redirect", function () {
    class Tactic {
      authenticate(req) {
        this.fail();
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
            failureRedirect: "http://www.example.com/login",
          })
        )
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
        "http://www.example.com/login"
      );
    });
  });

  describe("fail with challenge", function () {
    class Tactic {
      authenticate(req) {
        this.fail("MOCK challenge");
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "fail"))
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

    it("should respond", function () {
      expect(response.statusCode).to.equal(401);
      expect(response.body).to.equal("Unauthorized");
    });

    it("should set authenticate header on response", function () {
      const val = response.getHeader("WWW-Authenticate");
      expect(val).to.be.an("array");
      expect(val).to.have.length(1);

      expect(val[0]).to.equal("MOCK challenge");
    });
  });

  describe("fail with challenge and status", function () {
    class Tactic {
      authenticate(req) {
        this.fail("MOCK challenge", 403);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "fail"))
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

    it("should respond", function () {
      expect(response.statusCode).to.equal(403);
      expect(response.getHeader("WWW-Authenticate")).to.be.undefined;
      expect(response.body).to.equal("Forbidden");
    });
  });

  describe("fail with message, challenge, and status", function () {
    class Tactic {
      authenticate(req) {
        this.fail("MOCK challenge", 403);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "fail", { failureMessage: true }))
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
      expect(request.session.messages[0]).to.equal("MOCK challenge");
    });

    it("should respond", function () {
      expect(response.statusCode).to.equal(403);
      expect(response.getHeader("WWW-Authenticate")).to.be.undefined;
      expect(response.body).to.equal("Forbidden");
    });
  });

  describe("fail with status", function () {
    class Tactic {
      authenticate(req) {
        this.fail(400);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, "fail"))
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

    it("should respond", function () {
      expect(response.statusCode).to.equal(400);
      expect(response.getHeader("WWW-Authenticate")).to.be.undefined;
      expect(response.body).to.equal("Bad Request");
    });
  });

  describe("fail with error", function () {
    class Tactic {
      authenticate(req) {
        this.fail();
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, response, error;

    before(function (done) {
      mock.connect
        .use("express", authenticate(identic, "fail", { failWithError: true }))
        .req(function (req) {
          request = req;
        })
        .res(function (res) {
          response = res;
        })
        .next(function (err) {
          error = err;
          done();
        })
        .dispatch();
    });

    it("should error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.constructor.name).to.equal("AuthenticationError");
      expect(error.message).to.equal("Unauthorized");
      expect(error.status).to.equal(401);
    });

    it("should not set user", function () {
      expect(request.user).to.be.undefined;
    });

    it("should not set body of response", function () {
      expect(response.statusCode).to.equal(401);
      expect(response.getHeader("WWW-Authenticate")).to.be.undefined;
      expect(response.body).to.be.undefined;
    });
  });

  describe("fail with error, passing info to fail", function () {
    class Tactic {
      authenticate(req) {
        this.fail({ message: "Invalid credentials" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, response, error;

    before(function (done) {
      mock.connect
        .use("express", authenticate(identic, "fail", { failWithError: true }))
        .req(function (req) {
          request = req;
        })
        .res(function (res) {
          response = res;
        })
        .next(function (err) {
          error = err;
          done();
        })
        .dispatch();
    });

    it("should error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.constructor.name).to.equal("AuthenticationError");
      expect(error.message).to.equal("Unauthorized");
      expect(error.status).to.equal(401);
    });

    it("should not set user", function () {
      expect(request.user).to.be.undefined;
    });

    it("should not set body of response", function () {
      expect(response.statusCode).to.equal(401);
      expect(response.getHeader("WWW-Authenticate")).to.be.undefined;
      expect(response.body).to.be.undefined;
    });
  });

  describe("fail with error, passing info and status to fail", function () {
    class Tactic {
      authenticate(req) {
        this.fail({ message: "Multiple credentials" }, 400);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, response, error;

    before(function (done) {
      mock.connect
        .use("express", authenticate(identic, "fail", { failWithError: true }))
        .req(function (req) {
          request = req;
        })
        .res(function (res) {
          response = res;
        })
        .next(function (err) {
          error = err;
          done();
        })
        .dispatch();
    });

    it("should error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.constructor.name).to.equal("AuthenticationError");
      expect(error.message).to.equal("Bad Request");
      expect(error.status).to.equal(400);
    });

    it("should not set user", function () {
      expect(request.user).to.be.undefined;
    });

    it("should not set body of response", function () {
      expect(response.statusCode).to.equal(400);
      expect(response.getHeader("WWW-Authenticate")).to.be.undefined;
      expect(response.body).to.be.undefined;
    });
  });

  describe("fail with error, passing challenge to fail", function () {
    class Tactic {
      authenticate(req) {
        this.fail("Bearer challenge");
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, response, error;

    before(function (done) {
      mock.connect
        .use("express", authenticate(identic, "fail", { failWithError: true }))
        .req(function (req) {
          request = req;
        })
        .res(function (res) {
          response = res;
        })
        .next(function (err) {
          error = err;
          done();
        })
        .dispatch();
    });

    it("should error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.constructor.name).to.equal("AuthenticationError");
      expect(error.message).to.equal("Unauthorized");
      expect(error.status).to.equal(401);
    });

    it("should not set user", function () {
      expect(request.user).to.be.undefined;
    });

    it("should not set body of response", function () {
      expect(response.statusCode).to.equal(401);
      expect(response.body).to.be.undefined;
    });

    it("should set authenticate header on response", function () {
      const val = response.getHeader("WWW-Authenticate");
      expect(val).to.be.an("array");
      expect(val).to.have.length(1);

      expect(val[0]).to.equal("Bearer challenge");
    });
  });

  describe("fail with error, passing challenge and status to fail", function () {
    class Tactic {
      authenticate(req) {
        this.fail("Bearer challenge", 403);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, response, error;

    before(function (done) {
      mock.connect
        .use("express", authenticate(identic, "fail", { failWithError: true }))
        .req(function (req) {
          request = req;
        })
        .res(function (res) {
          response = res;
        })
        .next(function (err) {
          error = err;
          done();
        })
        .dispatch();
    });

    it("should error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.constructor.name).to.equal("AuthenticationError");
      expect(error.message).to.equal("Forbidden");
      expect(error.status).to.equal(403);
    });

    it("should not set user", function () {
      expect(request.user).to.be.undefined;
    });

    it("should not set body of response", function () {
      expect(response.statusCode).to.equal(403);
      expect(response.getHeader("WWW-Authenticate")).to.be.undefined;
      expect(response.body).to.be.undefined;
    });
  });

  describe("fail with error, passing status to fail", function () {
    class Tactic {
      authenticate(req) {
        this.fail(402);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, response, error;

    before(function (done) {
      mock.connect
        .use("express", authenticate(identic, "fail", { failWithError: true }))
        .req(function (req) {
          request = req;
        })
        .res(function (res) {
          response = res;
        })
        .next(function (err) {
          error = err;
          done();
        })
        .dispatch();
    });

    it("should error", function () {
      expect(error).to.be.an.instanceOf(Error);
      expect(error.constructor.name).to.equal("AuthenticationError");
      expect(error.message).to.equal("Payment Required");
      expect(error.status).to.equal(402);
    });

    it("should not set user", function () {
      expect(request.user).to.be.undefined;
    });

    it("should not set body of response", function () {
      expect(response.statusCode).to.equal(402);
      expect(response.getHeader("WWW-Authenticate")).to.be.undefined;
      expect(response.body).to.be.undefined;
    });
  });
});
