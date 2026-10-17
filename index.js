
require("dotenv").config();

const { searchYouTube } = require("./youtube-service");
const { extractModel } = require("./model-utils");
const { rankVideos } = require("./video-ranker");

async function main() {
    const query =
        process.argv.slice(2).join(" ") || "LG 27US550-W review";

    try {
        const videos = await searchYouTube(query);

        if (videos.length === 0) {
            console.log("No videos found.");
            return;
        }

        const model = extractModel(query);
        const rankedVideos = rankVideos(videos, query, model);

        console.log(`\nSearch query: ${query}`);
        console.log(`Detected model: ${model || "Not detected"}`);
        console.log(`Videos found: ${rankedVideos.length}\n`);

        rankedVideos.forEach((video, index) => {
            console.log(`${index + 1}. ${video.title}`);
            console.log(`   Match: ${video.matchType}`);
            console.log(`   Score: ${video.score}`);
            console.log("   Why this score:");

            video.scoreBreakdown.forEach(reason => {
                console.log(`      - ${reason}`);
            });

            console.log(`   Channel: ${video.channel}`);
            console.log(`   URL: ${video.url}\n`);
        });
    } catch (error) {
        console.error(
            "YouTube search error:",
            error.response?.data || error.message
        );
    }
}

main();
