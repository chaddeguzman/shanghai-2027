'use strict';

(() => {
  const root = document.documentElement;
  const days = Array.from(document.querySelectorAll('.day-picker a'), link => ({
    link,
    panel: document.getElementById(link.hash.slice(1)),
  }));
  let selected;
  let category = 'activities';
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

  function refreshDayRoutes() {
    for (const day of days) day.route.textContent = day.panel.querySelector('h3').textContent;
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
    rows.setAttribute('aria-label', category === 'activities' ? 'Activities' : 'Food options');
    const cards = [...source.querySelectorAll(`${column} .trip-card`)];
    const items = cards.map(card => {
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
      const label = element('span', 'view-name', name);
      if (card.classList.contains('trip-card-featured')) {
        control.classList.add('view-row-featured');
        label.append(element('span', 'sr-only', ' (Highlighted)'));
      }
      const arrow = element('span', 'view-arrow', '›');
      arrow.setAttribute('aria-hidden', 'true');
      control.append(element('span', 'view-time', time), label, arrow);
      item.append(control);
      return item;
    });
    if (!items.length) items.push(element('li', 'view-empty', category === 'food' ? 'No food options yet.' : 'No activities yet.'));
    rows.replaceChildren(...items);
    rows.scrollTop = 0;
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
      selectDay(day);
      revealDayHeading();
    });
  }

  root.classList.add('itinerary-ready');
  refreshDayRoutes();
  selectDay(days.find(day => day.link.hash === window.location.hash) ?? days[0]);
  document.addEventListener('shanghai-editor-mode', () => {
    refreshDayRoutes();
    showCategory(category);
  });
})();
