# Lazy Site Downloader

A Chrome extension that crawls the current site, downloads HTML content as text, and downloads any audio files loaded via network requests.

## Installation

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" in the top right.
3. Click "Load unpacked" and select the folder containing this extension (the folder with `manifest.json`).
4. The extension is now installed.

## Usage

- Navigate to a website.
- Click the extension icon and click "Start" to begin downloading.
- The extension will download the HTML of the current page and any linked pages on the same site, as well as audio files found in the HTML or loaded via requests.

## Features

- Downloads HTML as text files.
- Downloads audio files in their original formats.
- Crawls links within the same site.
- Automatic download of audio loaded via network requests.

## Permissions

- `activeTab`: To access the current tab.
- `downloads`: To download files.
- `webRequest`: To monitor network requests for audio.
- `storage`: For storing visited URLs.
- `scripting`: To inject content scripts.
- `host_permissions`: `<all_urls>` for fetching and downloading from any site.
# audio-and-page-loader-plugin
