import { test } from "node:test"
import assert from "node:assert/strict"
import { decideMode, decideStory } from "./capability.ts"

const ok = { webgl: true, reducedMotion: false, cores: 8 }

test("full capability -> gl", () => assert.equal(decideMode(ok), "gl"))
test("no webgl -> css", () => assert.equal(decideMode({ ...ok, webgl: false }), "css"))
test("reduced motion -> css", () => assert.equal(decideMode({ ...ok, reducedMotion: true }), "css"))
test("4 cores -> css", () => assert.equal(decideMode({ ...ok, cores: 4 }), "css"))
test("5 cores -> gl", () => assert.equal(decideMode({ ...ok, cores: 5 }), "gl"))
test("unknown cores (0) -> css", () => assert.equal(decideMode({ ...ok, cores: 0 }), "css"))
test("story: webgl and motion -> yes, whatever the cores", () => assert.equal(decideStory({ ...ok, cores: 4 }), true))
test("story: no webgl -> plain page", () => assert.equal(decideStory({ ...ok, webgl: false }), false))
test("story: reduced motion -> plain page", () => assert.equal(decideStory({ ...ok, reducedMotion: true }), false))
