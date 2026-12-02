## الجديد

- دعم ثلاث لغات جديدة: **البنغالية والهندية والأردية** (النافذة والأزرار داخل الصفحة، والأردية من اليمين لليسار).
- **الإصدار 3.0:** صلاحيات أقل بكثير لتناسب سياسات متجر كروم. لم تعد الإضافة تقرأ طلبات الشبكة في كل المواقع من تلقاء نفسها؛ صارت هذه ميزة اختيارية «اكتشاف الفيديو من الشبكة» تفعلها من النافذة وتطلب إذنك، وتقدر تلغيها.
- الاسم الآن **تشغيل في MPV / Play in MPV**.
- أضفنا [سياسة الخصوصية](https://github.com/ksa402/play-anime-in-mpv/blob/main/PRIVACY.md).
- تشغيل فيديوهات MEGA، بما فيها المشغل المدمج داخل المواقع: المشغّل المحلي يفك التشفير على جهازك أثناء التشغيل.
- إن كنت مثبتاً نسخة سابقة: استبدل مجلدي `extension` و`launcher` معاً ثم أعد تحميل الإضافة.

## What's new

- Three new languages: **Bengali, Hindi and Urdu** (popup and on-page text; Urdu reads right to left).
- **Version 3.0:** far fewer permissions, to fit Chrome Web Store policy. The extension no longer reads network requests on every site by itself; that is now an optional feature, "Detect video from the network", which you turn on in the popup, which asks your permission, and which you can turn off.
- The name is now **Play in MPV**.
- Added a [privacy policy](https://github.com/ksa402/play-anime-in-mpv/blob/main/PRIVACY.md).
- Plays MEGA videos, including players embedded in other sites: the launcher decrypts them on your computer while mpv plays.
- Updating from an earlier version: replace both the `extension` and `launcher` folders, then reload the extension.

## التثبيت (ويندوز)

1. نزّل ملف zip من الأسفل وفك ضغطه في مجلد ثابت.
2. ضع `mpv.exe` في مجلد `mpv` (من [mpv.io](https://mpv.io/installation/))، ومعه `yt-dlp.exe` لليوتيوب.
3. شغّل `launcher\install.bat`.
4. افتح `chrome://extensions` وفعّل **Developer mode** ثم **Load unpacked** واختر مجلد `extension`.

## Install (Windows)

Extract the zip to a folder you will keep, add `mpv.exe` to the `mpv` folder, run `launcher\install.bat`, then load the `extension` folder with **Load unpacked**. See the README for details.

Support: https://buymeacoffee.com/ksa402
