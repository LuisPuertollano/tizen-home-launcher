/*
 * Settings for the home screen. Copy this file to config.local.js (git-ignored) and change it there: config.local.js
 * is loaded after this one and replaces any field it sets. Everything here is an example.
 */
window.CONFIG = {
  // 'en' or 'es'
  language: 'en',

  // Your city, for the weather (Open-Meteo, free, no key). Decimal degrees.
  city: { name: 'Your city', latitude: 51.5072, longitude: -0.1276 },

  // Optional: your own Jellyfin server, for rotating backdrops of what's new in your library.
  // Use a Jellyfin user without admin rights that can't delete anything, and keep config.local.js private:
  // the token ends up inside the .wgt you build.
  // jellyfin: { server: 'http://jellyfin.local:8096', user: '<user id>', token: '<access token>' },
  jellyfin: null,

  // The big tiles (5). type 'app': ids are tried first (the TV's app id, then the store id), then the name pattern.
  // type 'source': Live TV ('TV') or an HDMI port, shown full screen inside this app (Back returns here).
  main: [
    { name: 'Jellyfin', hint: 'Your films and shows', color: '#6e6390', glow: '#b3a6d9', type: 'app', ids: [], match: 'jellyfin' },
    { name: 'YouTube', hint: 'Videos', color: '#9a6470', glow: '#e0a7b2', type: 'app', ids: ['9Ur5IzDKqV.TizenYouTube', '111299001912'], match: '^youtube$' },
    { name: 'Prime Video', hint: 'Films and shows', color: '#567a8c', glow: '#9fc4d6', type: 'app', ids: ['org.tizen.primevideo', '3201910019365'], match: '^(amazon )?prime video$' },
    { name: 'TV', hint: 'Live channels', color: '#6f8a72', glow: '#acc9ae', type: 'source', source: 'TV' },
    { name: 'Netflix', hint: 'Films and shows', color: '#8e7458', glow: '#d6bb98', type: 'app', ids: ['org.tizen.netflix-app', '3201907018807'], match: 'netflix' }
  ],

  // The row below. 'home' leaves to Samsung's own home screen; 'settings' opens the TV's settings where allowed.
  more: [
    { name: 'Disney+', type: 'app', ids: ['MCmYXNxgcu.DisneyPlus', '3201901017640'], match: 'disney' },
    { name: 'Apple TV', type: 'app', ids: ['com.samsung.tv.aria-video', '3201807016597'], match: 'apple tv' },
    { name: 'Spotify', type: 'app', ids: ['rJeHak5zRg.Spotify', '3201606009684'], match: 'spotify' },
    { name: 'Twitch', type: 'app', ids: ['Jz7aUrV2Q4.Twitch', '3202203026841'], match: 'twitch' },
    { name: 'HDMI 1', label: 'PC', type: 'source', source: 'HDMI', number: 1 },
    { name: 'HDMI 2', label: 'console', type: 'source', source: 'HDMI', number: 2 },
    { name: 'Samsung Home', type: 'home' },
    { name: 'Settings', type: 'settings' }
  ],

  // The TV's settings app on a 2024 Tizen 9 set, with the quick menu as a fallback (see docs/tizen9-lessons.md).
  settingsIds: ['com.samsung.tv.coba.setting', 'com.samsung.tv.quicksetting'],

  // Seconds without a key press before this app's own screensaver (backdrops only). The panel's own protection
  // still runs; showing only moving pictures early helps.
  screensaverAfter: 45,
  // Seconds between backdrops.
  backdropEvery: 30
};
