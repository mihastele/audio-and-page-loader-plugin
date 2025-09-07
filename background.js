let visited = new Set();
let queue = [];
let isProcessing = false;

console.log('Background script loaded');

// Keep service worker alive
chrome.alarms.create('keepAlive', { delayInMinutes: 0.1, periodInMinutes: 0.1 });
chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === 'keepAlive') {
        console.log('Service worker is alive');
    }
});

function processPage(url, html) {
    if (visited.has(url) || isProcessing) return;
    visited.add(url);
    isProcessing = true;

    // Download HTML
    chrome.downloads.download({
        url: 'data:text/html;charset=utf-8,' + encodeURIComponent(html),
        filename: `page_${visited.size}.html`
    });

    // Parse HTML
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const sanitizedTitle = doc.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();

    // Find and download audio
    const audios = doc.querySelectorAll('audio[src]');
    audios.forEach(audio => {
        const src = new URL(audio.src, url).href;
        const format = src.split('.').pop();
        chrome.downloads.download({
            url: src,
            filename: `${sanitizedTitle}_audio_${Date.now()}.${format}`
        });
    });

    // Find links on same site
    const baseUrl = url.split('/').slice(0, 3).join('/');
    const links = doc.querySelectorAll('a[href]');
    links.forEach(a => {
        try {
            const href = new URL(a.href, url).href;
            if (href.startsWith(baseUrl) && !visited.has(href) && !queue.includes(href)) {
                queue.push(href);
            }
        } catch (e) { }
    });

    // Process next
    isProcessing = false;
    if (queue.length > 0) {
        const nextUrl = queue.shift();
        fetch(nextUrl).then(r => r.text()).then(html => {
            processPage(nextUrl, html);
        }).catch(() => { });
    }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('Received message:', message.type);
    if (message.type === 'downloadBlob') {
        chrome.downloads.download({
            url: message.url,
            filename: message.filename
        });
    }
    if (message.type === 'processPage') {
        processPage(message.url, message.html);
    }
});

chrome.webRequest.onCompleted.addListener(
    (details) => {
        console.log('WebRequest completed:', details.url);
        const contentTypeHeader = details.responseHeaders.find(h => h.name.toLowerCase() === 'content-type');
        if (contentTypeHeader && contentTypeHeader.value.startsWith('audio/')) {
            const format = contentTypeHeader.value.split('/')[1].split(';')[0];
            if (details.tabId && details.tabId !== -1) {
                chrome.tabs.get(details.tabId, (tab) => {
                    if (chrome.runtime.lastError || !tab) {
                        console.error('Error getting tab:', chrome.runtime.lastError);
                        return;
                    }
                    const sanitizedTitle = tab.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
                    chrome.downloads.download({
                        url: details.url,
                        filename: `${sanitizedTitle}_audio_${Date.now()}.${format}`
                    });
                });
            }
        }
    },
    { urls: ['<all_urls>'] },
    ['responseHeaders']
);
