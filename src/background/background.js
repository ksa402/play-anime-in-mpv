/**
 * Play in MPV: background service worker.
 */

// لكل تبويب: قائمة بالفيديوهات الملتقطة مع الهيدرز الحقيقية التي أرسلها المتصفح
const tabMedia = {};
const KEEP_HEADERS = ['cookie', 'referer', 'origin', 'user-agent'];
const MAX_PER_TAB = 20;

// The browser stops an idle worker after half a minute, which used to forget every captured video.
// Session storage lives in memory only and is cleared when the browser closes.
const restored = chrome.storage.session
  .get('tabMedia')
  .then((saved) => Object.assign(tabMedia, saved.tabMedia));

/** Changes wait for the saved list to be back, and are applied in the order they arrived. */
function update(change) {
  restored.then(() => {
    change();
    chrome.storage.session.set({ tabMedia });
  });
}

function isMediaUrl(url) {
  if (/googleadservices|analytics|doubleclick|facebook/.test(url)) return false;
  if (url.includes('gofile.io/download/')) return true;
  if (/[?&]range=/.test(url)) return false;
  return /\.(m3u8|mpd|mp4|mkv|webm)(\?|$)/i.test(url) || /\/(master|playlist)\.|\/hls\//i.test(url);
}

function store(tabId, url, headers) {
  if (!tabMedia[tabId]) tabMedia[tabId] = [];
  const list = tabMedia[tabId];
  const existing = list.find((m) => m.url === url);
  if (existing) {
    if (headers) existing.headers = headers;
    return;
  }
  list.unshift({ url, headers: headers || {} });
  list.length = Math.min(list.length, MAX_PER_TAB);
  chrome.action.setBadgeText({ tabId, text: '▶' });
  chrome.action.setBadgeBackgroundColor({ tabId, color: '#10b981' });
}

// Seen only after the person turned on "Detect video from the network" (an optional permission):
// the request with its real headers (Cookie / Referer / UA), so MPV can repeat it
function capture(details) {
  {
    const { url, tabId } = details;
    if (tabId < 0) return;

    // جوجل درايف: نحول الجزء إلى رابط الملف الكامل (يتعامل معه yt-dlp)
    const drive = url.match(/driveid=([a-zA-Z0-9_-]+)/);
    if (drive) {
      update(() => store(tabId, `https://drive.google.com/file/d/${drive[1]}/view`, null));
      return;
    }

    if (!isMediaUrl(url)) return;

    const headers = {};
    for (const h of details.requestHeaders || []) {
      if (KEEP_HEADERS.includes(h.name.toLowerCase())) headers[h.name] = h.value;
    }
    update(() => store(tabId, url, headers));
  }
}

function startCapture() {
  if (!chrome.webRequest || chrome.webRequest.onSendHeaders.hasListener(capture)) return;
  chrome.webRequest.onSendHeaders.addListener(capture, { urls: ['<all_urls>'] }, [
    'requestHeaders',
    'extraHeaders',
  ]);
}
startCapture();
chrome.permissions.onAdded.addListener(startCapture);
chrome.permissions.onRemoved.addListener(() => {
  if (!chrome.webRequest) chrome.storage.session.remove('tabMedia');
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'loading' && changeInfo.url) {
    update(() => delete tabMedia[tabId]);
    chrome.action.setBadgeText({ tabId, text: '' });
  }
  if (tab && tab.url && /youtube\.com\/(watch|shorts)|youtu\.be\/|twitch\.tv\//.test(tab.url)) {
    chrome.action.setBadgeText({ tabId, text: '▶' });
    chrome.action.setBadgeBackgroundColor({ tabId, color: '#10b981' });
  }
});

chrome.tabs.onRemoved.addListener((tabId) => update(() => delete tabMedia[tabId]));

chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.type !== 'GET_MEDIA') return false;
  restored.then(() => sendResponse({ mediaList: tabMedia[req.tabId] || [] }));
  return true;
});
