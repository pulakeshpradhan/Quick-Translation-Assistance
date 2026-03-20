// popup.js
document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.sync.get({ 
    targetLanguage: 'Bengali',
    searchUrl: 'https://www.google.com/search?udm=50&aep=11&q='
  }, (items) => {
    document.getElementById('languageSelect').value = items.targetLanguage;
    const searchInput = document.getElementById('searchUrl');
    if (searchInput) searchInput.value = items.searchUrl;
  });
});

document.getElementById('saveBtn').addEventListener('click', () => {
  const selectedLang = document.getElementById('languageSelect').value;
  const searchInput = document.getElementById('searchUrl');
  const searchVal = searchInput ? searchInput.value : 'https://www.google.com/search?udm=50&aep=11&q=';

  chrome.storage.sync.set({ 
    targetLanguage: selectedLang,
    searchUrl: searchVal
  }, () => {
    const status = document.getElementById('status');
    status.classList.add('visible');
    setTimeout(() => { 
      status.classList.remove('visible'); 
      // Close popup shortly after success
      setTimeout(() => window.close(), 600);
    }, 1500);
  });
});
