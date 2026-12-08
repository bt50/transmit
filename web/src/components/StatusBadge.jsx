import React from 'react';

const STATUS_META = {
  PENDING: { label: 'Pending', className: 'status-badge status-badge--pending' },
  PAID: { label: 'Paid', className: 'status-badge status-badge--paid' },
  FAILED: { label: 'Failed', className: 'status-badge status-badge--failed' },
  CANCELLED: { label: 'Cancelled', className: 'status-badge status-badge--cancelled' },
};

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] || { label: status, className: 'status-badge' };
  return (
    <span className={meta.className}>
      <span className="status-badge__dot" aria-hidden="true" />
      {meta.label}
    </span>
  );
}
