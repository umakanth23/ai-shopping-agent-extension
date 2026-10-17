
const test = require("node:test");
const assert = require("node:assert/strict");

const { rankVideos } = require("../video-ranker");

function createVideo(title, description = "") {
    return {
        id: { videoId: title.replace(/\s+/g, "-") },
        snippet: {
            title,
            description,
            channelTitle: "Test Channel"
        }
    };
}

test("Ranks exact model above related and unrelated videos", () => {
    const videos = [
        createVideo("A Day in My Life"),
        createVideo("LG 27US500-W Monitor Review"),
        createVideo("LG 27US550-W Monitor Review")
    ];

    const ranked = rankVideos(
        videos,
        "LG 27US550-W review",
        "27US550-W"
    );

    assert.deepEqual(
        ranked.map(video => video.title),
        [
            "LG 27US550-W Monitor Review",
            "LG 27US500-W Monitor Review",
            "A Day in My Life"
        ]
    );
});

test("Returns an empty array when there are no videos", () => {
    const ranked = rankVideos(
        [],
        "LG 27US550-W review",
        "27US550-W"
    );

    assert.deepEqual(ranked, []);
});

test("Does not mutate the original videos array", () => {
    const videos = [
        createVideo("A Day in My Life"),
        createVideo("LG 27US550-W Monitor Review")
    ];

    const originalTitles = videos.map(video => video.snippet.title);

    rankVideos(videos, "LG 27US550-W review", "27US550-W");

    assert.deepEqual(
        videos.map(video => video.snippet.title),
        originalTitles
    );
});
