const timeOpts = { hour: 'numeric', minute: '2-digit', hour12: true };
const dateOpts = { weekday: 'short', month: 'short', day: 'numeric' };
const zones = [
  { id: 'America/New_York', elTime: 'nyTime', elDate: 'nyDate' },
  { id: 'America/Chicago', elTime: 'chiTime', elDate: 'chiDate' },
  { id: 'America/Los_Angeles', elTime: 'laTime', elDate: 'laDate' },
];

const gradients = {
  dawn: 'linear-gradient(135deg, #ff9a5c, #ffcf77)',
  morning: 'linear-gradient(135deg, #74c0fc, #e9f5ff)',
  afternoon: 'linear-gradient(135deg, #3b9ede, #90caf9)',
  evening: 'linear-gradient(135deg, #c2410c, #7c3aed)',
  night: 'linear-gradient(135deg, #0f172a, #1e3a5f)',
};

const icons = {
  dawn: 'ph-sun-horizon',
  morning: 'ph-sun-horizon',
  afternoon: 'ph-sun',
  evening: 'ph-cloud-sun',
  night: 'ph-moon-stars',
};

const greetings = {
  dawn: 'Good Morning',
  morning: 'Good Morning',
  afternoon: 'Good Afternoon',
  evening: 'Good Evening',
  night: 'Good Night',
};

let currentPeriod = '';

function getPeriod(hour) {
  if (hour >= 5 && hour < 7) return 'dawn';
  if (hour >= 7 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 20) return 'evening';
  return 'night';
}

function fmt(date, tz, opts) {
  return new Intl.DateTimeFormat('en-US', { ...opts, timeZone: tz }).format(date);
}

function getETHour(date) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hour12: false }).formatToParts(date);
  return parseInt(parts.find(p => p.type === 'hour').value, 10);
}

function tick() {
  const now = new Date();
  const etHour = getETHour(now);
  const period = getPeriod(etHour);

  if (period !== currentPeriod) {
    currentPeriod = period;
    document.body.style.background = gradients[period];
    document.getElementById('periodIcon').className = 'ph-duotone ' + icons[period];
    document.getElementById('greeting').textContent = greetings[period];
    updateDrawerPeriod(period);
    updateOffsets();
  }

  document.getElementById('bangladeshTime').textContent =
    new Intl.DateTimeFormat('en-US', timeOpts).format(now);
  document.getElementById('bangladeshDate').textContent =
    new Intl.DateTimeFormat('en-US', dateOpts).format(now);

  for (const z of zones) {
    document.getElementById(z.elTime).textContent = fmt(now, z.id, timeOpts);
    document.getElementById(z.elDate).textContent = fmt(now, z.id, dateOpts);
  }
}

tick();
setInterval(tick, 1000);

const hamburger = document.getElementById('hamburgerBtn');
const overlay = document.getElementById('overlay');
const drawer = document.getElementById('drawer');
const hamburgerIcon = hamburger.querySelector('i');

function openDrawer() {
  drawer.classList.add('open');
  overlay.classList.add('visible');
  document.body.classList.add('drawer-open');
  hamburgerIcon.className = 'ph-bold ph-x';
  updateDrawerPeriod(currentPeriod);
  updateOffsets();
}

function closeDrawer() {
  drawer.classList.remove('open');
  overlay.classList.remove('visible');
  document.body.classList.remove('drawer-open');
  hamburgerIcon.className = 'ph-bold ph-list';
}

hamburger.addEventListener('click', () => {
  if (drawer.classList.contains('open')) {
    closeDrawer();
  } else {
    openDrawer();
  }
});

overlay.addEventListener('click', closeDrawer);

let touchStartX = 0;
let touchStartY = 0;
drawer.addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
}, { passive: true });

drawer.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = Math.abs(e.changedTouches[0].clientY - touchStartY);
  if (dx > 50 && dx > dy * 1.5) {
    closeDrawer();
  }
}, { passive: true });

function updateDrawerPeriod(period) {
  document.querySelectorAll('.period-row').forEach((row) => {
    row.classList.toggle('active', row.dataset.period === period);
  });
}

function parseOffset(parts) {
  const name = parts.find((p) => p.type === 'timeZoneName')?.value || '';
  const m = name.match(/GMT([+-])(\d{2}):?(\d{2})?/);
  if (!m) return null;
  const hrs = parseInt(m[2]);
  const mins = parseInt(m[3] || '0');
  const total = hrs + mins / 60;
  return m[1] === '+' ? total : -total;
}

function fmtOffset(offset) {
  if (offset === null) return '';
  const sign = offset >= 0 ? '+' : '\u2212';
  const abs = Math.abs(offset);
  if (Number.isInteger(abs)) return `UTC${sign}${abs}`;
  const h = Math.floor(abs);
  const m = Math.round((abs - h) * 60);
  return `UTC${sign}${h}:${String(m).padStart(2, '0')}`;
}

function getOffsetStr(tz) {
  const now = new Date();
  const jan = new Date(now.getFullYear(), 0, 1);
  const opts = { timeZone: tz, timeZoneName: 'longOffset' };
  const nowParts = new Intl.DateTimeFormat('en-US', opts).formatToParts(now);
  const janParts = new Intl.DateTimeFormat('en-US', opts).formatToParts(jan);
  const nowOff = parseOffset(nowParts);
  const stdOff = parseOffset(janParts);
  if (nowOff === null || stdOff === null) return '';
  const isDST = nowOff !== stdOff;
  if (isDST) {
    return `${fmtOffset(nowOff)} right now \u00B7 ${fmtOffset(stdOff)} in winter`;
  }
  return fmtOffset(nowOff);
}

function updateOffsets() {
  document.querySelectorAll('.tz-card').forEach((card) => {
    const tz = card.dataset.tz;
    const el = card.querySelector('.tz-card-offset');
    if (tz && el) {
      el.textContent = getOffsetStr(tz);
    }
  });
}
