<a id="readme-top"></a>

<!-- PROJECT HEADER -->
<div align="center">
  <h3 align="center">Image Search Engine</h3>

  <p align="center">
    Search 1,200 landmark photos by category, dominant colour or visual similarity, entirely in the browser
    <br />
    <a href="#about-the-project"><strong>Explore the Documentation »</strong></a>
    <br />
    <br />
    <a href="https://github.com/belarminooO/image-search-engine/issues">Report Bug</a>
    ·
    <a href="https://github.com/belarminooO/image-search-engine/issues">Request Feature</a>
  </p>
</div>

<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#built-with">Built With</a></li>
        <li><a href="#features--key-highlights">Features & Key Highlights</a></li>
      </ul>
    </li>
    <li><a href="#how-it-works">How It Works</a></li>
    <li><a href="#lessons-learned">Lessons Learned</a></li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation--running-locally">Installation & Running Locally</a></li>
      </ul>
    </li>
    <li><a href="#usage">Usage</a></li>
    <li><a href="#contact">Contact</a></li>
    <li><a href="#acknowledgments">Acknowledgments</a></li>
  </ol>
</details>

---

<!-- ABOUT THE PROJECT -->
## About The Project

**Image Search Engine** finds photos by what they show. A normal search looks at names and labels. This one also looks at the **pixels**: it can find the photos where blue is dominant or, given one photo, the thirty that look most like it.

The collection has 1,200 photos of 12 famous landmarks, from the Taj Mahal to the Statue of Liberty. A Python script analyses every photo once and saves 54 numbers that describe its colours by region. After that, all the work happens in the browser with plain JavaScript: there is no server application and no external search service.

The project was developed from scratch in **2024/25** for the *Multimedia Content Production (Produção de Conteúdos Multimédia)* course at **[ISEL (Instituto Superior de Engenharia de Lisboa)](https://www.isel.pt/)**, in collaboration with **Tiago Chinita**. It also includes a usability study, with a questionnaire and a results page to evaluate the interface with real users.

<div align="center">
  <a href="preview/demo.mp4"><img src="preview/demo.webp" alt="Image search by category, colour and similarity" width="800"></a>
  <br>
  <a href="preview/demo.mp4">Click here to watch/download the video demo »</a>
</div>

> [!NOTE]
> The project was revised after the course. Colour detection now uses hue, similarity search was completed, and automated tests were added.

### Built With

* ![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
* ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css&logoColor=white)
* ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
* ![Bootstrap](https://img.shields.io/badge/Bootstrap-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)
* ![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)
* ![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
* ![NumPy](https://img.shields.io/badge/NumPy-013243?style=for-the-badge&logo=numpy&logoColor=white)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

### Features & Key Highlights

**Category Search:** 12 landmarks with 100 photos each.

<div align="center">
  <img src="preview/category-search.jpg" alt="Results for taj mahal" width="800">
  <br>
  <em>Results for taj mahal</em>
</div>

**Colour Search:** 12 colours, alone or together with a category.

<div align="center">
  <img src="preview/color-search.jpg" alt="Photos where blue is dominant" width="800">
  <br>
  <em>Photos where blue is dominant</em>
</div>

**Similar Images:** click any photo to get the 30 most similar ones, or upload your own image as the example.

<div align="center">
  <img src="preview/similar-images.jpg" alt="Images most similar to the selected photo" width="800">
  <br>
  <em>Images most similar to the selected photo</em>
</div>

**Usability Study:** a built-in questionnaire measures the interface with the System Usability Scale (SUS), shows the results in charts and exports the answers.

<div align="center">
  <table>
    <tr>
      <td align="center"><img src="preview/home.png" alt="Home page" width="390"><br><em>Home page</em></td>
      <td align="center"><img src="preview/questionnaire.png" alt="Usability questionnaire" width="390"><br><em>Usability questionnaire</em></td>
    </tr>
  </table>
</div>

**Fast in the Browser:** the descriptors are calculated in advance, so a search compares numbers and does not download the whole collection.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

<!-- HOW IT WORKS -->
## How It Works

```mermaid
flowchart LR
    I[Photos] --> D[build_descriptors.py]
    D --> F[(descriptors.json)]
    Q[Selected photo] --> N[Normalise]
    F --> N --> M[Manhattan distance] --> R[30 closest images]
    T[Category or colour] --> DB[(database.json)] --> G[Responsive canvas grid]
    R --> G
```

1. Each photo is divided into a 3 x 3 grid. The mean and standard deviation of each colour channel give 54 values per image.
2. The values are normalised, so that no single feature dominates.
3. The distance between two photos is the sum of the absolute differences.

The descriptors are calculated once, in advance, so a search does not download the whole collection.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

<!-- LESSONS LEARNED -->
## Lessons Learned

* **Colour spaces matter:** hue separates colours much better than fixed RGB distances.
* **Precompute the expensive part:** a file of about 400 KB replaces the analysis of 1,200 images on every search.
* **Asynchronous drawing:** results from an old search must be ignored when a newer one has started.
* **Similar is a definition:** the engine compares colours and their position, so two different monuments under the same sky can be neighbours.
* **Test the interface with people:** a feature that is obvious to the author may be invisible to a new user.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

<!-- GETTING STARTED -->
## Getting Started

### Prerequisites

* A modern browser
* Python 3, to serve the files
* Node.js 22 or later, only for the tests

### Installation & Running Locally

1. Clone the repository
   ```bash
   git clone https://github.com/belarminooO/image-search-engine.git
   cd image-search-engine
   ```
2. Start the application
   ```bash
   npm start
   ```
3. Run the tests
   ```bash
   npm test
   ```

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

<!-- USAGE -->
## Usage

Open `http://localhost:8000/index.html`. Then:

1. Type a category, such as `eiffel tower` or `taj mahal`, and press the search button.
2. Pick a colour to filter the category, or use it alone.
3. Click a photo to see similar images.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

<!-- CONTACT -->
## Contact

Belarmino Sacate

<img src="https://skillicons.dev/icons?i=linkedin" width="20" alt="LinkedIn"/> [LinkedIn Profile](https://www.linkedin.com/in/belarmino-sacate-1b830037b/)

<img src="https://skillicons.dev/icons?i=gmail" width="20" alt="Email"/> [belarmino.s.bs@gmail.com](mailto:belarmino.s.bs@gmail.com)

Project Link: [https://github.com/belarminooO/image-search-engine](https://github.com/belarminooO/image-search-engine)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

<!-- ACKNOWLEDGMENTS -->
## Acknowledgments

* [ISEL (Instituto Superior de Engenharia de Lisboa)](https://www.isel.pt/)
* [Bootstrap](https://getbootstrap.com/)
* [Chart.js](https://www.chartjs.org/)

<p align="right">(<a href="#readme-top">back to top</a>)</p>
