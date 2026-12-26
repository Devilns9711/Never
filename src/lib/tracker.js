export const TOTAL_NUMBERS = 365;
export const MULTIPLIERS = [1, 2, 3];
export const MAX_MULTIPLIER = Math.max(...MULTIPLIERS);
export const SWIPE_THRESHOLD = 56;
export const STORAGE_KEY = 'never.tracker.state.v1';
const STATE_VERSION = 1;

export function createDefaultState() {
  return {
    version: STATE_VERSION,
    pin: null,
    onboarded: false,
    multiplier: 1,
    completed: [],
  };
}

/**
 * Accepts anything that might have been read from localStorage and returns
 * a state object the app can trust.
 */
export function sanitizeState(input) {
  const fallback = createDefaultState();
  if (!input || typeof input !== 'object') return fallback;

  const pin =
    typeof input.pin === 'string' && /^\d{4}$/.test(input.pin) ? input.pin : null;
  const multiplier = MULTIPLIERS.includes(input.multiplier) ? input.multiplier : 1;

  const completed = [];
  const seen = new Map();

  if (Array.isArray(input.completed)) {
    for (const rawNumber of input.completed) {
      const number = Number(rawNumber);
      if (!Number.isInteger(number) || number < 1 || number > TOTAL_NUMBERS) continue;

      const copies = seen.get(number) ?? 0;
      if (copies >= MAX_MULTIPLIER) continue;

      seen.set(number, copies + 1);
      completed.push(number);
    }
  }

  return {
    version: STATE_VERSION,
    pin,
    onboarded: pin ? true : input.onboarded === true,
    multiplier,
    completed,
  };
}

function getDefaultStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function loadState(storage = getDefaultStorage()) {
  if (!storage) return createDefaultState();

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    return sanitizeState(JSON.parse(raw));
  } catch {
    return createDefaultState();
  }
}

export function saveState(state, storage = getDefaultStorage()) {
  if (!storage) return;

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be unavailable (private mode, full quota). The app still
    // works for the current session, it just cannot persist the changes.
  }
}

export function countCompleted(completed) {
  const counts = new Map();
  for (const number of completed) {
    counts.set(number, (counts.get(number) ?? 0) + 1);
  }
  return counts;
}

/**
 * Pending blocks are derived from the base 1..365 numbers, the current
 * multiplier and how many copies of each number are already completed.
 *
 * Each live pending copy gets its own slot key. The pool is kept outside React
 * state so a swiped tile keeps its identity through the exit animation, while
 * the other copies of the same number are not remounted when it completes:
 *
 *   1. syncPendingItems() tops up / trims slots to match the target count.
 *   2. removePendingSlot() drops the exact slot that was swiped.
 *   3. Clearing the pool's slots (but never its key counter) makes Reset
 *      allocate fresh keys, so a stale exit animation can never collide with
 *      a newly restored block.
 */
export function createPendingPool() {
  return { nextId: 0, keysByNumber: new Map() };
}

export function clearPendingPool(pool) {
  pool.keysByNumber.clear();
}

export function syncPendingItems(pool, multiplier, counts) {
  const items = [];

  for (let number = 1; number <= TOTAL_NUMBERS; number += 1) {
    const target = Math.max(0, multiplier - (counts.get(number) ?? 0));
    let keys = pool.keysByNumber.get(number);
    if (!keys) {
      keys = [];
      pool.keysByNumber.set(number, keys);
    }

    while (keys.length < target) {
      keys.push(`p-${number}-${pool.nextId}`);
      pool.nextId += 1;
    }
    if (keys.length > target) keys.length = target;

    for (const key of keys) {
      items.push({ key, number });
    }
  }

  return items;
}

export function removePendingSlot(pool, number, key) {
  const keys = pool.keysByNumber.get(number);
  if (!keys) return false;

  const index = keys.indexOf(key);
  if (index === -1) return false;

  keys.splice(index, 1);
  return true;
}

/**
 * Completed blocks are shown newest first. Occurrence-based keys keep each
 * duplicate distinct and stable as new blocks are completed.
 */
export function buildCompletedItems(completed) {
  const seen = new Map();
  const items = completed.map((number) => {
    const occurrence = seen.get(number) ?? 0;
    seen.set(number, occurrence + 1);
    return { key: `c-${number}-${occurrence}`, number };
  });

  return items.reverse();
}

export function formatCount(value) {
  return value.toLocaleString('en-US');
}
