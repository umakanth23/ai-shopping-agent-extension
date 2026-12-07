
function getAmazonProductTitle() {
    const titleElement =
        document.querySelector("#productTitle") ||
        document.querySelector("h1 span");

    return titleElement?.textContent?.trim() || "";
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "GET_PRODUCT_TITLE") {
        sendResponse({
            title: getAmazonProductTitle()
        });
    }
});
