'use strict';

(() => {
  const githubPath = '/shanghai-2027/';
  if (window.location.hostname === 'chaddeguzman.github.io' &&
      (window.location.pathname === '/shanghai-2027' || window.location.pathname.startsWith(githubPath))) {
    const target = new URL('https://doggosman-goes-shanghai.pages.dev/');
    const suffix = window.location.pathname.slice(githubPath.length);
    target.pathname = suffix === 'index.html' ? '/' : '/' + suffix;
    target.search = window.location.search;
    target.hash = window.location.hash;
    window.location.replace(target.href);
    return;
  }

  const root = document.documentElement;
  const days = Array.from(document.querySelectorAll('.day-picker a'), (link, index) => ({
    index,
    link,
    panel: document.getElementById(link.hash.slice(1)),
  }));
  // The editable source follows Option A. Option B swaps Disneyland and Jing’an.
  const options = [
    { code: 'A', order: [1, 2, 3, 4, 5, 6, 7, 8] },
    { code: 'B', order: [1, 3, 2, 4, 5, 6, 7, 8] },
  ];
  const passportKey = 'shanghai-2027.passport.v1';
  const airportTarget = { name: 'Pudong Airport terminal area', latitude: 31.15243, longitude: 121.80177, radius: 1300 }; // https://mapcarta.com/W230069192
  // Stamp targets use verified WGS84 positions, independently of the AMap navigation links.
  const passportStamps = [
    { id: 'arrival', name: 'Shanghai Arrival', symbol: '沪', day: 'first', targets: [airportTarget] },
    { id: 'yuyuan', name: 'Yuyuan Photoshoot', symbol: '园', targets: [
      { name: 'Yuyuan Old Street and bazaar', latitude: 31.22850, longitude: 121.48710, radius: 250 }, // https://mapcarta.com/W62072391
    ] },
    { id: 'canal', name: 'Canal Cruiser', symbol: '船', targets: [
      { name: 'Zhujiajiao Ancient Town', latitude: 31.11346, longitude: 121.05061, radius: 400 }, // https://mapcarta.com/N3424858409
      { name: 'Kezhi Garden', latitude: 31.11515, longitude: 121.04782, radius: 200 }, // https://mapcarta.com/W1539751327
    ] },
    { id: 'wukang', name: 'Wukang Explorer', symbol: '楼', targets: [
      { name: 'Wukang Building', latitude: 31.20627, longitude: 121.43370, radius: 180 }, // https://mapcarta.com/W293434151
    ] },
    { id: 'trees', name: '1000 Trees', symbol: '树', targets: [
      { name: 'Tian An 1000 Trees', latitude: 31.25087, longitude: 121.44089, radius: 250 }, // https://mapcarta.com/W1078943456
    ] },
    { id: 'disney', name: 'Disney Day', symbol: '♛', targets: [
      { name: 'Shanghai Disneyland park', latitude: 31.14626, longitude: 121.65617, radius: 700 }, // https://mapcarta.com/W494725605
    ] },
    { id: 'skyline', name: 'Skyline Explorer', symbol: '夜', targets: [
      { name: 'The Bund waterfront', latitude: 31.24033, longitude: 121.48604, radius: 400 }, // https://mapcarta.com/25584078
      { name: 'Oriental Pearl Tower', latitude: 31.24194, longitude: 121.49517, radius: 250 }, // https://mapcarta.com/24996676
      { name: 'North Bund waterfront by the cruise terminal', latitude: 31.24912, longitude: 121.49555, radius: 350 }, // https://mapcarta.com/W156750260
      { name: 'Lujiazui waterfront near the Museum of Art Pudong', latitude: 31.24024, longitude: 121.49203, radius: 250 }, // https://mapcarta.com/W803292747
    ] },
    { id: 'farewell', name: 'Shanghai Farewell', symbol: '航', day: 'last', targets: [airportTarget] },
    { id: 'dumpling', name: 'Dumpling Hunter', symbol: '饺', bonus: true, targets: [
      { name: 'Nanxiang Steamed Bun Restaurant', latitude: 31.22853, longitude: 121.48710, radius: 150 }, // https://mapcarta.com/N2485006011
      { name: 'Yang’s Fried Dumplings, Huanghe Road', latitude: 31.23663, longitude: 121.46600, radius: 150 }, // https://mapcarta.com/N4441893097
    ] },
    { id: 'coffee', name: 'Coffee Explorer', symbol: '☕', bonus: true, targets: [
      { name: 'Starbucks Reserve Roastery', latitude: 31.23249, longitude: 121.45767, radius: 150 }, // https://china.worldplaces.me/review/93210090-starbucks-reserve-roastery-shanghai.html
      { name: 'Fullhouse TWT Coffee area opposite Wukang Building', latitude: 31.20627, longitude: 121.43370, radius: 180 }, // https://xmwbshequ.xinmin.cn/xmwbzone/tpjy/html/2026-01/20/content_37389_19238894.htm
    ] },
    { id: 'bakery', name: 'Bakery Trail', symbol: '麦', bonus: true, targets: [
      { name: 'Wujiang Road bakery area near both flagships', latitude: 31.23096, longitude: 121.45391, radius: 200 }, // https://mapcarta.com/N6557310915
    ] },
    { id: 'market', name: 'Christmas Market', symbol: '✧', bonus: true, targets: [], pending: 'Available once a 2027 Christmas market is confirmed.' },
  ];
  const stampById = new Map(passportStamps.map(stamp => [stamp.id, stamp]));
  const formatDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const formatDay = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  const shanghaiClock = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const shanghaiTime = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Shanghai', hour: 'numeric', minute: '2-digit',
  });
  const shanghaiSavedAt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Shanghai', month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
  });
  const defaultOption = options[0];
  // These options represent Disneyland dates within the confirmed trip. Old date-range choices do not apply.
  const optionStorageKey = 'shanghai-2027.itinerary-option.v2';
  const dayStorageKey = code => `shanghai-2027.selected-day.v2.${code}`;
  const savedCode = readPreference(optionStorageKey);
  const lastDays = new Map(options.map(plan => [plan.code, readPreference(dayStorageKey(plan.code))]));
  let option = options.find(plan => plan.code === savedCode) ?? defaultOption;
  let selected;
  let category = 'activities';
  let selectedSection = window.location.hash === '#essentials' ? 'essentials' : 'itinerary';
  let activeCard;
  let collectedStamps = readPassportProgress();
  let passportStorageNotice = '';
  let refreshOpenPassport;

  function readPreference(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function savePreference(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // The selections still work for this visit when storage is blocked.
    }
  }

  function readPassportProgress() {
    try {
      const saved = JSON.parse(readPreference(passportKey) ?? '{}');
      return Object.fromEntries(passportStamps.flatMap(stamp => {
        const record = saved?.[stamp.id];
        return record && ['gps', 'manual'].includes(record.method) && typeof record.collectedAt === 'string'
          && Number.isFinite(Date.parse(record.collectedAt)) ? [[stamp.id, record]] : [];
      }));
    } catch {
      return {};
    }
  }

  function stampStatus(stamp) {
    const claim = collectedStamps[stamp.id];
    return claim ? claim.method === 'gps' ? 'GPS collected' : 'Manually collected' : 'Not collected';
  }

  function stampEligibility(stamp) {
    if (stamp.pending || !stamp.targets.length) return stamp.pending || 'Location to be decided.';
    if (stamp.day) {
      const index = stamp.day === 'first' ? 0 : days.length - 1;
      const planned = calendarDate(index);
      if (shanghaiNow().date !== planned.getTime()) return `Available on ${formatDay.format(planned)} (Shanghai time).`;
    }
    return '';
  }

  function distanceMeters(position, target) {
    const radians = degrees => degrees * Math.PI / 180;
    const latitude = radians(target.latitude - position.latitude);
    const longitude = radians(target.longitude - position.longitude);
    const arc = Math.sin(latitude / 2) ** 2 +
      Math.cos(radians(position.latitude)) * Math.cos(radians(target.latitude)) * Math.sin(longitude / 2) ** 2;
    return 6371000 * 2 * Math.asin(Math.min(1, Math.sqrt(arc)));
  }

  function recordStamp(stamp, method) {
    const blocked = stampEligibility(stamp);
    if (blocked) return blocked;
    collectedStamps = { ...collectedStamps, ...readPassportProgress() };
    if (collectedStamps[stamp.id]) {
      refreshStampButtons();
      return `${stampStatus(stamp)} · Stamp already collected.`;
    }
    collectedStamps[stamp.id] = { method, collectedAt: new Date().toISOString() };
    try {
      window.localStorage.setItem(passportKey, JSON.stringify(collectedStamps));
      passportStorageNotice = '';
    } catch {
      passportStorageNotice = 'Browser storage is unavailable. Progress can only be kept for this visit.';
    }
    refreshStampButtons();
    return `${stampStatus(stamp)} · Stamp added to your Passport.`;
  }

  function refreshStampButtons() {
    for (const control of document.querySelectorAll('[data-passport-stamp]')) {
      const stamp = stampById.get(control.dataset.passportStamp);
      control.textContent = collectedStamps[stamp.id]
        ? `${stamp.name} · ${stampStatus(stamp)}`
        : stamp.pending ? `${stamp.name} · Pending` : `Check in · ${stamp.name}`;
    }
  }

  function dayWithHash(hash) {
    return days.find(day => day.link.hash === hash);
  }

  function rememberedDay() {
    return dayWithHash(lastDays.get(option.code)) ?? days[0];
  }

  function clearDayLink() {
    if (!dayWithHash(window.location.hash)) return;
    const url = new URL(window.location.href);
    url.hash = '';
    window.history.replaceState(window.history.state, '', url);
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function viewerOnly(node) {
    node.setAttribute('data-viewer-only', '');
    return node;
  }

  function drawSnowBackground() {
    const canvas = viewerOnly(element('canvas', 'snow-layer'));
    const context = canvas.getContext('2d');
    if (!context) return;
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
    const flakes = Array.from({ length: 634 }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: .42 + Math.random() ** 2 * 1.25,
      opacity: .14 + Math.random() * .29,
    }));

    function draw() {
      const { width, height } = canvas.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.fillStyle = '#fff';
      const count = Math.min(flakes.length, Math.ceil(width * height / 2708));
      for (const { x, y, radius, opacity } of flakes.slice(0, count)) {
        context.globalAlpha = opacity;
        context.beginPath();
        context.arc(x * width, y * height, radius, 0, 2 * Math.PI);
        context.fill();
      }
    }

    draw();
    window.addEventListener('resize', draw);
  }

  function calendarDate(index) {
    return new Date(Date.UTC(2027, 10, 30 + index));
  }

  function shanghaiNow(now = new Date()) {
    const parts = Object.fromEntries(shanghaiClock.formatToParts(now).map(part => [part.type, part.value]));
    return {
      date: Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)),
      minute: Number(parts.hour) * 60 + Number(parts.minute),
      label: shanghaiTime.format(now),
    };
  }

  function todayFor(now = shanghaiNow()) {
    return days.find(day => calendarDate(day.index).getTime() === now.date);
  }

  function scheduledMinute(time) {
    const start = time.trim().split(/\s*[–—]\s*/)[0];
    const match = start.match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
    if (!match) return null;
    const hour = Number(match[1]);
    const minute = Number(match[2]);
    if (minute > 59 || (match[3] ? hour < 1 || hour > 12 : hour > 23)) return null;
    return (match[3] ? hour % 12 + (match[3].toUpperCase() === 'PM' ? 12 : 0) : hour) * 60 + minute;
  }

  function nextScheduled(day, now) {
    const cards = panelFor(day).querySelectorAll('.card-column:not(.food-column) .trip-card');
    return [...cards].map(card => {
      const [time, name] = [card.querySelector('.card-meta').textContent, card.querySelector('h5').textContent];
      return { card, time, name, minute: scheduledMinute(time) };
    }).filter(item => item.minute !== null && item.minute >= now.minute)
      .sort((a, b) => a.minute - b.minute)[0];
  }

  function panelFor(day) {
    return days[option.order[day.index] - 1].panel;
  }

  function refreshDayRoutes() {
    const editing = root.classList.contains('shanghai-editor-mode');
    for (const day of days) {
      const panel = editing ? day.panel : panelFor(day);
      if (editing) day.link.classList.remove('is-today');
      day.link.classList.toggle('is-disney-day', Boolean(panel.querySelector('.trip-card[data-card-theme="disney"]')));
      day.route.textContent = panel.querySelector('h3').textContent;
      day.link.querySelector('small').textContent = editing
        ? panel.querySelector('time').textContent
        : formatDay.format(calendarDate(day.index));
    }
  }

  function button(className, text, action) {
    const node = element('button', className, text);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }

  function outlineIcon(iconPath) {
    const namespace = 'http://www.w3.org/2000/svg';
    const icon = document.createElementNS(namespace, 'svg');
    icon.setAttribute('class', 'view-main-nav-icon');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('aria-hidden', 'true');
    icon.setAttribute('focusable', 'false');
    const path = document.createElementNS(namespace, 'path');
    path.setAttribute('d', iconPath);
    icon.append(path);
    return icon;
  }

  function navigationButton(className, label, iconPath, action) {
    const control = button(`${className} view-main-nav-button`, label, action);
    control.append(outlineIcon(iconPath));
    return control;
  }

  function metroLineBadge(line, label = String(line)) {
    const badge = element('span', 'metro-line-badge', label);
    badge.dataset.metroLine = line;
    return badge;
  }

  function mapButton(link, destination, metro) {
    link.classList.add('view-button', 'view-map-link');
    link.replaceChildren(metro?.label ?? 'Open in AMap', destination);
    if (metro) {
      link.classList.add('metro-map-link');
      if (metro.exitConcourse) {
        const guide = `Exit is on the Line ${metro.exitConcourse} side`;
        link.title = [link.title, guide].filter(Boolean).join(' · ');
        destination.append(` · ${guide}`);
      }
      if (metro.lines.length === 1) {
        link.dataset.metroLine = metro.lines[0];
      } else {
        const labels = ['Lines '];
        for (const line of metro.lines) {
          if (labels.length > 1) labels.push(' / ');
          labels.push(metroLineBadge(line));
        }
        link.replaceChildren(...labels, destination);
      }
    }
    const icon = element('span', 'view-navigation-icon');
    icon.setAttribute('aria-hidden', 'true');
    link.insertBefore(icon, destination);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  // Station lines used in the itinerary; numbered exits identify their physical concourse.
  const metroStationLines = {
    '浦东1号2号航站楼站': [2],
    '人民广场站': [1, 2, 8],
    '南京东路站': [2, 10],
    '龙阳路站': [2, 16],
    '滴水湖站': [16],
    '罗山路站': [11, 16],
    '迪士尼站': [11],
    '静安寺站': [2, 7, 14],
    '南京西路站': [2, 12, 13],
    '陆家嘴站': [2, 14],
    '天潼路站': [10, 12],
    '国际客运中心站': [12],
    '虹桥火车站': [2, 10, 17],
    '航中路站': [10],
    '一大会址·新天地站': [10, 13],
    '基隆路站': [10],
    '豫园站': [10, 14],
    '西岑站': [17],
    '东方绿舟站': [17],
    '朱家角站': [17],
    '蟠龙路站': [17],
    '交通大学站': [10, 11],
    '上海图书馆站': [10],
    '陕西南路站': [1, 10, 12],
    '嘉善路站': [9, 12],
  };
  const metroExits = {
    '人民广场站19号口': { line: 8, poi: 'BX10016217' },
    '南京东路站4号口': { line: 2 },
    '迪士尼站1号口': { line: 11 },
    '迪士尼站4号口': { line: 11 },
    '静安寺站13号口': { line: 14 },
    '静安寺站1号口': { line: 2 },
    '南京西路站4号口': { line: 2 },
    '南京西路站11号口': { line: 13 },
    '陆家嘴站8号口': { line: 14 },
    '国际客运中心站3号口': { line: 12 },
    '一大会址·新天地站6号口': { line: 10, poi: 'BX10016722' },
    '豫园站1号口': { line: 10 },
    '朱家角站1号口': { line: 17 },
    '蟠龙路站3号口': { line: 17 },
    '交通大学站7号口': { line: 11, poi: 'BX10016312' },
    '嘉善路站5号口': { line: 9, poi: 'BT10016896' },
  };

  const metroNoteName = /\(([\p{Script=Han}\d·]+站(?:\d+号口)?(?: \| Lines? (?:1[0-8]|[1-9])(?: \/ (?:1[0-8]|[1-9]))*)?)\)/u;

  function metroNoteDetails(token) {
    const [name, route] = token.split(' | ');
    return { name, lines: route?.match(/\d+/g).map(Number) };
  }

  function metroRoutes(text) {
    const routes = new Map();
    const tokens = text.split(metroNoteName).filter((_, index) => index % 2);
    for (const token of tokens) {
      const { name, lines } = metroNoteDetails(token);
      if (lines) routes.set(name, [...new Set([...(routes.get(name) ?? []), ...lines])]);
    }
    return routes;
  }

  function metroRouteLines(routes, name = '') {
    const station = name.replace(/站地铁站$/, '站');
    return routes.get(station) ?? routes.get(station.replace(/\d+号口$/, ''));
  }

  function metroMapDetails(name = '', routeLines) {
    const exit = metroExits[name];
    const stationLines = metroStationLines[name.replace(/站地铁站$/, '站')];
    const exitNumber = name.match(/(\d+)号口$/)?.[1];
    if (exit) {
      const line = routeLines?.length === 1 ? routeLines[0] : exit.line;
      return {
        label: `Line ${line} Exit ${exitNumber}`,
        lines: [line],
        exitConcourse: line !== exit.line ? exit.line : undefined,
      };
    }
    const lines = routeLines ?? (stationLines?.length === 1 ? stationLines : undefined);
    if (lines) return { label: `${lines.length === 1 ? 'Line' : 'Lines'} ${lines.join(' / ')}`, lines };
  }

  function metroMapButton(name, metro) {
    const exit = metroExits[name];
    const link = element('a', '');
    const isExit = /站\d+号口$/.test(name);
    if (isExit) link.dataset.metroExit = name;
    if (exit?.poi) {
      link.href = `https://www.amap.com/place/${exit.poi}`;
    } else {
      const url = new URL('https://uri.amap.com/search');
      const keyword = name === '虹桥火车站' ? '虹桥火车站地铁站'
        : name.replace(/站(?=\d+号口$|$)/, '地铁站');
      url.search = new URLSearchParams({ keyword, city: '310000', view: 'map', callnative: '1' }).toString();
      link.href = url.href;
    }
    link.title = `Open ${isExit ? metro?.label ?? 'Metro exit' : name} in AMap`;
    return mapButton(link, element('span', 'sr-only', ` · ${name} · Open in AMap`), metro);
  }

  const toast = viewerOnly(element('div', 'view-copy-toast'));
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-atomic', 'true');
  document.body.append(toast);
  const toastDuration = 1000;
  let toastTimer;

  function showToast(message, source, duration = toastDuration) {
    const host = source.closest('dialog[open]') ?? document.body;
    if (toast.parentElement !== host) host.append(toast);
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('is-visible');
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
      toast.textContent = '';
    }, duration);
  }

  function copyControl(label, text, metro) {
    const value = element('span', '', text);
    value.lang = 'zh-Hans';
    const control = button('view-copy-field', '', async () => {
      try {
        await navigator.clipboard.writeText(text);
        showToast('Copied to clipboard', control);
      } catch {
        const selection = window.getSelection();
        if (selection) {
          const range = document.createRange();
          range.selectNodeContents(value);
          selection.removeAllRanges();
          selection.addRange(range);
        }
        showToast('Copy unavailable. Select and copy the text manually.', control, 3500);
      }
    });
    control.setAttribute('aria-label', `Copy ${label.toLowerCase()}: ${text}`);
    const valueWithIcon = element('span', 'view-copy-value');
    const icon = element('span', 'view-copy-icon');
    icon.setAttribute('aria-hidden', 'true');
    valueWithIcon.append(value, icon);
    control.append(valueWithIcon);
    if (metro) {
      control.classList.add('metro-copy-field');
      if (metro.exitConcourse) control.title = `Exit is on the Line ${metro.exitConcourse} side`;
      if (metro.lines.length === 1) {
        control.dataset.metroLine = metro.lines[0];
      } else {
        const lines = element('span', 'metro-copy-lines');
        lines.setAttribute('aria-hidden', 'true');
        lines.append(...metro.lines.map(line => metroLineBadge(line)));
        control.append(lines);
      }
    }
    return control;
  }

  function copyField(label, text, metro) {
    const row = element('div', 'view-stop-field');
    row.append(element('span', 'view-stop-label', label), copyControl(label, text, metro));
    return row;
  }

  function locationDetails(link, name, { chineseName, chineseAddress, englishAddress }, routeMap, routeLines) {
    const stop = element('div', 'view-stop');
    const metro = metroMapDetails(chineseName, routeLines);
    const destination = element('span', 'sr-only', `${metro ? ' · Open in AMap' : ''} for ${name}`);
    const map = mapButton(link.cloneNode(false), destination, metro);
    const isMetroExit = /站\d+号口$/.test(chineseName ?? '');
    if (!isMetroExit) {
      const english = element('p', 'view-stop-field');
      english.append(element('span', 'view-stop-label', 'English address'), document.createTextNode(englishAddress));
      stop.append(copyField('Chinese name', chineseName, metro),
        copyField('Chinese address', chineseAddress), english);
    }
    const actions = element('div', routeMap ? 'view-route-actions' : '');
    if (routeMap) {
      const routeButton = button('view-button view-map-link view-route-map-button', 'View route map', () => {
        const image = element('img', 'view-route-image');
        image.src = routeMap;
        image.alt = 'Shanghai Disneyland map showing the suggested 15-stop ride circuit from Zootopia to the fireworks.';
        openDetails('Shanghai Disneyland route map', image);
      });
      const icon = element('span', 'view-route-map-icon');
      icon.setAttribute('aria-hidden', 'true');
      icon.append(element('span'));
      routeButton.append(icon);
      actions.append(map, routeButton);
      stop.append(actions);
    } else {
      stop.append(map);
    }
    return stop;
  }

  function activityStops(stops, routeMap, noteText, inlineExits) {
    const navigation = element('div', 'view-stops');
    const routes = metroRoutes(noteText);
    const visibleStops = [...stops].filter((link, index) =>
      !inlineExits.has(link.dataset.chineseName) || (routeMap && index === stops.length - 1));
    for (const [index, link] of visibleStops.entries()) {
      const stop = locationDetails(link, link.textContent, link.dataset,
        index === visibleStops.length - 1 ? routeMap : undefined, metroRouteLines(routes, link.dataset.chineseName));
      if (visibleStops.length > 1) stop.prepend(element('h4', '', link.textContent));
      navigation.append(stop);
    }
    if (!stops.length) navigation.append(element('p', 'view-stop-pending', 'Location to be decided'));
    return navigation;
  }

  const view = viewerOnly(element('section', 'day-view'));
  view.setAttribute('aria-labelledby', 'current-day-title');
  const header = element('header', 'view-heading');
  const date = element('p', 'card-meta');
  const title = element('h2');
  title.id = 'current-day-title';
  const highlight = element('p', 'day-anchor');
  const nextPanel = element('div', 'today-next');
  const nextText = element('p', 'today-next-text');
  const nextAction = button('view-button today-next-action', 'View activity', () => {
    const day = todayFor();
    const next = day && nextScheduled(day, shanghaiNow());
    if (!next) { refreshToday(); return; }
    activeCard = next.card;
    selectDay(day, 'activities');
    const index = [...panelFor(day).querySelectorAll('.card-column:not(.food-column) .trip-card')].indexOf(next.card);
    rows.children[index]?.scrollIntoView({ block: 'nearest' });
  });
  nextPanel.append(nextText, nextAction);
  nextPanel.hidden = true;
  header.append(date, title, highlight, nextPanel);

  const categories = element('div', 'view-categories');
  categories.setAttribute('aria-label', 'Day sections');
  categories.setAttribute('role', 'group');
  const activities = navigationButton('view-button', 'Activities', 'M9 4H5v17h14V4h-4 M9 3h6v4H9z M8 12l2 2 4-4 M8 17h8', () => showCategory('activities'));
  const food = navigationButton('view-button', 'Food options', 'M4 3v5a3 3 0 0 0 6 0V3 M7 3v18 M20 3c-4 2-5 6-5 10h5 M20 3v18', () => showCategory('food'));
  categories.append(activities, food);

  const rows = element('ul', 'view-rows');
  rows.setAttribute('aria-label', 'Activities');
  view.append(header, categories, rows);
  document.querySelector('.itinerary-layout').append(view);
  const dayPicker = document.querySelector('.day-picker');

  const details = viewerOnly(element('dialog', 'view-details'));
  details.setAttribute('aria-labelledby', 'view-details-title');
  const detailsTitle = element('h2');
  detailsTitle.id = 'view-details-title';
  const detailsContent = element('div');
  const detailsClose = button('view-button', 'Close', () => details.close());
  details.append(detailsTitle, detailsContent, detailsClose);
  document.querySelector('main').append(details);

  function hotelOptions(idPrefix, title) {
    const hotels = document.querySelector('.hotel-options').cloneNode(true);
    if (title) hotels.querySelector('h3').textContent = title;
    const list = hotels.querySelector('.card-list');
    for (const [index, location] of [...hotels.querySelectorAll('.hotel-location')].entries()) {
      const card = location.closest('.trip-card');
      const hotelHeading = card.querySelector('h4');
      const name = hotelHeading.textContent;
      const link = location.querySelector('a');
      const panel = element('div', 'view-card-details');
      panel.id = `${idPrefix}-hotel-${index + 1}`;
      panel.hidden = true;
      panel.append(locationDetails(link, name, {
        chineseName: location.querySelector('.hotel-name').textContent,
        chineseAddress: location.querySelector('.hotel-address').textContent,
        englishAddress: location.querySelector('.hotel-address-en').textContent,
      }));
      const status = cardStatus(card);
      const label = element('span', 'view-name', name);
      label.append(' ', element('span', 'view-card-status', status === 'highlight' ? 'Selected hotel' : 'Backup'));
      const control = cardDisclosure(list, panel, label);
      control.dataset.cardStatus = status;
      if (status === 'highlight') control.classList.add('view-row-featured');
      hotelHeading.replaceChildren(control);
      card.classList.remove('trip-card', 'trip-card-featured');
      location.replaceWith(panel);
    }
    return hotels;
  }

  const itineraryLayout = document.querySelector('.itinerary-layout');
  const sectionNav = viewerOnly(element('nav', 'section-nav'));
  sectionNav.setAttribute('aria-label', 'Trip sections');
  const sectionButtons = [
    navigationButton('view-button', 'Itinerary', 'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M8 14h3 M8 17h6', () => showSection('itinerary')),
    navigationButton('view-button', 'Essentials', 'M3 7h18v14H3z M8 7V4h8v3 M12 10v8 M8 14h8', () => showSection('essentials')),
  ];
  sectionNav.append(...sectionButtons);
  itineraryLayout.before(sectionNav);
  const essentials = viewerOnly(element('section', 'essentials-view'));
  essentials.id = 'essentials';
  essentials.setAttribute('aria-label', 'Travel essentials');
  itineraryLayout.after(essentials);

  function callLink(number, label) {
    const link = element('a', 'view-button essentials-call', label);
    link.href = 'tel:' + number;
    return link;
  }

  function sourceLink(href, label) {
    const link = element('a', 'essentials-source', label);
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  function essentialsGroup(name, className = '') {
    const group = element('section', 'essentials-group ' + className);
    group.append(element('h3', '', name));
    return group;
  }

  function renderEssentials() {
    const contacts = essentialsGroup('Emergency contacts', 'essentials-emergency');
    const emergencyNumbers = [
      ['Police', '报警', '110'],
      ['Ambulance', '急救', '120'],
      ['Fire and rescue', '火警', '119'],
    ];
    const emergencyGrid = element('div', 'essentials-emergency-grid');
    for (const [name, chinese, number] of emergencyNumbers) {
      const card = element('div', 'essentials-contact');
      const label = element('p', '', name);
      const translation = element('span', 'essentials-translation', chinese);
      translation.lang = 'zh-Hans';
      label.append(' · ', translation);
      const link = callLink(number, number);
      link.setAttribute('aria-label', `Call ${name} at ${number}`);
      card.append(label, link);
      emergencyGrid.append(card);
    }
    const publicService = element('div', 'essentials-contact essentials-contact-secondary');
    publicService.append(element('p', '', 'Shanghai public service helpline · Non-emergency'),
      callLink('12345', '12345'));
    contacts.append(emergencyGrid, publicService,
      sourceLink('https://english.shanghai.gov.cn/en-EmergencyNumbers/20240104/8eec5a3d2b864187af8f383cc6b94ae5.html', 'Official Shanghai hotline directory'));

    const consulate = essentialsGroup('Philippine Consulate General in Shanghai');
    const consulateAddress = element('div', 'essentials-contact essentials-consulate');
    const chineseAddress = '上海市长宁区延安西路1160号首信银都大厦301室';
    const map = element('a');
    map.href = 'https://uri.amap.com/search?keyword=' + encodeURIComponent(chineseAddress) + '&city=310000&callnative=1';
    consulateAddress.append(element('p', 'essentials-contact-label', 'Emergency assistance to Filipino nationals'),
      callLink('+8613917477112', '+86 139 1747 7112'),
      element('p', 'essentials-contact-label', 'Office enquiries'),
      callLink('+862162818020', '+86 21 6281 8020'),
      locationDetails(map, 'Philippine Consulate', {
        chineseName: '菲律宾驻上海总领事馆',
        chineseAddress,
        englishAddress: 'Suite 301, Metrobank Plaza, 1160 West Yan’an Road, Changning, Shanghai',
      }),
      sourceLink('https://mais1.cfo.gov.ph/china/', 'Philippine government contact directory'),
      sourceLink('https://www.philcham.org/philippine-consulate', 'Shanghai consulate contact information'));
    consulate.append(consulateAddress);

    const hotelGroup = essentialsGroup('Hotel addresses', 'essentials-hotels');
    const hotels = hotelOptions('essentials');
    hotels.querySelector('h3').remove();
    hotelGroup.append(hotels);

    const phrases = essentialsGroup('Useful Chinese phrases', 'essentials-phrases');
    const phraseGroups = [
      ['Emergency and help', [
        ['Please help me.', '请帮帮我。'],
        ['Please call the police.', '请帮我报警。'],
        ['Please call an ambulance.', '请帮我叫救护车。'],
        ['I need to see a doctor.', '我需要看医生。'],
        ['I lost my passport.', '我的护照丢了。'],
        ['Please help me contact the Philippine Consulate.', '请帮我联系菲律宾驻上海总领事馆。'],
      ]],
      ['Getting around', [
        ['Please take me to this address.', '请带我去这个地址。'],
        ['Please stop here.', '请在这里停车。'],
        ['Where is the metro station?', '请问地铁站在哪里？'],
        ['Where is the restroom?', '请问洗手间在哪里？'],
        ['Do you speak English?', '你会说英语吗？'],
        ['I don’t speak Chinese.', '我不会说中文。'],
      ]],
      ['Food and shopping', [
        ['How much is this?', '这个多少钱？'],
        ['Can I pay with Alipay?', '可以用支付宝付款吗？'],
        ['No chilli, please.', '请不要放辣椒。'],
        ['I have a food allergy.', '我有食物过敏。'],
        ['The bill, please.', '请结账。'],
        ['Thank you.', '谢谢。'],
      ]],
    ];
    for (const [label, entries] of phraseGroups) {
      const group = element('section', 'essentials-phrase-group');
      group.append(element('h4', '', label));
      const grid = element('div', 'essentials-phrase-grid');
      for (const [english, chinese] of entries) {
        const item = element('div', 'essentials-phrase');
        item.append(copyField(english, chinese));
        grid.append(item);
      }
      group.append(grid);
      phrases.append(group);
    }
    essentials.replaceChildren(contacts, hotelGroup, consulate, phrases,
      element('p', 'essentials-note', 'Emergency contact information should be reconfirmed before the 2027 trip. Calls require phone service.'));
  }

  function showSection(section, updateLink = true) {
    selectedSection = section;
    sectionNav.dataset.activeSection = section;
    const showingEssentials = section === 'essentials';
    sectionButtons[0].setAttribute('aria-pressed', String(!showingEssentials));
    sectionButtons[1].setAttribute('aria-pressed', String(showingEssentials));
    essentials.hidden = !showingEssentials;
    if (showingEssentials) {
      renderEssentials();
      essentials.scrollTop = 0;
    }
    if (updateLink) {
      const url = new URL(window.location.href);
      if (showingEssentials) url.hash = 'essentials';
      else if (url.hash === '#essentials') url.hash = '';
      if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url);
      if (getComputedStyle(sectionNav).position === 'sticky') sectionNav.scrollIntoView({ block: 'start' });
    }
  }

  const tripInfo = viewerOnly(navigationButton('view-button trip-info', 'Trip info', 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v6 M12 7h.01', () => {
    const heading = document.querySelector('#itinerary');
    openDetails('Trip info', element('p', 'card-meta', `Option ${option.code} · ${dateRange()}, 2027`),
      heading.nextElementSibling.cloneNode(true), heading.nextElementSibling.nextElementSibling.cloneNode(true), hotelOptions('trip-info'));
  }));
  const heroActions = viewerOnly(element('div', 'hero-actions'));
  heroActions.append(tripInfo, navigationButton('view-button passport-button', 'Passport', 'M5 3h14v18H5z M8 3v18 M17 11a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0 M10 11h7 M13.5 7.5c-2 2-2 5 0 7 2-2 2-5 0-7 M11 17h5', () => showPassport()));
  const optionPicker = viewerOnly(element('div', 'trip-options'));
  optionPicker.setAttribute('role', 'group');
  optionPicker.setAttribute('aria-label', 'Disneyland visit date');
  const optionButtons = options.map(plan => {
    const control = button('view-button', '', () => {
      option = plan;
      clearDayLink();
      savePreference(optionStorageKey, option.code);
      activeCard = undefined;
      for (const [index, button] of optionButtons.entries()) {
        button.setAttribute('aria-pressed', String(options[index] === option));
      }
      refreshDayRoutes();
      selectDay(todayFor() ?? rememberedDay(), category);
    });
    control.setAttribute('aria-pressed', String(plan === option));
    const label = element('span', '', `Option ${plan.code}`);
    if (plan === defaultOption) label.append(element('span', 'trip-option-recommendation', ' · Recommended'));
    const disneyDate = calendarDate(plan.order.indexOf(2));
    control.append(label, element('small', '', `Disneyland · ${formatDay.format(disneyDate)}`));
    return control;
  });
  optionPicker.append(...optionButtons);
  const travelTools = viewerOnly(element('div', 'travel-tools'));
  const todayBar = element('div', 'today-bar');
  const todayButton = navigationButton('view-button today-button', 'Today', 'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M9 15l2 2 4-4', () => {
    const day = todayFor();
    if (!day) { refreshToday(); return; }
    showSection('itinerary');
    clearDayLink();
    activeCard = undefined;
    selectDay(day);
    revealDayHeading();
  });
  const todayText = element('span', 'today-clock');
  todayBar.append(todayButton, todayText);
  const offlineBar = element('div', 'offline-bar');
  const offlineStatus = element('span', 'offline-status', 'Offline itinerary');
  offlineStatus.setAttribute('role', 'status');
  const offlineAction = navigationButton('view-button offline-action', 'Save for offline', 'M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5', saveOffline);
  const offlineProgress = element('span');
  offlineProgress.hidden = true;
  const offlineProgressBar = element('progress');
  offlineProgressBar.max = 100;
  offlineProgressBar.setAttribute('aria-label', 'Offline itinerary download');
  const offlineProgressText = element('span');
  offlineProgressText.setAttribute('aria-hidden', 'true');
  offlineProgress.append(offlineProgressBar, ' ', offlineProgressText);
  offlineBar.append(offlineStatus, offlineAction, offlineProgress);
  travelTools.append(todayBar, offlineBar);
  document.querySelector('.hero').append(heroActions, optionPicker, travelTools);

  function refreshToday() {
    if (root.classList.contains('shanghai-editor-mode')) return;
    const now = shanghaiNow();
    const today = todayFor(now);
    if (selected) date.textContent = formatDay.format(calendarDate(selected.index));
    for (const day of days) {
      day.link.classList.toggle('is-today', day === today);
      const label = day.link.querySelector('small');
      label.textContent = formatDay.format(calendarDate(day.index)) + (day === today ? ' · Today' : '');
    }
    todayButton.hidden = !today;
    todayButton.firstChild.textContent = today ? `Today · Day ${today.index + 1}` : 'Today';
    const remaining = Math.round((calendarDate(0).getTime() - now.date) / 86400000);
    todayText.textContent = today ? `${now.label} Shanghai` : remaining > 0
      ? `${remaining} ${remaining === 1 ? 'day' : 'days'} until departure` : 'Trip complete';
    nextPanel.hidden = selected !== today || !today;
    if (!today || selected !== today) return;
    date.textContent = `Today · ${formatDay.format(calendarDate(today.index))} · ${now.label} Shanghai`;
    const next = nextScheduled(today, now);
    if (next) {
      const minutes = next.minute - now.minute;
      nextText.textContent = `Next scheduled · ${next.time} · ${next.name} · ${minutes === 0 ? 'Now' : minutes < 60 ? `in ${minutes} min` : `in ${Math.floor(minutes / 60)}h ${minutes % 60}m`}`;
    } else {
      nextText.textContent = 'No upcoming fixed times · See today’s full plan below.';
    }
    nextAction.hidden = !next;
  }

  let offlineWorker;
  let offlineBusy = false;
  let offlineInfo;
  function showOfflineProgress(percent) {
    offlineProgressBar.value = percent;
    offlineProgressText.textContent = `${percent}%`;
    offlineProgress.hidden = false;
  }

  function workerRequest(action) {
    return new Promise((resolve, reject) => {
      const channel = new MessageChannel();
      const timer = setTimeout(() => { channel.port1.close(); reject(new Error('Offline operation timed out.')); }, action === 'save' ? 190000 : 60000);
      channel.port1.onmessage = event => {
        if (action === 'save' && event.data?.type === 'progress') {
          showOfflineProgress(event.data.percent);
          return;
        }
        clearTimeout(timer);
        channel.port1.close();
        resolve(event.data);
      };
      offlineWorker.postMessage({ action, online: navigator.onLine, progress: action === 'save' }, [channel.port2]);
    });
  }

  function renderOffline(info) {
    offlineInfo = info;
    const saved = info?.saved;
    const reachable = navigator.onLine === false ? false : info?.reachable;
    const label = saved ? (reachable === false ? 'Using saved copy' : info.update ? 'Update available' : 'Ready offline') : 'Save for offline';
    offlineBar.classList.toggle('offline-ready', Boolean(saved));
    offlineStatus.textContent = saved
      ? `${label} · Saved ${shanghaiSavedAt.format(new Date(saved.savedAt))} (Shanghai)`
      : reachable === false ? 'Offline copy unavailable · Connect to download' : 'Offline itinerary';
    if (info?.error) offlineStatus.textContent += ` · ${info.error}`;
    offlineAction.firstChild.textContent = info?.error ? 'Retry' : saved ? 'Update offline copy' : 'Save for offline';
    offlineAction.disabled = offlineBusy || reachable === false;
  }

  async function refreshOffline() {
    if (!offlineWorker || offlineBusy) return;
    try {
      const result = await workerRequest('status');
      if (!offlineBusy) renderOffline(result);
    } catch {
      if (!offlineBusy) renderOffline({ ...offlineInfo, error: 'Could not check offline storage.' });
    }
  }

  async function saveOffline() {
    if (!offlineWorker || offlineBusy) return;
    offlineBusy = true;
    offlineAction.disabled = true;
    offlineStatus.textContent = 'Downloading the full itinerary…';
    showOfflineProgress(0);
    try {
      const result = await workerRequest('save');
      if (result.error) renderOffline({ ...result, reachable: navigator.onLine });
      else {
        renderOffline(result);
        showOfflineProgress(100);
        showToast('Itinerary saved for offline', document.querySelector('dialog[open]') ?? offlineAction);
        await new Promise(resolve => setTimeout(resolve, toastDuration));
        // The next navigation loads the verified edition as one package.
        if (selected) {
          const url = new URL(location.href);
          url.hash = selectedSection === 'essentials' ? 'essentials' : selected.link.hash;
          history.replaceState(history.state, '', url);
        }
        location.reload();
      }
    } catch {
      renderOffline({ ...offlineInfo, error: 'Download did not finish. Please retry.' });
    } finally {
      offlineBusy = false;
      if (offlineInfo?.error) offlineProgress.hidden = true;
      if (offlineInfo) renderOffline(offlineInfo);
    }
  }

  async function initializeOffline() {
    if (document.querySelector('meta[name="shanghai-editor-revision"]')) {
      offlineStatus.textContent = 'Offline itinerary · Read-only preview';
      const link = element('a', 'view-button offline-action view-main-nav-button', 'Open offline preview');
      link.href = 'preview/';
      link.append(offlineAction.querySelector('svg'));
      offlineAction.replaceWith(link);
      return;
    }
    if (!window.isSecureContext || !('serviceWorker' in navigator) || location.protocol === 'file:') {
      offlineStatus.textContent = 'Offline saving requires a supported browser over HTTPS.';
      offlineAction.disabled = true;
      return;
    }
    offlineAction.disabled = true;
    try {
      const registration = await navigator.serviceWorker.register('service-worker.js');
      const ready = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, reject) => setTimeout(() => reject(new Error('Offline setup timed out.')), 20000)),
      ]);
      offlineWorker = registration.active ?? ready.active;
      await refreshOffline();
    } catch {
      offlineStatus.textContent = 'Offline setup unavailable. Reopen the site when connected.';
    }
    window.addEventListener('online', refreshOffline);
    window.addEventListener('offline', () => {
      if (offlineInfo && !offlineBusy) renderOffline(offlineInfo);
      refreshOffline();
    });
    window.addEventListener('focus', refreshOffline);
  }

  function dateRange() {
    return `${formatDate.format(calendarDate(0))} – ${formatDate.format(calendarDate(days.length - 1))}`;
  }

  function openDetails(heading, ...content) {
    detailsTitle.textContent = heading;
    detailsContent.replaceChildren(...content);
    const isPassport = content.some(node => node.classList.contains('passport-content'));
    details.classList.toggle('passport-details', isPassport);
    if (isPassport) details.prepend(detailsClose);
    else details.append(detailsClose);
    details.showModal();
  }

  function showPassport(stampId) {
    const content = element('div', 'passport-content');
    const intro = element('p', 'passport-intro', 'Your personal collection · saved in this browser');
    const checkin = element('section', 'passport-checkin');
    const selectedTitle = element('h3');
    const targetText = element('p', 'passport-target');
    const controls = element('div', 'passport-checkin-actions');
    const checkButton = button('view-button passport-check-button', 'Check in', checkLocation);
    const manualButton = button('view-button passport-manual-button', 'Collect manually', () => {
      if (!manualAvailable || busy || collectedStamps[stamp.id]) return;
      manualAvailable = false;
      notice = recordStamp(stamp, 'manual');
      render();
    });
    const feedback = element('p', 'passport-feedback');
    feedback.setAttribute('role', 'status');
    const storageNotice = element('p', 'passport-storage-notice');
    controls.append(checkButton, manualButton);
    checkin.append(selectedTitle, targetText, controls, feedback);

    const groups = [
      { name: 'Milestones', stamps: passportStamps.filter(item => !item.bonus) },
      { name: 'Bonus stamps', stamps: passportStamps.filter(item => item.bonus) },
    ];
    const stampButtons = new Map();
    let stamp = stampById.get(stampId) ?? passportStamps.find(item => !collectedStamps[item.id] && !item.pending) ?? passportStamps[0];
    let notice = '';
    let manualAvailable = false;
    let busy = false;
    let requestVersion = 0;

    for (const group of groups) {
      group.section = element('section', 'passport-collection');
      const heading = element('div', 'passport-progress-heading');
      heading.append(element('h3', '', group.name));
      group.count = element('span', 'passport-progress-count');
      heading.append(group.count);
      group.track = element('div', 'passport-progress-track');
      group.track.setAttribute('role', 'progressbar');
      group.track.setAttribute('aria-label', `${group.name} collected`);
      group.track.setAttribute('aria-valuemin', '0');
      group.track.setAttribute('aria-valuemax', String(group.stamps.length));
      group.fill = element('span');
      group.track.append(group.fill);
      const grid = element('div', 'passport-grid');
      for (const item of group.stamps) {
        const control = button('passport-stamp', '', () => {
          requestVersion++;
          stamp = item;
          notice = '';
          manualAvailable = false;
          busy = false;
          render();
          checkin.scrollIntoView({ block: 'nearest' });
        });
        const seal = element('span', 'passport-seal', item.symbol);
        seal.setAttribute('aria-hidden', 'true');
        const state = element('small', 'passport-stamp-state');
        control.append(seal, element('strong', 'passport-stamp-name', item.name), state);
        stampButtons.set(item.id, { control, state });
        grid.append(control);
      }
      group.section.append(heading, group.track, grid);
    }
    content.append(intro, checkin, ...groups.map(group => group.section), storageNotice);

    function render() {
      const blocked = stampEligibility(stamp);
      const collected = Boolean(collectedStamps[stamp.id]);
      selectedTitle.textContent = stamp.name;
      targetText.textContent = stamp.targets.map(target => target.name).join(' · ');
      targetText.hidden = !stamp.targets.length;
      checkButton.disabled = busy || collected || Boolean(blocked);
      checkButton.textContent = busy ? 'Checking location…' : 'Check in';
      manualButton.hidden = !manualAvailable || busy || collected || Boolean(blocked);
      feedback.textContent = notice || (collected ? stampStatus(stamp) : blocked || 'Check in when you are nearby.');
      storageNotice.textContent = passportStorageNotice;
      storageNotice.hidden = !passportStorageNotice;
      for (const group of groups) {
        const count = group.stamps.filter(item => collectedStamps[item.id]).length;
        group.count.textContent = `${count} of ${group.stamps.length} collected`;
        group.track.setAttribute('aria-valuenow', String(count));
        group.fill.style.width = `${100 * count / group.stamps.length}%`;
      }
      for (const item of passportStamps) {
        const { control, state } = stampButtons.get(item.id);
        const collected = Boolean(collectedStamps[item.id]);
        control.setAttribute('aria-pressed', String(stamp.id === item.id));
        control.dataset.collected = String(collected);
        control.dataset.bonus = String(Boolean(item.bonus));
        state.textContent = collected ? stampStatus(item) : stampEligibility(item) || 'Available to check in';
      }
    }

    function checkLocation() {
      if (busy || collectedStamps[stamp.id] || stampEligibility(stamp)) return;
      const version = ++requestVersion;
      const targetStamp = stamp;
      const active = () => requestVersion === version && details.open && detailsContent.contains(content);
      busy = true;
      manualAvailable = false;
      notice = 'Checking your location…';
      render();
      const unavailable = message => {
        if (!active()) return;
        busy = false;
        manualAvailable = true;
        notice = message;
        render();
      };
      if (!navigator.geolocation) {
        unavailable('Location is unavailable. Retry or collect manually.');
        return;
      }
      try {
        navigator.geolocation.getCurrentPosition(position => {
          if (!active()) return;
          const { latitude, longitude, accuracy } = position.coords;
          if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 || !Number.isFinite(longitude) || Math.abs(longitude) > 180 ||
              !Number.isFinite(accuracy) || accuracy <= 0 || accuracy > 100 ||
              !Number.isFinite(position.timestamp) || Date.now() - position.timestamp > 60000) {
            unavailable('The location is too inaccurate or stale. Retry or collect manually.');
            return;
          }
          busy = false;
          const nearby = targetStamp.targets.some(target => distanceMeters(position.coords, target) <= target.radius);
          notice = nearby ? recordStamp(targetStamp, 'gps') : 'Outside the check-in area. Try again when closer.';
          render();
        }, error => {
          const message = error.code === 1 ? 'Location permission was denied.'
            : error.code === 3 ? 'The location check timed out.' : 'Location is unavailable.';
          unavailable(`${message} Retry or collect manually.`);
        }, { enableHighAccuracy: true, maximumAge: 0, timeout: 25000 });
      } catch {
        unavailable('Location is unavailable. Retry or collect manually.');
      }
    }

    refreshOpenPassport = render;
    render();
    openDetails('Shanghai Passport', content);
  }

  details.addEventListener('close', () => {
    if (!details.open) refreshOpenPassport = undefined;
  });
  window.addEventListener('storage', event => {
    if (event.key !== passportKey && event.key !== null) return;
    collectedStamps = readPassportProgress();
    refreshStampButtons();
    refreshOpenPassport?.();
  });

  function setCardExpanded(control, expanded) {
    control.setAttribute('aria-expanded', String(expanded));
    document.getElementById(control.getAttribute('aria-controls')).hidden = !expanded;
  }

  function cardDisclosure(container, panel, label, onToggle = () => {}) {
    const control = button('view-row', '', () => {
      const expanded = '.view-row[aria-expanded="true"]';
      const previous = container.querySelector(`:scope > li > ${expanded}, :scope > li > h4 > ${expanded}, :scope > li > .view-meal-group > .view-meal-list > li > ${expanded}`);
      const opening = previous !== control;
      if (previous) setCardExpanded(previous, false);
      onToggle(opening);
      if (opening) {
        setCardExpanded(control, true);
        panel.scrollIntoView({ block: 'nearest' });
      }
    });
    control.setAttribute('aria-controls', panel.id);
    control.setAttribute('aria-expanded', String(!panel.hidden));
    const arrow = element('span', 'view-arrow', '›');
    arrow.setAttribute('aria-hidden', 'true');
    control.append(label, arrow);
    return control;
  }

  function selectDay(day, section = 'activities') {
    selected = day;
    for (const entry of days) {
      entry.panel.hidden = entry !== day;
      if (entry === day) entry.link.setAttribute('aria-current', 'true');
      else entry.link.removeAttribute('aria-current');
    }
    showCategory(section);
  }

  function cardStatus(card) {
    const status = card.dataset.cardStatus;
    return ['highlight', 'standard', 'optional'].includes(status) ? status
      : card.classList.contains('trip-card-featured') ? 'highlight' : 'standard';
  }

  function cardName(tag, name, status) {
    const label = element(tag, 'view-name', name);
    label.append(' ', element('span', 'view-card-status', status[0].toUpperCase() + status.slice(1)));
    return label;
  }

  const mealOrder = ['breakfast', 'lunch', 'snacks', 'dinner'];
  const mealIcons = {
    breakfast: 'M3 17h18 M5 21h14 M7 17a5 5 0 0 1 10 0 M12 4v4 M4 9l2 2 M20 9l-2 2',
    lunch: 'M3 11h18a9 9 0 0 1-18 0z M8 21h8 M9 7V4 M15 7V4',
    snacks: 'M21 13a9 9 0 1 1-10-10 4 4 0 0 0 5 5 4 4 0 0 0 5 5z M8 10h.01 M14 13h.01 M10 17h.01 M16 17h.01',
    dinner: 'M2 18h20 M4 18a8 8 0 0 1 16 0 M12 10V7 M10 7h4 M5 21h14',
  };

  function foodMeal(label) {
    const meal = label.trim().toLowerCase().match(/^(breakfast|lunch|snacks?|dinner|convenience store)\b/)?.[0];
    return meal === 'snack' || meal === 'convenience store' ? 'snacks' : meal;
  }

  function groupFoodCards(items) {
    const groups = [];
    let currentMeal;
    let list;
    for (const item of items) {
      const meal = item.dataset.meal;
      if (!meal) {
        groups.push(item);
        currentMeal = undefined;
        continue;
      }
      if (meal !== currentMeal) {
        currentMeal = meal;
        const group = element('li');
        group.dataset.meal = meal;
        const disclosure = element('details', 'view-meal-group');
        disclosure.open = true;
        const summary = element('summary', 'view-meal-summary', meal[0].toUpperCase() + meal.slice(1));
        const arrow = element('span', 'view-arrow', '›');
        arrow.setAttribute('aria-hidden', 'true');
        summary.append(outlineIcon(mealIcons[meal]), arrow);
        list = element('ul', 'view-meal-list');
        disclosure.append(summary, list);
        group.append(disclosure);
        groups.push(group);
      }
      list.append(item);
    }
    return groups;
  }

  function showCategory(key) {
    if (root.classList.contains('shanghai-editor-mode')) return;
    category = key;
    const source = panelFor(selected);
    header.classList.toggle('is-disney-day', selected.link.classList.contains('is-disney-day'));
    date.textContent = formatDay.format(calendarDate(selected.index));
    title.textContent = source.querySelector('h3').textContent;
    highlight.textContent = source.querySelector('.day-anchor')?.textContent ?? '';
    highlight.hidden = !highlight.textContent;
    activities.setAttribute('aria-pressed', String(category === 'activities'));
    food.setAttribute('aria-pressed', String(category === 'food'));
    const column = category === 'activities' ? '.card-column:not(.food-column)' : '.food-column';
    rows.setAttribute('aria-label', category === 'activities' ? 'Activities' : 'Food options');
    const cards = Array.from(source.querySelectorAll(`${column} .trip-card`), card => {
      const time = card.querySelector('.card-meta').textContent;
      const meal = key === 'food' ? foodMeal(time) : undefined;
      return { card, time, meal, order: meal ? mealOrder.indexOf(meal) : mealOrder.length };
    });
    if (key === 'food') cards.sort((a, b) => a.order - b.order);
    const items = cards.map(({ card, time, meal }, index) => {
      const item = element('li');
      if (meal) item.dataset.meal = meal;
      const status = cardStatus(card);
      if (card.dataset.cardTheme === 'disney') item.classList.add('view-card-disney');
      const alwaysExpanded = card.hasAttribute('data-always-expanded');
      const name = card.querySelector('h5').textContent;
      const panel = element('div', 'view-card-details');
      panel.id = `view-card-details-${index + 1}`;
      panel.hidden = !alwaysExpanded && card !== activeCard;
      const note = card.querySelector('p:not(.card-meta)').cloneNode(true);
      const mapLinks = [];
      for (const link of note.querySelectorAll('a')) {
        if (!/(^|\.)amap\.com$/i.test(link.hostname)) continue;
        const destination = link.querySelector('.sr-only') ?? element('span', 'sr-only', ` for ${name}`);
        mapLinks.push(mapButton(link, destination));
        link.remove();
      }
      panel.append(...formatCardNote(note));
      const stops = card.querySelector('.activity-stops');
      const hasHotels = card.hasAttribute('data-hotel-options');
      const hasPickupOptions = card.dataset.hotelOptions === 'pickup';
      if (hasHotels) panel.append(hotelOptions(panel.id, hasPickupOptions ? 'Starting hotel & backup' : undefined));
      if (stops || (!hasHotels && !mapLinks.length)) {
        const links = stops?.querySelectorAll('a') ?? [];
        const inlineExits = new Set([...panel.querySelectorAll('a[data-metro-exit]')].map(link => link.dataset.metroExit));
        const navigation = activityStops(links, card.dataset.routeMap, note.textContent, inlineExits);
        if (hasPickupOptions) {
          const title = links.length === 1 ? `Destination · ${links[0].textContent}` : 'Destination';
          navigation.prepend(element('h3', '', title));
        }
        if (navigation.childElementCount) panel.append(navigation);
      } else {
        panel.append(...mapLinks);
      }
      const stampIds = (card.dataset.passportStamps ?? '').split(/\s+/).filter(id => stampById.has(id));
      if (stampIds.length) {
        const actions = element('div', 'view-passport-actions');
        for (const id of stampIds) {
          const control = button('view-button passport-stamp-link', '', () => showPassport(id));
          control.dataset.passportStamp = id;
          actions.append(control);
        }
        panel.append(actions);
      }
      const timeLabel = element('span', 'view-time', time);
      if (alwaysExpanded) {
        const heading = element('header', 'view-row view-row-static');
        heading.dataset.cardStatus = status;
        heading.append(timeLabel, cardName('h3', name, status));
        item.append(heading, panel);
        return item;
      }
      const label = cardName('span', name, status);
      const control = cardDisclosure(rows, panel, label, opening => {
        activeCard = opening ? card : undefined;
      });
      control.dataset.cardStatus = status;
      if (status === 'highlight') {
        control.classList.add('view-row-featured');
      }
      control.prepend(timeLabel);
      item.append(control, panel);
      return item;
    });
    if (!items.length) items.push(element('li', 'view-empty', category === 'food' ? 'No food options yet.' : 'No activities yet.'));
    rows.replaceChildren(...(key === 'food' ? groupFoodCards(items) : items));
    refreshStampButtons();
    refreshToday();
    rows.scrollTop = 0;
  }

  function formatCardNote(note) {
    if (note.childElementCount) return [note];
    const bullet = /^•\s+/;
    const numbered = /^(\d+)\.\s+/;
    // A station note can specify the planned lines after a pipe, e.g. (南京东路站 | Line 10).
    const metroLine = /(\bLine\s+(?:1[0-8]|[1-9])\b)/i;
    const lineText = text => text.split(metroLine).map((part, index) =>
      index % 2 ? metroLineBadge(part.match(/\d+/)[0], part) : part);
    return note.textContent.trim().split(/\n[ \t]*\n/).map(block => {
      const routes = metroRoutes(block);
      const names = block.split(metroNoteName).filter((_, index) => index % 2)
        .map(token => metroNoteDetails(token).name);
      const stationsWithExits = new Set(names.filter(name => name.endsWith('号口'))
        .map(name => name.replace(/\d+号口$/, '')));
      const linked = new Set();
      const routeText = text => text.split(metroNoteName).flatMap((part, index) => {
        if (!(index % 2)) return lineText(part);
        const { name, lines } = metroNoteDetails(part);
        const isExit = name.endsWith('号口');
        const metro = metroMapDetails(name, lines ?? metroRouteLines(routes, name));
        if (isExit) return [metroMapButton(name, metro)];
        const control = copyControl('Metro station', name, metro);
        if (linked.has(part) || stationsWithExits.has(name)) return [control];
        linked.add(part);
        return [control, ' ', metroMapButton(name, metro)];
      });
      const lines = block.split('\n');
      const ordered = lines.every(line => numbered.test(line));
      const marker = ordered ? numbered : bullet;
      if (!lines.every(line => marker.test(line))) {
        const paragraph = element('p', 'view-note-block');
        paragraph.append(...routeText(block));
        return paragraph;
      }
      const list = element(ordered ? 'ol' : 'ul', 'view-note-block');
      if (ordered) list.start = Number(lines[0].match(numbered)[1]);
      for (const line of lines) {
        const item = element('li');
        const content = line.replace(marker, '');
        const labelEnd = ordered ? content.indexOf(' · ') : -1;
        if (labelEnd < 0) item.append(...routeText(content));
        else {
          const label = element('strong');
          label.append(...routeText(content.slice(0, labelEnd)));
          item.append(label, ' · ');
          const description = content.slice(labelEnd + 3);
          const priority = /^(Priority: [^.]+)(.*)$/.exec(description);
          if (priority) item.append(element('strong', 'view-priority-ride', priority[1]));
          const remaining = priority ? priority[2] : description;
          const parts = remaining.split(/\*\*([^*]+)\*\*/g);
          item.append(...parts.flatMap((part, index) =>
            index % 2 ? [element('strong', 'view-standard-ride', part)] : routeText(part)));
        }
        list.append(item);
      }
      return list;
    });
  }

  function revealDayHeading() {
    if (root.classList.contains('shanghai-editor-mode') || getComputedStyle(dayPicker).position !== 'sticky') return;
    const headingTop = view.getBoundingClientRect().top;
    const pickerBottom = dayPicker.getBoundingClientRect().bottom;
    if (headingTop < pickerBottom) window.scrollBy(0, headingTop - pickerBottom);
  }

  for (const day of days) {
    day.route = viewerOnly(element('span', 'day-route'));
    day.link.append(day.route);
    day.link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (!root.classList.contains('shanghai-editor-mode')) {
        clearDayLink();
        lastDays.set(option.code, day.link.hash);
        savePreference(dayStorageKey(option.code), day.link.hash);
      }
      selectDay(day);
      revealDayHeading();
    });
  }

  root.classList.add('itinerary-ready');
  drawSnowBackground();
  refreshDayRoutes();
  selectDay(dayWithHash(window.location.hash) ?? todayFor() ?? rememberedDay());
  showSection(selectedSection, false);
  initializeOffline();
  setInterval(refreshToday, 15000);
  window.addEventListener('focus', refreshToday);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshToday(); });
  document.addEventListener('shanghai-editor-mode', () => {
    refreshDayRoutes();
    showCategory(category);
    if (!root.classList.contains('shanghai-editor-mode')) showSection(selectedSection, false);
  });
})();
