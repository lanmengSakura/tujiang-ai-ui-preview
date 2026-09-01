(() => {
  'use strict';

  const basket = window.TuJiangCanvasBasket;
  const trigger = document.getElementById('canvasBasketTrigger');
  const layer = document.getElementById('canvasBasketLayer');
  const panel = document.getElementById('canvasBasketPanel');
  if (!basket || !trigger || !layer || !panel) return;

  const SELECTED_KEY = 'tujiang-ai-canvas-selected-v1';
  const MAX_SELECTED = 8;
  const grid = document.getElementById('canvasBasketGrid');
  const empty = document.getElementById('canvasBasketEmpty');
  const collage = document.getElementById('canvasBasketCollage');
  const selectedCount = document.getElementById('canvasBasketSelectedCount');
  const totalText = document.getElementById('canvasBasketTotalText');
  const ready = document.getElementById('canvasBasketReady');
  const footerTitle = document.getElementById('canvasBasketFooterTitle');
  const compose = document.getElementById('canvasBasketCompose');
  const selectAll = document.getElementById('canvasBasketSelectAll');
  const clear = document.getElementById('canvasBasketClear');
  const closeButton = document.getElementById('canvasBasketClose');
  const backdrop = document.getElementById('canvasBasketBackdrop');

  let items = basket.all();
  let selectedIds = [];
  let clearArmed = false;
  let clearTimer = 0;
  let closeTimer = 0;
  let limitTimer = 0;

  const escapeHTML = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[char]);

  const readSelection = () => {
    const raw = localStorage.getItem(SELECTED_KEY);
    if (raw === null) return null;
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch (_) {
      return [];
    }
  };

  const normalizeSelection = (ids) => {
    const available = new Set(items.map((item) => item.id));
    return [...new Set((ids || []).map(String))].filter((id) => available.has(id)).slice(0, MAX_SELECTED);
  };

  const writeSelection = (reason = 'selection') => {
    selectedIds = normalizeSelection(selectedIds);
    localStorage.setItem(SELECTED_KEY, JSON.stringify(selectedIds));
    window.dispatchEvent(new CustomEvent('tujiang:canvas-selection-change', {
      detail: { ids: [...selectedIds], count: selectedIds.length, reason }
    }));
  };

  const showLimit = () => {
    window.clearTimeout(limitTimer);
    ready.textContent = '本次已满 8 张';
    ready.classList.add('is-ready');
    panel.animate?.([
      { transform: 'translateX(0)' },
      { transform: 'translateX(-3px)' },
      { transform: 'translateX(3px)' },
      { transform: 'translateX(0)' }
    ], { duration: 220, easing: 'ease-out' });
    limitTimer = window.setTimeout(render, 1500);
  };

  const renderCollage = (selectedItems) => {
    if (!selectedItems.length) {
      collage.innerHTML = '<span class="canvas-basket-collage-empty">+</span>';
      return;
    }
    collage.innerHTML = selectedItems.slice(0, 3).map((item) => (
      `<img src="${escapeHTML(item.src)}" alt="">`
    )).join('');
  };

  const render = () => {
    selectedIds = normalizeSelection(selectedIds);
    const rank = new Map(selectedIds.map((id, index) => [id, index + 1]));
    const selectedItems = selectedIds.map((id) => items.find((item) => item.id === id)).filter(Boolean);

    grid.innerHTML = items.map((item) => {
      const order = rank.get(item.id);
      const isSelected = Boolean(order);
      return `<article class="canvas-basket-item${isSelected ? ' is-selected' : ''}" data-basket-item="${escapeHTML(item.id)}">
        <button class="canvas-basket-item-select" type="button" data-basket-select="${escapeHTML(item.id)}" aria-pressed="${isSelected}" aria-label="${isSelected ? '取消选择' : '选择'}${escapeHTML(item.title)}">
          <img src="${escapeHTML(item.src)}" alt="${escapeHTML(item.alt || item.title)}">
          <span class="canvas-basket-check">${isSelected ? order : '+'}</span>
        </button>
        <button class="canvas-basket-remove" type="button" data-basket-remove="${escapeHTML(item.id)}" aria-label="从画布篮移除${escapeHTML(item.title)}" title="从画布篮移除">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M9 7V4h6v3M8 10v7M12 10v7M16 10v7M6.5 7l.8 13h9.4l.8-13"/></svg>
        </button>
        <div class="canvas-basket-item-copy">
          <div><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.model || '图匠案例')}</small></div>
          <span>${escapeHTML(item.type || '视觉参考')}</span>
        </div>
      </article>`;
    }).join('');

    empty.hidden = items.length > 0;
    grid.hidden = items.length === 0;
    selectedCount.textContent = String(selectedIds.length);
    totalText.textContent = items.length ? `篮中 ${items.length} 张 · 还有 ${Math.max(0, items.length - selectedIds.length)} 张未用于本次编排` : '篮中暂无图片';
    footerTitle.textContent = selectedIds.length ? `已选择 ${selectedIds.length} 张参考图` : '尚未选择参考图';
    ready.innerHTML = `<i></i>${selectedIds.length ? '可以开始编排' : '等待选择'}`;
    ready.classList.toggle('is-ready', selectedIds.length > 0);
    compose.disabled = selectedIds.length === 0;
    selectAll.disabled = items.length === 0;
    selectAll.textContent = selectedIds.length === Math.min(items.length, MAX_SELECTED) && selectedIds.length > 0 ? '取消全选' : '选择前 8 张';
    trigger.setAttribute('aria-label', `打开画布篮，当前 ${items.length} 张图片，本次已选择 ${selectedIds.length} 张`);
    trigger.title = `画布篮 · ${items.length} 张`;
    renderCollage(selectedItems);
  };

  const open = () => {
    window.clearTimeout(closeTimer);
    items = basket.all();
    selectedIds = normalizeSelection(selectedIds);
    render();
    layer.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('canvas-basket-open');
    window.requestAnimationFrame(() => {
      layer.classList.add('is-open');
      panel.focus({ preventScroll: true });
    });
  };

  const close = ({ restoreFocus = true } = {}) => {
    layer.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('canvas-basket-open');
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      layer.hidden = true;
      if (restoreFocus) trigger.focus({ preventScroll: true });
    }, 310);
  };

  const initialSelection = readSelection();
  selectedIds = normalizeSelection(initialSelection === null ? items.slice(0, MAX_SELECTED).map((item) => item.id) : initialSelection);
  writeSelection('initial');
  render();

  trigger.addEventListener('click', (event) => {
    event.preventDefault();
    if (layer.hidden) open(); else close();
  });

  closeButton.addEventListener('click', () => close());
  backdrop.addEventListener('click', () => close());

  grid.addEventListener('click', (event) => {
    const removeButton = event.target.closest('[data-basket-remove]');
    if (removeButton) {
      basket.remove(removeButton.dataset.basketRemove);
      return;
    }
    const selectButton = event.target.closest('[data-basket-select]');
    if (!selectButton) return;
    const id = selectButton.dataset.basketSelect;
    if (selectedIds.includes(id)) {
      selectedIds = selectedIds.filter((candidate) => candidate !== id);
    } else if (selectedIds.length < MAX_SELECTED) {
      selectedIds.push(id);
    } else {
      showLimit();
      return;
    }
    writeSelection('toggle');
    render();
  });

  selectAll.addEventListener('click', () => {
    const targetCount = Math.min(items.length, MAX_SELECTED);
    selectedIds = selectedIds.length === targetCount && targetCount > 0 ? [] : items.slice(0, MAX_SELECTED).map((item) => item.id);
    writeSelection('select-all');
    render();
  });

  clear.addEventListener('click', () => {
    if (!items.length) return;
    if (!clearArmed) {
      clearArmed = true;
      clear.textContent = '再点一次清空';
      clear.classList.add('is-confirming');
      window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(() => {
        clearArmed = false;
        clear.textContent = '清空';
        clear.classList.remove('is-confirming');
      }, 2400);
      return;
    }
    clearArmed = false;
    clear.textContent = '清空';
    clear.classList.remove('is-confirming');
    selectedIds = [];
    writeSelection('clear');
    basket.clear();
  });

  compose.addEventListener('click', () => {
    if (!selectedIds.length) return;
    writeSelection('compose');
    close({ restoreFocus: false });
  });

  basket.subscribe((detail) => {
    const previousIds = new Set(items.map((item) => item.id));
    items = detail.items;
    selectedIds = normalizeSelection(selectedIds);
    if (detail.reason === 'add' && selectedIds.length < MAX_SELECTED) {
      const added = items.find((item) => !previousIds.has(item.id));
      if (added && !selectedIds.includes(added.id)) selectedIds.push(added.id);
    }
    writeSelection(detail.reason || 'basket-sync');
    render();
  });

  window.addEventListener('keydown', (event) => {
    if (layer.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = [...panel.querySelectorAll('button:not(:disabled), [href], input:not(:disabled), [tabindex]:not([tabindex="-1"])')];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
})();
