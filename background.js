// background.js
chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.get({ studySites: ["progate.com"] }, (res) => {
    if (!res.studySites) chrome.storage.local.set({ studySites: ["progate.com"] });
    });
    });