import { CheckIcon } from './Icons.jsx';

export default function Toast({ toast }) {
  return (
    <div className="toast-wrap" role="status" aria-live="polite" aria-atomic="true">
      {toast && (
        <div key={toast.id} className="toast">
          <span className="toast__icon" aria-hidden="true">
            <CheckIcon size={10} strokeWidth={3} />
          </span>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
