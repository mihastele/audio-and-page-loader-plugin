chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'startDownload') {
        chrome.runtime.sendMessage({
            type: 'processPage',
            html: document.documentElement.outerHTML,
            url: window.location.href
        }, (response) => {
            if (chrome.runtime.lastError) {
                console.error('Error sending processPage:', chrome.runtime.lastError);
            }
        });
        processBlobElements();
    }
});

// Function to find and process blob URLs
function processBlobElements() {
    const elements = document.querySelectorAll('*'); // Find all elements
    const sanitizedTitle = document.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();

    elements.forEach(element => {
        // Check for blob URLs in src, href, or background-image styles
        let blobUrl;
        if (element.src && typeof element.src === 'string' && element.src.indexOf('blob:') === 0) {
            blobUrl = element.src;
        } else if (element.href && typeof element.href === 'string' && element.href.indexOf('blob:') === 0) {
            blobUrl = element.href;
        } else if (element.style.backgroundImage && element.style.backgroundImage.includes('blob:')) {
            const match = element.style.backgroundImage.match(/url\(['"]?(blob:[^'"]+)['"]?\)/);
            if (match) {
                blobUrl = match[1];
            }
        }

        if (blobUrl) {
            // Assuming it's audio, download it
            fetch(blobUrl).then(response => response.blob()).then(blob => {
                const url = URL.createObjectURL(blob);
                const type = blob.type.split('/')[1] || 'webm';
                chrome.runtime.sendMessage({
                    type: 'downloadBlob',
                    url: url,
                    filename: `${sanitizedTitle}_blob_audio.${type}`
                }, (response) => {
                    if (chrome.runtime.lastError) {
                        console.error('Error sending downloadBlob:', chrome.runtime.lastError);
                    }
                });
            });
        }
    });
}
