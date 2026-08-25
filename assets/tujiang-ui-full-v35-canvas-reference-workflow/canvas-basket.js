(() => {
  'use strict';

  const STORAGE_KEY = 'tujiang-ai-canvas-basket-v1';
  const EVENT_NAME = 'tujiang:canvas-basket-change';
  const MAX_ITEMS = 48;

  const normalizeItem = (item = {}) => ({
    id: String(item.id || '').trim(),
    title: String(item.title || '未命名灵感').trim(),
    type: String(item.type || '视觉案例').trim(),
    model: String(item.model || '图匠案例').trim(),
    src: String(item.src || '').trim(),
    alt: String(item.alt || item.title || '图匠视觉案例').trim(),
    category: String(item.category || '').trim(),
    addedAt: Number(item.addedAt) || Date.now()
  });

  const read = () => {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(value)) return [];
      return value.map(normalizeItem).filter((item) => item.id && item.src).slice(0, MAX_ITEMS);
    } catch (_) {
      return [];
    }
  };

  const emit = (items, reason = 'sync') => {
    window.dispatchEvent(new CustomEvent(EVENT_NAME, {
      detail: { items: items.map((item) => ({ ...item })), count: items.length, reason }
    }));
  };

  const write = (items, reason) => {
    const normalized = items.map(normalizeItem).filter((item) => item.id && item.src).slice(0, MAX_ITEMS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    emit(normalized, reason);
    return normalized;
  };

  const all = () => read();
  const has = (id) => read().some((item) => item.id === String(id));
  const add = (item) => {
    const normalized = normalizeItem(item);
    if (!normalized.id || !normalized.src) return { added: false, items: read(), reason: 'invalid' };
    const items = read();
    const existing = items.findIndex((candidate) => candidate.id === normalized.id);
    if (existing >= 0) {
      items[existing] = { ...items[existing], ...normalized, addedAt: items[existing].addedAt };
      return { added: false, items: write(items, 'refresh'), reason: 'exists' };
    }
    items.push(normalized);
    return { added: true, items: write(items, 'add'), reason: 'added' };
  };
  const remove = (id) => {
    const items = read();
    const next = items.filter((item) => item.id !== String(id));
    return { removed: next.length !== items.length, items: write(next, 'remove') };
  };
  const toggle = (item) => has(item?.id) ? remove(item.id) : add(item);
  const clear = () => write([], 'clear');

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) emit(read(), 'storage');
  });

  window.TuJiangCanvasBasket = Object.freeze({
    STORAGE_KEY,
    EVENT_NAME,
    MAX_ITEMS,
    all,
    has,
    add,
    remove,
    toggle,
    clear,
    subscribe(callback) {
      const handler = (event) => callback(event.detail);
      window.addEventListener(EVENT_NAME, handler);
      return () => window.removeEventListener(EVENT_NAME, handler);
    }
  });
})();
