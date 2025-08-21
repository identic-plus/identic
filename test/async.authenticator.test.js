/* global describe, it, expect, before */

const { Authenticator } = require("../lib/authenticator.js");
const { ConnectFramework } = require("../lib/framework/connect.js");

describe("async Authenticator", function () {
  describe("#serializeUser", function () {
    describe("without serializers", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.serializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal("Failed to serialize user into session");
      });

      it("should not serialize user", function () {
        expect(obj).to.be.undefined;
      });
    });

    describe("with one async serializer", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.serializeUser(async (user) => {
        return user.id;
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.serializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should serialize user", function () {
        expect(obj).to.equal("1");
      });
    });

    describe("with one async serializer that serializes to 0", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.serializeUser(async (user) => {
        return 0;
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.serializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should serialize user", function () {
        expect(obj).to.equal(0);
      });
    });

    describe("with one async serializer that serializes to false", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.serializeUser(async (user) => {
        return false;
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.serializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal("Failed to serialize user into session");
      });

      it("should not serialize user", function () {
        expect(obj).to.be.undefined;
      });
    });

    describe("with one async serializer that serializes to null", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.serializeUser(async (user) => {
        return null;
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.serializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal("Failed to serialize user into session");
      });

      it("should not serialize user", function () {
        expect(obj).to.be.undefined;
      });
    });

    describe("with one async serializer that serializes to undefined", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.serializeUser(async (user) => {
        return undefined;
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.serializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal("Failed to serialize user into session");
      });

      it("should not serialize user", function () {
        expect(obj).to.be.undefined;
      });
    });

    describe("with one async serializer that encounters an error", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.serializeUser(async (user) => {
        throw new Error("something went wrong");
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.serializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal("something went wrong");
      });

      it("should not serialize user", function () {
        expect(obj).to.be.undefined;
      });
    });

    describe("with one async serializer that throws an exception", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.serializeUser(async (user) => {
        throw new Error("something went horribly wrong");
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.serializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal("something went horribly wrong");
      });

      it("should not serialize user", function () {
        expect(obj).to.be.undefined;
      });
    });

    describe("with three async serializers, the first of which passes and the second of which serializes", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.serializeUser(async (user) => {
        throw "pass";
      });
      authenticator.serializeUser(async (user) => {
        return "two";
      });
      authenticator.serializeUser(async (user) => {
        return "three";
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.serializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should serialize user", function () {
        expect(obj).to.equal("two");
      });
    });

    describe("with three serializers, the first of which is async and passes and the second of which is sync and serializes", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.serializeUser(async (user) => {
        throw "pass";
      });
      authenticator.serializeUser((user, done) => {
        done(null, "two");
      });
      authenticator.serializeUser(async (user) => {
        return "three";
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.serializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should serialize user", function () {
        expect(obj).to.equal("two");
      });
    });

    describe("with three serializers, the first of which is sync and passes and the second of which is async and serializes", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.serializeUser((user, done) => {
        done("pass");
      });
      authenticator.serializeUser(async (user) => {
        return "two";
      });
      authenticator.serializeUser(async (user) => {
        return "three";
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.serializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should serialize user", function () {
        expect(obj).to.equal("two");
      });
    });

    describe("with three async serializers, the first of which passes and the second of which does not serialize by no return value", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.serializeUser(async (user) => {
        throw "pass";
      });
      authenticator.serializeUser(async (user) => {
        return;
      });
      authenticator.serializeUser(async (user) => {
        return "three";
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.serializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should serialize user", function () {
        expect(obj).to.equal("three");
      });
    });

    describe("with three async serializers, the first of which passes and the second of which does not serialize by undefined", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.serializeUser(async (user) => {
        throw "pass";
      });
      authenticator.serializeUser(async (user) => {
        return undefined;
      });
      authenticator.serializeUser(function (user, done) {
        done(null, "three");
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.serializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should serialize user", function () {
        expect(obj).to.equal("three");
      });
    });

    describe("with one async serializer that takes request as argument", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.serializeUser(async (req, user, done) => {
        if (req.url !== "/foo") {
          throw new Error("incorrect req argument");
        }
        return user.id;
      });

      let error = null,
        obj;

      before(async function () {
        const req = { url: "/foo" };

        try {
          obj = await authenticator.serializeUser(
            { id: "1", username: "jared" },
            req
          );
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should serialize user", function () {
        expect(obj).to.equal("1");
      });
    });
  });

  describe("#deserializeUser", function () {
    describe("without deserializers", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      let error = null,
        user;

      before(async function () {
        try {
          user = await authenticator.deserializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal(
          "Failed to deserialize user out of session"
        );
      });

      it("should not deserialize user", function () {
        expect(user).to.be.undefined;
      });
    });

    describe("with one async deserializer", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.deserializeUser(async (obj) => {
        return obj.username;
      });

      let error = null,
        user;

      before(async function () {
        try {
          user = await authenticator.deserializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should deserialize user", function () {
        expect(user).to.equal("jared");
      });
    });

    describe("with one async deserializer that deserializes to false", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.deserializeUser(async (obj) => {
        return false;
      });

      let error = null,
        user;

      before(async function () {
        try {
          user = await authenticator.deserializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should invalidate session", function () {
        expect(user).to.be.false;
      });
    });

    describe("with one async deserializer that deserializes to null", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.deserializeUser(async (obj) => {
        return null;
      });

      let error = null,
        user;

      before(async function () {
        try {
          user = await authenticator.deserializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should invalidate session", function () {
        expect(user).to.be.false;
      });
    });

    describe("with one async deserializer that deserializes to undefined", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.deserializeUser(async (obj) => {
        return undefined;
      });

      let error = null,
        user;

      before(async function () {
        try {
          user = await authenticator.deserializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal(
          "Failed to deserialize user out of session"
        );
      });

      it("should not deserialize user", function () {
        expect(user).to.be.undefined;
      });
    });

    describe("with one async deserializer that encounters an error", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.deserializeUser(async (obj) => {
        throw new Error("something went wrong");
      });

      let error = null,
        user;

      before(async function () {
        try {
          user = await authenticator.deserializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal("something went wrong");
      });

      it("should invalidate session", function () {
        expect(user).to.be.undefined;
      });
    });

    describe("with one async deserializer that throws an exception", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.deserializeUser(async (obj) => {
        throw new Error("something went horribly wrong");
      });

      let error = null,
        user;

      before(async function () {
        try {
          user = await authenticator.deserializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal("something went horribly wrong");
      });

      it("should invalidate session", function () {
        expect(user).to.be.undefined;
      });
    });

    describe("with three async deserializers, the first of which passes and the second of which deserializes", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.deserializeUser(async (obj) => {
        throw "pass";
      });
      authenticator.deserializeUser(async (obj) => {
        return "two";
      });
      authenticator.deserializeUser(async (obj) => {
        return "three";
      });

      let error = null,
        user;

      before(async function () {
        try {
          user = await authenticator.deserializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should deserialize user", function () {
        expect(user).to.equal("two");
      });
    });

    describe("with three deserializers, the first of which is async and passes and the second of which is sync and deserializes", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.deserializeUser(async (obj) => {
        throw "pass";
      });
      authenticator.deserializeUser(function (obj, done) {
        done(null, "two");
      });
      authenticator.deserializeUser(async (obj) => {
        return "three";
      });

      let error = null,
        user;

      before(async function () {
        try {
          user = await authenticator.deserializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should deserialize user", function () {
        expect(user).to.equal("two");
      });
    });

    describe("with three deserializers, the first of which is sync and passes and the second of which is async and deserializes", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.deserializeUser(function (obj, done) {
        done("pass");
      });
      authenticator.deserializeUser(async (obj) => {
        return "two";
      });
      authenticator.deserializeUser(async (obj) => {
        return "three";
      });

      let error = null,
        user;

      before(async function () {
        try {
          user = await authenticator.deserializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should deserialize user", function () {
        expect(user).to.equal("two");
      });
    });

    describe("with three async deserializers, the first of which passes and the second of which does not deserialize by no argument", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.deserializeUser(async (obj) => {
        throw "pass";
      });
      authenticator.deserializeUser(async (obj) => {
        return;
      });
      authenticator.deserializeUser(async (obj) => {
        return "three";
      });

      let error = null,
        user;

      before(async function () {
        try {
          user = await authenticator.deserializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should deserialize user", function () {
        expect(user).to.equal("three");
      });
    });

    describe("with three async deserializers, the first of which passes and the second of which does not deserialize by undefined", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.deserializeUser(async (obj) => {
        throw "pass";
      });
      authenticator.deserializeUser(async (obj) => {
        return undefined;
      });
      authenticator.deserializeUser(async (obj) => {
        return "three";
      });

      let error = null,
        user;

      before(async function () {
        try {
          user = await authenticator.deserializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should deserialize user", function () {
        expect(user).to.equal("three");
      });
    });

    describe("with three async deserializers, the first of which passes and the second of which invalidates session by false", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.deserializeUser(async (obj) => {
        throw "pass";
      });
      authenticator.deserializeUser(async (obj) => {
        return false;
      });
      authenticator.deserializeUser(async (obj) => {
        return "three";
      });

      let error = null,
        user;

      before(async function () {
        try {
          user = await authenticator.deserializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should invalidate session", function () {
        expect(user).to.be.false;
      });
    });

    describe("with three async deserializers, the first of which passes and the second of which invalidates session by null", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.deserializeUser(async (obj) => {
        throw "pass";
      });
      authenticator.deserializeUser(async (obj) => {
        return null;
      });
      authenticator.deserializeUser(async (obj) => {
        return "three";
      });

      let error = null,
        user;

      before(async function () {
        try {
          user = await authenticator.deserializeUser({
            id: "1",
            username: "jared",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should invalidate session", function () {
        expect(user).to.be.false;
      });
    });

    describe("with one async deserializer that takes request as argument", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.deserializeUser(async (req, obj, done) => {
        if (req.url !== "/foo") {
          throw new Error("incorrect req argument");
        }
        return obj.username;
      });

      let error = null,
        user;

      before(async function () {
        const req = { url: "/foo" };

        try {
          user = await authenticator.deserializeUser(
            { id: "1", username: "jared" },
            req
          );
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should deserialize user", function () {
        expect(user).to.equal("jared");
      });
    });
  });

  describe("#transformAuthInfo", function () {
    describe("without transforms", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.transformAuthInfo({
            clientId: "1",
            scope: "write",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should not transform info", function () {
        expect(Object.keys(obj)).to.have.length(2);
        expect(obj.clientId).to.equal("1");
        expect(obj.scope).to.equal("write");
      });
    });

    describe("with one async transform", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.transformAuthInfo(async (info) => {
        return { clientId: info.clientId, client: { name: "Foo" } };
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.transformAuthInfo({
            clientId: "1",
            scope: "write",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should not transform info", function () {
        expect(Object.keys(obj)).to.have.length(2);
        expect(obj.clientId).to.equal("1");
        expect(obj.client.name).to.equal("Foo");
        expect(obj.scope).to.be.undefined;
      });
    });

    describe("with one async transform that encounters an error", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.transformAuthInfo(async (info) => {
        throw new Error("something went wrong");
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.transformAuthInfo({
            clientId: "1",
            scope: "write",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal("something went wrong");
      });

      it("should not transform info", function () {
        expect(obj).to.be.undefined;
      });
    });

    describe("with one async transform that throws an exception", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.transformAuthInfo(async (info) => {
        throw new Error("something went horribly wrong");
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.transformAuthInfo({
            clientId: "1",
            scope: "write",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should error", function () {
        expect(error).to.be.an.instanceOf(Error);
        expect(error.message).to.equal("something went horribly wrong");
      });

      it("should not transform info", function () {
        expect(obj).to.be.undefined;
      });
    });

    describe("with one sync transform", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.transformAuthInfo((info) => {
        return { clientId: info.clientId, client: { name: "Foo" } };
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.transformAuthInfo({
            clientId: "1",
            scope: "write",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should not transform info", function () {
        expect(Object.keys(obj)).to.have.length(2);
        expect(obj.clientId).to.equal("1");
        expect(obj.client.name).to.equal("Foo");
        expect(obj.scope).to.be.undefined;
      });
    });

    describe("with three async transforms, the first of which passes and the second of which transforms", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.transformAuthInfo((info) => {
        throw "pass";
      });
      authenticator.transformAuthInfo((info) => {
        return { clientId: info.clientId, client: { name: "Two" } };
      });
      authenticator.transformAuthInfo((info) => {
        return { clientId: info.clientId, client: { name: "Three" } };
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.transformAuthInfo({
            clientId: "1",
            scope: "write",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should not transform info", function () {
        expect(Object.keys(obj)).to.have.length(2);
        expect(obj.clientId).to.equal("1");
        expect(obj.client.name).to.equal("Two");
        expect(obj.scope).to.be.undefined;
      });
    });

    describe("with three transforms, the first of which is async and passes and the second of which is sync and transforms", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.transformAuthInfo((info) => {
        throw "pass";
      });
      authenticator.transformAuthInfo(function (info, done) {
        done(null, { clientId: info.clientId, client: { name: "Two" } });
      });
      authenticator.transformAuthInfo((info) => {
        return { clientId: info.clientId, client: { name: "Three" } };
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.transformAuthInfo({
            clientId: "1",
            scope: "write",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should not transform info", function () {
        expect(Object.keys(obj)).to.have.length(2);
        expect(obj.clientId).to.equal("1");
        expect(obj.client.name).to.equal("Two");
        expect(obj.scope).to.be.undefined;
      });
    });

    describe("with three transforms, the first of which is sync and passes and the second of which is async and transforms", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.transformAuthInfo(function (info, done) {
        done("pass");
      });
      authenticator.transformAuthInfo((info) => {
        return { clientId: info.clientId, client: { name: "Two" } };
      });
      authenticator.transformAuthInfo((info) => {
        return { clientId: info.clientId, client: { name: "Three" } };
      });

      let error = null,
        obj;

      before(async function () {
        try {
          obj = await authenticator.transformAuthInfo({
            clientId: "1",
            scope: "write",
          });
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should not transform info", function () {
        expect(Object.keys(obj)).to.have.length(2);
        expect(obj.clientId).to.equal("1");
        expect(obj.client.name).to.equal("Two");
        expect(obj.scope).to.be.undefined;
      });
    });

    describe("with one async transform that takes request as argument", function () {
      const authenticator = new Authenticator(new ConnectFramework());
      authenticator.transformAuthInfo(async (req, info, done) => {
        if (req.url !== "/foo") {
          throw new Error("incorrect req argument");
        }
        return { clientId: info.clientId, client: { name: "Foo" } };
      });

      let error = null,
        obj;

      before(async function () {
        const req = { url: "/foo" };

        try {
          obj = await authenticator.transformAuthInfo(
            { clientId: "1", scope: "write" },
            req
          );
        } catch (err) {
          error = err;
        }
      });

      it("should not error", function () {
        expect(error).to.be.null;
      });

      it("should not transform info", function () {
        expect(Object.keys(obj)).to.have.length(2);
        expect(obj.clientId).to.equal("1");
        expect(obj.client.name).to.equal("Foo");
        expect(obj.scope).to.be.undefined;
      });
    });
  });
});
