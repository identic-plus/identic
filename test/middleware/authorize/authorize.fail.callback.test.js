/* global describe, it, expect, before, connect */

const { Identic, ConnectFramework } = require("../../../lib/index.js");

const mock = {
  connect,
};

describe("Identic#authorize", function () {
  describe("fail with callback", function () {
    class Tactic {
      authenticate(req) {
        this.fail();
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, error, account;

    before(function (done) {
      function callback(e, u) {
        error = e;
        account = u;
        done();
      }

      mock.connect
        .use(identic.authorize("fail", callback))
        .req(function (req) {
          request = req;
        })
        .dispatch();
    });

    it("should not error", function () {
      expect(error).to.be.null;
    });

    it("should pass false to callback", function () {
      expect(account).to.equal(false);
    });

    it("should not set account on request", function () {
      expect(request.account).to.be.undefined;
    });
  });

  describe("fail with callback, passing info", function () {
    class Tactic {
      authenticate(req) {
        this.fail({ message: "Invalid password" });
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, error, account, info, status;

    before(function (done) {
      function callback(e, u, i, s) {
        error = e;
        account = u;
        info = i;
        status = s;
        done();
      }

      mock.connect
        .use(identic.authorize("fail", callback))
        .req(function (req) {
          request = req;
        })
        .dispatch();
    });

    it("should not error", function () {
      expect(error).to.be.null;
    });

    it("should pass false to callback", function () {
      expect(account).to.equal(false);
    });

    it("should pass info to callback", function () {
      expect(info).to.be.an("object");
      expect(info.message).to.equal("Invalid password");
    });

    it("should pass status to callback", function () {
      expect(status).to.be.undefined;
    });

    it("should not set account on request", function () {
      expect(request.account).to.be.undefined;
    });
  });

  describe("fail with callback, passing info and status", function () {
    class Tactic {
      authenticate(req) {
        this.fail({ message: "Invalid password" }, 403);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, error, account, info, status;

    before(function (done) {
      function callback(e, u, i, s) {
        error = e;
        account = u;
        info = i;
        status = s;
        done();
      }

      mock.connect
        .use(identic.authorize("fail", callback))
        .req(function (req) {
          request = req;
        })
        .dispatch();
    });

    it("should not error", function () {
      expect(error).to.be.null;
    });

    it("should pass false to callback", function () {
      expect(account).to.equal(false);
    });

    it("should pass info to callback", function () {
      expect(info).to.be.an("object");
      expect(info.message).to.equal("Invalid password");
    });

    it("should pass status to callback", function () {
      expect(status).to.equal(403);
    });

    it("should not set account on request", function () {
      expect(request.account).to.be.undefined;
    });
  });

  describe("fail with callback, passing challenge", function () {
    class Tactic {
      authenticate(req) {
        this.fail("Bearer challenge");
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, error, account, challenge, status;

    before(function (done) {
      function callback(e, u, c, s) {
        error = e;
        account = u;
        challenge = c;
        status = s;
        done();
      }

      mock.connect
        .use(identic.authorize("fail", callback))
        .req(function (req) {
          request = req;
        })
        .dispatch();
    });

    it("should not error", function () {
      expect(error).to.be.null;
    });

    it("should pass false to callback", function () {
      expect(account).to.equal(false);
    });

    it("should pass challenge to callback", function () {
      expect(challenge).to.equal("Bearer challenge");
    });

    it("should pass status to callback", function () {
      expect(status).to.be.undefined;
    });

    it("should not set account on request", function () {
      expect(request.account).to.be.undefined;
    });
  });

  describe("fail with callback, passing challenge and status", function () {
    class Tactic {
      authenticate(req) {
        this.fail("Bearer challenge", 403);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, error, account, challenge, status;

    before(function (done) {
      function callback(e, u, c, s) {
        error = e;
        account = u;
        challenge = c;
        status = s;
        done();
      }

      mock.connect
        .use(identic.authorize("fail", callback))
        .req(function (req) {
          request = req;
        })
        .dispatch();
    });

    it("should not error", function () {
      expect(error).to.be.null;
    });

    it("should pass false to callback", function () {
      expect(account).to.equal(false);
    });

    it("should pass challenge to callback", function () {
      expect(challenge).to.equal("Bearer challenge");
    });

    it("should pass status to callback", function () {
      expect(status).to.equal(403);
    });

    it("should not set account on request", function () {
      expect(request.account).to.be.undefined;
    });
  });

  describe("fail with callback, passing status", function () {
    class Tactic {
      authenticate(req) {
        this.fail(402);
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, error, account, challenge, status;

    before(function (done) {
      function callback(e, u, c, s) {
        error = e;
        account = u;
        challenge = c;
        status = s;
        done();
      }

      mock.connect
        .use(identic.authorize("fail", callback))
        .req(function (req) {
          request = req;
        })
        .dispatch();
    });

    it("should not error", function () {
      expect(error).to.be.null;
    });

    it("should pass false to callback", function () {
      expect(account).to.equal(false);
    });

    it("should pass challenge to callback", function () {
      expect(challenge).to.be.undefined;
    });

    it("should pass status to callback", function () {
      expect(status).to.equal(402);
    });

    it("should not set account on request", function () {
      expect(request.account).to.be.undefined;
    });
  });

  describe("fail with callback and options passed to middleware", function () {
    class Tactic {
      authenticate(req) {
        this.fail();
      }
    }

    const identic = new Identic(new ConnectFramework());
    identic.use("fail", new Tactic());

    let request, error, account;

    before(function (done) {
      function callback(e, u) {
        error = e;
        account = u;
        done();
      }

      mock.connect
        .use(identic.authorize("fail", { foo: "bar" }, callback))
        .req(function (req) {
          request = req;
        })
        .dispatch();
    });

    it("should not error", function () {
      expect(error).to.be.null;
    });

    it("should pass false to callback", function () {
      expect(account).to.equal(false);
    });

    it("should not set account on request", function () {
      expect(request.account).to.be.undefined;
    });
  });
});
