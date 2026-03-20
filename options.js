// options.js
document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.sync.get({ 
    targetLanguage: 'Bengali',
    searchUrl: 'https://www.google.com/search?udm=50&aep=11&q='
  }, (items) => {
    document.getElementById('languageSelect').value = items.targetLanguage;
    document.getElementById('searchUrl').value = items.searchUrl;
  });
});

document.getElementById('save').addEventListener('click', () => {
  const selectedLang = document.getElementById('languageSelect').value;
  const searchUrlVal = document.getElementById('searchUrl').value;
  chrome.storage.sync.set({ 
    targetLanguage: selectedLang,
    searchUrl: searchUrlVal || 'https://www.google.com/search?udm=50&aep=11&q='
  }, () => {
    const status = document.getElementById('status');
    status.className = 'show';
    setTimeout(() => { 
      status.className = ''; 
    }, 2000);
  });
});
