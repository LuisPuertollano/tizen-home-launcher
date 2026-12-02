# For AI agents: installing Tizen Home Launcher on someone's Samsung TV

Read [README.md](README.md) and [docs/tizen9-lessons.md](docs/tizen9-lessons.md) first. The person you help may not be
technical: say what you are about to do on their TV before you do it, in plain words, and let them do the taps on it.

## Limits (always)

- **Only these Apps2Samsung CLI commands touch the TV:** `tv` (read), `installed` (read), `install` (this
  launcher's `.wgt` only), `launch`, and `uninstall` of this launcher (`TizHomeLn1.Launcher`) when the person asks.
  Never `leftovers`, never `update --all`, never another app's `uninstall`, never `tvstore`.
- **Nothing native.** No shell on the TV, no helpers, no changing system preferences, no attempt to reassign the Home
  button or to stop the panel's screensaver. If something needs to get around the TV's protections, it isn't done here.
- **Update, don't uninstall.** Installing again with the same certificate keeps the launcher's data; uninstalling
  erases it. If an update is refused (another certificate), stop and ask the person before uninstalling.
- **Secrets stay out of chat and logs**: the Samsung sign-in is theirs (they type it in their browser), the certificate
  and its password stay on their computer, and a Jellyfin token goes only into `src/js/config.local.js`.
  Never commit that file.
- **Don't change the TV's settings** (picture, sound, network, account). Suggest Autorun Last App; they set it.

## Phases, each with its check

| Phase | What | Check before going on |
| --- | --- | --- |
| 0. Ask | The TV's IP, their city, which apps they use, Jellyfin or not | Answers written down in `config.local.js` |
| 1. Developer Mode | They: Apps → `12345` → Developer mode on, Host PC IP = this computer → restart | `apps2samsung-cli tv <IP>` reports Developer Mode on and the Tizen version |
| 2. Package | `python3 tools/package.py` | It prints `Built … .wgt` and a SHA-256; note the hash |
| 3. Certificate | `apps2samsung-cli cert --tv <IP> --prepare`; they sign in to Samsung in the browser | `apps2samsung-cli cert --tv <IP>` says the TV is covered |
| 4. Install | `apps2samsung-cli install dist/TizenHomeLauncher-unsigned.wgt --tv <IP>` | The command reports success, and `apps2samsung-cli installed --tv <IP>` lists `TizHomeLn1.Launcher` |
| 5. First look | `apps2samsung-cli launch TizHomeLn1.Launcher --tv <IP>` | A photo of the TV from the person: welcome, then the tiles |
| 6. App ids | They press the red button and send a photo | Every tile's app appears in that list; fix `ids` from it, then phases 2 and 4 again |
| 7. Each tile | They open each tile once and press red right after | The last-attempt log says `OPENED` for it; an app that only opened on a later way is fine (it's remembered) |
| 8. Inputs and exits | TV, HDMI, Samsung Home, Settings | Back returns from TV/HDMI; Samsung Home shows Samsung's home; Settings opens the general settings or says to use ⚙ |

Report each phase with its evidence (the command's output, the hash, or what the photo shows) before the next one.

## Reading their photos

- The red screen's first block is the TV screensaver log, then the last launch attempt, then apps related to Prime,
  Apple and Settings, then all visible apps (OK shows system apps too).
- Colours in phone photos of an OLED are often wrong (dark greys turn blue). Ask how it looks in person, or use the
  yellow colour chart, before changing colours.
