import React, { useEffect, useMemo, useState } from 'react';
import { createTransfer, getCustomerRecipients } from '../api/client';
import { ArrowRightIcon, CheckCircleIcon, ShieldIcon, UsdFlagIcon } from './Icons';
import StatusBadge from './StatusBadge';

function previewFee(amountValue) {
  if (amountValue === '' || amountValue === null || amountValue === undefined) {
    return null;
  }
  const num = Number(amountValue);
  if (!Number.isFinite(num) || num < 10 || num > 1000) {
    return null;
  }
  if (Math.round(num * 100) / 100 !== num) {
    return null;
  }
  const amountCents = Math.round(num * 100);
  const feeCents = Math.max(Math.round((amountCents * 3) / 100), 200);
  return {
    amount: amountCents / 100,
    fee: feeCents / 100,
    total: (amountCents + feeCents) / 100,
  };
}

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export default function TransferForm({
  customers,
  selectedCustomerId,
  onSelectCustomer,
  onCreated,
  onCancel,
  onViewActivity,
  cancellingId,
}) {
  const [recipients, setRecipients] = useState([]);
  const [recipientId, setRecipientId] = useState('');
  const [amount, setAmount] = useState('100.00');
  const [loadingRecipients, setLoadingRecipients] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (customers.length > 0 && !selectedCustomerId) {
      onSelectCustomer(String(customers[0].id));
    }
  }, [customers, selectedCustomerId, onSelectCustomer]);

  useEffect(() => {
    if (!selectedCustomerId) {
      setRecipients([]);
      setRecipientId('');
      return;
    }

    let cancelled = false;
    setLoadingRecipients(true);
    setError('');
    getCustomerRecipients(selectedCustomerId)
      .then((rows) => {
        if (cancelled) return;
        setRecipients(rows);
        setRecipientId(rows.length > 0 ? String(rows[0].id) : '');
      })
      .catch((err) => {
        if (!cancelled) {
          setRecipients([]);
          setRecipientId('');
          setError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingRecipients(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCustomerId]);

  const quote = useMemo(() => previewFee(amount), [amount]);
  const selectedCustomer = customers.find((c) => String(c.id) === String(selectedCustomerId));
  const selectedRecipient = recipients.find((r) => String(r.id) === String(recipientId));

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const created = await createTransfer({
        customerId: Number(selectedCustomerId),
        recipientId: Number(recipientId),
        amount: Number(amount),
      });
      setReceipt(created);
      onCreated(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReceiptCancel() {
    if (!receipt) return;
    const updated = await onCancel(receipt.id);
    if (updated) {
      setReceipt(updated);
    }
  }

  if (receipt) {
    return (
      <section className="calc-card calc-card--receipt">
        <div className="receipt-banner">
          <span className="receipt-banner__icon">
            <CheckCircleIcon size={22} />
          </span>
          <div>
            <h2 className="receipt-banner__title">Transfer #{receipt.id} submitted</h2>
            <p className="receipt-banner__sub">
              {new Date(receipt.createdAt).toLocaleString()}
            </p>
          </div>
          <StatusBadge status={receipt.status} />
        </div>

        <div className="receipt-route">
          <div className="party-chip">
            <span className="avatar avatar--sm">{getInitials(receipt.customerName)}</span>
            <div>
              <span className="party-chip__role">From</span>
              <strong>{receipt.customerName}</strong>
            </div>
          </div>
          <span className="receipt-route__arrow">
            <ArrowRightIcon size={16} />
          </span>
          <div className="party-chip">
            <span className="avatar avatar--sm avatar--mint">
              {getInitials(receipt.recipientName)}
            </span>
            <div>
              <span className="party-chip__role">To</span>
              <strong>{receipt.recipientName}</strong>
            </div>
          </div>
        </div>

        <div className="receipt-breakdown">
          <div className="receipt-breakdown__row">
            <span>Transfer amount</span>
            <span className="mono">${receipt.amount.toFixed(2)} USD</span>
          </div>
          <div className="receipt-breakdown__row">
            <span>Transfer fee (3%, min $2.00)</span>
            <span className="mono">${receipt.fee.toFixed(2)} USD</span>
          </div>
          <div className="receipt-breakdown__divider" />
          <div className="receipt-breakdown__row receipt-breakdown__row--total">
            <span>Total to pay</span>
            <span className="mono">${receipt.total.toFixed(2)} USD</span>
          </div>
        </div>

        <div className="receipt-actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => setReceipt(null)}
          >
            Send another transfer
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onViewActivity}
          >
            View in Activity
          </button>
          {receipt.status === 'PENDING' && (
            <button
              type="button"
              className="btn btn--danger-outline"
              onClick={handleReceiptCancel}
              disabled={cancellingId === receipt.id}
            >
              {cancellingId === receipt.id ? 'Cancelling...' : 'Cancel transfer'}
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="calc-card" aria-label="Create USD transfer">
      <form onSubmit={handleSubmit} className="calc-form" noValidate>
        <div className="calc-section">
          <div className="calc-section__top">
            <label className="calc-label" htmlFor="amount-input">
              You send
            </label>
            <span className="calc-limit">USD 10.00 – 1,000.00</span>
          </div>

          <div className="amount-box">
            <div className="amount-box__input-wrap">
              <span className="amount-box__dollar">$</span>
              <input
                id="amount-input"
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                placeholder="100.00"
                required
              />
            </div>
            <div className="currency-badge">
              <UsdFlagIcon />
              <span>USD</span>
            </div>
          </div>

          <div className="fee-rail" aria-live="polite">
            <div className="fee-rail__item">
              <span className="fee-rail__node">+</span>
              <span className="fee-rail__value mono">
                {quote ? `$${quote.fee.toFixed(2)}` : '—'}
              </span>
              <span className="fee-rail__label">Transmit fee (3%, min $2.00)</span>
            </div>
            <div className="fee-rail__item fee-rail__item--total">
              <span className="fee-rail__node fee-rail__node--solid">=</span>
              <span className="fee-rail__value mono">
                {quote ? `$${quote.total.toFixed(2)} USD` : 'Enter $10.00 – $1,000.00'}
              </span>
              <span className="fee-rail__label">Total customer pays</span>
            </div>
          </div>
        </div>

        <div className="calc-divider" />

        <div className="calc-parties">
          <div className="party-field">
            <label className="calc-label" htmlFor="customer-select">
              Sender account
            </label>
            <div className="party-select-wrap">
              <span className="avatar">
                {selectedCustomer ? getInitials(selectedCustomer.fullName) : '—'}
              </span>
              <div className="party-select-wrap__inner">
                <select
                  id="customer-select"
                  className="clean-select"
                  value={selectedCustomerId}
                  onChange={(e) => {
                    onSelectCustomer(e.target.value);
                    setError('');
                  }}
                  required
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.fullName}
                    </option>
                  ))}
                </select>
                {selectedCustomer && (
                  <span className="party-meta">
                    {selectedCustomer.email} · {selectedCustomer.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="party-field">
            <label className="calc-label" htmlFor="recipient-select">
              Saved recipient
            </label>
            <div className="party-select-wrap">
              <span className="avatar avatar--mint">
                {selectedRecipient ? getInitials(selectedRecipient.fullName) : '—'}
              </span>
              <div className="party-select-wrap__inner">
                <select
                  id="recipient-select"
                  className="clean-select"
                  value={recipientId}
                  onChange={(e) => setRecipientId(e.target.value)}
                  disabled={loadingRecipients || recipients.length === 0}
                  required
                >
                  {recipients.length === 0 ? (
                    <option value="">
                      {loadingRecipients ? 'Loading recipients...' : 'No saved recipients'}
                    </option>
                  ) : (
                    recipients.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.fullName} ({r.country})
                      </option>
                    ))
                  )}
                </select>
                {selectedRecipient && (
                  <span className="party-meta">
                    {selectedRecipient.country} · {selectedRecipient.phone}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="alert-banner alert-banner--error" role="alert">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="btn btn--primary btn--xl"
          disabled={submitting || !selectedCustomerId}
        >
          <span>{submitting ? 'Submitting transfer...' : 'Continue & send USD'}</span>
          {!submitting && <ArrowRightIcon size={16} />}
        </button>

        <div className="calc-guarantee">
          <ShieldIcon size={14} />
          <span>Transfer starts as PENDING and can be cancelled prior to settlement.</span>
        </div>
      </form>
    </section>
  );
}
