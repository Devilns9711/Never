import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import Tracker from './components/Tracker.jsx';
import PinModal from './components/PinModal.jsx';
import MultiplierModal from './components/MultiplierModal.jsx';
import Toast from './components/Toast.jsx';
import {
  buildCompletedItems,
  clearPendingPool,
  countCompleted,
  createPendingPool,
  loadState,
  removePendingSlot,
  saveState,
  syncPendingItems,
} from './lib/tracker.js';

const TOAST_DURATION = 2700;

function createBoot() {
  const data = loadState();
  const modal =
    !data.pin && !data.onboarded ? { type: 'create', reason: 'first-run' } : null;
  return { data, modal };
}

export default function App() {
  const [boot] = useState(createBoot);
  const [data, setData] = useState(boot.data);
  const [modal, setModal] = useState(boot.modal);
  const [toast, setToast] = useState(null);
  const [resetTick, setResetTick] = useState(0);
  const toastIdRef = useRef(0);
  const returnFocusRef = useRef(null);
  const pendingPoolRef = useRef(null);
  if (pendingPoolRef.current === null) {
    pendingPoolRef.current = createPendingPool();
  }

  useEffect(() => {
    saveState(data);
  }, [data]);

  const showToast = useCallback((message) => {
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, message });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), TOAST_DURATION);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const counts = useMemo(() => countCompleted(data.completed), [data.completed]);

  const pendingItems = useMemo(
    () => syncPendingItems(pendingPoolRef.current, data.multiplier, counts),
    [data.multiplier, counts],
  );

  const completedItems = useMemo(
    () => buildCompletedItems(data.completed),
    [data.completed],
  );

  const handleComplete = useCallback((number, tileKey) => {
    // Only the exact tile that finished its exit animation can complete. A
    // stale timer from before a Reset no longer owns a slot and is ignored.
    if (!removePendingSlot(pendingPoolRef.current, number, tileKey)) return;

    setData((current) => ({
      ...current,
      completed: [...current.completed, number],
    }));
  }, []);

  const openProtected = (action, trigger) => {
    // Capture the trigger before the app is made inert by the dialog.
    returnFocusRef.current =
      trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);

    if (!data.pin) {
      setModal({ type: 'create', reason: action });
    } else {
      setModal({ type: 'verify', action });
    }
  };

  const dismissModal = () => {
    if (!modal) return;

    // On first launch the setup prompt can be skipped. Remember that choice so
    // it does not return on every refresh; protected controls will offer setup.
    if (modal.type === 'create' && modal.reason === 'first-run') {
      setData((current) => (current.onboarded ? current : { ...current, onboarded: true }));
      showToast('Set a PIN anytime from the multiplier or Reset');
    }

    setModal(null);
  };

  const handlePinCreated = (pin) => {
    const reason = modal?.reason ?? 'first-run';

    if (reason === 'multiplier') {
      setData((current) => ({ ...current, pin, onboarded: true }));
      setModal({ type: 'multiplier' });
      return;
    }

    if (reason === 'reset') {
      const hadCompleted = data.completed.length > 0;
      // Fresh slot keys invalidate any exit animation still in flight.
      clearPendingPool(pendingPoolRef.current);
      setData((current) => ({
        ...current,
        pin,
        onboarded: true,
        completed: [],
      }));
      setResetTick((tick) => tick + 1);
      setModal(null);
      showToast(hadCompleted ? 'PIN saved · all blocks back in pending' : 'PIN saved');
      return;
    }

    setData((current) => ({ ...current, pin, onboarded: true }));
    setModal(null);
    showToast('PIN saved');
  };

  const handleVerified = () => {
    const action = modal?.action;

    if (action === 'multiplier') {
      setModal({ type: 'multiplier' });
      return;
    }

    if (action === 'reset') {
      const hadCompleted = data.completed.length > 0;
      clearPendingPool(pendingPoolRef.current);
      setData((current) => ({ ...current, completed: [] }));
      setResetTick((tick) => tick + 1);
      setModal(null);
      showToast(hadCompleted ? 'All blocks are back in pending' : 'Everything is already pending');
      return;
    }

    setModal(null);
  };

  const handleChooseMultiplier = (value) => {
    if (value === data.multiplier) {
      setModal(null);
      return;
    }

    setData((current) => ({ ...current, multiplier: value }));
    setModal(null);
    showToast(`Multiplier set to ×${value}`);
  };

  const hasModal = Boolean(modal);

  return (
    <>
      <div
        className="app"
        inert={hasModal ? true : undefined}
        aria-hidden={hasModal ? true : undefined}
      >
        <div className="app__inner">
          <Header
            multiplier={data.multiplier}
            onMultiplierClick={(trigger) => openProtected('multiplier', trigger)}
            onResetClick={(trigger) => openProtected('reset', trigger)}
          />

          <Tracker
            pendingItems={pendingItems}
            completedItems={completedItems}
            onComplete={handleComplete}
            resetTick={resetTick}
          />
        </div>

        <Toast toast={toast} />
      </div>

      {modal?.type === 'create' && (
        <PinModal
          key="create-pin"
          mode="create"
          reason={modal.reason}
          returnFocusTo={returnFocusRef.current}
          onClose={dismissModal}
          onCreated={handlePinCreated}
        />
      )}

      {modal?.type === 'verify' && (
        <PinModal
          key={`verify-${modal.action}`}
          mode="verify"
          action={modal.action}
          pin={data.pin}
          returnFocusTo={returnFocusRef.current}
          onClose={dismissModal}
          onVerified={handleVerified}
        />
      )}

      {modal?.type === 'multiplier' && (
        <MultiplierModal
          key="choose-multiplier"
          current={data.multiplier}
          returnFocusTo={returnFocusRef.current}
          onSelect={handleChooseMultiplier}
          onClose={dismissModal}
        />
      )}
    </>
  );
}
