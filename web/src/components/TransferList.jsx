import React from 'react';
import { DownloadIcon, RefreshIcon } from './Icons';
import StatusBadge from './StatusBadge';

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'PAID', label: 'Paid' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function formatDate(isoString) {
  const date = new Date(isoString);
  return {
    day: date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    time: date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
  };
}

function exportCsv(transfers) {
  const header = ['ID', 'Customer', 'Recipient', 'Amount (USD)', 'Fee (USD)', 'Total (USD)', 'Status', 'Created At'];
  const rows = transfers.map((t) => [
    t.id,
    `"${String(t.customerName || t.customerId).replace(/"/g, '""')}"`,
    `"${String(t.recipientName || t.recipientId).replace(/"/g, '""')}"`,
    t.amount.toFixed(2),
    t.fee.toFixed(2),
    t.total.toFixed(2),
    t.status,
    t.createdAt,
  ]);
  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `transmit-transfers-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function TransferList({
  customers,
  selectedCustomerId,
  onCustomerChange,
  selectedStatus,
  onStatusChange,
  transfers,
  loading,
  error,
  onCancel,
  onRefresh,
  onInspect,
  cancellingId,
}) {
  const totalPrincipal = transfers.reduce((sum, t) => sum + t.amount, 0);
  const totalFees = transfers.reduce((sum, t) => sum + t.fee, 0);

  return (
    <section className="activity-view">
      <div className="page-head">
        <div>
          <h1 className="page-head__title">Transfer Activity</h1>
          <p className="page-head__sub">
            {selectedCustomerId
              ? 'Customer transfer history ordered newest first.'
              : 'Real-time ledger across all customer transfers.'}
          </p>
        </div>

        <div className="page-head__actions">
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => exportCsv(transfers)}
            disabled={transfers.length === 0}
          >
            <DownloadIcon />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={onRefresh}
            disabled={loading}
          >
            <RefreshIcon />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <div className="kpi-bar">
        <div className="kpi-bar__item">
          <span className="kpi-bar__label">Showing</span>
          <strong className="kpi-bar__val mono">{transfers.length} transfers</strong>
        </div>
        <div className="kpi-bar__item">
          <span className="kpi-bar__label">Pending</span>
          <strong className="kpi-bar__val mono">
            {transfers.filter((t) => t.status === 'PENDING').length}
          </strong>
        </div>
        <div className="kpi-bar__item">
          <span className="kpi-bar__label">Principal volume</span>
          <strong className="kpi-bar__val mono">${totalPrincipal.toFixed(2)}</strong>
        </div>
        <div className="kpi-bar__item">
          <span className="kpi-bar__label">Total fees</span>
          <strong className="kpi-bar__val mono">${totalFees.toFixed(2)}</strong>
        </div>
      </div>

      <div className="ledger-card">
        <div className="ledger-toolbar">
          <div className="filter-pills" role="tablist" aria-label="Filter by status">
            {STATUS_TABS.map((tab) => {
              const active = selectedStatus === tab.value;
              return (
                <button
                  key={tab.value || 'ALL'}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`filter-pill ${active ? 'filter-pill--active' : ''}`}
                  onClick={() => onStatusChange(tab.value)}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <select
            aria-label="Filter by customer"
            className="customer-filter"
            value={selectedCustomerId}
            onChange={(e) => onCustomerChange(e.target.value)}
          >
            <option value="">All customers</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.fullName}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="alert-banner alert-banner--error alert-banner--inset" role="alert">
            {error}
          </div>
        )}

        <div className="table-wrap">
          <table className="tx-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Sender &amp; recipient</th>
                <th className="num">Amount</th>
                <th className="num">Fee</th>
                <th className="num">Total</th>
                <th>Status</th>
                <th>Date</th>
                <th className="num">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="tx-empty">
                    Loading transfer records...
                  </td>
                </tr>
              ) : transfers.length === 0 ? (
                <tr>
                  <td colSpan="8" className="tx-empty">
                    No transfers match the selected customer and status filter.
                  </td>
                </tr>
              ) : (
                transfers.map((t) => {
                  const dt = formatDate(t.createdAt);
                  return (
                    <tr key={t.id}>
                      <td>
                        <button
                          type="button"
                          className="ref-link mono"
                          onClick={() => onInspect(t.id)}
                          title="Inspect transfer details"
                        >
                          #{t.id}
                        </button>
                      </td>
                      <td>
                        <div className="tx-party">
                          <span className="avatar avatar--sm">
                            {getInitials(t.customerName || 'C')}
                          </span>
                          <div className="tx-party__names">
                            <span className="tx-party__sender">
                              {t.customerName || `Customer #${t.customerId}`}
                            </span>
                            <span className="tx-party__recipient">
                              to {t.recipientName || `Recipient #${t.recipientId}`}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="num mono">${t.amount.toFixed(2)}</td>
                      <td className="num mono tx-muted">${t.fee.toFixed(2)}</td>
                      <td className="num mono tx-total">${t.total.toFixed(2)}</td>
                      <td>
                        <StatusBadge status={t.status} />
                      </td>
                      <td>
                        <div className="tx-date">
                          <span>{dt.day}</span>
                          <span className="tx-date__time">{dt.time}</span>
                        </div>
                      </td>
                      <td className="num">
                        {t.status === 'PENDING' ? (
                          <button
                            type="button"
                            className="btn btn--danger-outline btn--xs"
                            onClick={() => onCancel(t.id)}
                            disabled={cancellingId === t.id}
                          >
                            {cancellingId === t.id ? 'Cancelling...' : 'Cancel'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn--ghost btn--xs"
                            onClick={() => onInspect(t.id)}
                          >
                            Receipt
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
