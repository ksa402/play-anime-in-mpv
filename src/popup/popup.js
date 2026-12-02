/**
 * Play in MPV: toolbar popup logic.
 */

const WORDS = {
  ar: {
    title: 'تشغيل في MPV',
    purpose: 'افتح فيديو الصفحة في مشغل MPV',
    play: 'تشغيل الفيديو',
    playPage: 'إرسال رابط الصفحة',
    manualLabel: 'رابط فيديو مباشر',
    manualPlaceholder: 'https://…/video.m3u8',
    manualPlay: 'تشغيل الرابط',
    invalid: 'الصق رابطاً يبدأ بـ http أو https',
    scanning: 'جارٍ فحص الصفحة…',
    known: 'تم التعرف على الفيديو',
    captured: 'تم التقاط الفيديو من الصفحة',
    player: 'تم العثور على مشغل الفيديو',
    mega: 'تم العثور على فيديو MEGA',
    none: 'شغّل الفيديو ثانية أو الصق الرابط',
    unsupported: 'هذه الصفحة لا يمكن فحصها',
    sent: 'تم الإرسال إلى MPV',
    deep: 'اكتشاف الفيديو من الشبكة (اختياري)',
    deepHint:
      'يطلب إذن قراءة طلبات الشبكة على كل المواقع لالتقاط رابط الفيديو. لا يُرسل شيء إلا إلى MPV على جهازك. فعّله فقط إن لم يُعثر على الفيديو.',
    deepDone: 'أعد تحميل صفحة الفيديو وشغّله ثانية ثم افتح الإضافة.',
  },
  en: {
    title: 'Play in MPV',
    purpose: "Open the page's video in the MPV player",
    play: 'Play video',
    playPage: 'Send page link',
    manualLabel: 'Direct video link',
    manualPlaceholder: 'https://…/video.m3u8',
    manualPlay: 'Play link',
    invalid: 'Paste a link that starts with http or https',
    scanning: 'Checking the page…',
    known: 'Video recognised',
    captured: 'Video captured from the page',
    player: 'Video player found',
    mega: 'MEGA video found',
    none: 'Play the video for a second, or paste its link',
    unsupported: 'This page cannot be checked',
    sent: 'Sent to MPV',
    deep: 'Detect video from the network (optional)',
    deepHint:
      'Asks to read network requests on all sites to catch the video address. Nothing is sent anywhere except to MPV on your computer. Turn it on only if the video is not found.',
    deepDone: 'Reload the video page, play it again, then open the extension.',
  },
  hi: {
    title: 'MPV में चलाएँ',
    purpose: 'पेज के वीडियो को MPV प्लेयर में खोलें',
    play: 'वीडियो चलाएँ',
    playPage: 'पेज का लिंक भेजें',
    manualLabel: 'वीडियो का सीधा लिंक',
    manualPlaceholder: 'https://…/video.m3u8',
    manualPlay: 'लिंक चलाएँ',
    invalid: 'http या https से शुरू होने वाला लिंक पेस्ट करें',
    scanning: 'पेज जाँचा जा रहा है…',
    known: 'वीडियो पहचान लिया गया',
    captured: 'पेज से वीडियो मिल गया',
    player: 'वीडियो प्लेयर मिला',
    mega: 'MEGA वीडियो मिला',
    none: 'वीडियो को एक सेकंड चलाएँ, या उसका लिंक पेस्ट करें',
    unsupported: 'यह पेज जाँचा नहीं जा सकता',
    sent: 'MPV को भेज दिया गया',
    deep: 'नेटवर्क से वीडियो खोजें (वैकल्पिक)',
    deepHint:
      'वीडियो का पता पकड़ने के लिए सभी साइट पर नेटवर्क अनुरोध पढ़ने की अनुमति माँगता है। कुछ भी कहीं नहीं भेजा जाता, सिर्फ़ आपके कंप्यूटर पर MPV को। इसे तभी चालू करें जब वीडियो न मिले।',
    deepDone: 'वीडियो वाला पेज दोबारा लोड करें, वीडियो फिर चलाएँ, फिर एक्सटेंशन खोलें।',
  },
  bn: {
    title: 'MPV-তে চালান',
    purpose: 'পেজের ভিডিও MPV প্লেয়ারে খুলুন',
    play: 'ভিডিও চালান',
    playPage: 'পেজের লিংক পাঠান',
    manualLabel: 'ভিডিওর সরাসরি লিংক',
    manualPlaceholder: 'https://…/video.m3u8',
    manualPlay: 'লিংক চালান',
    invalid: 'http বা https দিয়ে শুরু হওয়া লিংক পেস্ট করুন',
    scanning: 'পেজ যাচাই করা হচ্ছে…',
    known: 'ভিডিও চেনা গেছে',
    captured: 'পেজ থেকে ভিডিও পাওয়া গেছে',
    player: 'ভিডিও প্লেয়ার পাওয়া গেছে',
    mega: 'MEGA ভিডিও পাওয়া গেছে',
    none: 'ভিডিও এক সেকেন্ড চালান, অথবা তার লিংক পেস্ট করুন',
    unsupported: 'এই পেজ যাচাই করা যাচ্ছে না',
    sent: 'MPV-তে পাঠানো হয়েছে',
    deep: 'নেটওয়ার্ক থেকে ভিডিও খুঁজুন (ঐচ্ছিক)',
    deepHint:
      'ভিডিওর ঠিকানা ধরতে সব সাইটে নেটওয়ার্ক অনুরোধ পড়ার অনুমতি চায়। কিছুই কোথাও পাঠানো হয় না, শুধু আপনার কম্পিউটারের MPV-তে যায়। ভিডিও না পাওয়া গেলে তবেই চালু করুন।',
    deepDone: 'ভিডিওর পেজ আবার লোড করুন, ভিডিও আবার চালান, তারপর এক্সটেনশন খুলুন।',
  },
  ur: {
    title: 'MPV میں چلائیں',
    purpose: 'صفحے کی ویڈیو MPV پلیئر میں کھولیں',
    play: 'ویڈیو چلائیں',
    playPage: 'صفحے کا لنک بھیجیں',
    manualLabel: 'ویڈیو کا براہِ راست لنک',
    manualPlaceholder: 'https://…/video.m3u8',
    manualPlay: 'لنک چلائیں',
    invalid: 'http یا https سے شروع ہونے والا لنک پیسٹ کریں',
    scanning: 'صفحہ جانچا جا رہا ہے…',
    known: 'ویڈیو پہچان لی گئی',
    captured: 'صفحے سے ویڈیو مل گئی',
    player: 'ویڈیو پلیئر مل گیا',
    mega: 'MEGA ویڈیو مل گئی',
    none: 'ویڈیو ایک سیکنڈ چلائیں، یا اس کا لنک پیسٹ کریں',
    unsupported: 'یہ صفحہ جانچا نہیں جا سکتا',
    sent: 'MPV کو بھیج دیا گیا',
    deep: 'نیٹ ورک سے ویڈیو تلاش کریں (اختیاری)',
    deepHint:
      'ویڈیو کا پتا پکڑنے کے لیے تمام سائٹس پر نیٹ ورک درخواستیں پڑھنے کی اجازت مانگتا ہے۔ کچھ بھی کہیں نہیں بھیجا جاتا، صرف آپ کے کمپیوٹر پر MPV کو۔ اسے تب ہی چالو کریں جب ویڈیو نہ ملے۔',
    deepDone: 'ویڈیو والا صفحہ دوبارہ لوڈ کریں، ویڈیو پھر چلائیں، پھر ایکسٹینشن کھولیں۔',
  },
};

const KNOWN_SITES = /youtube\.com\/(watch|shorts)|youtu\.be\/|twitch\.tv\//;
const isWebLink = (url) => /^https?:\/\//i.test(url || '');
const isMega = (url) => /^https:\/\/mega(\.co)?\.nz\//i.test(url || '');
const isDirectMedia = (url) =>
  url.includes('gofile.io/download/') ||
  /\.(m3u8|mpd|mp4|mkv|webm)(\?|$)/i.test(url) ||
  /\/(master|playlist)\.|\/hls\//i.test(url);

function b64url(str) {
  const bytes = new TextEncoder().encode(str);
  return btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

document.addEventListener('DOMContentLoaded', async () => {
  const $ = (id) => document.getElementById(id);
  let tab = null;
  let active = null; // { url, headers }
  let stateKey = 'scanning';
  let messageKey = '';

  function render() {
    $('state-text').textContent = UI.t(stateKey);
    $('state').dataset.state = ['known', 'captured', 'player', 'mega', 'sent'].includes(stateKey)
      ? 'on'
      : stateKey === 'none'
        ? 'warn'
        : 'idle';
    $('message').textContent = messageKey ? UI.t(messageKey) : '';
    $('message').dataset.kind = messageKey ? 'error' : '';
    $('url').hidden = !active;
    $('url').textContent = active?.url || '';
    $('url').title = active?.url || '';
    $('play').disabled = !active;
  }

  function setState(key, item = active) {
    stateKey = key;
    active = item;
    render();
  }

  /** The headers the player needs to repeat the browser's request, cookies included. */
  async function buildHeaders(url) {
    const headers = { 'User-Agent': navigator.userAgent };
    try {
      // cookies are readable only after the optional network permission was granted
      let cookies = chrome.cookies ? await chrome.cookies.getAll({ url }) : [];
      if (url.includes('gofile.io')) {
        // gofile keeps the account token on its main domain
        if (chrome.cookies) cookies = [...cookies, ...(await chrome.cookies.getAll({ domain: 'gofile.io' }))];
        headers.Referer = 'https://gofile.io/';
      } else if (isWebLink(tab?.url)) {
        headers.Referer = tab.url;
      }
      const jar = Object.fromEntries(cookies.map((c) => [c.name, c.value]));
      const cookie = Object.entries(jar)
        .map(([name, value]) => `${name}=${value}`)
        .join('; ');
      if (cookie) headers.Cookie = cookie;
    } catch (e) {
      console.error(e);
    }
    return headers;
  }

  /** Headers captured from the real request win; only the missing ones are filled in. */
  async function withMissingHeaders(url, captured = {}) {
    const have = new Set(Object.keys(captured).map((name) => name.toLowerCase()));
    const headers = { ...captured };
    for (const [name, value] of Object.entries(await buildHeaders(url))) {
      if (!have.has(name.toLowerCase())) headers[name] = value;
    }
    return headers;
  }

  async function launch(item) {
    if (!item?.url) return;
    const direct = isDirectMedia(item.url);
    const headers = direct ? await withMissingHeaders(item.url, item.headers) : {};
    const uri = `mpvx://${b64url(JSON.stringify({ url: item.url, ytdl: !direct, headers }))}/`;

    // A link added to the page can be read by that page's own scripts, so a link that carries
    // cookies or tokens is opened by the browser itself instead
    // a MEGA link holds the file's key
    const secret =
      isMega(item.url) || Object.keys(headers).some((name) => /^(cookie|authorization)$/i.test(name));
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
      await chrome.tabs.update(tab.id, { url: uri });
    }
    messageKey = '';
    setState('sent');
    setTimeout(() => window.close(), 900);
  }

  $('play').addEventListener('click', () => launch(active));
  $('play-page').addEventListener('click', () => launch({ url: tab.url }));
  $('manual').addEventListener('submit', (e) => {
    e.preventDefault();
    const url = $('manual-url').value.trim();
    messageKey = isWebLink(url) ? '' : 'invalid';
    render();
    if (!messageKey) launch({ url });
  });
  $('manual-url').addEventListener('input', () => {
    messageKey = '';
    render();
  });

  UI.start(WORDS, render);

  // reading the network on every site is an optional extra: the person turns it on, and can turn it off
  const DEEP = { permissions: ['webRequest', 'cookies'], origins: ['<all_urls>'] };
  $('deep').checked = await chrome.permissions.contains(DEEP);
  $('deep').addEventListener('change', async () => {
    const wanted = $('deep').checked;
    const done = wanted ? await chrome.permissions.request(DEEP) : !(await chrome.permissions.remove(DEEP));
    $('deep').checked = wanted ? done : !done;
    $('deep-note').hidden = !($('deep').checked && wanted);
  });

  [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!isWebLink(tab?.url)) {
    setState('unsupported', null);
    return;
  }
  $('play-page').disabled = false;

  if (KNOWN_SITES.test(tab.url)) {
    $('play-page').hidden = true;
    setState('known', { url: tab.url });
    return;
  }

  // what each frame of the page holds: players sit inside frames, sometimes two deep
  let frames = [];
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id, allFrames: true },
      func: () => {
        // a MEGA file or embed link carries the file's key after the #
        const mega =
          /^https:\/\/mega(\.co)?\.nz\/((embed|file)\/[\w-]{8}#[\w-]{43}|(embed)?#![\w-]{8}![\w-]{43})/;
        const video = document.querySelector('video');
        const src = video && (video.currentSrc || video.src);
        return {
          mega: [location.href, ...Array.from(document.querySelectorAll('iframe'), (f) => f.src)].find((u) =>
            mega.test(u),
          ),
          video: src && !src.startsWith('blob:') ? src : null,
        };
      },
    });
    frames = results.map((r) => r.result).filter(Boolean);
  } catch (e) {
    // the browser does not allow scripts on this page
  }

  // 1. a MEGA player: nothing else on such a page is the video (ads can be)
  const mega = frames.find((frame) => frame.mega);
  if (mega) {
    setState('mega', { url: mega.mega });
    return;
  }

  // 2. what the background worker saw on the network
  const response = await chrome.runtime.sendMessage({ type: 'GET_MEDIA', tabId: tab.id }).catch(() => null);
  if (response?.mediaList?.length) {
    setState('captured', response.mediaList[0]);
    return;
  }

  // 3. a <video> element in any frame of the page
  const found = frames.find((frame) => frame.video);
  if (found) {
    setState('player', { url: found.video });
    return;
  }
  setState('none', null);
});
