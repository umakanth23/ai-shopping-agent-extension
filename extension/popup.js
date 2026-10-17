
const form = document.getElementById("search-form");
const queryInput = document.getElementById("product-query");
const status = document.getElementById("status");
const results = document.getElementById("results");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const query = queryInput.value.trim();

    if (!query) {
        return;
    }

    status.textContent = "Searching for reviews...";
    results.replaceChildren();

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

        status.textContent =
            `Found ${data.totalResults} videos for ${data.detectedModel || query}`;

        data.videos.forEach((video) => {
            const card = document.createElement("div");
            card.className = "video";

            const link = document.createElement("a");
            link.href = video.url;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = video.title;

            const meta = document.createElement("div");
            meta.className = "meta";
            meta.textContent =
                `${video.channel} · Score: ${video.score} · ${video.matchType}`;

            card.append(link, meta);
            results.appendChild(card);
        });
    } catch (error) {
        console.error("Review search failed:", error);
        status.textContent =
            "Unable to fetch reviews. Make sure the backend is running.";
    }
});
