'use strict';

(() => {
  const root = document.documentElement;
  const days = Array.from(document.querySelectorAll('.day-picker a'), (link, index) => ({
    index,
    link,
    panel: document.getElementById(link.hash.slice(1)),
  }));
  // The editable source follows Option C. Other options reuse its whole days.
  const options = [
    { code: 'A', start: 24, order: [1, 5, 2, 3, 7, 4, 6, 8] },
    { code: 'B', start: 25, order: [1, 2, 3, 7, 4, 5, 6, 8] },
    { code: 'C', start: 26, order: [1, 2, 3, 4, 5, 6, 7, 8] },
  ];
  const formatDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const formatDay = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  const alternateTravel = {
    outbound: ['Flight time TBD', 'Outbound flight · MNL → PVG', '• Confirm the flight number, times and baggage allowance.\n• Allow time for bags and hotel transfer.'],
    checkout: ['Before airport transfer', 'Check out of the hotel', 'Pack and check out before the airport transfer. Set a time once the return flight is chosen.'],
    transfer: ['Based on flight time', 'Transfer to Shanghai Pudong Airport (PVG)', '• Schedule the transfer around the return flight.\n• Confirm the terminal and airline check-in cutoff.'],
    return: ['Flight time TBD', 'Return flight · PVG → MNL', 'Confirm the flight number, times and baggage allowance.'],
  };
  const defaultOption = options[2];
  const optionStorageKey = 'shanghai-2027.date-option';
  const dayStorageKey = code => `shanghai-2027.selected-day.${code}`;
  const savedCode = readPreference(optionStorageKey);
  const lastDays = new Map(options.map(plan => [plan.code, readPreference(dayStorageKey(plan.code))]));
  let option = options.find(plan => plan.code === savedCode) ?? defaultOption;
  let selected;
  let category = 'activities';
  let activeCard;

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

  function calendarDate(plan, index) {
    return new Date(Date.UTC(2027, 10, plan.start + index));
  }

  function panelFor(day) {
    return days[option.order[day.index] - 1].panel;
  }

  function refreshDayRoutes() {
    const editing = root.classList.contains('shanghai-editor-mode');
    for (const day of days) {
      const panel = editing ? day.panel : panelFor(day);
      day.route.textContent = panel.querySelector('h3').textContent;
      day.link.querySelector('small').textContent = editing
        ? panel.querySelector('time').textContent
        : formatDay.format(calendarDate(option, day.index));
    }
  }

  function button(className, text, action) {
    const node = element('button', className, text);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }

  function mapButton(link, destination) {
    link.classList.add('view-button', 'view-map-link');
    link.replaceChildren('Open in AMap', destination);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  function copyField(label, text, status) {
    const row = element('div', 'view-stop-field');
    const value = element('span', '', text);
    value.lang = 'zh-Hans';
    const control = button('view-copy-field', '', async () => {
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = `${label} copied.`;
      } catch {
        const selection = window.getSelection();
        if (selection) {
          const range = document.createRange();
          range.selectNodeContents(value);
          selection.removeAllRanges();
          selection.addRange(range);
        }
        status.textContent = 'Copy unavailable. Select and copy the text manually.';
      }
    });
    control.setAttribute('aria-label', `Copy ${label.toLowerCase()}: ${text}`);
    control.append(value);
    row.append(element('span', 'view-stop-label', label), control);
    return row;
  }

  function locationDetails(link, name, { chineseName, chineseAddress, englishAddress }) {
    const stop = element('div', 'view-stop');
    const status = element('p', 'view-copy-status');
    status.setAttribute('role', 'status');
    const english = element('p', 'view-stop-field');
    english.append(element('span', 'view-stop-label', 'English address'), document.createTextNode(englishAddress));
    const map = mapButton(link.cloneNode(false), element('span', 'sr-only', ` for ${name}`));
    stop.append(copyField('Chinese name', chineseName, status),
      copyField('Chinese address', chineseAddress, status), english, map, status);
    return stop;
  }

  function activityStops(stops) {
    const navigation = element('div', 'view-stops');
    for (const link of stops) {
      const stop = locationDetails(link, link.textContent, link.dataset);
      if (stops.length > 1) stop.prepend(element('h4', '', link.textContent));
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
  header.append(date, title, highlight);

  const categories = element('div', 'view-categories');
  categories.setAttribute('aria-label', 'Day sections');
  categories.setAttribute('role', 'group');
  const activities = button('view-button', 'Activities', () => showCategory('activities'));
  const food = button('view-button', 'Food options', () => showCategory('food'));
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
  details.append(detailsTitle, detailsContent, button('view-button', 'Close', () => details.close()));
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
      hotelHeading.replaceChildren(cardDisclosure(list, panel, element('span', 'view-name', name)));
      card.classList.remove('trip-card');
      location.replaceWith(panel);
    }
    return hotels;
  }

  const tripInfo = viewerOnly(button('view-button trip-info', 'Trip info', () => {
    const heading = document.querySelector('#itinerary');
    openDetails('Trip info', element('p', 'card-meta', `Option ${option.code} · ${dateRange(option)}, 2027`),
      heading.nextElementSibling.cloneNode(true), heading.nextElementSibling.nextElementSibling.cloneNode(true), hotelOptions('trip-info'));
  }));
  const optionPicker = viewerOnly(element('div', 'trip-options'));
  optionPicker.setAttribute('role', 'group');
  optionPicker.setAttribute('aria-label', 'Provisional trip dates');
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
      selectDay(rememberedDay(), category);
    });
    control.setAttribute('aria-pressed', String(plan === option));
    const label = element('span', '', `Option ${plan.code}`);
    if (plan === defaultOption) label.append(element('span', 'trip-option-recommendation', ' · Recommended'));
    control.append(label, element('small', '', dateRange(plan)));
    return control;
  });
  optionPicker.append(...optionButtons);
  document.querySelector('.hero').append(tripInfo, optionPicker);

  function dateRange(plan) {
    return `${formatDate.format(calendarDate(plan, 0))} – ${formatDate.format(calendarDate(plan, days.length - 1))}`;
  }

  function openDetails(heading, ...content) {
    detailsTitle.textContent = heading;
    detailsContent.replaceChildren(...content);
    details.showModal();
  }

  function setCardExpanded(control, expanded) {
    control.setAttribute('aria-expanded', String(expanded));
    document.getElementById(control.getAttribute('aria-controls')).hidden = !expanded;
  }

  function cardDisclosure(container, panel, label, onToggle = () => {}) {
    const control = button('view-row', '', () => {
      const expanded = '.view-row[aria-expanded="true"]';
      const previous = container.querySelector(`:scope > li > ${expanded}, :scope > li > h4 > ${expanded}`);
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

  function showCategory(key) {
    if (root.classList.contains('shanghai-editor-mode')) return;
    category = key;
    const source = panelFor(selected);
    date.textContent = formatDay.format(calendarDate(option, selected.index));
    title.textContent = source.querySelector('h3').textContent;
    highlight.textContent = source.querySelector('.day-anchor')?.textContent ?? '';
    highlight.hidden = !highlight.textContent;
    activities.setAttribute('aria-pressed', String(category === 'activities'));
    food.setAttribute('aria-pressed', String(category === 'food'));
    const column = category === 'activities' ? '.card-column:not(.food-column)' : '.food-column';
    rows.setAttribute('aria-label', category === 'activities' ? 'Activities' : 'Food options');
    const cards = [...source.querySelectorAll(`${column} .trip-card`)];
    const items = cards.map((card, index) => {
      const item = element('li');
      if (card.dataset.cardTheme === 'disney') item.classList.add('view-card-disney');
      const alwaysExpanded = card.hasAttribute('data-always-expanded');
      const override = option === defaultOption ? undefined : alternateTravel[card.dataset.optionC];
      const [time, name] = override ?? [card.querySelector('.card-meta').textContent, card.querySelector('h5').textContent];
      const panel = element('div', 'view-card-details');
      panel.id = `view-card-details-${index + 1}`;
      panel.hidden = !alwaysExpanded && card !== activeCard;
      const note = override ? element('p', '', override[2]) : card.querySelector('p:not(.card-meta)').cloneNode(true);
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
      if (hasHotels) panel.append(hotelOptions(panel.id, hasPickupOptions ? 'Possible pickup points' : undefined));
      if (stops || (!hasHotels && !mapLinks.length)) {
        const links = stops?.querySelectorAll('a') ?? [];
        const navigation = activityStops(links);
        if (hasPickupOptions) {
          const title = links.length === 1 ? `Destination · ${links[0].textContent}` : 'Destination';
          navigation.prepend(element('h3', '', title));
        }
        panel.append(navigation);
      } else {
        panel.append(...mapLinks);
      }
      const timeLabel = element('span', 'view-time', time);
      if (alwaysExpanded) {
        const heading = element('header', 'view-row view-row-static');
        heading.append(timeLabel, element('h3', 'view-name', name));
        item.append(heading, panel);
        return item;
      }
      const label = element('span', 'view-name', name);
      const control = cardDisclosure(rows, panel, label, opening => {
        activeCard = opening ? card : undefined;
      });
      if (card.classList.contains('trip-card-featured')) {
        control.classList.add('view-row-featured');
        label.append(element('span', 'sr-only', ' (Highlighted)'));
      }
      control.prepend(timeLabel);
      item.append(control, panel);
      return item;
    });
    if (!items.length) items.push(element('li', 'view-empty', category === 'food' ? 'No food options yet.' : 'No activities yet.'));
    rows.replaceChildren(...items);
    rows.scrollTop = 0;
  }

  function formatCardNote(note) {
    if (note.childElementCount) return [note];
    const bullet = /^•\s+/;
    const numbered = /^(\d+)\.\s+/;
    return note.textContent.trim().split(/\n[ \t]*\n/).map(block => {
      const lines = block.split('\n');
      const ordered = lines.every(line => numbered.test(line));
      const marker = ordered ? numbered : bullet;
      if (!lines.every(line => marker.test(line))) return element('p', 'view-note-block', block);
      const list = element(ordered ? 'ol' : 'ul', 'view-note-block');
      if (ordered) list.start = Number(lines[0].match(numbered)[1]);
      for (const line of lines) {
        const item = element('li');
        const content = line.replace(marker, '');
        const labelEnd = ordered ? content.indexOf(' · ') : -1;
        if (labelEnd < 0) item.textContent = content;
        else item.append(element('strong', '', content.slice(0, labelEnd)), ' · ', content.slice(labelEnd + 3));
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
  selectDay(dayWithHash(window.location.hash) ?? rememberedDay());
  document.addEventListener('shanghai-editor-mode', () => {
    refreshDayRoutes();
    showCategory(category);
  });
})();
