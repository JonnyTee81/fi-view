// Chrome extension background service worker
// Opens dashboard in new tab when extension icon is clicked

chrome.action.onClicked.addListener((tab) => {
  //For development: use localhost with hot reload
  // For production build: use the bundled HTML

  const DEV_MODE = true; // Change to false for production

  if (DEV_MODE) {
    chrome.tabs.create({
      url: 'http://localhost:3000'
    });
  } else {
    chrome.tabs.create({
      url: chrome.runtime.getURL('index.html')
    });
  }
});
