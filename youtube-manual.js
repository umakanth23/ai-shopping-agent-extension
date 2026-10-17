require("dotenv").config();

const https = require("https");

const params = new URLSearchParams({
    part: "snippet",
    q: "LG 27US550-W review",
    type: "video",
    maxResults: "10",
    key: process.env.YOUTUBE_API_KEY
});

const url = `https://www.googleapis.com/youtube/v3/search?${params}`;

https.get(url, (res) => {
    console.log("HTTP Status:", res.statusCode);

    let data = "";

    res.on("data", (chunk) => {
        data += chunk;
    });

    res.on("end", () => {
        console.log("Response:");
        console.log(data);
    });

}).on("error", (error) => {
    console.error("Request failed:");
    console.error(error);
});