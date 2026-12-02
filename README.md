# Tizen Home Launcher

A calm home screen for Samsung TVs (Tizen): a short welcome, a clock, the weather, big tiles for the apps you use,
a row for the rest, your inputs, and always a way back to Samsung's own home screen. Optional: rotating backdrops from
your own Jellyfin server, and a screensaver of them.

> **Looking for something more complete?** [free-my-tv](https://github.com/simbasjungles/free-my-tv) is a mature home
> screen for Google TV, LG and Samsung, with picks, a screensaver, many TVs tested and an active community. This repo
> is a small, single-file-of-logic launcher and a set of notes from one 2024 Tizen 9 TV.

[Español](README.es.md) · [For AI agents](AGENTS.md) · [What we learned on Tizen 9](docs/tizen9-lessons.md)

![The home screen, with example settings](docs/img/home.jpg)

## What it does

- **Welcome** on a cold start only; coming back from an app goes straight to the home screen.
- **Clock and weather** for your city ([Open-Meteo](https://open-meteo.com), free, no key).
- **Tiles**: each app shows the icon the TV has for it (no brand logos are bundled); an app that isn't installed is dimmed.
  Apps are found by the TV's app id, then the store id, then the name.
- **Opening apps that report a false success**: some apps on Tizen 9 say "launched" and nothing opens. The launcher
  checks that it really went to the background and otherwise tries the next way, then remembers what worked.
- **Live TV and HDMI** full screen inside the launcher (Back returns to it), with the public `tv.window` privilege.
- **Samsung Home**: closes the launcher, so Samsung's own home screen is always one press away.
- **Jellyfin backdrops** (optional, read-only): what's new in your library, crossfading every 30 s with a slow zoom.
- **Screensaver**: after 45 s without a key, only the moving backdrops (or a drifting gradient). Your TV's own panel
  protection keeps working.
- **Colour buttons**: red lists the TV's apps with their ids, the last launch attempt and the inputs (to fix an app id);
  yellow shows a colour chart (to tell the TV's colours from a phone camera's); green turns "group mode" on or off.
- English and Spanish.

Only public APIs and public privileges: no partner certificate, nothing native, no changes to the TV's settings.

## Requirements

- A Samsung TV with Tizen (tested on a 2024 model with Tizen 9.0) and its remote.
- A computer on the same network, with Python 3.
- [Apps2Samsung](https://github.com/Apps2Samsung/Apps2Samsung) CLI (or Samsung's Tizen Studio) to sign and install.
- A Samsung account, for the certificate that 2023 and newer TVs require.

## Install, step by step

1. **Developer Mode on the TV.** Open *Apps*, type `1 2 3 4 5` on the remote, turn *Developer mode* on and set
   *Host PC IP* to your computer's address. Restart the TV.
2. **Your settings.** Copy `src/js/config.example.js` to `src/js/config.local.js` and change the city, the language
   and the tiles there. For Jellyfin, see [Configuration](#configuration).
3. **Package it.** `python3 tools/package.py` writes `dist/TizenHomeLauncher-unsigned.wgt` and prints its SHA-256.
4. **Check the TV** (read-only): `apps2samsung-cli tv <TV IP>` shows Developer Mode, the Tizen version and the TV's DUID.
5. **Certificate, once.** `apps2samsung-cli cert --tv <TV IP> --prepare` opens a Samsung sign-in in a browser on
   your computer and makes a certificate for that TV. Keep it: updates must be signed with the same one.
6. **Install.** `apps2samsung-cli install dist/TizenHomeLauncher-unsigned.wgt --tv <TV IP>` signs and installs it.
7. **Open it.** `apps2samsung-cli launch TizHomeLn1.Launcher --tv <TV IP>`, or from the TV's app list.
8. **Check it.** Press the red button: the apps your tiles point to should be in the list. If a tile says "not
   installed", copy the id from that list into your `config.local.js`, package and install again.

To start it when the TV turns on, the TV's own settings may help: *Start Screen Options* → *Autorun Last App*, with
the launcher as the last app (where it is depends on the model). Put it first in the Smart Hub row, and Home then
OK opens it.

### Updating

Package again and run the same `install` command: it updates in place and keeps the launcher's data. Use the same
certificate; a TV refuses an update signed with another, and uninstalling erases the saved data.

### Uninstalling

`apps2samsung-cli uninstall TizHomeLn1.Launcher --tv <TV IP>`, or on the TV: *Apps* → the launcher → *Delete*.

## Configuration

Everything is in `src/js/config.local.js` (a copy of `config.example.js`, never committed):

| Setting | What it does |
| --- | --- |
| `language` | `'en'` or `'es'` |
| `city` | `{name, latitude, longitude}` for the weather |
| `main` | The 5 big tiles: `{name, hint, color, glow, type: 'app', ids, match}` or `{type: 'source', source: 'TV'}` |
| `more` | The row below: apps, `{type: 'source', source: 'HDMI', number: 1}`, `{type: 'home'}`, `{type: 'settings'}` |
| `settingsIds` | Which apps the Settings tile may open (never network pages) |
| `jellyfin` | `{server, user, token}`, or `null` |
| `screensaverAfter`, `backdropEvery` | Seconds |

**Jellyfin.** Make a Jellyfin user without admin rights, unable to delete, with read access to your libraries. Sign
in as that user and take its access token and user id. Put them in `config.local.js`, and allow the server in
`src/config.xml` with an `<access origin="http://<server>:8096" subdomains="false"/>` line. The token ends up inside
the `.wgt` you build, so keep the package to yourself. The launcher only reads: the item list, and the backdrops,
which Jellyfin serves without a token.

![The welcome screen](docs/img/welcome.jpg)

## Privacy

No accounts, no analytics. The launcher talks to Open-Meteo (your city's coordinates) and, if you set one, your own
Jellyfin server. Nothing else leaves the TV.

## License

MIT, see [LICENSE](LICENSE). The Outfit font is under the SIL Open Font License 1.1 (`src/fonts/OFL.txt`).
