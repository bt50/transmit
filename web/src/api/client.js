const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || data.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export function getHealth() {
  return request('/health');
}

export function getCustomers() {
  return request('/customers');
}

export function getCustomerRecipients(customerId) {
  return request(`/customers/${customerId}/recipients`);
}

export function getTransfers(status = '') {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  return request(`/transfers${query}`);
}

export function getCustomerTransfers(customerId, status = '') {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  return request(`/customers/${customerId}/transfers${query}`);
}

export function getTransferById(transferId) {
  return request(`/transfers/${transferId}`);
}

export function createTransfer(payload) {
  return request('/transfers', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function cancelTransfer(transferId) {
  return request(`/transfers/${transferId}/cancel`, {
    method: 'PATCH',
  });
}
