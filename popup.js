document.getElementById('start').addEventListener('click', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        chrome.tabs.sendMessage(tabs[0].id, { type: 'startDownload' }, (response) => {
            if (chrome.runtime.lastError) {
                console.error('Error sending to content script:', chrome.runtime.lastError);
            }
        });
    });
});
