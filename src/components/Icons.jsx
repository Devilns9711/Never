const baseProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
};

export function LockIcon({ size = 16, strokeWidth, ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} strokeWidth={strokeWidth} {...props}>
      <rect x="4.5" y="10.5" width="15" height="10" rx="3" />
      <path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" />
      <path d="M12 14.6v2.4" />
    </svg>
  );
}

export function ResetIcon({ size = 16, strokeWidth, ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} strokeWidth={strokeWidth} {...props}>
      <path d="M4.5 5.2v4.6h4.6" />
      <path d="M5.2 9.6a7.6 7.6 0 1 1 1.4 6.8" />
    </svg>
  );
}

export function CloseIcon({ size = 16, strokeWidth, ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} strokeWidth={strokeWidth} {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function CheckIcon({ size = 14, strokeWidth, ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} strokeWidth={strokeWidth} {...props}>
      <path d="M5 12.6l4.4 4.3L19 6.9" />
    </svg>
  );
}

export function SwipeArrowsIcon({ size = 18, ...props }) {
  return (
    <svg {...baseProps} width={size} height={size} strokeWidth={1.7} {...props}>
      <path d="M9 7.5L4.5 12 9 16.5" />
      <path d="M4.5 12h15" />
      <path d="M15 7.5L19.5 12 15 16.5" />
    </svg>
  );
}
