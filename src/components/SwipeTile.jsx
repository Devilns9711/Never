import { memo, useEffect, useRef, useState } from 'react';
import { SWIPE_THRESHOLD } from '../lib/tracker.js';

const AXIS_LOCK_PX = 5;
const DRAG_DAMPING = 0.72;
const MAX_DRAG_OFFSET = 46;
const EXIT_DISTANCE = 140;
const EXIT_DURATION = 190;

const IDLE_DRAG = { x: 0, progress: 0 };

function SwipeTile({ number, tileKey, onComplete }) {
  const [drag, setDrag] = useState(IDLE_DRAG);
  const [exiting, setExiting] = useState(false);
  const gesture = useRef(null);
  const exitTimer = useRef(null);

  useEffect(
    () => () => {
      if (exitTimer.current) window.clearTimeout(exitTimer.current);
    },
    [],
  );

  const resetDrag = () => {
    gesture.current = null;
    setDrag(IDLE_DRAG);
  };

  const startExit = (direction) => {
    setExiting(true);

    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(8);
      } catch {
        // Vibration is a nice-to-have and unsupported on several devices.
      }
    }

    exitTimer.current = window.setTimeout(() => {
      exitTimer.current = null;
      onComplete(number, tileKey);
    }, EXIT_DURATION);
  };

  const handlePointerDown = (event) => {
    if (exiting || gesture.current) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    gesture.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      axis: null,
    };

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is an enhancement; dragging still works without it.
    }
  };

  const handlePointerMove = (event) => {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId || exiting) return;

    const dx = event.clientX - active.startX;
    const dy = event.clientY - active.startY;

    if (!active.axis) {
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      if (Math.max(absX, absY) < AXIS_LOCK_PX) return;
      // Locking the axis keeps vertical scrolling untouched and stops a
      // slightly slanted tap from feeling like a swipe.
      active.axis = absX > absY ? 'x' : 'y';
    }

    if (active.axis !== 'x') return;
    if (event.cancelable) event.preventDefault();

    const distance = Math.abs(dx);
    const progress = Math.min(1, distance / SWIPE_THRESHOLD);
    const x = Math.sign(dx) * Math.min(distance * DRAG_DAMPING, MAX_DRAG_OFFSET);

    setDrag({ x, progress });
  };

  const handlePointerUp = (event) => {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId || exiting) return;

    const dx = event.clientX - active.startX;
    const dy = event.clientY - active.startY;
    const { axis } = active;
    gesture.current = null;

    const passedThreshold =
      Math.abs(dx) >= SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy);

    if (axis === 'x' && passedThreshold) {
      startExit(dx > 0 ? 1 : -1);
    } else {
      // Released too early (or it was only a click/tap): glide back.
      setDrag(IDLE_DRAG);
    }
  };

  const handlePointerCancel = (event) => {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId || exiting) return;
    resetDrag();
  };

  const handleLostPointerCapture = (event) => {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId || exiting) return;
    resetDrag();
  };

  const className = [
    'tile',
    'tile--pending',
    drag.progress > 0 ? 'is-dragging' : '',
    drag.progress >= 1 ? 'is-ready' : '',
    exiting ? 'is-exiting' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const style = {
    '--tile-x': `${drag.x}px`,
    '--tile-progress': drag.progress,
    '--tile-scale': 1 + drag.progress * 0.04,
    '--tile-exit-x': `${exiting ? (drag.x >= 0 ? EXIT_DISTANCE : -EXIT_DISTANCE) : 0}px`,
  };

  return (
    <div
      className={className}
      style={style}
      role="listitem"
      aria-label={`Number ${number}. Swipe left or right to complete.`}
      draggable={false}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onLostPointerCapture={handleLostPointerCapture}
      onDragStart={(event) => event.preventDefault()}
    >
      <span className="tile__fill" aria-hidden="true" />
      <span className="tile__number" aria-hidden="true">
        {number}
      </span>
    </div>
  );
}

export default memo(SwipeTile);
