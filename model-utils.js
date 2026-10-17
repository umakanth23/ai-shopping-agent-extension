
function normalize(text = "") {
    return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function extractModel(query) {
    const tokens =
        query.match(/[a-z0-9]+(?:-[a-z0-9]+)*/gi) || [];

    const resolutionTokens = new Set([
        "2k", "4k", "5k", "6k", "8k",
        "720p", "1080p", "1440p", "2160p", "4320p"
    ]);

    return tokens.find(token => {
        const normalizedToken = normalize(token);
        const hasLetter = /[a-z]/i.test(token);
        const hasDigit = /\d/.test(token);
        const isLongEnough = normalizedToken.length >= 3;
        const isResolution = resolutionTokens.has(normalizedToken);

        return (
            hasLetter &&
            hasDigit &&
            isLongEnough &&
            !isResolution
        );
    }) || null;
}

module.exports = { normalize, extractModel };
