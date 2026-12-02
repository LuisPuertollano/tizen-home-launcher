# What we learned on a 2024 Samsung OLED with Tizen 9.0

Notes from building this launcher on one TV (a 2024 Samsung OLED, Tizen 9.0), in December 2026. One TV, one
firmware: check on yours before relying on any of it.

## App ids: the TV's, not the store's

`tizen.application.launch` wants the TV's application id, and Samsung's store numbers (`3201907018807` for
Netflix…) aren't that. On this TV:

| App | TV id |
| --- | --- |
| YouTube | `9Ur5IzDKqV.TizenYouTube` |
| Prime Video | `org.tizen.primevideo` |
| Netflix | `org.tizen.netflix-app` |
| Disney+ | `MCmYXNxgcu.DisneyPlus` |
| Apple TV | `com.samsung.tv.aria-video` |
| Spotify | `rJeHak5zRg.Spotify` |
| Twitch | `Jz7aUrV2Q4.Twitch` |

- Jellyfin installed with a community installer got a new random package id. The official build is
  `AprZAARz4r.Jellyfin`. Match it by name too.
- There is also an `org.tizen.primevideo_companionapp`: don't match Prime Video by a loose name.
- `tizen.application.getAppsInfo()` lists 500+ apps, most of them system services. The visible ones have `show`
  true and an `iconPath`.

## "False success" when opening some apps

- On the first attempts, `launch()` and `launchAppControl()` for Prime Video and Apple TV called the success callback
  and nothing opened. There was no error to catch.
- What worked: after each attempt, wait 2.5 s and count it as opened only if the page went to the background
  (`visibilitychange` or `blur`). Otherwise try the next way:
  - `launch`;
  - `launchAppControl` with `operation/default`, then `operation/view`, then `default` with an empty `PAYLOAD`.
- Remember the way that worked and use it first next time: from then on they opened on the first try.

## Opening the TV's settings

- `com.samsung.tv.coba.setting` opened the general settings, with `com.samsung.tv.quicksetting` as a fallback.
- Other ids with "setting" in them open other pages: one opened the cable/Wi-Fi page. So keep away from ids with
  network, screenratio, btdevicelist, multicontrol, aitech or homesetting.

## "Group mode" doesn't make Back return to the launcher

- `launchAppControl` with `launchMode: "GROUP"` (public, Tizen 2.4+) does open apps in a subgroup. The launcher's own
  log confirmed it for Jellyfin.
- But leaving that app with its own exit ("Do you want to exit?") still landed on Smart Hub. The launcher page was
  then loaded again from scratch: the TV had closed it while the other app was in front.
- Some apps (Prime Video, Apple TV) don't open in group mode at all. Fall back to a normal launch for them, and
  remember it.

## The remote's Home button

- Making Home open this launcher is not possible with public APIs. The methods we found need to get around the TV's
  protections, so we didn't do it.
- What helps instead: *Autorun Last App* in the TV's start screen options, and the launcher first in the Smart Hub
  row (Home, then OK).
- free-my-tv has an optional Home button setting that brings its own app back in a different way (see its docs).

## The screensaver

- `webapis.appcommon.setScreenSaver(SCREEN_SAVER_OFF)` (no privilege needed) reported success every time, called
  every 60 s. Yet the panel's own screensaver (floating dots) came on about 54 s after the picture stopped changing,
  even over a page that kept moving. It is the OLED panel's protection, and it doesn't obey that call.
- Don't call `SCREEN_SAVER_ON` when the page hides: the setting is per app.
- What this launcher does instead: its own screensaver after 45 s, with only moving backdrops, so nothing still stays
  on screen.

## `tizen.power` doesn't exist on TV

- The Power API isn't part of Samsung's TV profile: its page in the TV reference doesn't exist, and on the TV
  `tizen.power` is undefined, even with the `power` privilege in `config.xml`.
- There is no public way to request "screen on" from a TV web app.

## Live TV and HDMI

- `tizen.tvwindow.setSource()` plus `show()` at 100 % (privilege `tv.window`, public) puts Live TV or an HDMI port
  full screen inside the app, and Back returns to the launcher.
- It doesn't switch the TV's own input.

## Colours and photos

- Phone photos of an OLED in a warm room turned dark greys (`#16171f`, `#1b1d26`) bright blue, and pastel tiles
  turned cyan. In person they looked right.
- A colour chart on screen (the yellow button here) next to pure black settles it. Don't "fix" colours from photos.

## Smaller things

- The TV closes a web app when another app comes to the front and loads it again on the way back. Session storage
  doesn't survive that, so use a timestamp in `localStorage` to tell a cold start from a return.
- Fonts: bundle them (`woff2` works on Tizen 9). Google Fonts needs the network at every start.
- Open-Meteo works over https with `timezone=auto`.
