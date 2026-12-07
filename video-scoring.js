const { normalize } = require("./model-utils");


function classifyVideo(title) {
    const text = title.toLowerCase();

    if (/\b(comparison|versus|vs\.?|compared)\b/i.test(text)) {
        return "Comparison";
    }

    if (/\bunboxing\b/i.test(text)) {
        return "Unboxing";
    }

    if (/\b(buying guide|should you buy|worth buying)\b/i.test(text)) {
        return "Buying Guide";
    }

    if (/\b(review|reviews|reviewed|testing|tested|hands-on)\b/i.test(text)) {
        return "Review";
    }

    return "Other";
}


function scoreVideo(video, query, model) {
    const title = video.snippet.title || "";
    const description = video.snippet.description || "";
    const channel = video.snippet.channelTitle || "";

    const normalizedTitle = normalize(title);
    const normalizedDescription = normalize(description);
    const normalizedModel = model ? normalize(model) : "";

    // Example: 27US550-W -> 27US550
    const baseMatch = (model || "").match(/^\d+[a-z]+\d+/i);
    const baseModel = baseMatch ? normalize(baseMatch[0]) : "";

    // Example: 27US550-W and 27US500-W share the 27US prefix.
    const familyMatch = (model || "").match(/^\d+[a-z]+/i);
    const family = familyMatch ? normalize(familyMatch[0]) : "";

    let score = 0;
    let matchType = "Generic / uncertain";
    const scoreBreakdown = [];

    function addScore(points, reason) {
        score += points;
        scoreBreakdown.push(
            `${points > 0 ? "+" : ""}${points}: ${reason}`
        );
    }

    const exactTitle =
        normalizedModel &&
        normalizedTitle.includes(normalizedModel);

    const baseTitle =
        baseModel &&
        normalizedTitle.includes(baseModel);

    const exactDescription =
        normalizedModel &&
        normalizedDescription.includes(normalizedModel);

    const baseDescription =
        baseModel &&
        normalizedDescription.includes(baseModel);

    // Give the strongest applicable model match.
    if (exactTitle) {
        addScore(70, "Exact model found in title");
        matchType = "Exact model in title";
    } else if (baseTitle) {
        addScore(55, "Base model found in title; suffix omitted");
        matchType = "Model match; suffix omitted";
    } else if (exactDescription) {
        addScore(30, "Exact model found in description");
        matchType = "Exact model in description";
    } else if (baseDescription) {
        addScore(22, "Base model found in description; suffix omitted");
        matchType = "Model match in description";
    } else if (family && normalizedTitle.includes(family)) {
        addScore(8, "Possible related model; shared model prefix");
        matchType = "Different model in same family";
    }

    if (/\b(review|reviews|reviewed|test|tested)\b/i.test(title)) {
        addScore(8, "Review or testing keyword in title");
    }

    if (/\bunboxing\b/i.test(title)) {
        addScore(3, "Unboxing keyword in title");
    }


    // Track keywords already handled by explicit scoring.
    const explicitlyScoredWords = new Set();

    // 1. Resolution relevance.
    if (/\b4k\b/i.test(query)) {
        if (/\b4k\b|\buhd\b|\b2160p\b/i.test(title)) {
            addScore(8, "4K resolution match in title");
        } else if (/\b4k\b|\buhd\b|\b2160p\b/i.test(description)) {
            addScore(4, "4K resolution match in description");
        }

        explicitlyScoredWords.add("4k");
    }

    // 2. Product category relevance.
    if (/\bmonitors?\b/i.test(query)) {
        if (/\bmonitors?\b/i.test(title)) {
            addScore(3, "Monitor category match in title");
        } else if (/\bmonitors?\b/i.test(description)) {
            addScore(1, "Monitor category match in description");
        }

        explicitlyScoredWords.add("monitor");
        explicitlyScoredWords.add("monitors");
    }

    // 3. Programming and coding relevance.
    const programmingQuery =
        /\b(programming|coding|programmer|programmers|developer|developers|software engineer|software engineers)\b/i
            .test(query);

    const programmingPattern =
        /\b(programming|coding|programmer|programmers|developer|developers|software engineer|software engineers|software development)\b/i;

    if (programmingQuery) {
        if (programmingPattern.test(title)) {
            addScore(8, "Programming/coding relevance in title");
        } else if (programmingPattern.test(description)) {
            addScore(4, "Programming/coding relevance in description");
        }

        [
            "programming",
            "coding",
            "programmer",
            "programmers",
            "developer",
            "developers",
            "software",
            "engineer",
            "engineers"
        ].forEach(word => explicitlyScoredWords.add(word));
    }


    // Reward comparison and buying-guide content.
    if (/\b(comparison|versus|worth buying|buying guide)\b/i.test(title)) {
        addScore(8, "Comparison or buying-guide keyword in title");
    }

    // Reward query keywords, but don't count the model number twice.

const stopWords = new Set([
    "the",
    "for",
    "and",
    "or",
    "a",
    "an",
    "of",
    "to",
    "in",
    "on",
    "with",
    "is",
    "this",
    "that",
    "best"
]);


const queryWords = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(word => word.length > 2)
    .filter(word => !stopWords.has(word))
    .filter(word => !explicitlyScoredWords.has(word))
    .filter(word =>
        !normalizedModel ||
        !normalizedModel.includes(normalize(word))
    );


    for (const word of new Set(queryWords)) {
        if (title.toLowerCase().includes(word)) {
            addScore(2, `Query keyword "${word}" found in title`);
        } else if (description.toLowerCase().includes(word)) {
            addScore(1, `Query keyword "${word}" found in description`);
        }
    }

    // Penalize likely low-value content.
    if (/\b(shorts|trailer|advertisement|promo)\b/i.test(title)) {
        addScore(-10, "Potentially low-value content keyword in title");
    }

    if (scoreBreakdown.length === 0) {
        scoreBreakdown.push("No strong model or relevance signals found");
    }

    return {
        title,
        channel,
        thumbnail:
            video.snippet.thumbnails?.high?.url ||
            video.snippet.thumbnails?.medium?.url ||
            video.snippet.thumbnails?.default?.url ||
            null,
        videoId: video.id.videoId,
        url: `https://www.youtube.com/watch?v=${video.id.videoId}`,
        score,
        matchType,
        category: classifyVideo(title),
        scoreBreakdown
    };

}
module.exports = { scoreVideo };
