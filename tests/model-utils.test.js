
const test = require("node:test");
const assert = require("node:assert/strict");

const { extractModel } = require("../model-utils");

test("Detects Samsung S25 model", () => {
    const result = extractModel("Samsung s25 ultra");

    assert.equal(result, "s25");
});

test("Detects LG monitor model", () => {
    const result = extractModel("LG 27US550-W review");

    assert.equal(result, "27US550-W");
});

test("Does not mistake 4K resolution for a model", () => {
    const result = extractModel(
        "best 4K monitors for programming"
    );

    assert.equal(result, null);
});

test("Returns null when no model exists", () => {
    const result = extractModel("best monitors for coding");

    assert.equal(result, null);
});

test("Detects a model after a resolution token", () => {
    const result = extractModel("4K LG 27US550-W review");

    assert.equal(result, "27US550-W");
});
