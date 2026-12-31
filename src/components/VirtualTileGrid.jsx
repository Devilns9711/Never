import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { BUFFER_TILES_PER_SIDE, computeVirtualWindow } from '../lib/virtualGrid.js';

// The first render is intentionally empty. The layout effect runs before the
// browser paints, measures the grid and mounts only the visible window, so
// even the very first frame never builds the full 365 / 1,095 tile set.

function sameWindow(a, b) {
  return (
    a.startIndex === b.startIndex &&
    a.endIndex === b.endIndex &&
    a.padTop === b.padTop &&
    a.padBottom === b.padBottom
  );
}

/**
 * Renders only `visible rows + buffer` tiles inside a normal CSS grid, with
 * spacer padding standing in for the hidden rows. Must be placed inside the
 * scroll container (the grid's parentElement) that scrolls it.
 */
const VirtualTileGrid = forwardRef(function VirtualTileGrid(
  { items, className, renderItem, bufferTiles = BUFFER_TILES_PER_SIDE },
  ref,
) {
  const gridRef = useRef(null);
  const totalRef = useRef(items.length);
  totalRef.current = items.length;
  const frameRef = useRef(0);
  const [view, setView] = useState(null);

  const recompute = useCallback(() => {
    const grid = gridRef.current;
    const container = grid?.parentElement;
    if (!grid || !container) return;

    const total = totalRef.current;
    if (total <= 0) return;

    const styles = window.getComputedStyle(grid);
    const tracks = styles.gridTemplateColumns
      .split(' ')
      .map((value) => Number.parseFloat(value))
      .filter((value) => Number.isFinite(value) && value > 0);

    if (tracks.length === 0) return;

    const next = computeVirtualWindow({
      scrollTop: container.scrollTop,
      viewportHeight: container.clientHeight,
      // Content-relative top of the grid (accounts for the scroll area's own
      // padding and margin, and stays constant while scrolling).
      gridTop:
        grid.getBoundingClientRect().top -
        container.getBoundingClientRect().top +
        container.scrollTop,
      columns: tracks.length,
      rowHeight: tracks[0],
      rowGap: Number.parseFloat(styles.rowGap) || 0,
      total,
      bufferTiles,
    });

    setView((previous) => (previous && sameWindow(previous, next) ? previous : next));
  }, [bufferTiles]);

  // Keep the window in sync whenever the number of items changes (complete,
  // reset, multiplier change).
  useLayoutEffect(() => {
    recompute();
  }, [items.length, recompute]);

  // Scroll + resize tracking. Scroll work is coalesced into one animation
  // frame so fast flings never trigger a render per scroll event.
  useLayoutEffect(() => {
    const grid = gridRef.current;
    const container = grid?.parentElement;
    if (!container) return undefined;

    recompute();

    const schedule = () => {
      if (frameRef.current) return;
      frameRef.current = window.requestAnimationFrame(() => {
        frameRef.current = 0;
        recompute();
      });
    };

    container.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const resizeObserver =
      typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
    resizeObserver?.observe(container);

    return () => {
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = 0;
      }
      container.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      resizeObserver?.disconnect();
    };
  }, [recompute]);

  useImperativeHandle(
    ref,
    () => ({
      recompute,
      // Used by Reset / new completions so the top of the list is on screen
      // in the same frame, without waiting for the next scroll event.
      scrollToTop() {
        const container = gridRef.current?.parentElement;
        if (!container) return;
        container.scrollTop = 0;
        recompute();
      },
    }),
    [recompute],
  );

  const total = items.length;
  const startIndex = view ? Math.min(view.startIndex, total) : 0;
  const endIndex = view ? Math.min(Math.max(view.endIndex, startIndex), total) : 0;
  const visibleItems = view ? items.slice(startIndex, endIndex) : [];

  return (
    <div
      ref={gridRef}
      className={className}
      role="list"
      style={
        view
          ? {
              paddingTop: `${view.padTop}px`,
              paddingBottom: `${view.padBottom}px`,
            }
          : undefined
      }
    >
      {visibleItems.map(renderItem)}
    </div>
  );
});

export default VirtualTileGrid;
