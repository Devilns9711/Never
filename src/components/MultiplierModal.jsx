import Modal from './Modal.jsx';
import { CloseIcon } from './Icons.jsx';
import { MULTIPLIERS, TOTAL_NUMBERS, formatCount } from '../lib/tracker.js';

const PREVIEWS = {
  1: [1, 2, 3],
  2: [1, 1, 2, 2],
  3: [1, 1, 1, 2, 2, 2],
};

export default function MultiplierModal({ current, onSelect, onClose, returnFocusTo }) {
  return (
    <Modal
      labelledBy="multiplier-modal-title"
      onClose={onClose}
      className="modal--wide"
      returnFocusTo={returnFocusTo}
    >
      <div className="modal__top">
        <div className="modal__icon modal__icon--mult" aria-hidden="true">
          <span className="modal__times">×</span>
        </div>
        <button type="button" className="modal__close" onClick={onClose} aria-label="Close">
          <CloseIcon size={16} />
        </button>
      </div>

      <h2 id="multiplier-modal-title" className="modal__title">
        Choose multiplier
      </h2>
      <p className="modal__desc">
        Each pending number appears in the chosen quantity. Completed blocks stay as
        they are.
      </p>

      <div className="mult-options" role="group" aria-label="Multiplier choices">
        {MULTIPLIERS.map((value) => {
          const isCurrent = value === current;
          return (
            <button
              key={value}
              type="button"
              data-autofocus={isCurrent ? '' : undefined}
              className={`mult-option ${isCurrent ? 'is-current' : ''}`}
              onClick={() => onSelect(value)}
              aria-label={`×${value}, ${formatCount(TOTAL_NUMBERS * value)} blocks${
                isCurrent ? ', current multiplier' : ''
              }`}
            >
              <span className="mult-option__head">
                <span className="mult-option__times" aria-hidden="true">
                  ×{value}
                </span>
              </span>

              <span className="mult-option__preview" aria-hidden="true">
                {PREVIEWS[value].map((number, index) => (
                  <span key={index}>{number}</span>
                ))}
              </span>

              <span className="mult-option__count" aria-hidden="true">
                {formatCount(TOTAL_NUMBERS * value)} blocks
              </span>
            </button>
          );
        })}
      </div>

      <p className="mult-note">Tap a multiplier to apply it straight away.</p>
    </Modal>
  );
}
