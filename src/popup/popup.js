/**
 * Play Anime in MPV: toolbar popup logic.
 */

document.addEventListener('DOMContentLoaded', async () => {
  const statusBox = document.getElementById('statusBox');
  const statusTitle = document.getElementById('statusTitle');
  const urlPreview = document.getElementById('urlPreview');
  const playBtn = document.getElementById('playBtn');
  const playPageBtn = document.getElementById('playPageBtn');
  const manualUrl = document.getElementById('manualUrl');
  const manualPlayBtn = document.getElementById('manualPlayBtn');

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url) return;

  let captured = [];
  let active = null; // { url, headers }

  const isDirectMedia = (url) =>
    url.includes('gofile.io/download/') ||
    /\.(m3u8|mpd|mp4|mkv|webm)(\?|$)/i.test(url) ||
    /\/(master|playlist)\.|\/hls\//i.test(url);

  function b64url(str) {
    return btoa(unescape(encodeURIComponent(str)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  // بناء الهيدرز المطلوبة لأي رابط (خصوصاً الكوكيز من نطاق الرابط ونطاق gofile)
  async function buildHeaders(url) {
    const headers = { 'User-Agent': navigator.userAgent };
    try {
      // جلب الكوكيز لنطاق الرابط نفسه
      let cookies = await chrome.cookies.getAll({ url });

      // إذا كان الرابط تابعاً لـ gofile نجلب كوكيز gofile.io الرئيسية (accountToken)
      if (url.includes('gofile.io')) {
        const gofileCookies = await chrome.cookies.getAll({ domain: 'gofile.io' });
        cookies = [...cookies, ...gofileCookies];
        headers['Referer'] = 'https://gofile.io/';
      } else {
        try {
          headers['Referer'] = tab.url;
        } catch (e) {}
      }

      // تصفية الكوكيز وتنسيقها
      const cookieMap = {};
      for (const c of cookies) {
        cookieMap[c.name] = c.value;
      }
      const cookieStr = Object.entries(cookieMap)
        .map(([k, v]) => `${k}=${v}`)
        .join('; ');
      if (cookieStr) {
        headers['Cookie'] = cookieStr;
      }
    } catch (e) {
      console.error(e);
    }
    return headers;
  }

  async function launch(item) {
    if (!item || !item.url) return;
    const direct = isDirectMedia(item.url);

    // إذا لم تكن هناك هيدرز كوكيز مجهزة نبنيها الآن
    let finalHeaders = item.headers || {};
    if (direct && (!finalHeaders['Cookie'] || !finalHeaders['cookie'])) {
      const generated = await buildHeaders(item.url);
      finalHeaders = { ...generated, ...finalHeaders };
    }

    const payload = {
      url: item.url,
      ytdl: !direct,
      headers: direct ? finalHeaders : {},
    };
    const uri = `mpvx://${b64url(JSON.stringify(payload))}/`;

    // A link added to the page can be read by that page's own scripts, so a link that carries
    // cookies or tokens is opened by the browser itself instead
    const secret = Object.keys(payload.headers).some((name) => /^(cookie|authorization)$/i.test(name));
    try {
      if (secret) {
        await chrome.tabs.update(tab.id, { url: uri });
      } else {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: (u) => {
            const a = document.createElement('a');
            a.href = u;
            document.body.appendChild(a);
            a.click();
            a.remove();
          },
          args: [uri],
        });
      }
    } catch (e) {
      chrome.tabs.update(tab.id, { url: uri });
    }
    statusTitle.innerHTML = '🚀 <strong>تم الإرسال إلى MPV!</strong>';
    setTimeout(() => window.close(), 900);
  }

  function showFound(title, item) {
    active = item;
    statusBox.className = 'status-card status-found';
    statusTitle.innerHTML = `✅ <strong>${title}</strong>`;
    urlPreview.textContent = item.url;
    playBtn.disabled = false;
  }

  // ---------- اللصق اليدوي ----------
  manualPlayBtn.onclick = async () => {
    const url = manualUrl.value.trim();
    if (!url) {
      alert('الصق رابط الفيديو أولاً');
      return;
    }
    manualPlayBtn.innerHTML = '<span>⏳ جاري الفتح...</span>';

    // بناء الهيدرز الكاملة والكوكيز مباشرة
    const headers = await buildHeaders(url);
    launch({ url, headers });
  };
  manualUrl.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') manualPlayBtn.click();
  });

  playBtn.onclick = () => launch(active);
  playPageBtn.onclick = () => launch({ url: tab.url, headers: {} });

  // ---------- يوتيوب / تويتش ----------
  if (/youtube\.com\/(watch|shorts)|youtu\.be\/|twitch\.tv\//.test(tab.url)) {
    showFound('تم التعرف على الفيديو تلقائياً!', { url: tab.url, headers: {} });
    playPageBtn.style.display = 'none';
    return;
  }

  // ---------- الفيديو الملتقط من الشبكة ----------
  chrome.runtime.sendMessage({ type: 'GET_MEDIA', tabId: tab.id }, async (res) => {
    captured = (res && res.mediaList) || [];
    if (captured.length) {
      showFound('تم التقاط الفيديو من الصفحة!', captured[0]);
      return;
    }

    try {
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id, allFrames: true },
        func: () => {
          const v = document.querySelector('video');
          const src = v && (v.currentSrc || v.src);
          return src && !src.startsWith('blob:') ? src : null;
        },
      });
      const found = results && results.find((r) => r.result);
      if (found) {
        showFound('تم العثور على مشغل الفيديو!', {
          url: found.result,
          headers: await buildHeaders(found.result),
        });
        return;
      }
    } catch (e) {}

    statusBox.className = 'status-card status-not-found';
    statusTitle.innerHTML = '⚠️ <strong>شغّل الفيديو ثانية واحدة أو الصق الرابط</strong>';
    urlPreview.textContent = '';
    playBtn.disabled = true;
  });
});
