/* global describe, it, expect */

const Identic = require("../lib/index.js");
const identic = Identic.identic;

describe("identic", () => {
  it("should expose singleton authenticator", () => {
    expect(identic).to.be.an("object");
    expect(identic).to.be.an.instanceOf(Identic.Authenticator);
  });

  it("should export constructors", () => {
    expect(Identic.Authenticator).to.equal(Identic.Identic);
    expect(Identic.Authenticator).to.be.a("function");
    expect(Identic.Tactic).to.be.a("function");
  });

  it("should export strategies", () => {
    expect(Identic.tactics.SessionTactic).to.be.a("function");
  });
});
