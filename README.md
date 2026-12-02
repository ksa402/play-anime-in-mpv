<div align="center">

<img src="src/icons/icon128.png" width="96" alt="">

# Play in MPV

Send the video you are watching in Chrome to the [mpv](https://mpv.io) player, with Anime4K upscaling.

[![Download](https://img.shields.io/badge/Download-Latest%20release-6f42c1?logo=github)](https://github.com/ksa402/play-anime-in-mpv/releases/latest)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-Support-FFDD00?logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/ksa402)

</div>

> **بالعربية:** إضافة ترسل الفيديو الذي تشاهده في المتصفح إلى مشغل mpv مع شيدرز Anime4K. للويندوز.

## Features

- One shared design in Arabic and English, light or dark with your system
- Finds the video on the page (HLS, DASH, MP4, MKV, WebM); the optional network detection catches streams the page does not show
- YouTube and Twitch pages are recognised directly
- Plays MEGA files and embedded MEGA players: the launcher decrypts them on your computer while mpv plays,
  without saving them to disk
- Paste a link by hand
- Hands mpv the same request the browser made (referer, user agent and, with the optional permission, cookies)
- Ready-made mpv settings and Anime4K shortcuts

## Install (Windows)

1. Download the zip from the [latest release](https://github.com/ksa402/play-anime-in-mpv/releases/latest) and extract it to a folder you will keep.
2. Get [mpv](https://mpv.io/installation/) and put `mpv.exe` in the `mpv` folder (or keep it on your `PATH`).
   For YouTube and Twitch, put [yt-dlp](https://github.com/yt-dlp/yt-dlp/releases) next to it.
3. Optional: download the [Anime4K shaders](https://github.com/bloc97/Anime4K/releases) into `mpv/portable_config/shaders`.
4. Run `launcher/install.bat` to register the `mpvx:` link type. No administrator rights needed.
5. Open `chrome://extensions`, turn on **Developer mode**, press **Load unpacked** and choose the `extension` folder
   (`src` if you cloned the repository).

To remove the link type, run `launcher/uninstall.bat`.

## Shortcuts in mpv

| Key | Action |
| --- | --- |
| `Ctrl` + `1` to `6` | Anime4K modes |
| `Ctrl` + `0` | Turn shaders off |
| `←` `→` | Seek 5 seconds |
| `↑` `↓` | Volume |

## Permissions and privacy

The extension asks for very little when you install it, and asks for more only if you choose a feature that needs it.

| Access | When | Why |
| --- | --- | --- |
| `activeTab`, `scripting` | when you press the toolbar button | Reads the video on the page you are looking at, and opens the link |
| `storage` | always | Keeps the videos found on a page until the browser closes, and your language |
| `webRequest`, `cookies`, all sites | **optional**, only if you turn on "Detect video from the network" | Finds a video address that the page does not show, and gives mpv the same request headers and cookies so it can open the same stream |

Turn the option off in the popup and the extra access is removed. See the [privacy policy](PRIVACY.md).

- Cookies and tokens go only to mpv on your computer. Links that carry them are not placed inside the web page.
- The launcher accepts only `http` and `https` addresses, and its log never records cookies.
- For a MEGA link only the file's public id is sent to MEGA; its key stays on your computer. The decrypted
  video is offered to mpv on `127.0.0.1` under a random address, and only while mpv is open.
- MEGA limits how much a visitor can download; when the limit is reached the launcher says so.
- Any web page can try to open an `mpvx:` link. Chrome asks first; do not tick "always allow" for sites you do not trust.

## Project structure

```text
src/                 # the extension
launcher/            # Windows handler for mpvx: links
mpv/portable_config/ # mpv settings and shortcuts
tools/package.py     # builds the release zip
```

## Credits

[mpv](https://mpv.io), [yt-dlp](https://github.com/yt-dlp/yt-dlp) and [Anime4K](https://github.com/bloc97/Anime4K)
by bloc97 are separate projects, downloaded from their own pages. The shader shortcuts follow Anime4K's
recommended setup.

## Support

If this saves you time, you can [buy me a coffee](https://buymeacoffee.com/ksa402).
