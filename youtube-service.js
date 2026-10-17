
const axios = require("axios");

const API_KEY = process.env.YOUTUBE_API_KEY;

async function searchYouTube(query) {
    if (!API_KEY) {
        throw new Error("Missing YOUTUBE_API_KEY in your .env file.");
    }

    const response = await axios.get(
        "https://www.googleapis.com/youtube/v3/search",
        {
            params: {
                part: "snippet",
                q: query,
                type: "video",
                maxResults: 15,
                key: API_KEY
            }
        }
    );

    return response.data.items || [];
}

module.exports = { searchYouTube };
