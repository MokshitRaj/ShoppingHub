/**
 * API service layer — talks to the local Express backend.
 *
 * Every write falls back to localStorage if the server is unreachable, so the
 * site keeps working even without the backend running (e.g. on GitHub Pages).
 */

const LS_KEYS = {
  orders: 'orders',
  returns: 'returns',
  payments: 'payments',
};

/* Stable per-browser guest identity — lets guests own their orders/cart. */
export const getGuestId = () => {
  let id = localStorage.getItem('sh_guest_id');
  if (!id) {
    id = `g-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
    localStorage.setItem('sh_guest_id', id);
  }
  return id;
};

export const getToken = () => localStorage.getItem('sh_token');
export const setToken = (token) => localStorage.setItem('sh_token', token);
export const clearToken = () => localStorage.removeItem('sh_token');

function authHeaders() {
  const headers = { 'Content-Type': 'application/json', 'x-guest-id': getGuestId() };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(path, {
    method,
    headers: authHeaders(),
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data && data.error) message = data.error;
    } catch {
      /* non-JSON error body */
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

/* ---------- localStorage helpers (fallback path) ---------- */

const readLS = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

const writeLS = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full/blocked */
  }
};

/* ---------- Auth ---------- */

export const authService = {
  async register(name, email, password) {
    return request('/api/auth/register', { method: 'POST', body: { name, email, password } });
  },
  async login(email, password) {
    return request('/api/auth/login', { method: 'POST', body: { email, password } });
  },
  async me() {
    return request('/api/auth/me');
  },
};

/* ---------- Catalog ---------- */

export async function fetchProducts() {
  return request('/api/products');
}

/* ---------- Orders (API-first, localStorage fallback) ---------- */

export const orderService = {
  async create(order) {
    try {
      return await request('/api/orders', { method: 'POST', body: order });
    } catch {
      const orders = readLS(LS_KEYS.orders);
      const withId = { ...order, orderId: order.orderId || Math.floor(Math.random() * 1000000) };
      orders.push(withId);
      writeLS(LS_KEYS.orders, orders);
      return withId;
    }
  },

  async list() {
    try {
      return await request('/api/orders');
    } catch {
      return readLS(LS_KEYS.orders);
    }
  },

  async get(orderNo) {
    try {
      return await request(`/api/orders/${orderNo}`);
    } catch {
      const found = readLS(LS_KEYS.orders).find((o) => o.orderId === Number(orderNo));
      if (!found) throw new Error('Order not found.');
      return found;
    }
  },

  async updateStatus(orderNo, status) {
    try {
      await request(`/api/orders/${orderNo}`, { method: 'PATCH', body: { status } });
    } catch {
      const orders = readLS(LS_KEYS.orders).map((o) =>
        o.orderId === Number(orderNo) ? { ...o, status } : o
      );
      writeLS(LS_KEYS.orders, orders);
    }
  },
};

/* ---------- Returns ---------- */

export const returnService = {
  async create(payload) {
    try {
      return await request('/api/returns', { method: 'POST', body: payload });
    } catch {
      const returns = readLS(LS_KEYS.returns);
      const withId = {
        ...payload,
        returnId: Math.floor(Math.random() * 1000000),
        status: 'Requested',
        pickupDate: '3-5 business days',
        requestDate: new Date().toLocaleDateString(),
        requestTime: new Date().toLocaleTimeString(),
      };
      returns.push(withId);
      writeLS(LS_KEYS.returns, returns);
      return withId;
    }
  },
};

/* ---------- Payments ledger ---------- */

export const paymentService = {
  async log(attempt) {
    try {
      await request('/api/payments', { method: 'POST', body: attempt });
    } catch {
      const payments = readLS(LS_KEYS.payments);
      payments.push({ ...attempt, date: new Date().toLocaleDateString(), time: new Date().toLocaleTimeString() });
      writeLS(LS_KEYS.payments, payments);
    }
  },
};

/* ---------- Cart sync (best effort) ---------- */

export const cartService = {
  async get() {
    const data = await request('/api/cart');
    return Array.isArray(data.items) ? data.items : [];
  },
  async save(items) {
    await request('/api/cart', { method: 'PUT', body: { items } });
  },
};
