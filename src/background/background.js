/**
 * Play Anime in MPV: background service worker.
 */

// لكل تبويب: قائمة بالفيديوهات الملتقطة مع الهيدرز الحقيقية التي أرسلها المتصفح
const tabMedia = {};
const KEEP_HEADERS = ['cookie', 'referer', 'origin', 'user-agent', 'authorization'];

function isMediaUrl(url) {
  if (/googleadservices|analytics|doubleclick|facebook/.test(url)) return false;
  if (url.includes('gofile.io/download/')) return true;
  if (/[?&]range=/.test(url)) return false;
  return /\.(m3u8|mpd|mp4|mkv|webm)(\?|$)/i.test(url) ||
         /\/(master|playlist)\.|\/hls\//i.test(url);
}

function store(tabId, url, headers) {
  if (!tabMedia[tabId]) tabMedia[tabId] = [];
  const list = tabMedia[tabId];
  const existing = list.find(m => m.url === url);
  if (existing) {
    if (headers) existing.headers = headers;
    return;
  }
  list.unshift({ url, headers: headers || {} });
  chrome.action.setBadgeText({ tabId, text: '▶' });
  chrome.action.setBadgeBackgroundColor({ tabId, color: '#10b981' });
}

// نلتقط الطلب مع الهيدرز الفعلية (Cookie / Referer / UA) حتى يعيد MPV نفس الطلب بالضبط
chrome.webRequest.onSendHeaders.addListener(
  (details) => {
    const { url, tabId } = details;
    if (tabId < 0) return;

    // جوجل درايف: نحول الجزء إلى رابط الملف الكامل (يتعامل معه yt-dlp)
    const drive = url.match(/driveid=([a-zA-Z0-9_-]+)/);
    if (drive) {
      store(tabId, `https://drive.google.com/file/d/${drive[1]}/view`, null);
      return;
    }

    if (!isMediaUrl(url)) return;

    const headers = {};
    for (const h of details.requestHeaders || []) {
      if (KEEP_HEADERS.includes(h.name.toLowerCase())) headers[h.name] = h.value;
    }
    store(tabId, url, headers);
  },
  { urls: ['<all_urls>'] },
  ['requestHeaders', 'extraHeaders']
);

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'loading' && changeInfo.url) {
    tabMedia[tabId] = [];
    chrome.action.setBadgeText({ tabId, text: '' });
  }
  if (tab && tab.url && /youtube\.com\/(watch|shorts)|youtu\.be\/|twitch\.tv\//.test(tab.url)) {
    chrome.action.setBadgeText({ tabId, text: '▶' });
    chrome.action.setBadgeBackgroundColor({ tabId, color: '#10b981' });
  }
});

chrome.tabs.onRemoved.addListener((tabId) => delete tabMedia[tabId]);

chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.type === 'GET_MEDIA') sendResponse({ mediaList: tabMedia[req.tabId] || [] });
  return true;
});
