import React from 'react';

export default function Logo({ light = false }) {
  return (
    <div className="brand">
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="brand__svg"
      >
        <rect
          width="36"
          height="36"
          rx="9"
          fill={light ? '#144533' : '#0B2E22'}
        />
        <path
          d="M10 13.5H24.5L20 9"
          stroke="#FFFFFF"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M26 22.5H11.5L16 27"
          stroke="#9FE870"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="brand__copy">
        <span className={`brand__name ${light ? 'brand__name--light' : ''}`}>
          Transmit
        </span>
        <span className={`brand__sub ${light ? 'brand__sub--light' : ''}`}>
          Money Transfers
        </span>
      </div>
    </div>
  );
}
