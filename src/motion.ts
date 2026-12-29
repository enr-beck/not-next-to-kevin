/* The party after a solved puzzle: a hole punch throws confetti. All other movement is in motion.css. */

const LENGTH = 2800;
const PRESSES = [250, 900, 1550];
const DOTS = 26;
const COLORS = ['#fffaf0', '#ffd45c', '#e56f8c', '#7cc4d8', '#6cb06a', '#d8483b'];

/* Some people have asked their device for less movement. */
export const calmly = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const between = (a: number, b: number) => a + Math.random() * (b - a);

/* One dot flies up out of the punch and sinks to the floor. */
function throwDot(layer: HTMLElement, delay: number) {
  const dot = document.createElement('i');
  const size = between(5, 9);
  dot.style.width = dot.style.height = `${size}px`;
  dot.style.background = COLORS[Math.floor(Math.random() * COLORS.length)]!;
  layer.append(dot);
  const x = between(-0.5, 0.5) * layer.clientWidth;
  const top = -between(0.35, 0.95) * layer.clientHeight;
  const at = (dx: number, y: number, turn: number) =>
    `translate(${dx}px, ${y}px) rotateX(${turn}deg)`;
  dot.animate(
    [
      { transform: at(0, 0, 0), opacity: 1, easing: 'cubic-bezier(0.1, 0.7, 0.4, 1)' },
      { transform: at(x * 0.75, top, 200), opacity: 1, offset: 0.35, easing: 'ease-in' },
      { transform: at(x, 0, between(500, 1100)), opacity: 1, offset: 0.95 },
      { transform: at(x, 0, 1100), opacity: 0 },
    ],
    { duration: between(1000, LENGTH - delay), delay },
  );
}

/* punch: its drawing. Calls `done` at the end. The returned function ends the party early, without calling it. */
export function throwParty(room: HTMLElement, punch: string, done: () => void) {
  const layer = document.createElement('div');
  layer.id = 'confetti';
  layer.ariaHidden = 'true';
  layer.innerHTML = punch;
  room.append(layer);
  for (const delay of PRESSES) {
    layer
      .querySelector('.lever')!
      .animate([{ translate: '0 0' }, { translate: '0 9px', offset: 0.35 }, { translate: '0 0' }], {
        duration: 320,
        delay: delay - 110,
      });
    for (let n = 0; n < DOTS; n++) throwDot(layer, delay);
  }
  const stop = () => {
    clearTimeout(timer);
    layer.remove();
  };
  const timer = setTimeout(() => {
    stop();
    done();
  }, LENGTH);
  return stop;
}
