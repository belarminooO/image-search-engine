import { DatabaseJSON } from "./Database.js";
import { Picture, ColorClassifier, ColorMoments } from "./Image_Processing.js";

/**
 * Represents an Image Search Engine.
 * Images can be searched by category, by dominant color and by similarity with an example.
 */
class ISearchEngine {
    /**
     * @param {string} dbase - The path to the JSON file with the images.
     * @param {string} descriptors - The path to the JSON file with the color descriptors.
     */
    constructor(dbase, descriptors) {
        this.jsonFile = dbase;
        this.descriptorsFile = descriptors;
        this.jsonData = { images: [] };
        this.db = new DatabaseJSON();

        // Pictures shown in the canvas
        this.allpictures = new Pool(5000);
        this.numShownPic = 30;
        this.total = 0;

        // Image dimensions and space between images in the grid
        this.imgWidth = 190;
        this.imgHeight = 140;
        this.margin = 25;

        // Size of the invisible canvas used to compute the descriptor of an example
        this.descriptorSize = 96;

        this.viewCanvas = null;
        this.searchNumber = 0;
    }

    /**
     * Loads the database and gives a color name to every image.
     * @param {HTMLCanvasElement} cnv - The canvas element for image rendering.
     */
    async init(cnv) {
        this.viewCanvas = cnv;

        const [data, descriptors] = await Promise.all([
            this.db.loadFile(this.jsonFile),
            this.db.loadFile(this.descriptorsFile)
        ]);

        this.prepareDatabase(data.images || [], descriptors);
    }

    /**
     * Joins the images with their color name and normalized descriptor.
     * @param {Object[]} images - The images of the database.
     * @param {Object} descriptors - The descriptors, using the image path as key.
     */
    prepareDatabase(images, descriptors) {
        const classifier = new ColorClassifier();

        this.jsonData = {
            images: images.map((image) => ({
                ...image,
                colorname: classifier.classify(image.dominantcolor),
                color_moments: descriptors[image.path] || null
            }))
        };

        const withDescriptor = this.jsonData.images.filter((image) => image.color_moments);

        this.zscore = this.calcZscore(withDescriptor.map((image) => image.color_moments));
        withDescriptor.forEach((image) => {
            image.color_moments = this.normalize(image.color_moments);
        });
    }

    /**
     * Computes the mean and the standard deviation of each position of the descriptors.
     * @param {number[][]} list - The descriptors of all images.
     * @returns {{mean: number[], std: number[]}}
     */
    calcZscore(list) {
        const size = list.length === 0 ? 0 : list[0].length;
        const mean = [];
        const std = [];

        for (let j = 0; j < size; j++) {
            const average = list.reduce((sum, item) => sum + item[j], 0) / list.length;
            const variance = list.reduce((sum, item) => sum + (item[j] - average) ** 2, 0) / list.length;

            mean.push(average);
            std.push(Math.sqrt(variance) || 1); // Evita a divisao por zero
        }

        return { mean, std };
    }

    /**
     * Applies the z-score normalization, so every position has the same weight in the distance.
     */
    normalize(descriptor) {
        return descriptor.map((value, j) => (value - this.zscore.mean[j]) / this.zscore.std[j]);
    }

    /**
     * Searches images by category and color. Both filters can be used together.
     * @param {string} category - The category to search. Empty means every category.
     * @param {string|null} color - The name of the color, or null for any color.
     */
    searchKeywords(category, color = null) {
        this.showResults(this.db.search(category, color, this.jsonData));
    }

    /**
     * Searches the images most similar to an example.
     * @param {number[]} descriptor - The normalized descriptor of the example.
     */
    searchISimilarity(descriptor) {
        this.showResults(this.sortbyManhattanDist(descriptor, this.jsonData.images));
    }

    /**
     * Computes the normalized descriptor of an image that is not in the database.
     * @param {HTMLImageElement} img - The image, already loaded.
     * @returns {number[]}
     */
    describeImage(img) {
        const cnv = document.createElement("canvas");
        const ctx = cnv.getContext("2d", { willReadFrequently: true });
        const size = this.descriptorSize;

        cnv.width = size;
        cnv.height = size;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, size, size);

        return this.normalize(new ColorMoments().moments(ctx.getImageData(0, 0, size, size)));
    }

    /**
     * Calculates the Manhattan distance between two descriptors.
     */
    calcManhattanDist(descriptor1, descriptor2) {
        let manhattan = 0;

        for (let i = 0; i < descriptor1.length; i++) {
            manhattan += Math.abs(descriptor1[i] - descriptor2[i]);
        }

        return manhattan / descriptor1.length;
    }

    /**
     * Sorts the images by distance to a descriptor. The most similar image comes first.
     */
    sortbyManhattanDist(descriptor, list) {
        return list
            .filter((image) => image.color_moments)
            .map((image) => ({ image, distance: this.calcManhattanDist(descriptor, image.color_moments) }))
            .sort((a, b) => a.distance - b.distance)
            .map((item) => item.image);
    }

    /**
     * Shows the first results in the canvas.
     * @param {Object[]} images - The images found.
     */
    showResults(images) {
        this.total = images.length;
        this.allpictures.emptyPool();

        images.slice(0, this.numShownPic).forEach((image) => {
            this.allpictures.insert(new Picture(0, 0, this.imgWidth, this.imgHeight, image.path, image.class));
        });

        this.gridView(this.viewCanvas);
    }

    /**
     * Calculates the position of each image. The number of columns depends on the canvas width.
     * @param {number} width - The width of the canvas.
     * @param {number} total - The number of images.
     * @returns {{positions: number[][], height: number}}
     */
    gridLayout(width, total) {
        const cellWidth = this.imgWidth + this.margin;
        const cellHeight = this.imgHeight + this.margin;
        const columns = Math.max(1, Math.floor((width - this.margin) / cellWidth));
        const startX = Math.max(0, (width - columns * cellWidth + this.margin) / 2);
        const positions = [];

        for (let i = 0; i < total; i++) {
            positions.push([
                startX + (i % columns) * cellWidth,
                this.margin + Math.floor(i / columns) * cellHeight
            ]);
        }

        return { positions, height: this.margin + Math.ceil(total / columns) * cellHeight };
    }

    /**
     * Displays the pictures in a grid view on the canvas.
     * @param {HTMLCanvasElement} canvas - The canvas element for rendering the grid view.
     */
    gridView(canvas) {
        const pictures = this.allpictures.stuff;

        canvas.width = canvas.parentElement.clientWidth;

        const { positions, height } = this.gridLayout(canvas.width, pictures.length);

        canvas.height = height; // Mudar o tamanho tambem limpa o canvas
        canvas.dataset.search = ++this.searchNumber;

        pictures.forEach((picture, i) => {
            picture.setPosition(...positions[i]);
            picture.draw(canvas);
        });
    }

    /**
     * Finds the picture in a position of the canvas.
     * @returns {Picture|undefined}
     */
    pictureAt(mx, my) {
        return this.allpictures.stuff.find((picture) => picture.mouseOver(mx, my));
    }
}

/**
 * Represents a Pool that manages a collection of objects with a maximum size.
 */
class Pool {
    /**
     * @param {number} maxSize - The maximum size of the pool.
     */
    constructor(maxSize) {
        this.size = maxSize;
        this.stuff = [];
    }

    /**
     * Inserts an object into the pool if there is available space.
     * @param {*} obj - The object to be inserted into the pool.
     */
    insert(obj) {
        if (this.stuff.length < this.size) {
            this.stuff.push(obj);
        } else {
            alert("The application is full: there isn't more memory space to include objects");
        }
    }

    /**
     * Empties the entire pool.
     */
    emptyPool() {
        this.stuff = [];
    }
}

export { ISearchEngine, Pool };
