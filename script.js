const timeOpts = { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true };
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
  dawn: 'ph-sunrise',
  morning: 'ph-sun-horizon',
  afternoon: 'ph-sun',
  evening: 'ph-sunset',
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

function tick() {
  const now = new Date();
  const bdHour = now.getHours();
  const period = getPeriod(bdHour);

  if (period !== currentPeriod) {
    currentPeriod = period;
    document.body.style.background = gradients[period];
    document.getElementById('periodIcon').className = 'ph-duotone ' + icons[period];
    document.getElementById('greeting').textContent = greetings[period];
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
