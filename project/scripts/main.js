const STORAGE_KEYS = {
    favorites: "japanTripFavorites",
    plannedStops: "japanTripPlannedStops"
};

const cityHighlights = [
    {
        id: "tokyo-asakusa",
        city: "Tokyo",
        category: "Culture",
        title: "Asakusa & Senso-ji",
        image: "images/tokyo-sensoji.jpg",
        width: 800,
        height: 411,
        alt: "Approach to Senso-ji temple in Asakusa, Tokyo",
        summary: "Historic temple grounds, bustling market lanes, and classic Tokyo street snacks."
    },
    {
        id: "tokyo-shibuya",
        city: "Tokyo",
        category: "City Life",
        title: "Shibuya & Meiji Jingu",
        image: "images/tokyo-meiji.jpg",
        width: 800,
        height: 411,
        alt: "Quiet wooded path leading to Meiji Jingu shrine in Tokyo",
        summary: "Contrast peaceful forested shrine paths with vibrant city energy just minutes away."
    },
    {
        id: "kyoto-fushimi",
        city: "Kyoto",
        category: "Landmarks",
        title: "Fushimi Inari Taisha",
        image: "images/kyoto-fushimi.jpg",
        width: 800,
        height: 412,
        alt: "Rows of vermilion torii gates along a hillside path in Kyoto",
        summary: "Thousands of vermilion torii gates winding up Mount Inari with forested views."
    },
    {
        id: "kyoto-gion",
        city: "Kyoto",
        category: "Culture",
        title: "Gion & Higashiyama",
        image: "images/kyoto-gion.jpg",
        width: 800,
        height: 412,
        alt: "Traditional wooden streets and lanterns in Kyoto",
        summary: "Preserved wooden architecture, stone lanes, and traditional tea and sweet shops."
    },
    {
        id: "himeji-castle",
        city: "Himeji",
        category: "Landmarks",
        title: "Himeji Castle",
        image: "images/himeji-castle.jpg",
        width: 800,
        height: 411,
        alt: "White plaster walls and tiered roofs of Himeji Castle",
        summary: "Japan's iconic white hilltop castle complex with sweeping views from the upper keep."
    },
    {
        id: "himeji-kokoen",
        city: "Himeji",
        category: "Culture",
        title: "Koko-en Garden",
        image: "images/himeji-kokoen.jpg",
        width: 800,
        height: 412,
        alt: "Walled traditional garden with koi pond and pavilions in Himeji",
        summary: "Nine distinct walled gardens right beside Himeji Castle featuring ponds and teahouses."
    }
];

function getSavedList(key) {
    const raw = localStorage.getItem(key);
    if (!raw) {
        return [];
    }

    try {
        return JSON.parse(raw);
    } catch {
        return [];
    }
}

function saveList(key, items) {
    localStorage.setItem(key, JSON.stringify(items));
}

function setupNavigation() {
    const menuButton = document.querySelector("#menu-button");
    const primaryNav = document.querySelector("#primary-nav");

    if (!menuButton || !primaryNav) {
        return;
    }

    menuButton.addEventListener("click", () => {
        const isOpen = primaryNav.classList.toggle("open");
        menuButton.setAttribute("aria-expanded", String(isOpen));
    });
}

function updateFooterDates() {
    const yearSpan = document.querySelector("#currentyear");
    if (yearSpan) {
        yearSpan.textContent = `${new Date().getFullYear()}`;
    }

    const modifiedPara = document.querySelector("#lastModified");
    if (modifiedPara) {
        modifiedPara.textContent = `Last Modified: ${document.lastModified}`;
    }
}

function createHighlightCardMarkup(item, isFavorite, index = 0) {
    const buttonLabel = isFavorite ? "Saved Spot" : "Save Spot";
    const buttonClass = isFavorite ? "save-btn saved" : "save-btn";
    const loadingAttr = index < 2 ? "" : ' loading="lazy"';

    return `
        <article class="city-card">
            <img src="${item.image}" alt="${item.alt}" width="${item.width}" height="${item.height}"${loadingAttr}>
            <div class="city-card-body">
                <p class="card-meta">${item.city} &bull; ${item.category}</p>
                <h3>${item.title}</h3>
                <p>${item.summary}</p>
                <button type="button" class="${buttonClass}" data-id="${item.id}" aria-pressed="${isFavorite}">
                    ${buttonLabel}
                </button>
            </div>
        </article>
    `;
}

function renderFeaturedCities(container) {
    if (!container) {
        return;
    }

    const cities = ["Tokyo", "Kyoto", "Himeji"];
    const featuredCards = cities.map((cityName) => {
        const match = cityHighlights.find((spot) => spot.city === cityName);
        return `
            <article class="city-card">
                <img src="${match.image}" alt="${match.alt}" width="${match.width}" height="${match.height}">
                <div class="city-card-body">
                    <h3>${cityName}</h3>
                    <p>${match.summary}</p>
                    <a href="cities.html" class="card-link">Explore ${cityName}</a>
                </div>
            </article>
        `;
    });

    container.innerHTML = featuredCards.join("");
}

function renderHighlights(container, filterCity = "All") {
    if (!container) {
        return;
    }

    const favorites = getSavedList(STORAGE_KEYS.favorites);
    const filtered = filterCity === "All"
        ? cityHighlights
        : cityHighlights.filter((spot) => spot.city === filterCity);

    if (filtered.length === 0) {
        container.innerHTML = `<p class="empty-message">No highlights found for ${filterCity}.</p>`;
        return;
    }

    container.innerHTML = filtered
        .map((spot, index) => createHighlightCardMarkup(spot, favorites.includes(spot.id), index))
        .join("");

    attachFavoriteListeners(container, filterCity);
}

function attachFavoriteListeners(container, activeFilter) {
    const buttons = container.querySelectorAll(".save-btn");
    buttons.forEach((button) => {
        button.addEventListener("click", () => {
            const spotId = button.dataset.id;
            const currentFavorites = getSavedList(STORAGE_KEYS.favorites);
            const alreadySaved = currentFavorites.includes(spotId);

            if (alreadySaved) {
                const remaining = currentFavorites.filter((id) => id !== spotId);
                saveList(STORAGE_KEYS.favorites, remaining);
            } else {
                currentFavorites.push(spotId);
                saveList(STORAGE_KEYS.favorites, currentFavorites);
            }

            renderHighlights(container, activeFilter);
        });
    });
}

function setupFilterButtons(container) {
    const filterButtons = document.querySelectorAll("[data-city-filter]");
    if (!container || filterButtons.length === 0) {
        return;
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const selectedCity = btn.dataset.cityFilter;

            filterButtons.forEach((otherBtn) => {
                otherBtn.classList.remove("active");
            });
            btn.classList.add("active");

            renderHighlights(container, selectedCity);
        });
    });
}

function renderSavedPlan(listElement) {
    if (!listElement) {
        return;
    }

    const stops = getSavedList(STORAGE_KEYS.plannedStops);
    if (stops.length === 0) {
        listElement.innerHTML = `<li>No custom stops saved yet. Add one using the form above.</li>`;
        return;
    }

    listElement.innerHTML = stops
        .map((stop) => `<li><strong>${stop.city}</strong> &mdash; ${stop.place} (${stop.notes})</li>`)
        .join("");
}

function setupPlannerForm() {
    const form = document.querySelector("#planner-form");
    const savedList = document.querySelector("#saved-stops-list");

    if (!form || !savedList) {
        return;
    }

    renderSavedPlan(savedList);

    form.addEventListener("submit", (event) => {
        const cityInput = document.querySelector("#planner-city");
        const placeInput = document.querySelector("#planner-place");
        const notesInput = document.querySelector("#planner-notes");

        const newStop = {
            city: cityInput.value,
            place: placeInput.value.trim(),
            notes: notesInput.value.trim() || "Must-see stop"
        };

        const existingStops = getSavedList(STORAGE_KEYS.plannedStops);
        existingStops.push(newStop);
        saveList(STORAGE_KEYS.plannedStops, existingStops);
    });
}

function initApp() {
    setupNavigation();
    updateFooterDates();

    const featuredContainer = document.querySelector("#featured-cities");
    if (featuredContainer) {
        renderFeaturedCities(featuredContainer);
    }

    const highlightsContainer = document.querySelector("#highlights-list");
    if (highlightsContainer) {
        renderHighlights(highlightsContainer, "All");
        setupFilterButtons(highlightsContainer);
    }

    setupPlannerForm();
}

document.addEventListener("DOMContentLoaded", initApp);