// Loads and plays the two game sounds.

const sounds = {
  bounce: new Audio('assets/sounds/ball-bounce.mp3'),
  break: new Audio('assets/sounds/break-sound.mp3'),
};

for (const audio of Object.values(sounds)) audio.preload = 'auto';

function playSound(name) {
  // A copy per play, so quick hits overlap instead of cutting each other off.
  const audio = sounds[name].cloneNode();
  // The browser may refuse to play before the first interaction. That is fine.
  audio.play().catch(() => {});
}
