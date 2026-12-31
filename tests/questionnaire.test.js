import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const module = { exports: {} };
vm.runInThisContext(`(function (module) {${readFileSync(new URL("../ImageSearch/scripts/stats.js", import.meta.url), "utf8")}})`)(module);
const { susScore, readResponses, averageSus } = module.exports;

function storage(items) {
    const keys = Object.keys(items);
    return { length: keys.length, key: (i) => keys[i], getItem: (key) => items[key] };
}

test("SUS score goes from 0 to 100", () => {
    assert.equal(susScore([5, 1, 5, 1, 5, 1, 5, 1, 5, 1]), 100);
    assert.equal(susScore([1, 5, 1, 5, 1, 5, 1, 5, 1, 5]), 0);
    assert.equal(susScore(Array(10).fill("3")), 50);
    assert.equal(susScore([1, 2]), null);
});

test("ignores localStorage keys that are not responses", () => {
    const responses = readResponses(storage({
        a: JSON.stringify({ susResponses: Array(10).fill("3") }),
        colorDatabase: JSON.stringify({ red: [] }),
        other: "not json"
    }));

    assert.equal(responses.length, 1);
    assert.equal(averageSus(responses), 50);
    assert.equal(averageSus([]), null);
});
