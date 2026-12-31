/**
 * @fileoverview Main entry point of the ISearchEngine application.
 * Connects the page (search box, color buttons, example image) to the search engine.
 */
import { ISearchEngine } from "./ISearchEngine.js";

const app = new ISearchEngine("database.json", "descriptors.json");
const clickSound = new Audio("Click.mp3");

const canvas = document.getElementById("canvas");
const searchSpace = document.getElementById("searchSpace");
const statusText = document.getElementById("status");
const colorButtons = document.querySelectorAll(".btn.color");

let selectedColor = null;


function playClick() {
    clickSound.currentTime = 0;
    clickSound.play().catch(() => {}); // O browser pode bloquear o som antes do primeiro clique
}

function showStatus(description) {
    if (app.total === 0) {
        statusText.textContent = `No images found for ${description}.`;
    } else {
        statusText.textContent = `Showing ${app.allpictures.stuff.length} of ${app.total} images for ${description}.`;
    }
}

function selectColor(color) {
    selectedColor = color;
    colorButtons.forEach((button) => {
        button.classList.toggle("selected", button.value === color);
        button.setAttribute("aria-pressed", button.value === color);
    });
}

function search() {
    const category = searchSpace.value.trim();
    const description = [selectedColor, category].filter(Boolean).join(" + ") || "all categories";

    app.searchKeywords(category, selectedColor);
    showStatus(`"${description}"`);
}

function searchByExample(src) {
    const img = new Image();

    img.onload = () => {
        selectColor(null);
        searchSpace.value = "";
        app.searchISimilarity(app.describeImage(img));
        statusText.textContent = `Showing the ${app.allpictures.stuff.length} images most similar to the example.`;
        window.scrollTo({ top: 0, behavior: "smooth" });
    };
    img.onerror = () => {
        statusText.textContent = "The selected file is not a valid image.";
    };
    img.src = src;
}


function main() {
    document.querySelector("#tools form").addEventListener("submit", (ev) => {
        ev.preventDefault(); // Enter pesquisa sem recarregar a pagina
        playClick();
        search();
    });

    colorButtons.forEach((button) => {
        button.addEventListener("click", () => {
            playClick();
            // Um segundo clique na mesma cor remove o filtro
            selectColor(button.value === selectedColor ? null : button.value);
            search();
        });
    });

    document.getElementById("imageExample").addEventListener("change", (ev) => {
        const file = ev.target.files[0];

        if (file) {
            searchByExample(URL.createObjectURL(file));
            ev.target.value = "";
        }
    });

    // Clicar num resultado procura imagens parecidas
    canvas.addEventListener("click", (ev) => {
        const picture = app.pictureAt(ev.offsetX, ev.offsetY);

        if (picture) {
            playClick();
            searchByExample(picture.impath);
        }
    });
    canvas.addEventListener("mousemove", (ev) => {
        canvas.style.cursor = app.pictureAt(ev.offsetX, ev.offsetY) ? "pointer" : "default";
    });

    window.addEventListener("resize", () => app.gridView(canvas));

    app.init(canvas).then(search);
}

main();
