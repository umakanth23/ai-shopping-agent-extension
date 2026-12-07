
const form = document.getElementById("search-form");
const queryInput = document.getElementById("product-query");
const status = document.getElementById("status");
const results = document.getElementById("results");

// Store all videos returned by the API
let allVideos = [];

// Create category filter container dynamically
const filters = document.createElement("div");
filters.className = "category-filters";
results.parentNode.insertBefore(filters, results);

// Available categories
const categories = [
    "All",
    "Review",
    "Unboxing",
    "Comparison",
    "Buying Guide",
    "Other"
];

// Render category filter buttons
function renderFilters() {
    filters.replaceChildren();

    categories.forEach((category) => {
        const button = document.createElement("button");

        button.textContent = category;
        button.className = "filter-button";

        if (category === "All") {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {
            // Update active button
            filters.querySelectorAll("button").forEach((btn) => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            // Filter videos
            const filteredVideos =
                category === "All"
                    ? allVideos
                    : allVideos.filter(
                        video => video.category === category
                    );

            renderVideos(filteredVideos);
        });

        filters.appendChild(button);
    });
}

// Render video cards
function renderVideos(videos) {
    results.replaceChildren();

    if (videos.length === 0) {
        results.textContent = "No videos in this category.";
        return;
    }

    videos.forEach((video) => {
        const card = document.createElement("div");
        card.className = "video";

        // Video thumbnail
        const thumbnail = document.createElement("img");
        thumbnail.className = "video-thumbnail";

        if (video.thumbnail) {
            thumbnail.src = video.thumbnail;
        }

        thumbnail.alt = "Video thumbnail";
        thumbnail.loading = "lazy";

        // Video information
        const details = document.createElement("div");
        details.className = "video-details";

        // Clickable video title
        const link = document.createElement("a");
        link.href = video.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = video.title;

        // Category label
        const category = document.createElement("span");
        category.className = "video-category";
        category.textContent = video.category || "Other";

        // Channel and relevance information
        const meta = document.createElement("div");
        meta.className = "meta";
        meta.textContent =
            `${video.channel} · Score: ${video.score} · ${video.matchType}`;

        details.append(link, category, meta);
        card.append(thumbnail, details);
        results.appendChild(card);
    });
}

// Search form
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const query = queryInput.value.trim();

    if (!query) {
        return;
    }

    status.textContent = "Searching for reviews...";
    results.replaceChildren();
    filters.replaceChildren();
    allVideos = [];

    try {
        const endpoint =
            `http://localhost:3000/api/search?q=${encodeURIComponent(query)}`;

        const response = await fetch(endpoint);

        if (!response.ok) {
            throw new Error(`Request failed (${response.status})`);
        }

        const data = await response.json();

        if (data.videos.length === 0) {
            status.textContent = "No videos found. Try another search.";
            return;
        }

        allVideos = data.videos;

        status.textContent =
            `Found ${data.totalResults} videos for ${data.detectedModel || query}`;

        renderFilters();
        renderVideos(allVideos);

    } catch (error) {
        console.error("Review search failed:", error);
        status.textContent =
            "Unable to fetch reviews. Make sure the backend is running.";
    }
});

// Automatically detect Amazon product
async function detectAmazonProduct() {
    try {
        const [tab] = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        if (!tab?.id || !tab.url?.startsWith("https://www.amazon.")) {
            status.textContent =
                "Open an Amazon product page to detect its title automatically.";
            return;
        }

        chrome.tabs.sendMessage(
            tab.id,
            { type: "GET_PRODUCT_TITLE" },
            (response) => {
                if (chrome.runtime.lastError) {
                    status.textContent =
                        "Couldn't read this page. Refresh Amazon and reopen the extension.";
                    return;
                }

                if (response?.title) {
                    queryInput.value = response.title;
                    status.textContent =
                        "Product detected! Click Find Reviews.";
                } else {
                    status.textContent =
                        "Product title not found. Enter it manually.";
                }
            }
        );
    } catch (error) {
        status.textContent =
            "Couldn't detect the product. You can search manually.";
    }
}

detectAmazonProduct();
