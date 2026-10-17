
const test = require("node:test");
const assert = require("node:assert/strict");

const { scoreVideo } = require("../video-scoring");

function createVideo(title, description = "") {
    return {
        id: { videoId: "test-video-123" },
        snippet: {
            title,
            description,
            channelTitle: "Test Channel"
        }
    };
}

test("Exact model in title receives 70 model points", () => {
    const video = createVideo(
        "LG 27US550-W Monitor Review"
    );

    const result = scoreVideo(
        video,
        "LG 27US550-W review",
        "27US550-W"
    );

    assert.equal(result.matchType, "Exact model in title");
    assert.ok(
        result.scoreBreakdown.includes(
            "+70: Exact model found in title"
        )
    );
});

test("Base model match works when suffix is omitted", () => {
    const video = createVideo(
        "LG 27US550 Monitor Review"
    );

    const result = scoreVideo(
        video,
        "LG 27US550-W review",
        "27US550-W"
    );

    assert.equal(
        result.matchType,
        "Model match; suffix omitted"
    );

    assert.ok(
        result.scoreBreakdown.includes(
            "+55: Base model found in title; suffix omitted"
        )
    );
});

test("Related model receives family-match points", () => {
    const video = createVideo(
        "LG 27US500-W Monitor Review"
    );

    const result = scoreVideo(
        video,
        "LG 27US550-W review",
        "27US550-W"
    );

    assert.equal(
        result.matchType,
        "Different model in same family"
    );

    assert.ok(
        result.scoreBreakdown.includes(
            "+8: Possible related model; shared model prefix"
        )
    );
});

test("Review keyword receives 8 bonus points", () => {
    const video = createVideo(
        "LG 27US550-W Review"
    );

    const result = scoreVideo(
        video,
        "LG 27US550-W",
        "27US550-W"
    );

    assert.ok(
        result.scoreBreakdown.includes(
            "+8: Review or testing keyword in title"
        )
    );
});

test("4K monitor query rewards resolution and category relevance", () => {
    const video = createVideo(
        "Generic 4K Monitor",
        "A display for everyday work"
    );

    const result = scoreVideo(
        video,
        "best 4K monitors for programming",
        null
    );

    assert.ok(
        result.scoreBreakdown.includes(
            "+8: 4K resolution match in title"
        )
    );

    assert.ok(
        result.scoreBreakdown.includes(
            "+3: Monitor category match in title"
        )
    );
});

test("Unrelated video has no scoring signals", () => {
    const video = createVideo(
        "A Day in My Life",
        "A personal vlog"
    );

    const result = scoreVideo(
        video,
        "LG 27US550-W review",
        "27US550-W"
    );

    assert.equal(result.score, 0);
    assert.equal(result.matchType, "Generic / uncertain");
    assert.deepEqual(result.scoreBreakdown, [
        "No strong model or relevance signals found"
    ]);
});


test("Exact product match ranks above related and unrelated videos", () => {
    const query = "LG 27US550-W review";
    const model = "27US550-W";

    const videos = [
        createVideo("A Day in My Life"),
        createVideo("LG 27US500-W Monitor Review"),
        createVideo("LG 27US550-W Monitor Review")
    ];

    const rankedVideos = videos
        .map(video => scoreVideo(video, query, model))
        .sort((a, b) => b.score - a.score);

    assert.equal(
        rankedVideos[0].title,
        "LG 27US550-W Monitor Review"
    );

    assert.equal(
        rankedVideos[1].title,
        "LG 27US500-W Monitor Review"
    );

    assert.equal(
        rankedVideos[2].title,
        "A Day in My Life"
    );
});


test("Recognizes long-term usage as a useful review signal", () => {
    const video = createVideo(
        "I Used LG 27US550 for 2 Weeks - Is It Worth It?"
    );

    const result = scoreVideo(
        video,
        "LG 27US550-W review",
        "27US550-W"
    );

    assert.equal(
        result.matchType,
        "Model match; suffix omitted"
    );
});
