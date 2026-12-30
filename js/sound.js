// Loads and plays the two game sounds, and handles muting them.

const sounds = {
  bounce: new Audio('assets/sounds/ball-bounce.mp3'),
  break: new Audio('assets/sounds/break-sound.mp3'),
};

for (const audio of Object.values(sounds)) audio.preload = 'auto';

const MUTED_KEY = 'brickfall:muted:v1';
const muteButton = document.getElementById('mute');

// Storage can be blocked. The choice then lasts until the page closes.
let muted = false;
try {
  muted = localStorage.getItem(MUTED_KEY) === '1';
} catch {
  // Starts with sound.
}

function showMuted() {
  const label = muted ? 'Unmute (M)' : 'Mute (M)';
  muteButton.classList.toggle('muted', muted);
  muteButton.title = label;
  muteButton.setAttribute('aria-label', label);
}

function toggleMute() {
  muted = !muted;
  showMuted();
  try {
    localStorage.setItem(MUTED_KEY, muted ? '1' : '0');
  } catch {
    // Kept in muted only.
  }
}

showMuted();

window.addEventListener('keydown', (e) => {
  if (e.code !== 'KeyM' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  toggleMute();
});

// A click on the button must not reach the game, which would launch the ball.
// preventDefault also keeps the focus off it, so Space stays a game key.
muteButton.addEventListener('mousedown', (e) => {
  e.preventDefault();
  e.stopPropagation();
});
muteButton.addEventListener('click', toggleMute);

function playSound(name) {
  if (muted) return;
  // A copy per play, so quick hits overlap instead of cutting each other off.
  const audio = sounds[name].cloneNode();
  // The browser may refuse to play before the first interaction. That is fine.
  audio.play().catch(() => {});
}
