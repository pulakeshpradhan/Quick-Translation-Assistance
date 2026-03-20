// background.js

// Initialize default settings on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.set({
    targetLanguage: 'Bengali',
    searchUrl: 'https://www.google.com/search?udm=50&aep=11&q='
  });
});

// Generic search listener for future use cases
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "search_translate" && request.query) {
    chrome.storage.sync.get({
      targetLanguage: 'Bengali',
      searchUrl: 'https://www.google.com/search?udm=50&aep=11&q='
    }, (items) => {
      const fullPrompt = `Translate this into ${items.targetLanguage} using native character script: "${request.query}"`;
      const encoded = encodeURIComponent(fullPrompt);
      const url = `${items.searchUrl}${encoded}`;
      chrome.tabs.create({ url: url });
    });
  }
});