/* global describe, it, expect */

const { Authenticator } = require("../lib/authenticator.js");

describe("Authenticator Framework", function () {
  describe("#framework", function () {
    describe("with an authenticate function used for authorization", function () {
      const identic = new Authenticator({
        initialize: () => {
          return () => {};
        },
        authenticate: (identic, name, options) => {
          return () => {
            return "authenticate(): " + name + " " + options.assignProperty;
          };
        },
      });

      const rv = identic.authorize("foo")();
      it("should call authenticate", function () {
        expect(rv).to.equal("authenticate(): foo account");
      });
    });

    describe("with an authorize function used for authorization", function () {
      const identic = new Authenticator({
        initialize: () => {
          return () => {};
        },
        authenticate: (identic, name, options) => {
          return () => {
            return "authenticate(): " + name + " " + options.assignProperty;
          };
        },
        authorize: (identic, name, options) => {
          return () => {
            return "authorize(): " + name + " " + options.assignProperty;
          };
        },
      });

      const rv = identic.authorize("foo")();
      it("should call authorize", function () {
        expect(rv).to.equal("authorize(): foo account");
      });
    });
  });
});
