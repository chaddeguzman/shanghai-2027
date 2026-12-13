'use strict';

const days = Array.from(document.querySelectorAll('.day-picker a'), link => ({
  link,
  panel: document.getElementById(link.hash.slice(1)),
}));

function selectDay(selected) {
  for (const day of days) {
    const current = day === selected;
    day.panel.hidden = !current;

    if (current) {
      day.link.setAttribute('aria-current', 'true');
    } else {
      day.link.removeAttribute('aria-current');
    }
  }
}

for (const day of days) {
  day.link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectDay(day);
  });
}

selectDay(days.find(day => day.link.hash === window.location.hash) ?? days[0]);
