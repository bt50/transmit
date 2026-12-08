import React, { useCallback, useEffect, useState } from 'react';
import { getTransferById } from '../api/client';
import { ArrowRightIcon, SearchIcon } from './Icons';
import StatusBadge from './StatusBadge';

function getSteps(status) {
  if (status === 'PAID') {
    return [
      { label: 'Created', state: 'done' },
      { label: 'Fee verified', state: 'done' },
      { label: 'Paid out', state: 'done' },
    ];
  }
  if (status === 'CANCELLED') {
    return [
      { label: 'Created', state: 'done' },
      { label: 'Pending review', state: 'done' },
      { label: 'Cancelled', state: 'cancelled' },
    ];
  }
  if (status === 'FAILED') {
    return [
      { label: 'Created', state: 'done' },
      { label: 'Processing', state: 'done' },
      { label: 'Failed', state: 'failed' },
    ];
  }
  return [
    { label: 'Created', state: 'done' },
    { label: 'Pending settlement', state: 'active' },
    { label: 'Paid out', state: 'upcoming' },
  ];
}

export default function TransferLookup({ initialId, onCancel, cancellingId }) {
  const [transferId, setTransferId] = useState(initialId ? String(initialId) : '');
  const [transfer, setTransfer] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runLookup = useCallback(async (idValue) => {
    const trimmed = String(idValue || '').trim();
    if (!trimmed) return;

    setLoading(true);
    setError('');
    setTransfer(null);

    try {
      const data = await getTransferById(trimmed);
      setTransfer(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialId) {
      setTransferId(String(initialId));
      runLookup(initialId);
    }
  }, [initialId, runLookup]);

  function handleSubmit(event) {
    event.preventDefault();
    runLookup(transferId);
  }

  async function handleCancelClick() {
    if (!transfer) return;
    const updated = await onCancel(transfer.id);
    if (updated) {
      setTransfer(updated);
    }
  }

  return (
    <section className="track-view">
      <div className="track-hero">
        <h1 className="page-head__title">Track a Transfer</h1>
        <p className="page-head__sub">
          Enter a Transmit reference number to view its itemized receipt and live status.
        </p>

        <form onSubmit={handleSubmit} className="track-search">
          <div className="track-search__input">
            <SearchIcon size={17} />
            <input
              type="number"
              min="1"
              placeholder="Reference ID (e.g. 1, 2, 7)"
              value={transferId}
              onChange={(e) => setTransferId(e.target.value)}
              aria-label="Transfer Reference ID"
            />
          </div>
          <button type="submit" className="btn btn--primary" disabled={loading || !transferId.trim()}>
            {loading ? 'Searching...' : 'Track transfer'}
          </button>
        </form>

        <div className="quick-refs">
          <span>Quick lookup:</span>
          {[1, 2, 7, 11].map((sampleId) => (
            <button
              key={sampleId}
              type="button"
              className="quick-ref-btn mono"
              onClick={() => {
                setTransferId(String(sampleId));
                runLookup(sampleId);
              }}
            >
              #{sampleId}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="track-result">
          <div className="alert-banner alert-banner--error" role="alert">
            {error}
          </div>
        </div>
      )}

      {transfer && (
        <div className="track-result">
          <div className="official-receipt">
            <div className="official-receipt__top">
              <div>
                <span className="official-receipt__eyebrow">Transfer Receipt</span>
                <h2 className="official-receipt__id mono">Reference #{transfer.id}</h2>
              </div>
              <StatusBadge status={transfer.status} />
            </div>

            <div className="stepper" aria-label="Transfer status progress">
              {getSteps(transfer.status).map((step, idx) => (
                <div key={step.label} className={`step step--${step.state}`}>
                  <div className="step__marker">{idx + 1}</div>
                  <span className="step__label">{step.label}</span>
                </div>
              ))}
            </div>

            <div className="official-receipt__parties">
              <div>
                <span className="receipt-label">Sender</span>
                <strong>{transfer.customerName || `Customer #${transfer.customerId}`}</strong>
              </div>
              <span className="receipt-route__arrow">
                <ArrowRightIcon size={16} />
              </span>
              <div>
                <span className="receipt-label">Recipient</span>
                <strong>{transfer.recipientName || `Recipient #${transfer.recipientId}`}</strong>
              </div>
            </div>

            <div className="receipt-breakdown">
              <div className="receipt-breakdown__row">
                <span>Principal sent</span>
                <span className="mono">${transfer.amount.toFixed(2)} USD</span>
              </div>
              <div className="receipt-breakdown__row">
                <span>Service fee (3%, min $2.00)</span>
                <span className="mono">${transfer.fee.toFixed(2)} USD</span>
              </div>
              <div className="receipt-breakdown__divider" />
              <div className="receipt-breakdown__row receipt-breakdown__row--total">
                <span>Total paid</span>
                <span className="mono">${transfer.total.toFixed(2)} USD</span>
              </div>
            </div>

            <div className="official-receipt__footer">
              <span className="party-meta">
                Submitted {new Date(transfer.createdAt).toLocaleString()}
              </span>
              {transfer.status === 'PENDING' && (
                <button
                  type="button"
                  className="btn btn--danger-outline btn--sm"
                  onClick={handleCancelClick}
                  disabled={cancellingId === transfer.id}
                >
                  {cancellingId === transfer.id ? 'Cancelling...' : 'Cancel this transfer'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
