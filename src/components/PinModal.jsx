import { useEffect, useRef, useState } from 'react';
import Modal from './Modal.jsx';
import { CloseIcon, LockIcon, ResetIcon } from './Icons.jsx';

function getCopy({ mode, action, reason, step }) {
  if (mode === 'verify') {
    if (action === 'multiplier') {
      return {
        title: 'Change multiplier',
        description: 'Enter your 4-digit PIN to choose a new multiplier.',
        icon: <span className="modal__times">×</span>,
        iconClass: 'modal__icon--mult',
        inputLabel: 'Enter your 4-digit PIN to change the multiplier',
      };
    }

    return {
      title: 'Reset progress',
      description:
        'Enter your 4-digit PIN to move every completed block back to pending.',
      icon: <ResetIcon size={18} strokeWidth={2} />,
      iconClass: 'modal__icon--reset',
      inputLabel: 'Enter your 4-digit PIN to reset progress',
    };
  }

  if (step === 'confirm') {
    return {
      title: 'Confirm your PIN',
      description: 'Enter the same 4-digit PIN once more to make sure it is right.',
      icon: <LockIcon size={18} strokeWidth={2} />,
      iconClass: 'modal__icon--lock',
      inputLabel: 'Confirm your 4-digit PIN',
    };
  }

  return {
    title: 'Create your PIN',
    description:
      reason === 'first-run'
        ? 'Set a 4-digit PIN to protect the multiplier and reset. It stays on this device.'
        : 'Set a 4-digit PIN to continue. It protects the multiplier and reset on this device.',
    icon: <LockIcon size={18} strokeWidth={2} />,
    iconClass: 'modal__icon--lock',
    inputLabel: 'Create a 4-digit PIN',
  };
}

export default function PinModal({
  mode,
  action,
  reason,
  pin,
  returnFocusTo,
  onClose,
  onCreated,
  onVerified,
}) {
  const isVerify = mode === 'verify';
  const [step, setStep] = useState('create');
  const [firstPin, setFirstPin] = useState('');
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const inputRef = useRef(null);

  const copy = getCopy({ mode, action, reason, step });
  const isResetFlow = isVerify && action === 'reset';

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, [step]);

  const fail = (message) => {
    setError(message);
    setShakeKey((key) => key + 1);
    setValue('');
    // A submit-button click moves focus away from the field; bring it back so
    // the next attempt can be typed straight away.
    inputRef.current?.focus({ preventScroll: true });
  };

  const verify = (candidate) => {
    if (candidate === pin) {
      onVerified();
      return;
    }
    fail('Incorrect PIN. Please try again.');
  };

  const handleChange = (event) => {
    const next = event.target.value.replace(/\D/g, '').slice(0, 4);
    if (error) setError('');
    setValue(next);

    // A correct or incorrect 4-digit PIN is checked as soon as it is typed.
    if (isVerify && next.length === 4) {
      verify(next);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (value.length !== 4) return;

    if (isVerify) {
      verify(value);
      return;
    }

    if (step === 'create') {
      setFirstPin(value);
      setStep('confirm');
      setValue('');
      setError('');
      return;
    }

    if (value === firstPin) {
      onCreated(firstPin);
      return;
    }

    fail("Those PINs do not match. Try again.");
  };

  const startOver = () => {
    setStep('create');
    setFirstPin('');
    setValue('');
    setError('');
  };

  const submitLabel = isVerify
    ? isResetFlow
      ? 'Reset progress'
      : 'Unlock'
    : step === 'create'
      ? 'Continue'
      : 'Create PIN';

  let secondaryLabel = 'Cancel';
  let secondaryAction = onClose;
  if (!isVerify && step === 'confirm') {
    secondaryLabel = 'Use a different PIN';
    secondaryAction = startOver;
  } else if (!isVerify && step === 'create' && reason === 'first-run') {
    secondaryLabel = 'Skip for now';
  }

  return (
    <Modal labelledBy="pin-modal-title" onClose={onClose} returnFocusTo={returnFocusTo}>
      <div className="modal__top">
        <div className={`modal__icon ${copy.iconClass}`} aria-hidden="true">
          {copy.icon}
        </div>
        <button type="button" className="modal__close" onClick={onClose} aria-label="Close">
          <CloseIcon size={16} />
        </button>
      </div>

      <h2 id="pin-modal-title" className="modal__title">
        {copy.title}
      </h2>
      <p className="modal__desc">{copy.description}</p>

      {!isVerify && (
        <div className="step-track" aria-hidden="true">
          <span className={`step-track__seg ${step === 'create' ? 'is-active' : ''}`} />
          <span className={`step-track__seg ${step === 'confirm' ? 'is-active' : ''}`} />
        </div>
      )}

      <form className="pin-form" onSubmit={handleSubmit} noValidate>
        <div className={`pin-group ${error ? 'has-error' : ''}`}>
          <div
            className={`pin-boxes ${shakeKey > 0 ? 'is-shaking' : ''}`}
            key={shakeKey}
            aria-hidden="true"
          >
            {[0, 1, 2, 3].map((index) => {
              const filled = index < value.length;
              const active = focused && index === value.length;
              return (
                <span
                  key={index}
                  className={`pin-box ${filled ? 'is-filled' : ''} ${active ? 'is-active' : ''}`}
                >
                  {filled ? (
                    <span className="pin-dot" />
                  ) : active ? (
                    <span className="pin-caret" />
                  ) : null}
                </span>
              );
            })}
          </div>

          <input
            ref={inputRef}
            data-autofocus
            className="pin-input"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            value={value}
            onChange={handleChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            aria-label={copy.inputLabel}
            aria-invalid={error ? true : undefined}
            aria-describedby="pin-modal-error"
          />
        </div>

        <p
          id="pin-modal-error"
          className={`pin-error ${error ? 'is-visible' : ''}`}
          role={error ? 'alert' : undefined}
        >
          {error || '\u00A0'}
        </p>

        <button
          type="submit"
          className={`btn ${isResetFlow ? 'btn--danger' : 'btn--primary'}`}
          disabled={value.length !== 4}
        >
          {submitLabel}
        </button>
      </form>

      <button type="button" className="btn btn--text" onClick={secondaryAction}>
        {secondaryLabel}
      </button>
    </Modal>
  );
}
