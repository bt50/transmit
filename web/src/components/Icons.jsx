import React from 'react';

export function UsdFlagIcon() {
  return (
    <svg width="20" height="14" viewBox="0 0 20 14" fill="none" aria-hidden="true" className="flag-svg">
      <rect width="20" height="14" rx="2" fill="#FFFFFF" />
      <path d="M0 0h20v2H0V0zm0 4h20v2H0V4zm0 4h20v2H0V8zm0 4h20v2H0v-2z" fill="#B22234" />
      <rect width="9" height="8" rx="1" fill="#3C3B6E" />
      <circle cx="2.5" cy="2.2" r="0.6" fill="#fff" />
      <circle cx="4.8" cy="2.2" r="0.6" fill="#fff" />
      <circle cx="7" cy="2.2" r="0.6" fill="#fff" />
      <circle cx="3.6" cy="4" r="0.6" fill="#fff" />
      <circle cx="6" cy="4" r="0.6" fill="#fff" />
      <circle cx="2.5" cy="5.8" r="0.6" fill="#fff" />
      <circle cx="4.8" cy="5.8" r="0.6" fill="#fff" />
      <circle cx="7" cy="5.8" r="0.6" fill="#fff" />
    </svg>
  );
}

export function ArrowRightIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SearchIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="7.25" cy="7.25" r="4.75" stroke="currentColor" strokeWidth="1.6" />
      <path d="M11 11L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function CheckCircleIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="8.25" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M6.75 10.25L8.9 12.4L13.5 7.8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function RefreshIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M13.5 8A5.5 5.5 0 1 1 11.9 4.1M13.5 2.5V5.5H10.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DownloadIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 2.5V10M8 10L5 7M8 10L11 7M3 13H13"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ShieldIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 1.75L13 3.75V7.75C13 10.95 10.85 13.55 8 14.5C5.15 13.55 3 10.95 3 7.75V3.75L8 1.75Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M5.75 8.1L7.25 9.6L10.35 6.5"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
