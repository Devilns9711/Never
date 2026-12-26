import { LockIcon, ResetIcon } from './Icons.jsx';

export default function Header({ multiplier, onMultiplierClick, onResetClick }) {
  return (
    <header className="header">
      <h1 className="brand">
        <span className="brand__name">Never</span>
        <span className="brand__dot" aria-hidden="true" />
      </h1>

      <div className="header__controls" role="group" aria-label="Protected controls">
        <button
          type="button"
          className="ctrl ctrl--mult"
          onClick={(event) => onMultiplierClick(event.currentTarget)}
          aria-label={`Change multiplier. Currently ×${multiplier}. PIN protected.`}
        >
          <span className="ctrl__value" aria-hidden="true">
            ×{multiplier}
          </span>
          <LockIcon size={12} strokeWidth={2} className="ctrl__lock" />
        </button>

        <button
          type="button"
          className="ctrl ctrl--reset"
          onClick={(event) => onResetClick(event.currentTarget)}
          aria-label="Reset progress. PIN protected."
        >
          <ResetIcon size={15} strokeWidth={1.9} />
          <span>Reset</span>
          <LockIcon size={11} strokeWidth={2} className="ctrl__lock ctrl__lock--soft" />
        </button>
      </div>
    </header>
  );
}
