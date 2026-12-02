/*
 * A home screen for Samsung Tizen TVs: a short welcome, a clock, the weather, big tiles for the apps you use and a row
 * for the rest, your inputs and a way back to Samsung's own home. Works on the TV (window.tizen) and, for a preview,
 * in a desktop browser (actions are simulated there).
 */
(function () {
  'use strict';
  var TIZEN = typeof window.tizen !== 'undefined';
  var $ = function (id) { return document.getElementById(id); };
  var CONFIG = window.CONFIG || {};
  var LANG = CONFIG.language === 'es' ? 'es' : 'en';

  // MARK: - Text

  var TEXT = {
    en: {
      welcome: 'Welcome home', morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening',
      weatherLoading: 'Loading the weather', max: 'max.', min: 'min.',
      notInstalled: 'Not installed on this TV', switchInput: 'Switch to this input', samsungHome: "Opens Samsung's own home screen",
      settingsHint: "The TV's settings (or the ⚙ button on the remote)", openApp: 'Open the app',
      opening: 'Opening {name}…', tryingAnother: 'Trying another way to open {name}…', notOpened: "{name} didn't open (tried {n} ways)",
      nothingConnected: 'Nothing is connected to {name}', cantShow: "Couldn't show {name}: {error}", cantSwitch: "Couldn't switch to {name}: {error}",
      cantReadInputs: "Couldn't read the inputs: {error}", cantReadApps: "Couldn't read the apps: {error}",
      pressHome: 'Press the Home button on the remote', simulated: ' (simulated)',
      settingsGear: 'Settings: use the ⚙ button on the remote', settingsOpening: 'Opening Settings… (if they don\'t open: the ⚙ button)',
      settingsFailed: "Couldn't open them. Settings: use the ⚙ button on the remote",
      recentlyAdded: 'Recently added: ', groupOn: 'Back from an app: comes back here (group mode)', groupOff: 'Back from an app: the TV decides',
      chartTitle: 'Colour chart · take a photo · yellow or Back closes',
      diagVisible: 'Visible apps ({n} of {all})', diagAll: 'All apps ({n} of {all})',
      diagKeys: '▲▼ scroll · OK {what} · red or Back closes', diagShowAll: 'also show system apps', diagShowVisible: 'only visible ones',
      diagInputs: 'Connected inputs: ', diagRelated: 'Related to Prime, Apple and Settings:', diagHidden: ' (hidden)',
      diagSaver: "The TV's screensaver (hold):", diagNone: '  (nothing yet)',
      lastTry: 'Last attempt: {name} ({time}) · back here with Back: {group}', yes: 'yes (green turns it off)', no: 'no (green turns it on)',
      opened: 'OPENED (used first next time)', saidOk: 'said success but nothing opened', error: 'error: {e}', noneOpened: '→ no way opened it',
      noGroup: '   (it doesn\'t open in group mode: from now on without it)',
      weather: ['Clear', 'Mostly clear', 'Partly cloudy', 'Cloudy', 'Fog', 'Drizzle', 'Rain', 'Snow', 'Showers', 'Snow showers', 'Thunderstorm']
    },
    es: {
      welcome: 'Bienvenidos a casa', morning: 'Buenos días', afternoon: 'Buenas tardes', evening: 'Buenas noches',
      weatherLoading: 'Cargando el tiempo', max: 'máx.', min: 'mín.',
      notInstalled: 'No está instalada en la tele', switchInput: 'Cambiar a esta entrada', samsungHome: 'Abre el menú normal de Samsung',
      settingsHint: 'Ajustes de la tele (o el botón ⚙ del mando)', openApp: 'Abrir la app',
      opening: 'Abriendo {name}…', tryingAnother: 'Probando otra forma de abrir {name}…', notOpened: 'No se abrió {name} (probadas {n} formas)',
      nothingConnected: '{name} no tiene nada conectado', cantShow: 'No pude mostrar {name}: {error}', cantSwitch: 'No pude cambiar a {name}: {error}',
      cantReadInputs: 'No pude leer las entradas: {error}', cantReadApps: 'No pude leer las apps: {error}',
      pressHome: 'Pulsa el botón de inicio del mando', simulated: ' (simulado)',
      settingsGear: 'Ajustes: usa el botón ⚙ del mando', settingsOpening: 'Abriendo Ajustes… (si no se abren: botón ⚙ del mando)',
      settingsFailed: 'No se pudieron abrir. Ajustes: usa el botón ⚙ del mando',
      recentlyAdded: 'Recién añadido: ', groupOn: 'Volver desde una app: vuelve aquí (modo grupo)', groupOff: 'Volver desde una app: lo decide la tele',
      chartTitle: 'Carta de color · haz una foto · amarillo o Volver para cerrar',
      diagVisible: 'Apps visibles ({n} de {all})', diagAll: 'Todas las apps ({n} de {all})',
      diagKeys: '▲▼ bajar/subir · OK {what} · rojo o Volver cierra', diagShowAll: 'ver también las de sistema', diagShowVisible: 'solo visibles',
      diagInputs: 'Entradas conectadas: ', diagRelated: 'Relacionadas con Prime, Apple y Ajustes:', diagHidden: ' (oculta)',
      diagSaver: 'Salvapantallas de la tele (bloqueo):', diagNone: '  (sin datos)',
      lastTry: 'Último intento: {name} ({time}) · volver aquí con Back: {group}', yes: 'sí (verde para quitar)', no: 'no (verde para poner)',
      opened: 'ABRIÓ (se usará la primera la próxima vez)', saidOk: 'dijo éxito pero no se abrió', error: 'error: {e}', noneOpened: '→ ninguna forma la abrió',
      noGroup: '   (en grupo no abre: desde ahora se abre sin grupo)',
      weather: ['Despejado', 'Casi despejado', 'Algo nublado', 'Muy nublado', 'Niebla', 'Llovizna', 'Lluvia', 'Nieve', 'Chubascos', 'Chubascos de nieve', 'Tormenta']
    }
  };
  function t(key, values) {
    var s = TEXT[LANG][key] || TEXT.en[key] || key;
    for (var v in values || {}) if (values.hasOwnProperty(v)) s = s.split('{' + v + '}').join(values[v]);
    return s;
  }

  // MARK: - Tiles (from the config)

  function tile(c) {
    return { n: c.name, h: c.hint || '', c: c.color || '#555', g: c.glow || '#8f8aa8', type: c.type, label: c.label || '',
      ids: c.ids || [], match: c.match ? new RegExp(c.match, 'i') : null, source: c.source, number: c.number };
  }
  var MAIN = (CONFIG.main || []).map(tile);
  var MORE = (CONFIG.more || []).map(tile);
  var SETTINGS_IDS = CONFIG.settingsIds || [];
  // Never open these as "Settings": on a 2024 set one of them opened the cable/Wi-Fi page.
  var NOT_SETTINGS = /network|net-|wifi|wlan|ethernet|cable|bluetooth|btdevice|screenratio|multicontrol|aitech|homesetting/i;
  var KEY = { LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40, ENTER: 13, BACK: 10009, RED: 403, GREEN: 404, YELLOW: 405, ESC: 27 };
  var r = 0, k = 0, installed = [], inVideo = false;

  /* Generic glyphs only: each app shows the icon the TV itself has for it, and its initial when there is none. */
  var GLYPH = {
    source: 'M3 5h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2v9h16V7zm4 13h8v2H8z',
    home: 'M12 3 2 11h3v9h5v-6h4v6h5v-9h3z',
    settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm9 4-2.1-.7-.4-1 1-2-1.8-1.8-2 1-1-.4L14 3h-4l-.7 2.1-1 .4-2-1L4.5 6.3l1 2-.4 1L3 10v4l2.1.7.4 1-1 2 1.8 1.8 2-1 1 .4L10 21h4l.7-2.1 1-.4 2 1 1.8-1.8-1-2 .4-1L21 14z'
  };
  function glyph(a) {
    var p = GLYPH[a.type];
    if (p) return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + p + '"/></svg>';
    return '<b class="initial">' + (a.n || '?').charAt(0) + '</b>';
  }
  function icon(a) { return a.icon ? '<img src="' + a.icon + '" alt="" data-k="' + a.n + '">' : glyph(a); }

  // MARK: - Installed apps

  function findApp(a) {
    if (a.type !== 'app') return;
    var info = null, i, j;
    for (i = 0; i < a.ids.length && !info; i++) {
      for (j = 0; j < installed.length; j++) {
        var x = installed[j];
        if (x.id === a.ids[i] || x.packageId === a.ids[i] || x.id.indexOf(a.ids[i] + '.') === 0) { info = x; break; }
      }
    }
    // By name too: installers can give an app a new id (a sideloaded Jellyfin, for one).
    if (!info && a.match) for (j = 0; j < installed.length; j++) if (a.match.test(installed[j].name || '')) { info = installed[j]; break; }
    if (info) { a.appId = info.id; a.icon = info.iconPath || ''; a.missing = false; }
    else { a.appId = a.ids[0] || null; a.missing = TIZEN; }
  }
  function loadApps(done) {
    if (!TIZEN) { done(); return; }
    try {
      tizen.application.getAppsInfo(function (list) {
        installed = list || [];
        MAIN.concat(MORE).forEach(findApp);
        done();
      }, function (e) { toast(t('cantReadApps', { error: e.message })); done(); });
    } catch (e) { toast(t('cantReadApps', { error: e.message })); done(); }
  }

  // MARK: - Drawing

  function drawTiles() {
    $('dock').innerHTML = MAIN.map(function (a, i) {
      return '<div class="tile' + (a.missing ? ' missing' : '') + '" data-r="0" data-k="' + i + '" style="--c:' + a.c + '">' + icon(a) + '<span>' + a.n + '</span></div>';
    }).join('');
    $('row2').innerHTML = MORE.map(function (a, i) {
      return '<div class="chip' + (a.missing ? ' missing' : '') + '" data-r="1" data-k="' + i + '">' + icon(a) + a.n + (a.label ? ' <i>' + a.label + '</i>' : '') + '</div>';
    }).join('');
    // An app icon that doesn't load falls back to the initial.
    Array.prototype.forEach.call(document.querySelectorAll('.tile img,.chip img'), function (im) {
      im.onerror = function () { var b = document.createElement('b'); b.className = 'initial'; b.textContent = (im.getAttribute('data-k') || '?').charAt(0); im.parentNode.replaceChild(b, im); };
    });
    focus();
  }
  function current() { return r === 0 ? MAIN[k] : MORE[k]; }
  function focus() {
    Array.prototype.forEach.call(document.querySelectorAll('.tile,.chip'), function (e) {
      e.classList.toggle('f', +e.getAttribute('data-r') === r && +e.getAttribute('data-k') === k);
    });
    var a = current();
    if (!a) return;
    $('fname').textContent = a.n;
    if (r === 0) { $('fhint').textContent = a.missing ? t('notInstalled') : a.h; $('glow').style.setProperty('--tint', a.g); }
    else {
      $('fhint').textContent = a.type === 'source' ? t('switchInput') : a.type === 'home' ? t('samsungHome')
        : a.type === 'settings' ? t('settingsHint') : a.missing ? t('notInstalled') : t('openApp');
      $('glow').style.setProperty('--tint', '#8f8aa8');
    }
  }
  function toast(text, ms) {
    var el = $('toast'); el.textContent = text; el.classList.add('on');
    clearTimeout(toast.timer); toast.timer = setTimeout(function () { el.classList.remove('on'); }, ms || 1800);
  }

  // MARK: - Opening apps

  /*
   * On a 2024 Tizen 9 set some apps (Prime Video, Apple TV) call the success callback and nothing opens. So the
   * callback isn't trusted: 2.5 s after each attempt a way only counts if this page really went to the background
   * (visibilitychange or blur); otherwise the next way is tried. The way that worked is remembered per app.
   * Ways: launch(); launchAppControl with "default", "view", and "default" with an empty PAYLOAD. With group mode on
   * (green button), "default" in launchMode GROUP goes first, until an app shows it doesn't open that way.
   * The last attempt is listed on the red button's screen.
   */
  var hiddenAt = 0, log = [];
  document.addEventListener('visibilitychange', function () { if (document.hidden) hiddenAt = Date.now(); });
  window.addEventListener('blur', function () { hiddenAt = hiddenAt || Date.now(); });
  var group = true;
  try { group = localStorage.getItem('group') !== 'no'; } catch (e) {}
  function ways(id) {
    var D = 'http://tizen.org/appcontrol/operation/default', V = 'http://tizen.org/appcontrol/operation/view', list = [];
    if (group) list.push({ id: id, txt: 'appcontrol default GROUP', group: true, f: function (ok, ko) {
      tizen.application.launchAppControl(new tizen.ApplicationControl(D, null, null, null, null, 'GROUP'), id, ok, ko, null); } });
    return list.concat([
      { id: id, txt: 'launch', f: function (ok, ko) { tizen.application.launch(id, ok, ko); } },
      { id: id, txt: 'appcontrol default', f: function (ok, ko) { tizen.application.launchAppControl(new tizen.ApplicationControl(D, null, null, null, null), id, ok, ko, null); } },
      { id: id, txt: 'appcontrol view', f: function (ok, ko) { tizen.application.launchAppControl(new tizen.ApplicationControl(V, null, null, null, null), id, ok, ko, null); } },
      { id: id, txt: 'appcontrol default + PAYLOAD', f: function (ok, ko) {
        var data = [new tizen.ApplicationControlData('PAYLOAD', ['{"values":""}'])];
        tizen.application.launchAppControl(new tizen.ApplicationControl(D, null, null, null, data), id, ok, ko, null); } }
    ]);
  }
  function launch(ids, name, opt) {
    opt = opt || {};
    if (!TIZEN) { toast(t('opening', { name: name }) + t('simulated')); return; }
    var seen = {}, tries = [], remembered = null, noGroup = false;
    try { remembered = localStorage.getItem('way:' + name); noGroup = localStorage.getItem('nogroup:' + name) === '1'; } catch (e) {}
    ids.forEach(function (id) { if (id && !seen[id]) { seen[id] = 1; var w = ways(id); tries = tries.concat(opt.ways ? w.slice(0, opt.ways + (group ? 1 : 0)) : w); } });
    // Order: group mode first (unless this app already failed in it), then the remembered way, then the rest.
    if (!group || noGroup) tries = tries.filter(function (x) { return !x.group; });
    if (remembered && opt.remembered) remembered = opt.remembered(remembered);
    if (remembered) tries.sort(function (a, b) { return (b.id + '|' + b.txt === remembered) - (a.id + '|' + a.txt === remembered); });
    if (group && !noGroup) tries.sort(function (a, b) { return (b.group ? 1 : 0) - (a.group ? 1 : 0); });
    log = [t('lastTry', { name: name, time: new Date().toLocaleTimeString(), group: group ? t('yes') : t('no') })];
    var n = 0, groupNoted = false;
    function markNoGroup() {
      if (groupNoted) return; groupNoted = true;
      try { localStorage.setItem('nogroup:' + name, '1'); } catch (e) {}
      log.push(t('noGroup'));
    }
    function next() {
      if (n >= tries.length) { log.push(t('noneOpened')); toast(opt.failed || t('notOpened', { name: name, n: tries.length }), opt.failed ? 8000 : 5000); return; }
      var x = tries[n++], before = Date.now();
      hiddenAt = 0;
      var end = function (res) {
        if (res !== 'ok') { log.push(n + '. ' + x.id + ' · ' + x.txt + ' → ' + t('error', { e: res })); if (x.group) markNoGroup(); next(); return; }
        setTimeout(function () {
          if (hiddenAt && hiddenAt >= before) {
            log.push(n + '. ' + x.id + ' · ' + x.txt + ' → ' + t('opened'));
            try { localStorage.setItem('way:' + name, x.id + '|' + x.txt); } catch (e) {}
          } else {
            log.push(n + '. ' + x.id + ' · ' + x.txt + ' → ' + t('saidOk'));
            if (x.group) markNoGroup();
            if (n < tries.length) toast(t('tryingAnother', { name: name }), 1500);
            next();
          }
        }, 2500);
      };
      try { x.f(function () { end('ok'); }, function (e) { end((e && (e.name + ' ' + e.message)) || '?'); }); }
      catch (e) { end('exception ' + (e && e.message)); }
    }
    next();
    toast(t('opening', { name: name }), 1300);
  }

  // MARK: - Inputs: Live TV and HDMI in a full-screen TV window (public tv.window privilege); Back returns here

  function source(a) {
    if (!TIZEN || !tizen.tvwindow) { toast(t('opening', { name: a.n }) + t('simulated')); return; }
    tizen.systeminfo.getPropertyValue('VIDEOSOURCE', function (vs) {
      var list = vs.connected || [], s = null;
      for (var i = 0; i < list.length; i++) if (list[i].type === a.source && (a.number == null || list[i].number === a.number)) { s = list[i]; break; }
      if (!s) { toast(t('nothingConnected', { name: a.n }), 3000); return; }
      tizen.tvwindow.setSource(s, function () {
        tizen.tvwindow.show(function () { inVideo = true; document.body.classList.add('video'); },
          function (e) { toast(t('cantShow', { name: a.n, error: e.message }), 4000); }, ['0', '0', '100%', '100%'], 'MAIN');
      }, function (e) { toast(t('cantSwitch', { name: a.n, error: e.message }), 4000); });
    }, function (e) { toast(t('cantReadInputs', { error: e.message }), 4000); });
  }
  function leaveVideo() {
    inVideo = false; document.body.classList.remove('video');
    if (TIZEN && tizen.tvwindow) { try { tizen.tvwindow.hide(function () {}, function () {}); } catch (e) {} }
  }

  function settingsIds() {
    var has = {}; installed.forEach(function (x) { has[x.id] = 1; });
    return SETTINGS_IDS.filter(function (id) { return !NOT_SETTINGS.test(id) && (!installed.length || has[id]); });
  }

  function open() {
    var a = current();
    if (!a) return;
    if (a.type === 'app') {
      if (a.missing) { toast(a.n + ': ' + t('notInstalled'), 3000); return; }
      launch([a.appId].concat(a.ids), a.n);
    } else if (a.type === 'source') source(a);
    else if (a.type === 'home') {
      // The way out that always works: closing this app shows Samsung's own home screen.
      if (TIZEN) { try { tizen.application.getCurrentApplication().exit(); } catch (e) { toast(t('pressHome'), 3000); } }
      else toast(t('samsungHome') + t('simulated'));
    } else if (a.type === 'settings') {
      var ids = settingsIds();
      if (!ids.length) { toast(t('settingsGear'), 8000); return; }
      launch(ids, 'Settings', { ways: 2, failed: t('settingsFailed'),
        remembered: function (w) { return NOT_SETTINGS.test(w.split('|')[0]) ? null : w; } });
      toast(t('settingsOpening'), 4000);
    }
  }

  // MARK: - Red button: the TV's apps with their ids, the last launch attempt and the inputs (OK: system apps too)

  var showAll = false;
  function visible(x) { return x.show !== false && !!x.iconPath; }
  function pad(s, n) { s = String(s); while (s.length < n) s += ' '; return s; }
  function drawDiag() {
    var d = $('diag'), list = installed.filter(function (x) { return showAll || visible(x); });
    var head = [t(showAll ? 'diagAll' : 'diagVisible', { n: list.length, all: installed.length }) + '   ·   '
      + t('diagKeys', { what: showAll ? t('diagShowVisible') : t('diagShowAll') }), ''];
    list.sort(function (a, b) { return (a.name || '').localeCompare(b.name || ''); }).forEach(function (x) {
      head.push(pad((x.name || '?').slice(0, 28), 30) + x.id + (x.packageId && x.id.indexOf(x.packageId) !== 0 ? '  [' + x.packageId + ']' : ''));
    });
    var related = installed.filter(function (x) { return /primevideo|aria|apple|setting/i.test(x.id); }).map(function (x) {
      return '  ' + (x.name || '?') + ' · ' + x.id + (x.show === false ? t('diagHidden') : ''); });
    d.textContent = t('diagSaver') + '\n' + (saverLog.length ? saverLog.join('\n') : t('diagNone')) + '\n\n'
      + (log.length ? log.join('\n') + '\n\n' : '') + (related.length ? t('diagRelated') + '\n' + related.join('\n') + '\n\n' : '') + head.join('\n');
    if (TIZEN) {
      try {
        tizen.systeminfo.getPropertyValue('VIDEOSOURCE', function (vs) {
          d.textContent += '\n\n' + t('diagInputs') + (vs.connected || []).map(function (s) { return s.type + ' ' + s.number; }).join(', ');
        });
      } catch (e) {}
    }
  }
  function diag() {
    var d = $('diag');
    if (d.classList.contains('on')) { d.classList.remove('on'); return; }
    showAll = false; drawDiag(); d.scrollTop = 0; d.classList.add('on');
  }
  function diagKey(c) {
    var d = $('diag');
    if (c === KEY.BACK || c === KEY.RED || c === KEY.ESC) d.classList.remove('on');
    else if (c === KEY.DOWN) d.scrollTop += 99;
    else if (c === KEY.UP) d.scrollTop -= 99;
    else if (c === KEY.RIGHT) d.scrollTop += d.clientHeight - 60;
    else if (c === KEY.LEFT) d.scrollTop -= d.clientHeight - 60;
    else if (c === KEY.ENTER) { showAll = !showAll; drawDiag(); d.scrollTop = 0; }
    else return false;
    return true;
  }

  // MARK: - Yellow button: a colour chart, to tell the TV's colours from a phone camera's

  var CHART = [['#000000', 'black'], ['#1c1918', 'background'], ['#1a1716', 'loader'], ['#202020', 'grey 13 %'],
    ['#808080', 'grey 50 %'], ['#ffffff', 'white'], ['#6f8a72', 'tile: TV'], ['#8e7458', 'tile: Netflix'],
    ['#6e6390', 'tile: Jellyfin'], ['#ff0000', 'red'], ['#00ff00', 'green'], ['#0000ff', 'blue']];
  function chart() {
    var c = $('chart');
    if (c.classList.contains('on')) { c.classList.remove('on'); return; }
    c.innerHTML = '<p>' + t('chartTitle') + '</p>' + CHART.map(function (x) {
      return '<div style="background-color:' + x[0] + '">' + x[1] + '<br>' + x[0] + '</div>'; }).join('');
    c.classList.add('on');
  }

  // MARK: - Keys

  document.addEventListener('keydown', function (e) {
    var c = e.keyCode;
    lastKey = Date.now();
    // With the screensaver on, the first press only wakes: it opens nothing.
    if (document.body.classList.contains('saver')) { leaveSaver(); e.preventDefault(); return; }
    if (inVideo) { if (c === KEY.BACK || c === KEY.ESC) { leaveVideo(); e.preventDefault(); } return; }
    if ($('chart').classList.contains('on')) { if (c === KEY.BACK || c === KEY.YELLOW || c === KEY.ESC) { $('chart').classList.remove('on'); e.preventDefault(); } return; }
    if ($('diag').classList.contains('on')) { if (diagKey(c)) e.preventDefault(); return; }
    var n = r === 0 ? MAIN.length : MORE.length;
    if (c === KEY.RIGHT) k = Math.min(n - 1, k + 1);
    else if (c === KEY.LEFT) k = Math.max(0, k - 1);
    else if (c === KEY.DOWN && r === 0 && MORE.length) { r = 1; k = Math.min(k * 2, MORE.length - 1); }
    else if (c === KEY.UP && r === 1 && MAIN.length) { r = 0; k = Math.min(Math.floor(k / 2), MAIN.length - 1); }
    else if (c === KEY.ENTER) open();
    else if (c === KEY.RED) diag();
    else if (c === KEY.YELLOW) chart();
    else if (c === KEY.GREEN) {
      group = !group; try { localStorage.setItem('group', group ? 'yes' : 'no'); } catch (e) {}
      toast(group ? t('groupOn') : t('groupOff'), 3500);
    }
    else if (c === KEY.BACK) { /* on the home screen Back does nothing: leave with "Samsung Home" or the Home button */ }
    else return;
    e.preventDefault(); focus();
  });
  if (TIZEN) ['ColorF0Red', 'ColorF1Green', 'ColorF2Yellow'].forEach(function (key) { try { tizen.tvinputdevice.registerKey(key); } catch (e) {} });

  // MARK: - Clock and weather (Open-Meteo: free, no key)

  function clock() {
    var d = new Date(), h = d.getHours();
    $('clock').textContent = ('0' + h).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    try { $('date').textContent = d.toLocaleDateString(LANG, { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { $('date').textContent = d.toDateString(); }
    $('hello').textContent = h < 6 || h >= 21 ? t('evening') : h < 14 ? t('morning') : t('afternoon');
  }
  var CITY = CONFIG.city || {};
  var WEATHER_URL = 'https://api.open-meteo.com/v1/forecast?latitude=' + CITY.latitude + '&longitude=' + CITY.longitude +
    '&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1';
  function sky(c) {
    var w = TEXT[LANG].weather;
    if (c === 0) return w[0]; if (c === 1) return w[1]; if (c === 2) return w[2]; if (c === 3) return w[3];
    if (c === 45 || c === 48) return w[4]; if (c >= 51 && c <= 57) return w[5]; if (c >= 61 && c <= 67) return w[6];
    if (c >= 71 && c <= 77) return w[7]; if (c >= 80 && c <= 82) return w[8]; if (c === 85 || c === 86) return w[9];
    return c >= 95 ? w[10] : '';
  }
  function drawWeather(j) {
    var now = Math.round(j.current.temperature_2m), hi = Math.round(j.daily.temperature_2m_max[0]), lo = Math.round(j.daily.temperature_2m_min[0]);
    $('wx').innerHTML = '<b>' + now + '°</b>' + sky(j.current.weather_code) + '<br><span>' + (CITY.name || '') + ' · ' + t('max') + ' ' + hi + '° ' + t('min') + ' ' + lo + '°</span>';
  }
  function weather() {
    if (CITY.latitude == null || CITY.longitude == null) return;
    var x = new XMLHttpRequest();
    x.open('GET', WEATHER_URL); x.timeout = 15000;
    x.onload = function () { try { drawWeather(JSON.parse(x.responseText)); try { localStorage.setItem('weather', x.responseText); } catch (e) {} } catch (e) {} };
    x.send();
  }
  try { var kept = localStorage.getItem('weather'); if (kept) drawWeather(JSON.parse(kept)); } catch (e) {}

  // MARK: - Backdrops from your Jellyfin server (read-only)

  /*
   * CONFIG.jellyfin = {server, user, token}. The list of items asks with the token; the images
   * (/Items/{id}/Images/Backdrop) are served without one. Without a server, the plain background stays, with no error.
   */
  var JF = CONFIG.jellyfin && CONFIG.jellyfin.server ? CONFIG.jellyfin : null;
  var backdrops = [], queue = [], layer = 0, changing = false;
  var EVERY = (CONFIG.backdropEvery || 30) * 1000, RECENT_DAYS = 14;
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function loadBackdrops() {
    if (!JF) return;
    var x = new XMLHttpRequest();
    x.open('GET', JF.server.replace(/\/+$/, '') + '/Items?userId=' + encodeURIComponent(JF.user) + '&includeItemTypes=Movie,Series&recursive=true' +
      '&sortBy=DateCreated&sortOrder=Descending&imageTypes=Backdrop&fields=DateCreated&limit=80');
    x.setRequestHeader('Authorization', 'MediaBrowser Client="Tizen Home Launcher", Device="TV", DeviceId="tizen-home-launcher", Version="1.0.0", Token="' + JF.token + '"');
    x.timeout = 15000;
    x.onload = function () {
      try {
        var items = JSON.parse(x.responseText).Items || [];
        backdrops = items.filter(function (i) { return i.BackdropImageTags && i.BackdropImageTags.length; }).map(function (i) {
          return { id: i.Id, name: i.Name, recent: (Date.now() - Date.parse(i.DateCreated || 0)) < RECENT_DAYS * 864e5 };
        });
        queue = [];
        if (backdrops.length && !changing && !$('veil').classList.contains('on')) nextBackdrop();
      } catch (e) {}
    };
    x.send();
  }
  function refill() { queue = shuffle(backdrops.slice(0, 8).concat(shuffle(backdrops.slice(8)).slice(0, 8))); }
  function nextBackdrop() {
    if (!backdrops.length || changing) return;
    if (!queue.length) refill();
    var b = queue.shift(), url = JF.server.replace(/\/+$/, '') + '/Items/' + b.id + '/Images/Backdrop?maxWidth=1920&quality=80';
    var img = new Image();
    changing = true;
    img.onload = function () {   // loaded first, then the crossfade
      var fresh = $(layer ? 'backA' : 'backB'), old = $(layer ? 'backB' : 'backA');
      fresh.classList.remove('kb1', 'kb2', 'kb3', 'kb4'); void fresh.offsetWidth;
      fresh.style.backgroundImage = 'url("' + url + '")';
      fresh.classList.add('kb' + (1 + Math.floor(Math.random() * 4)), 'on'); old.classList.remove('on');
      $('veil').classList.add('on');
      var cap = $('caption'); cap.classList.remove('on');
      setTimeout(function () { cap.textContent = (b.recent ? t('recentlyAdded') : '') + b.name; cap.classList.add('on'); }, 800);
      layer = 1 - layer; changing = false;
    };
    img.onerror = function () { changing = false; };
    img.src = url;
  }

  // MARK: - Screensaver

  /*
   * While this page is in front it asks the TV not to start its screensaver (webapis.appcommon.setScreenSaver, no
   * privilege), again every minute. On a 2024 OLED that call reports success and the panel's own protection still
   * comes on after about a minute of a still picture: so after CONFIG.screensaverAfter seconds without a key, this
   * app shows only moving backdrops (or a slowly drifting gradient without Jellyfin). The panel's protection is never
   * turned off. Nothing is turned back on when the page hides: the setting belongs to this app.
   */
  var lastKey = Date.now(), SAVER_AFTER = (CONFIG.screensaverAfter || 45) * 1000, saverLog = [];
  function note(text) { saverLog.push(new Date().toLocaleTimeString() + '  ' + text); if (saverLog.length > 8) saverLog.shift(); }
  function holdTvSaver() {
    var has = window.webapis && webapis.appcommon;
    if (!has) { note('webapis.appcommon: no'); return; }
    try {
      webapis.appcommon.setScreenSaver(webapis.appcommon.AppCommonScreenSaverState.SCREEN_SAVER_OFF,
        function (v) { note('setScreenSaver(OFF) → ok ' + (v === undefined ? '' : v)); },
        function (e) { note('setScreenSaver(OFF) → error ' + (e && (e.code + ' ' + e.message))); });
    } catch (e) { note('setScreenSaver → exception ' + (e && (e.name + ' ' + e.message))); }
  }
  setInterval(function () { if (!document.hidden) holdTvSaver(); }, 60 * 1000);
  function enterSaver() {
    if (inVideo || $('diag').classList.contains('on') || $('chart').classList.contains('on')) return;
    document.body.classList.add('saver');
    note('own screensaver on (last key ' + new Date(lastKey).toLocaleTimeString() + ')');
    if (!backdrops.length) $('aurora').classList.add('on'); else nextBackdrop();
  }
  function leaveSaver() {
    document.body.classList.remove('saver'); $('aurora').classList.remove('on');
    $('caption').style.left = ''; $('caption').style.top = '';
  }
  setInterval(function () {
    if (!document.hidden && !document.body.classList.contains('saver') && Date.now() - lastKey > SAVER_AFTER) enterSaver();
  }, 5000);
  setInterval(function () {
    if (document.hidden || !document.body.classList.contains('saver')) return;
    // The small title moves, so nothing stays in one place.
    $('caption').style.left = (80 + Math.round(Math.random() * 1200)) + 'px';
    $('caption').style.top = (900 + Math.round(Math.random() * 120)) + 'px';
    $('aurora').classList.toggle('on', !backdrops.length);
  }, 20000);
  document.addEventListener('visibilitychange', function () {
    note('visibilitychange → ' + (document.hidden ? 'hidden' : 'visible'));
    if (document.hidden) leaveSaver(); else { holdTvSaver(); lastKey = Date.now(); }
  });
  window.addEventListener('blur', function () { note('blur'); });
  window.addEventListener('focus', function () { note('focus'); });

  // OLED: the clock and the fixed text move a few pixels every 3 minutes.
  setInterval(function () {
    var dx = Math.round(Math.random() * 12 - 6), dy = Math.round(Math.random() * 8 - 4), m = 'translate(' + dx + 'px,' + dy + 'px)';
    ['fname', 'fhint', 'caption'].forEach(function (id) { $(id).style.transform = m; });
    document.querySelector('.top').style.transform = m;
  }, 3 * 60 * 1000);

  // MARK: - Start

  $('welcome').textContent = t('welcome');
  $('wx').innerHTML = '<b>–</b>' + t('weatherLoading') + '<br><span>' + (CITY.name || '') + '</span>';
  function scale() { $('stage').style.transform = 'scale(' + (window.innerWidth / 1920) + ')'; }
  window.addEventListener('resize', scale); scale();
  clock(); setInterval(clock, 15000);
  weather(); setInterval(weather, 30 * 60 * 1000);
  loadBackdrops(); setInterval(loadBackdrops, 30 * 60 * 1000);
  setInterval(function () { if (!document.hidden) nextBackdrop(); }, EVERY);
  holdTvSaver();
  /*
   * The welcome only on a cold start. The TV closes this app when another opens and loads it again on the way back,
   * so a timestamp decides: on screen less than 15 minutes ago means straight to the home screen.
   * #now in the address skips it too (for previews).
   */
  var started = Date.now(), recent = false;
  try { recent = (started - (+localStorage.getItem('seenAt') || 0)) < 15 * 60 * 1000; } catch (e) {}
  function seen() { try { localStorage.setItem('seenAt', String(Date.now())); } catch (e) {} }
  seen(); setInterval(function () { if (!document.hidden) seen(); }, 30000);
  document.addEventListener('visibilitychange', seen);
  var skip = recent || /#now/.test(location.hash);
  if (skip) { $('loader').style.display = 'none'; $('home').style.transition = 'none'; }
  loadApps(function () {
    drawTiles();
    setTimeout(function () { $('loader').classList.add('off'); $('home').classList.add('on'); }, skip ? 0 : Math.max(0, 2600 - (Date.now() - started)));
  });
  // Back from an app: the clock and the weather again.
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { clock(); weather(); if (inVideo) leaveVideo(); } });
})();
