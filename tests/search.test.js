import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

import { ISearchEngine } from "../ImageSearch/scripts/ISearchEngine.js";
import { ColorClassifier, ColorMoments } from "../ImageSearch/scripts/Image_Processing.js";

const root = new URL("../ImageSearch/", import.meta.url);
const read = (file) => JSON.parse(readFileSync(new URL(file, root)));
const { images } = read("database.json");
const descriptors = read("descriptors.json");

function createApp() {
    const app = new ISearchEngine();
    app.prepareDatabase(images, descriptors);
    return app;
}

test("every image exists and has a descriptor with 54 values", () => {
    for (const image of images) {
        assert.ok(existsSync(new URL(image.path, root)), image.path);
        assert.equal(descriptors[image.path].length, 54, image.path);
    }
});

test("classifies each button color with its own name", () => {
    const html = readFileSync(new URL("index.html", root), "utf8");
    const buttons = [...html.matchAll(/value="(\w+)" style="background-color: (#\w{6})/g)];
    const classifier = new ColorClassifier();

    assert.equal(buttons.length, 12);
    for (const [, name, hex] of buttons) {
        assert.equal(classifier.classify(hex), name, hex);
    }
});

test("dark blue images are blue and not gray", () => {
    assert.equal(new ColorClassifier().classify("#326496"), "blue");
});

test("filters by category, by color and by both", () => {
    const app = createApp();
    const taj = app.db.search(" Taj MAHAL ", null, app.jsonData);
    const blue = app.db.search("", "blue", app.jsonData);
    const both = app.db.search("taj mahal", "blue", app.jsonData);

    assert.equal(taj.length, 100);
    assert.ok(blue.length > 0);
    assert.ok(both.length > 0 && both.length < taj.length);
    assert.ok(both.every((image) => image.class === "taj mahal" && image.colorname === "blue"));
    assert.equal(app.db.search("does not exist", null, app.jsonData).length, 0);
});

test("the image most similar to an example is the example itself", () => {
    const app = createApp();

    for (const example of app.jsonData.images.slice(0, 40)) {
        const [first] = app.sortbyManhattanDist(example.color_moments, app.jsonData.images);
        assert.equal(app.calcManhattanDist(first.color_moments, example.color_moments), 0);
    }
});

test("moments of a solid image are its color with no deviation", () => {
    const data = new Uint8ClampedArray(9 * 9 * 4);
    for (let i = 0; i < data.length; i += 4) data.set([10, 20, 30, 255], i);

    const moments = new ColorMoments().moments({ width: 9, height: 9, data });

    assert.equal(moments.length, 54);
    assert.deepEqual(moments.slice(0, 6), [10, 0, 20, 0, 30, 0]);
});

test("the grid never leaves the canvas", () => {
    const app = createApp();

    for (const width of [240, 375, 768, 1296]) {
        const { positions, height } = app.gridLayout(width, 30);
        assert.equal(positions.length, 30);
        for (const [x, y] of positions) {
            assert.ok(x >= 0 && x + app.imgWidth <= width, `x ${x} in ${width}`);
            assert.ok(y + app.imgHeight <= height);
        }
    }
});
