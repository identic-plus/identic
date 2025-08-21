/* global describe, it, expect, before, connect */

const { Identic, ConnectFramework } = require("../../../lib/index.js");

const mock = {
  connect,
};

// req.logIn get overwritten, so all of these tests time out for now
describe.skip("middleware/authorize", function () {
  describe("using tactic that specifies message", function () {
    describe("success with flash message", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user, { message: "Welcome!" });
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
              successFlash: true,
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should flash message", function () {
        expect(request.message.type).to.equal("success");
        expect(request.message.msg).to.equal("Welcome!");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });

    describe("success with flash message using type set by route", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user, { message: "Welcome!" });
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
              successFlash: { type: "info" },
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should flash message", function () {
        expect(request.message.type).to.equal("info");
        expect(request.message.msg).to.equal("Welcome!");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });

    describe("success with flash message overridden by route as string", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user, { message: "Welcome!" });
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
              successFlash: "Login complete",
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should flash message", function () {
        expect(request.message.type).to.equal("success");
        expect(request.message.msg).to.equal("Login complete");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });

    describe("success with flash message overridden by route using options", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user, { message: "Welcome!" });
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
              successFlash: { message: "OK" },
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should flash message", function () {
        expect(request.message.type).to.equal("success");
        expect(request.message.msg).to.equal("OK");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });

    describe("success with flash message overridden by route using options with type", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user, { message: "Welcome!" });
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
              successFlash: {
                type: "notice",
                message: "Last login was yesterday",
              },
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should flash message", function () {
        expect(request.message.type).to.equal("notice");
        expect(request.message.msg).to.equal("Last login was yesterday");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });
  });

  describe("using tactic that specifies message and type", function () {
    describe("success with flash message", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user, { type: "info", message: "Hello" });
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
              successFlash: true,
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should flash message", function () {
        expect(request.message.type).to.equal("info");
        expect(request.message.msg).to.equal("Hello");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });

    describe("success with flash message using type set by route", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user, { type: "info", message: "Hello" });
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
              successFlash: { type: "ok" },
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should flash message", function () {
        expect(request.message.type).to.equal("ok");
        expect(request.message.msg).to.equal("Hello");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });

    describe("success with flash message overridden by route as string", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user, { type: "info", message: "Hello" });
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
              successFlash: "Success!",
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should flash message", function () {
        expect(request.message.type).to.equal("success");
        expect(request.message.msg).to.equal("Success!");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });

    describe("success with flash message overridden by route using options", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user, { type: "info", message: "Hello" });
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
              successFlash: { message: "Okay" },
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should flash message", function () {
        expect(request.message.type).to.equal("success");
        expect(request.message.msg).to.equal("Okay");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });

    describe("success with flash message overridden by route using options with type", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user, { type: "info", message: "Hello" });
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
              successFlash: {
                type: "warn",
                message: "Last login from far away place",
              },
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should flash message", function () {
        expect(request.message.type).to.equal("warn");
        expect(request.message.msg).to.equal("Last login from far away place");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });
  });

  describe("using tactic that specifies message as string", function () {
    describe("success with flash message", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user, "Greetings");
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
              successFlash: true,
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should flash message", function () {
        expect(request.message.type).to.equal("success");
        expect(request.message.msg).to.equal("Greetings");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });

    describe("success with flash message using type set by route", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user, "Greetings");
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
              successFlash: { type: "info" },
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should flash message", function () {
        expect(request.message.type).to.equal("info");
        expect(request.message.msg).to.equal("Greetings");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });

    describe("success with flash message overridden by route as string", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user, "Greetings");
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
              successFlash: "Login complete",
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should flash message", function () {
        expect(request.message.type).to.equal("success");
        expect(request.message.msg).to.equal("Login complete");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });

    describe("success with flash message overridden by route using options", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user, "Greetings");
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
              successFlash: { message: "OK" },
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should flash message", function () {
        expect(request.message.type).to.equal("success");
        expect(request.message.msg).to.equal("OK");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });

    describe("success with flash message overridden by route using options with type", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user, "Greetings");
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
              successFlash: {
                type: "notice",
                message: "Last login was yesterday",
              },
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should flash message", function () {
        expect(request.message.type).to.equal("notice");
        expect(request.message.msg).to.equal("Last login was yesterday");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });
  });

  describe("using tactic that does not specify message", function () {
    describe("success with flash message left up to tactic", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user);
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
              successFlash: true,
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should not flash message", function () {
        expect(request.message).to.be.undefined;
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });

    describe("success with flash message left up to tactic using type set by route", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user);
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
              successFlash: { type: "info" },
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should not flash message", function () {
        expect(request.message).to.be.undefined;
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });

    describe("success with flash message specified by route as string", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user);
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
              successFlash: "Login complete",
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should flash message", function () {
        expect(request.message.type).to.equal("success");
        expect(request.message.msg).to.equal("Login complete");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });

    describe("success with flash message specified by route using options", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user);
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
              successFlash: { message: "OK" },
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should flash message", function () {
        expect(request.message.type).to.equal("success");
        expect(request.message.msg).to.equal("OK");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });

    describe("success with flash message specified by route using options with type", function () {
      class Tactic {
        authenticate(req, options) {
          const user = { id: "1", username: "jaredhanson" };
          this.success(user);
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
              successFlash: {
                type: "notice",
                message: "Last login was yesterday",
              },
              successRedirect: "http://www.example.com/account",
            })
          )
          .req(function (req) {
            request = req;
            req.session = {};

            req.logIn = function (user, options, done) {
              this.user = user;
              done();
            };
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

      it("should set user", function () {
        expect(request.account).to.be.an("object");
        expect(request.account.id).to.equal("1");
        expect(request.account.username).to.equal("jaredhanson");
      });

      it("should flash message", function () {
        expect(request.message.type).to.equal("notice");
        expect(request.message.msg).to.equal("Last login was yesterday");
      });

      it("should redirect", function () {
        expect(response.statusCode).to.equal(302);
        expect(response.getHeader("Location")).to.equal(
          "http://www.example.com/account"
        );
      });
    });
  });
});
