/* global describe, it, expect, before, connect */

const { authenticate } = require("../../lib/middleware/authenticate.js");
const { Identic, ConnectFramework } = require("../../lib/index.js");

const mock = {
  connect,
};

describe("middleware/authenticate", function () {
  describe("with multiple tactics, all of which fail, and responding with unauthorized status", function () {
    class BasicTactic {
      authenticate(req) {
        this.fail("BASIC challenge");
      }
    }

    class DigestTactic {
      authenticate(req) {
        this.fail("DIGEST challenge");
      }
    }

    class NoChallengeTactic {
      authenticate(req) {
        this.fail();
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("basic", new BasicTactic());
    identic.use("digest", new DigestTactic());
    identic.use("no-challenge", new NoChallengeTactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, ["basic", "no-challenge", "digest"]))
        .req(function (req) {
          request = req;

          req.flash = function (type, msg) {
            this.message = { type: type, msg: msg };
          };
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
      expect(val).to.have.length(2);

      expect(val[0]).to.equal("BASIC challenge");
      expect(val[1]).to.equal("DIGEST challenge");
    });
  });

  describe("with multiple tactics, all of which fail, and responding with specified status", function () {
    class BasicTactic {
      authenticate(req) {
        this.fail("BASIC challenge", 400);
      }
    }

    class BearerTactic {
      authenticate(req) {
        this.fail("BEARER challenge", 403);
      }
    }

    class NoChallengeTactic {
      authenticate(req) {
        this.fail(402);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("basic", new BasicTactic());
    identic.use("bearer", new BearerTactic());
    identic.use("no-challenge", new NoChallengeTactic());

    let request, response;

    before(function (done) {
      mock.connect
        .use(authenticate(identic, ["basic", "no-challenge", "bearer"]))
        .req(function (req) {
          request = req;

          req.flash = function (type, msg) {
            this.message = { type: type, msg: msg };
          };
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

  describe("with multiple tactics, all of which fail, and flashing message", function () {
    class TacticA {
      authenticate(req) {
        this.fail("A message");
      }
    }

    class TacticB {
      authenticate(req) {
        this.fail("B message");
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("a", new TacticA());
    identic.use("b", new TacticB());

    let request, response;

    before(function (done) {
      mock.connect
        .use(
          "express",
          authenticate(identic, ["a", "b"], {
            failureFlash: true,
            failureRedirect: "http://www.example.com/login",
          })
        )
        .req(function (req) {
          request = req;

          req.flash = function (type, msg) {
            this.message = { type: type, msg: msg };
          };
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

    it("should flash message", function () {
      expect(request.message.type).to.equal("error");
      expect(request.message.msg).to.equal("A message");
    });

    it("should redirect", function () {
      expect(response.statusCode).to.equal(302);
      expect(response.getHeader("Location")).to.equal(
        "http://www.example.com/login"
      );
    });
  });

  describe("with multiple tactics, all of which fail with unauthorized status, and invoking callback", function () {
    class BasicTactic {
      authenticate(req) {
        this.fail("BASIC challenge");
      }
    }

    class DigestTactic {
      authenticate(req) {
        this.fail("DIGEST challenge");
      }
    }

    class NoChallengeTactic {
      authenticate(req) {
        this.fail();
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("basic", new BasicTactic());
    identic.use("digest", new DigestTactic());
    identic.use("no-challenge", new NoChallengeTactic());

    let request, error, user, challenge, status;

    before(function (done) {
      function callback(e, u, c, s) {
        error = e;
        user = u;
        challenge = c;
        status = s;
        done();
      }

      mock.connect
        .use(
          authenticate(identic, ["basic", "no-challenge", "digest"], callback)
        )
        .req(function (req) {
          request = req;
        })
        .dispatch();
    });

    it("should not error", function () {
      expect(error).to.be.null;
    });

    it("should pass false to callback", function () {
      expect(user).to.equal(false);
    });

    it("should pass challenges to callback", function () {
      expect(challenge).to.be.an("array");
      expect(challenge).to.have.length(3);
      expect(challenge[0]).to.equal("BASIC challenge");
      expect(challenge[1]).to.be.undefined;
      expect(challenge[2]).to.equal("DIGEST challenge");
    });

    it("should pass statuses to callback", function () {
      expect(status).to.be.an("array");
      expect(status).to.have.length(3);
      expect(status[0]).to.be.undefined;
      expect(status[1]).to.be.undefined;
      expect(status[2]).to.be.undefined;
    });

    it("should not set user on request", function () {
      expect(request.user).to.be.undefined;
    });
  });

  describe("with multiple tactics, all of which fail with specific status, and invoking callback", function () {
    class BasicTactic {
      authenticate(req) {
        this.fail("BASIC challenge", 400);
      }
    }

    class BearerTactic {
      authenticate(req) {
        this.fail("BEARER challenge", 403);
      }
    }

    class NoChallengeTactic {
      authenticate(req) {
        this.fail(402);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("basic", new BasicTactic());
    identic.use("bearer", new BearerTactic());
    identic.use("no-challenge", new NoChallengeTactic());

    let request, error, user, challenge, status;

    before(function (done) {
      function callback(e, u, c, s) {
        error = e;
        user = u;
        challenge = c;
        status = s;
        done();
      }

      mock.connect
        .use(
          authenticate(identic, ["basic", "no-challenge", "bearer"], callback)
        )
        .req(function (req) {
          request = req;
        })
        .dispatch();
    });

    it("should not error", function () {
      expect(error).to.be.null;
    });

    it("should pass false to callback", function () {
      expect(user).to.equal(false);
    });

    it("should pass challenges to callback", function () {
      expect(challenge).to.be.an("array");
      expect(challenge).to.have.length(3);
      expect(challenge[0]).to.equal("BASIC challenge");
      expect(challenge[1]).to.be.undefined;
      expect(challenge[2]).to.equal("BEARER challenge");
    });

    it("should pass statuses to callback", function () {
      expect(status).to.be.an("array");
      expect(status).to.have.length(3);
      expect(status[0]).to.equal(400);
      expect(status[1]).to.equal(402);
      expect(status[2]).to.equal(403);
    });

    it("should not set user on request", function () {
      expect(request.user).to.be.undefined;
    });
  });

  describe("with single tactic in list, which fails with unauthorized status, and invoking callback", function () {
    class BasicTactic {
      authenticate(req) {
        this.fail("BASIC challenge");
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("basic", new BasicTactic());

    let request, error, user, challenge, status;

    before(function (done) {
      function callback(e, u, c, s) {
        error = e;
        user = u;
        challenge = c;
        status = s;
        done();
      }

      mock.connect
        .use(authenticate(identic, ["basic"], callback))
        .req(function (req) {
          request = req;
        })
        .dispatch();
    });

    it("should not error", function () {
      expect(error).to.be.null;
    });

    it("should pass false to callback", function () {
      expect(user).to.equal(false);
    });

    it("should pass challenges to callback", function () {
      expect(challenge).to.be.an("array");
      expect(challenge).to.have.length(1);
      expect(challenge[0]).to.equal("BASIC challenge");
    });

    it("should pass statuses to callback", function () {
      expect(status).to.be.an("array");
      expect(status).to.have.length(1);
      expect(status[0]).to.be.undefined;
    });

    it("should not set user on request", function () {
      expect(request.user).to.be.undefined;
    });
  });
});
