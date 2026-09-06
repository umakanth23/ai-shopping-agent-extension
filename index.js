require("dotenv").config();
const axios = require("axios");

const API_KEY = process.env.YOUTUBE_API_KEY;

async function searchYouTube(query) {
    try {
        const response = await axios.get(
            "https://www.googleapis.com/youtube/v3/search",
            {
                params: {
                    part: "snippet",
                    q: query,
                    type: "video",
                    maxResults: 10,
                    key: API_KEY
                }
            }
        );

        const videos = response.data.items;

        videos.forEach((video, index) => {
            console.log(`${index + 1}. ${video.snippet.title}`);
            console.log(`   Channel: ${video.snippet.channelTitle}`);
            console.log(`   Video ID: ${video.id.videoId}`);
            console.log(
                `   URL: https://www.youtube.com/watch?v=${video.id.videoId}`
            );
            console.log();
        });

    } catch (error) {
        console.error(
            "YouTube API Error:",
            error.response?.data || error.message
        );
    }
}

searchYouTube("LG 27US550-W review"); 