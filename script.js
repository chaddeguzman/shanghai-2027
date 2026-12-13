'use strict';

(() => {
  const root = document.documentElement;
  const days = Array.from(document.querySelectorAll('.day-picker a'), link => ({
    link,
    panel: document.getElementById(link.hash.slice(1)),
  }));
  let selected;
  let category = 'activities';
  let page = 0;
  let cards = [];
  let activeCard;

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

  function button(className, text, action) {
    const node = element('button', className, text);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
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
  const pager = element('div', 'view-pager');
  const previous = button('view-button', 'Previous', () => showPage(page - 1));
  const next = button('view-button', 'Next', () => showPage(page + 1));
  const countLabel = element('span', 'view-count');
  countLabel.setAttribute('role', 'status');
  pager.append(previous, countLabel, next);
  view.append(header, categories, rows, pager);
  document.querySelector('.itinerary-layout').append(view);

  const details = viewerOnly(element('dialog', 'view-details'));
  details.setAttribute('aria-labelledby', 'view-details-title');
  const detailsTitle = element('h2');
  detailsTitle.id = 'view-details-title';
  const detailsContent = element('div');
  details.append(detailsTitle, detailsContent, button('view-button', 'Close', () => details.close()));
  document.querySelector('main').append(details);

  const tripInfo = viewerOnly(button('view-button trip-info', 'Trip info', () => {
    const heading = document.querySelector('#itinerary');
    openDetails('Trip info', heading.nextElementSibling.cloneNode(true), heading.nextElementSibling.nextElementSibling.cloneNode(true));
  }));
  document.querySelector('.hero').append(tripInfo);

  function openDetails(heading, ...content) {
    detailsTitle.textContent = heading;
    detailsContent.replaceChildren(...content);
    details.showModal();
  }

  function selectDay(day) {
    selected = day;
    for (const entry of days) {
      entry.panel.hidden = entry !== day;
      if (entry === day) entry.link.setAttribute('aria-current', 'true');
      else entry.link.removeAttribute('aria-current');
    }
    showCategory('activities');
  }

  function showCategory(key) {
    if (root.classList.contains('shanghai-editor-mode')) return;
    category = key;
    const source = selected.panel;
    date.textContent = source.querySelector('time').textContent;
    title.textContent = source.querySelector('h3').textContent;
    highlight.textContent = source.querySelector('.day-anchor')?.textContent ?? '';
    highlight.hidden = !highlight.textContent;
    activities.setAttribute('aria-pressed', String(category === 'activities'));
    food.setAttribute('aria-pressed', String(category === 'food'));
    const column = category === 'activities' ? '.card-column:not(.food-column)' : '.food-column';
    cards = [...source.querySelectorAll(`${column} .trip-card`)];
    showPage(0);
  }

  function showPage(requested) {
    if (root.classList.contains('shanghai-editor-mode')) return;
    const layout = getComputedStyle(rows);
    const rowHeight = parseFloat(layout.gridAutoRows);
    const gap = parseFloat(layout.rowGap);
    const capacity = Math.max(1, Math.floor((rows.clientHeight + gap) / (rowHeight + gap)) || 1);
    const pages = Math.max(1, Math.ceil(cards.length / capacity));
    page = Math.max(0, Math.min(requested, pages - 1));
    const start = page * capacity;
    const items = cards.slice(start, start + capacity).map(card => {
      const item = element('li');
      const name = card.querySelector('h5').textContent;
      const time = card.querySelector('.card-meta').textContent;
      const control = button('view-row', '', () => {
        rows.querySelector('[aria-current="true"]')?.removeAttribute('aria-current');
        control.setAttribute('aria-current', 'true');
        activeCard = card;
        openDetails(name, element('p', 'card-meta', time), card.querySelector('p:not(.card-meta)').cloneNode(true));
      });
      control.setAttribute('aria-haspopup', 'dialog');
      if (card === activeCard) control.setAttribute('aria-current', 'true');
      if (card.classList.contains('trip-card-featured')) control.classList.add('view-row-featured');
      const arrow = element('span', 'view-arrow', '›');
      arrow.setAttribute('aria-hidden', 'true');
      control.append(element('span', 'view-time', time), element('span', 'view-name', name), arrow);
      item.append(control);
      return item;
    });
    if (!items.length) items.push(element('li', 'view-empty', category === 'food' ? 'No food options yet.' : 'No activities yet.'));
    rows.replaceChildren(...items);
    const focused = document.activeElement;
    pager.classList.toggle('view-pager-active', pages > 1);
    previous.disabled = page === 0;
    next.disabled = page === pages - 1;
    countLabel.textContent = `${page + 1} / ${pages}`;
    if ((focused === previous && previous.disabled) || (focused === next && next.disabled)) {
      (pages === 1 ? activities : page === 0 ? next : previous).focus();
    }
  }

  for (const day of days) {
    day.link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectDay(day);
    });
  }

  root.classList.add('itinerary-ready');
  selectDay(days.find(day => day.link.hash === window.location.hash) ?? days[0]);
  new ResizeObserver(() => showPage(page)).observe(rows);
  document.addEventListener('shanghai-editor-mode', () => showCategory(category));
})();
