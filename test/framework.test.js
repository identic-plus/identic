/* global describe, it, expect */

const { Authenticator } = require("../lib/authenticator.js");
const { Framework } = require("../lib/framework/framework.js");
const { ConnectFramework } = require("../lib/framework/connect.js");

describe("Default Authenticator Framework", function () {
  describe("#Framework", function () {
    describe("attempting to call initialize", function () {
      const identic = new Authenticator(new Framework());

      let error, rv;

      try {
        rv = identic.initialize()();
      } catch (err) {
        error = err;
      }

      it("should not return", function () {
        expect(rv).to.be.undefined;
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal(
          "Framework#initialize must be overridden"
        );
      });
    });

    describe("attempting to call authenticate", function () {
      const identic = new Authenticator(new Framework());

      let error, rv;

      try {
        rv = identic.authenticate("foo")();
      } catch (err) {
        error = err;
      }

      it("should not return", function () {
        expect(rv).to.be.undefined;
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal(
          "Framework#authenticate must be overridden"
        );
      });
    });

    describe("attempting to call authorize", function () {
      const identic = new Authenticator(new Framework());

      let error, rv;

      try {
        rv = identic.authorize("foo")();
      } catch (err) {
        error = err;
      }

      it("should not return", function () {
        expect(rv).to.be.undefined;
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal(
          "Framework#authenticate must be overridden"
        );
      });
    });
  });
});

describe("Connect Authenticator Framework Overridden By Default Framework", function () {
  describe("#Framework overrides #ConnectFramework", function () {
    describe("attempting to call initialize", function () {
      let identic = new Authenticator(new ConnectFramework());
      identic = identic.framework(new Framework());

      let error, rv;

      try {
        rv = identic.initialize()();
      } catch (err) {
        error = err;
      }

      it("should not return", function () {
        expect(rv).to.be.undefined;
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal(
          "Framework#initialize must be overridden"
        );
      });
    });

    describe("attempting to call authenticate", function () {
      let identic = new Authenticator(new ConnectFramework());
      identic = identic.framework(new Framework());

      let error, rv;

      try {
        rv = identic.authenticate("foo")();
      } catch (err) {
        error = err;
      }

      it("should not return", function () {
        expect(rv).to.be.undefined;
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal(
          "Framework#authenticate must be overridden"
        );
      });
    });

    describe("attempting to call authorize", function () {
      let identic = new Authenticator(new ConnectFramework());
      identic = identic.framework(new Framework());

      let error, rv;

      try {
        rv = identic.authorize("foo")();
      } catch (err) {
        error = err;
      }

      it("should not return", function () {
        expect(rv).to.be.undefined;
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal(
          "Framework#authenticate must be overridden"
        );
      });
    });
  });
});
