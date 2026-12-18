# The itch.io page

What to set and upload for a release. The files are on the GitHub Release; see "Release" in the [README](../README.md).

## Uploads

| File | Kind on itch.io |
|---|---|
| `FAST_…_web.zip` | HTML, "This file will be played in the browser" |
| `FAST_…_windows-x64-setup.exe` | Executable, Windows |
| `FAST_…_windows-x64-portable.exe` | Executable, Windows (optional: runs without installing) |
| `FAST_…_macos-universal.dmg` | Executable, macOS (Intel and Apple silicon) |
| `FAST_…_linux-x86_64.AppImage` | Executable, Linux |
| `FAST_…_linux-amd64.deb` | Executable, Linux (optional: Debian and Ubuntu) |

## Settings

- **Kind of project:** HTML
- **Viewport:** 1280 × 720, with the fullscreen button on and scrollbars off
- **Mobile friendly:** off; the game needs a mouse, a keyboard or a controller
- **Genre:** Card game; tags such as racing, roguelike, deck-building, pixel-art, controller
- **Generative AI:** yes, for code, text and audio; not for graphics

## Text for the page

Browser saves belong to one browser on one computer and go when its site data is cleared. The downloads keep careers in files.

### First start of the downloads

The downloads are not signed, so your system asks before the first start:

- **Windows:** "Windows protected your PC" → **More info** → **Run anyway**.
- **macOS 14 or newer, with Safari 26:** open F.A.S.T. once and dismiss the warning. Then go to **System Settings → Privacy & Security**, scroll down and click **Open Anyway**. If macOS says the app is damaged, run `xattr -dr com.apple.quarantine "/Applications/F.A.S.T..app"` in Terminal.
- **Linux:** allow the AppImage to run (`chmod +x FAST_*.AppImage`), then start it.

### Credits

Music made with Suno. Fonts: Jersey 10 and Jersey 15 by The Soft Type Project Authors (SIL Open Font License). Generative AI helped make the code, the text and the audio.
