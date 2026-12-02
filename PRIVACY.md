# Privacy policy: Play in MPV

Last updated: 2 December 2026

Play in MPV sends the video you are watching to the MPV player installed on your own computer.

## What it reads

- **When you press the toolbar button:** the address of the current page and the address of its video, so they can be passed to MPV.
- **Only if you turn on "Detect video from the network":** the addresses of the media requests the page makes, with the request headers (referer, user agent, cookies) of those requests, and the cookies of the site the video comes from. Turning the option off removes this access.

## Where it goes

Only to the MPV player and the small link helper on **your own computer**, through an `mpvx:` link opened by your browser. The extension has no server and sends nothing to its developer or to any third party. It contains no analytics, advertising or remote code.

For MEGA links, the helper on your computer contacts MEGA to fetch the file, exactly as MEGA's own player would; the file's key stays on your computer.

## What it stores

The videos found on a page are kept in the browser's session memory until the browser closes. Your language choice is stored in the extension's local storage. Nothing else is stored.

## Contact

Questions: open an issue at https://github.com/ksa402/play-anime-in-mpv/issues

This is an independent project.
