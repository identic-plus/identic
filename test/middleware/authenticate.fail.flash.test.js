/* global describe, it, expect, before, connect */

const { authenticate } = require("../../lib/middleware/authenticate.js");
const { Identic, ConnectFramework } = require("../../lib/index.js");

const mock = {
  connect,
};

describe("middleware/authenticate", function () {
  describe("using tactic that specifies message", function () {
    describe("fail with flash message", function () {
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
              failureFlash: true,
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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
        expect(request.message.msg).to.equal("Invalid password");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });

    describe("fail with flash message using type set by route", function () {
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
              failureFlash: { type: "info" },
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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
        expect(request.message.type).to.equal("info");
        expect(request.message.msg).to.equal("Invalid password");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });

    describe("fail with flash message overridden by route as string", function () {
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
              failureFlash: "Wrong credentials",
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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
        expect(request.message.msg).to.equal("Wrong credentials");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });

    describe("fail with flash message overridden by route using options", function () {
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
              failureFlash: { message: "Try again" },
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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
        expect(request.message.msg).to.equal("Try again");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });

    describe("fail with flash message overridden by route using options with type", function () {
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
              failureFlash: { type: "notice", message: "Try again" },
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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
        expect(request.message.type).to.equal("notice");
        expect(request.message.msg).to.equal("Try again");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });
  });

  describe("using tactic that specifies message and type", function () {
    describe("fail with flash message", function () {
      class Tactic {
        authenticate(req) {
          this.fail({ type: "notice", message: "Invite required" });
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
              failureFlash: true,
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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
        expect(request.message.type).to.equal("notice");
        expect(request.message.msg).to.equal("Invite required");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });

    describe("fail with flash message using type set by route", function () {
      class Tactic {
        authenticate(req) {
          this.fail({ type: "notice", message: "Invite required" });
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
              failureFlash: { type: "info" },
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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
        expect(request.message.type).to.equal("info");
        expect(request.message.msg).to.equal("Invite required");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });

    describe("fail with flash message overridden by route as string", function () {
      class Tactic {
        authenticate(req) {
          this.fail({ type: "notice", message: "Invite required" });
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
              failureFlash: "Wrong credentials",
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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
        expect(request.message.msg).to.equal("Wrong credentials");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });

    describe("fail with flash message overridden by route using options", function () {
      class Tactic {
        authenticate(req) {
          this.fail({ type: "notice", message: "Invite required" });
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
              failureFlash: { message: "Try again" },
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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
        expect(request.message.msg).to.equal("Try again");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });

    describe("fail with flash message overridden by route using options with type", function () {
      class Tactic {
        authenticate(req) {
          this.fail({ type: "notice", message: "Invite required" });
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
              failureFlash: { type: "info", message: "Try again" },
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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
        expect(request.message.type).to.equal("info");
        expect(request.message.msg).to.equal("Try again");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });
  });

  describe("using tactic that specifies message as string", function () {
    describe("fail with flash message", function () {
      class Tactic {
        authenticate(req) {
          this.fail("Access denied");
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
              failureFlash: true,
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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
        expect(request.message.msg).to.equal("Access denied");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });

    describe("fail with flash message using type set by route", function () {
      class Tactic {
        authenticate(req) {
          this.fail("Access denied");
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
              failureFlash: { type: "info" },
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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
        expect(request.message.type).to.equal("info");
        expect(request.message.msg).to.equal("Access denied");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });

    describe("fail with flash message overridden by route as string", function () {
      class Tactic {
        authenticate(req) {
          this.fail("Access denied");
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
              failureFlash: "Wrong credentials",
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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
        expect(request.message.msg).to.equal("Wrong credentials");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });

    describe("fail with flash message overridden by route using options", function () {
      class Tactic {
        authenticate(req) {
          this.fail("Access denied");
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
              failureFlash: { message: "Try again" },
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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
        expect(request.message.msg).to.equal("Try again");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });

    describe("fail with flash message overridden by route using options with type", function () {
      class Tactic {
        authenticate(req) {
          this.fail("Access denied");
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
              failureFlash: { type: "notice", message: "Try again" },
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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
        expect(request.message.type).to.equal("notice");
        expect(request.message.msg).to.equal("Try again");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });
  });

  describe("using tactic that does not specify message", function () {
    describe("fail with flash message left up to tactic", function () {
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
              failureFlash: true,
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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

      it("should not flash message", function () {
        expect(request.message).to.be.undefined;
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });

    describe("fail with flash message left up to tactic using type set by route", function () {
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
              failureFlash: { type: "info" },
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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

      it("should not flash message", function () {
        expect(request.message).to.be.undefined;
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });

    describe("fail with flash message specified by route as string", function () {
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
              failureFlash: "Wrong credentials",
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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
        expect(request.message.msg).to.equal("Wrong credentials");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });

    describe("fail with flash message specified by route using options", function () {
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
              failureFlash: { message: "Try again" },
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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
        expect(request.message.msg).to.equal("Try again");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });

    describe("fail with flash message specified by route using options with type", function () {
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
              failureFlash: { type: "notice", message: "Try again" },
              failureRedirect: "http://www.example.com/login",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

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
        expect(request.message.type).to.equal("notice");
        expect(request.message.msg).to.equal("Try again");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/login"
        );
      });
    });
  });
});
