/* Saves in this browser. Without storage the game still runs, it only forgets. */
import { VERSION } from './puzzle.js';

const PREFIX = 'not-next-to-kevin.';
const memory = {};

export function load(key) {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key)) ?? memory[key];
  } catch {
    return memory[key];
  }
}
export function save(key, value) {
  memory[key] = value;
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* full or blocked */
  }
}
export const dayKey = (day) => `v${VERSION}.${day}`;
