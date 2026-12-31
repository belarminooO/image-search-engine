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

test("every SUS question has the values 1 to 5, in order", () => {
    const html = readFileSync(new URL("../ImageSearch/questionnaire_p3.html", import.meta.url), "utf8");

    for (let i = 1; i <= 10; i++) {
        const options = html.match(new RegExp(`<input[^>]*name="RadioP3p${i}"[^>]*>`, "g"));
        const values = options.map((option) => (option.match(/value\s*=\s*"(\d)"/) || [])[1]);
        assert.deepEqual(values, ["1", "2", "3", "4", "5"], `question ${i}`);
    }
});
