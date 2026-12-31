import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CheckIcon, SwipeArrowsIcon } from './Icons.jsx';
import SwipeTile from './SwipeTile.jsx';
import VirtualTileGrid from './VirtualTileGrid.jsx';
import { formatCount } from '../lib/tracker.js';

// Tiles are windowed, so a tile that scrolls into view mounts fresh. Only the
// tile that just landed from a swipe gets the arrival animation — older tiles
// must stay still when they re-enter the window.
const FRESH_ANIMATION_MS = 380;

const CompletedTile = memo(function CompletedTile({ number, fresh = false }) {
  return (
    <div
      className={`tile tile--done${fresh ? ' tile--done--fresh' : ''}`}
      role="listitem"
      aria-label={`Number ${number}, completed`}
    >
      <span className="tile__number" aria-hidden="true">
        {number}
      </span>
      <CheckIcon className="tile__check" size={10} strokeWidth={2.8} />
    </div>
  );
});

export default function Tracker({
  pendingItems,
  completedItems,
  onComplete,
  resetTick,
}) {
  const pendingScrollRef = useRef(null);
  const completedScrollRef = useRef(null);
  const pendingGridRef = useRef(null);
  const completedGridRef = useRef(null);
  const pendingTotal = pendingItems.length;
  const completedTotal = completedItems.length;
  const previousCompletedTotalRef = useRef(completedTotal);
  const [freshKey, setFreshKey] = useState(null);

  // Reset: jump both grids back to the top before the next paint.
  useLayoutEffect(() => {
    if (resetTick === 0) return;
    pendingGridRef.current?.scrollToTop();
    completedGridRef.current?.scrollToTop();
    if (pendingScrollRef.current) pendingScrollRef.current.scrollTop = 0;
    if (completedScrollRef.current) completedScrollRef.current.scrollTop = 0;
    setFreshKey(null);
  }, [resetTick]);

  // Newest blocks land at the top of the completed grid. If that grid was
  // scrolled down while browsing older blocks, bring the new arrival into view.
  useLayoutEffect(() => {
    const previousTotal = previousCompletedTotalRef.current;
    previousCompletedTotalRef.current = completedTotal;

    if (completedTotal > previousTotal) {
      const newest = completedItems[0];
      if (newest) setFreshKey(newest.key);
      completedGridRef.current?.scrollToTop();
      if (completedScrollRef.current) completedScrollRef.current.scrollTop = 0;
    }
  }, [completedTotal, completedItems]);

  // Let the arrival animation run once, then forget it so the tile does not
  // replay the animation if it scrolls out of the window and back in.
  useEffect(() => {
    if (!freshKey) return undefined;
    const timer = window.setTimeout(() => {
      setFreshKey((current) => (current === freshKey ? null : current));
    }, FRESH_ANIMATION_MS);
    return () => window.clearTimeout(timer);
  }, [freshKey]);

  const renderPendingTile = useCallback(
    (item) => (
      <SwipeTile
        key={item.key}
        tileKey={item.key}
        number={item.number}
        onComplete={onComplete}
      />
    ),
    [onComplete],
  );

  const renderCompletedTile = useCallback(
    (item) => (
      <CompletedTile
        key={item.key}
        number={item.number}
        fresh={item.key === freshKey}
      />
    ),
    [freshKey],
  );

  return (
    <main className="tracker">
      <section className="panel panel--pending" aria-labelledby="pending-heading">
        <div className="panel__head">
          <div className="panel__title-wrap">
            <span className="panel__dot panel__dot--pending" aria-hidden="true" />
            <h2 id="pending-heading" className="panel__title">
              Pending
            </h2>
            <span className="count-pill count-pill--pending" aria-label={`${pendingTotal} pending blocks`}>
              {formatCount(pendingTotal)}
            </span>
          </div>

          {pendingTotal > 0 && (
            <p className="swipe-hint" aria-hidden="true">
              <SwipeArrowsIcon className="swipe-hint__icon" size={17} />
              <span>Swipe to complete</span>
            </p>
          )}
        </div>

        <div
          className={`grid-scroll grid-scroll--pending ${
            pendingTotal === 0 ? 'grid-scroll--empty' : ''
          }`}
          ref={pendingScrollRef}
          role="region"
          aria-label="Pending number blocks. Scroll to see more."
          tabIndex={0}
        >
          {pendingTotal > 0 ? (
            <VirtualTileGrid
              ref={pendingGridRef}
              items={pendingItems}
              className="tile-grid tile-grid--pending"
              renderItem={renderPendingTile}
            />
          ) : (
            <div className="empty empty--finished">
              <span className="empty__badge" aria-hidden="true">
                <CheckIcon size={20} strokeWidth={2.2} />
              </span>
              <div>
                <p className="empty__title">Every block is completed.</p>
                <p className="empty__text">Use Reset to bring them all back to pending.</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="panel panel--completed" aria-labelledby="completed-heading">
        <div className="panel__head">
          <div className="panel__title-wrap">
            <span className="panel__dot panel__dot--done" aria-hidden="true" />
            <h2 id="completed-heading" className="panel__title">
              Completed
            </h2>
            <span className="count-pill count-pill--done" aria-label={`${completedTotal} completed blocks`}>
              {formatCount(completedTotal)}
            </span>
          </div>
        </div>

        {completedTotal > 0 ? (
          <div
            className="grid-scroll grid-scroll--completed"
            ref={completedScrollRef}
            role="region"
            aria-label="Completed number blocks, newest first. Scroll to see more."
            tabIndex={0}
          >
            <VirtualTileGrid
              ref={completedGridRef}
              items={completedItems}
              className="tile-grid tile-grid--completed"
              renderItem={renderCompletedTile}
            />
          </div>
        ) : (
          <div
            className="grid-scroll grid-scroll--completed grid-scroll--empty"
            ref={completedScrollRef}
            role="region"
            aria-label="Completed number blocks"
            tabIndex={0}
          >
            <div className="empty empty--none">
              <span className="empty__badge empty__badge--muted" aria-hidden="true">
                <CheckIcon size={15} strokeWidth={2.2} />
              </span>
              <p>Swipe a pending block and it will land here.</p>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
