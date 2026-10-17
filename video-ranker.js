
const { scoreVideo } = require("./video-scoring");

function rankVideos(videos, query, model) {
    return videos
        .map(video => scoreVideo(video, query, model))
        .sort((a, b) => b.score - a.score);
}

module.exports = { rankVideos };
