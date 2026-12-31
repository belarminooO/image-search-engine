/**
 * @fileoverview Classes for managing JSON data from a file or local storage.
 * Provides methods to load, search, save, and retrieve JSON data efficiently.
 */

/**
 * Class to handle JSON data from an external file.
 */
class DatabaseJSON {
    /**
     * Constructor for the DatabaseJSON class.
     * Currently, no initialization is required.
     */
    constructor() {}

    /**
     * Loads a JSON file asynchronously and parses its contents.
     * 
     * @async
     * @param {string} filename - The path to the JSON file to load.
     * @returns {Promise<Object>} A promise resolving to the parsed JSON object.
     * @throws Will log an error if the file cannot be fetched or parsed.
     */
    async loadFile(filename) {
        let jsonData = {}; // Placeholder for the parsed JSON data

        try {
            // Fetch the file from the specified path
            const response = await fetch(filename);

            // Read the response as text
            const jsonString = await response.text();

            // Parse the text into a JSON object
            jsonData = JSON.parse(jsonString);
        } catch (error) {
            // Log any errors during the fetch or parse operation
            console.error('Error loading JSON file:', error);
        }

        return jsonData; // Return the parsed JSON data
    }

    /**
     * Searches the images by category and, optionally, by color.
     *
     * @param {string} category - Part of the category name. Empty means every category.
     * @param {string|null} color - The name of the color, or null for any color.
     * @param {Object} jsonData - The JSON data containing the images to search.
     * @returns {Object[]} The images that match both filters.
     */
    search(category, color, jsonData) {
        const normalizedCategory = category.trim().toLowerCase();

        return (jsonData.images || []).filter((image) => {
            const sameCategory = image.class.toLowerCase().includes(normalizedCategory);
            const sameColor = color === null || image.colorname === color;

            return sameCategory && sameColor;
        });
    }
}

// Export the class for use in other modules
export { DatabaseJSON };
