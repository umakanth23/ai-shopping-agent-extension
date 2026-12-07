
require("dotenv").config();

const express = require("express");
const { searchYouTube } = require("./youtube-service");
const { extractModel } = require("./model-utils");
const { rankVideos } = require("./video-ranker");

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/api/search", async (req, res) => {
    const query = req.query.q;

    if (!query || typeof query !== "string" || !query.trim()) {
        return res.status(400).json({
            error: "Please provide a search query using ?q=product-name"
        });
    }

    try {
        const videos = await searchYouTube(query.trim());
        const model = extractModel(query);
        const rankedVideos = rankVideos(videos, query, model);

console.log("CATEGORY DEBUG:", rankedVideos[0]?.category);

        return res.json({
            query,
            detectedModel: model,
            totalResults: rankedVideos.length,
            videos: rankedVideos
        });
    } catch (error) {
        console.error(
            "Search API error:",
            error.response?.data || error.message
        );

        return res.status(500).json({
            error: "Unable to search YouTube right now."
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
