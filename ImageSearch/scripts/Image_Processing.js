

/**
 * Represents a Picture object for displaying and processing image data.
 */
class Picture {
    /**
     * Creates a new Picture instance.
     * @param {number} px - X-coordinate of the picture.
     * @param {number} py - Y-coordinate of the picture.
     * @param {number} w - Width of the picture.
     * @param {number} h - Height of the picture.
     * @param {string} impath - Path to the image file.
     * @param {string} cat - Category of the picture.
     */
    constructor(px, py, w, h, impath, cat) {
        // Initialize picture properties
        this.posx = px; // X-coordinate of the top-left corner of the picture
        this.posy = py; // Y-coordinate of the top-left corner of the picture
        this.w = w;     // Width of the picture in pixels
        this.h = h;     // Height of the picture in pixels
        this.impath = impath; // Path to the image file
        this.imgobj = new Image(); // Creates an Image object to handle the picture's image
        this.imgobj.src = this.impath; // Set the image source to the given path
        this.original_w = this.imgobj.width; // Stores the original width of the image
        this.original_h = this.imgobj.height; // Stores the original height of the image
        this.category = cat; // Category for organizational or filtering purposes
    }

    /**
     * Draws the picture on a specified canvas.
     * @param {HTMLCanvasElement} cnv - The canvas element to draw on.
     */
    draw(cnv) {
        const ctx = cnv.getContext("2d");
        const search = cnv.dataset.search; // Pesquisa a que esta imagem pertence

        const draw = () => {
            // Se entretanto houve outra pesquisa, a imagem ja nao deve ser desenhada
            if (cnv.dataset.search === search) {
                ctx.drawImage(this.imgobj, this.posx, this.posy, this.w, this.h);
            }
        };

        if (this.imgobj.complete) {
            draw();
        } else {
            this.imgobj.addEventListener("load", draw);
        }
    }

    /**
     * Sets the position of the picture on the canvas.
     * @param {number} px - New X-coordinate for the picture.
     * @param {number} py - New Y-coordinate for the picture.
     */
    setPosition(px, py) {
        this.posx = px;
        this.posy = py;
    }

    /**
     * Determines if the mouse cursor is over the picture.
     * @param {number} mx - X-coordinate of the mouse cursor.
     * @param {number} my - Y-coordinate of the mouse cursor.
     * @returns {boolean} True if the cursor is over the picture, false otherwise.
     */
    mouseOver(mx, my) {
        return (
            mx >= this.posx &&
            mx <= this.posx + this.w &&
            my >= this.posy &&
            my <= this.posy + this.h
        );
    }
}

/**
 * Gives a color name to an RGB color, using the hue instead of the RGB distance.
 * With the RGB distance, dark blues such as #326496 were classified as gray.
 */
class ColorClassifier {
    /**
     * @param {string} hex - The color in the #RRGGBB format.
     * @returns {string} The name of the color, equal to the value of the color buttons.
     */
    classify(hex) {
        const [h, s, v] = new ColorMoments().rgbToHsv(...this.hexToRGB(hex));
        const hue = h * 360;

        if (v < 0.2) return "black";
        if (s < 0.15) return v > 0.85 ? "white" : "gray";

        if (hue < 15 || hue >= 345) return s < 0.5 && v > 0.7 ? "pink" : "red";
        if (hue < 45) return v < 0.65 ? "brown" : "orange"; // Castanho e um laranja escuro
        if (hue < 70) return "yellow";
        if (hue < 165) return "green";
        if (hue < 195) return "teal";
        if (hue < 255) return "blue";
        if (hue < 290) return "purple";
        return "pink";
    }

    /**
     * @param {string} hex - The color in the #RRGGBB format.
     * @returns {number[]} An array [R, G, B].
     */
    hexToRGB(hex) {
        const value = parseInt(hex.slice(1), 16);

        return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
    }
}


// Represents a ColorMoments object for computing statistical color descriptors
class ColorMoments {
    /**
     * Constructs a ColorMoments object.
     */
    constructor() {
        this.h_block = 3; // Horizontal division for the image grid
        this.v_block = 3; // Vertical division for the image grid
    }

    /**
     * Converts RGB color values to HSV (Hue, Saturation, Value).
     * @param {number} rc - Red channel value (0-255).
     * @param {number} gc - Green channel value (0-255).
     * @param {number} bc - Blue channel value (0-255).
     * @returns {number[]} - HSV values: [Hue (0-1), Saturation (0-1), Value (0-1)].
     */
    rgbToHsv(rc, gc, bc) {
        let r = rc / 255;
        let g = gc / 255;
        let b = bc / 255;

        let max = Math.max(r, g, b); // Maximum value among R, G, B
        let min = Math.min(r, g, b); // Minimum value among R, G, B
        let h, s, v = max; // Value (brightness) is the max of RGB

        let dif = max - min;
        s = max === 0 ? 0 : dif / max; // Saturation is zero if the max is zero, otherwise ratio of diff to max

        if (max === min) {
            h = 0; // Hue is undefined if all RGB values are equal
        } else {
            switch (max) {
                case r:
                    h = (g - b) / dif + (g < b ? 6 : 0);
                    break;
                case g:
                    h = (b - r) / dif + 2;
                    break;
                case b:
                    h = (r - g) / dif + 4;
                    break;
            }
            h /= 6; // Normalize hue to range [0, 1]
        }
        return [h, s, v]; // Return HSV values
    }

    /**
     * Calculates the mean and the standard deviation of each RGB channel in a 3x3 grid.
     * @param {ImageData} imageData - Image data containing pixel color information.
     * @returns {number[]} - 54 values: 9 blocks x 3 channels x (mean, standard deviation).
     */
    moments(imageData) {
        const wBlock = Math.floor(imageData.width / this.h_block);
        const hBlock = Math.floor(imageData.height / this.v_block);
        const descriptor = [];

        for (let row = 0; row < this.v_block; row++) {
            for (let col = 0; col < this.h_block; col++) {
                for (let channel = 0; channel < 3; channel++) {
                    let sum = 0;
                    let squares = 0;

                    for (let y = row * hBlock; y < (row + 1) * hBlock; y++) {
                        for (let x = col * wBlock; x < (col + 1) * wBlock; x++) {
                            const value = imageData.data[(y * imageData.width + x) * 4 + channel];

                            sum += value;
                            squares += value * value;
                        }
                    }

                    const mean = sum / (wBlock * hBlock);
                    const variance = squares / (wBlock * hBlock) - mean * mean;

                    descriptor.push(mean, Math.sqrt(Math.max(0, variance)));
                }
            }
        }

        return descriptor;
    }
}

export { Picture, ColorClassifier, ColorMoments };
