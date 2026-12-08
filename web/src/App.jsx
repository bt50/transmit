import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  cancelTransfer,
  getCustomers,
  getCustomerTransfers,
  getHealth,
  getTransfers,
} from './api/client';
import { ArrowRightIcon, ShieldIcon } from './components/Icons';
import Logo from './components/Logo';
import StatusBadge from './components/StatusBadge';
import TransferForm from './components/TransferForm';
import TransferList from './components/TransferList';
import TransferLookup from './components/TransferLookup';

export default function App() {
  const [activeTab, setActiveTab] = useState('send');
  const [health, setHealth] = useState({ status: 'checking' });
  const [customers, setCustomers] = useState([]);
  const [formCustomerId, setFormCustomerId] = useState('');
  const [filterCustomerId, setFilterCustomerId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [transfers, setTransfers] = useState([]);
  const [loadingTransfers, setLoadingTransfers] = useState(true);
  const [listError, setListError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);
  const [lookupId, setLookupId] = useState(null);

  const loadHealth = useCallback(async () => {
    try {
      const res = await getHealth();
      setHealth({ status: res.status || 'ok' });
    } catch (err) {
      setHealth({ status: 'error', message: err.message });
    }
  }, []);

  const loadTransfers = useCallback(async () => {
    setLoadingTransfers(true);
    setListError('');
    try {
      const rows = filterCustomerId
        ? await getCustomerTransfers(filterCustomerId, selectedStatus)
        : await getTransfers(selectedStatus);
      setTransfers(rows);
    } catch (err) {
      setListError(err.message);
    } finally {
      setLoadingTransfers(false);
    }
  }, [filterCustomerId, selectedStatus]);

  useEffect(() => {
    loadHealth();
    getCustomers()
      .then((rows) => {
        setCustomers(rows);
        if (rows.length > 0) {
          setFormCustomerId((prev) => prev || String(rows[0].id));
        }
      })
      .catch((err) => setListError(err.message));
  }, [loadHealth]);

  useEffect(() => {
    loadTransfers();
  }, [loadTransfers]);

  async function handleCancel(transferId) {
    setCancellingId(transferId);
    setListError('');
    try {
      const updated = await cancelTransfer(transferId);
      await loadTransfers();
      return updated;
    } catch (err) {
      setListError(err.message);
      return null;
    } finally {
      setCancellingId(null);
    }
  }

  function handleInspect(transferId) {
    setLookupId(transferId);
    setActiveTab('track');
  }

  const recentForSender = useMemo(() => {
    const filtered = formCustomerId
      ? transfers.filter((t) => String(t.customerId) === String(formCustomerId))
      : transfers;
    return filtered.slice(0, 3);
  }, [transfers, formCustomerId]);

  return (
    <div className="app">
      <header className="site-header">
        <div className="site-header__inner">
          <button
            type="button"
            className="brand-btn"
            onClick={() => setActiveTab('send')}
            aria-label="Transmit Home"
          >
            <Logo light />
          </button>

          <nav className="nav-tabs" aria-label="Primary navigation">
            <button
              type="button"
              className={`nav-tab ${activeTab === 'send' ? 'nav-tab--active' : ''}`}
              onClick={() => setActiveTab('send')}
            >
              Send money
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'activity' ? 'nav-tab--active' : ''}`}
              onClick={() => setActiveTab('activity')}
            >
              Activity
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'track' ? 'nav-tab--active' : ''}`}
              onClick={() => setActiveTab('track')}
            >
              Track transfer
            </button>
          </nav>

          <div className={`status-indicator status-indicator--${health.status}`}>
            <span className="status-indicator__dot" aria-hidden="true" />
            <span>
              {health.status === 'ok'
                ? 'USD Corridor · Live'
                : health.status === 'checking'
                ? 'Connecting...'
                : 'Service offline'}
            </span>
          </div>
        </div>
      </header>

      <main className="main-container">
        {activeTab === 'send' && (
          <div className="send-layout">
            <div className="send-editorial">
              <div className="corridor-tag">
                <ShieldIcon size={14} />
                <span>Wiremit USD Transfers · v1</span>
              </div>

              <h1 className="hero-title">
                Send USD with clear, upfront pricing.
              </h1>
              <p className="hero-copy">
                Transfer between $10.00 and $1,000.00 to saved recipients. You always see the exact
                3% fee (minimum $2.00) and total payable before confirming.
              </p>

              <dl className="terms-grid">
                <div className="terms-grid__item">
                  <dt>Standard fee</dt>
                  <dd className="mono">3.00%</dd>
                </div>
                <div className="terms-grid__item">
                  <dt>Minimum fee</dt>
                  <dd className="mono">$2.00 USD</dd>
                </div>
                <div className="terms-grid__item">
                  <dt>Transfer limit</dt>
                  <dd className="mono">$10 – $1,000</dd>
                </div>
              </dl>

              <div className="recent-panel">
                <div className="recent-panel__header">
                  <h2>Recent sender activity</h2>
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => {
                      setFilterCustomerId(formCustomerId);
                      setActiveTab('activity');
                    }}
                  >
                    <span>View all</span>
                    <ArrowRightIcon size={14} />
                  </button>
                </div>

                {recentForSender.length === 0 ? (
                  <p className="recent-empty">No transfers recorded for this sender yet.</p>
                ) : (
                  <ul className="recent-list">
                    {recentForSender.map((t) => (
                      <li key={t.id} className="recent-row">
                        <button
                          type="button"
                          className="recent-row__btn"
                          onClick={() => handleInspect(t.id)}
                        >
                          <div className="recent-row__left">
                            <strong>{t.recipientName || `Recipient #${t.recipientId}`}</strong>
                            <span>
                              Ref #{t.id} · {new Date(t.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="recent-row__right">
                            <span className="mono">${t.total.toFixed(2)}</span>
                            <StatusBadge status={t.status} />
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="send-calculator">
              <TransferForm
                customers={customers}
                selectedCustomerId={formCustomerId}
                onSelectCustomer={setFormCustomerId}
                onCreated={loadTransfers}
                onCancel={handleCancel}
                onViewActivity={() => setActiveTab('activity')}
                cancellingId={cancellingId}
              />
            </div>
          </div>
        )}

        {activeTab === 'activity' && (
          <TransferList
            customers={customers}
            selectedCustomerId={filterCustomerId}
            onCustomerChange={setFilterCustomerId}
            selectedStatus={selectedStatus}
            onStatusChange={setSelectedStatus}
            transfers={transfers}
            loading={loadingTransfers}
            error={listError}
            onCancel={handleCancel}
            onRefresh={loadTransfers}
            onInspect={handleInspect}
            cancellingId={cancellingId}
          />
        )}

        {activeTab === 'track' && (
          <TransferLookup
            initialId={lookupId}
            onCancel={handleCancel}
            cancellingId={cancellingId}
          />
        )}
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <span>Transmit · Wiremit USD Transfers Service</span>
          <span>Fee schedule: 3% of amount (minimum USD 2.00) · Limits: USD 10.00 – 1,000.00</span>
        </div>
      </footer>
    </div>
  );
}
