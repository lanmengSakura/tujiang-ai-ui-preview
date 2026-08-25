(() => {
  'use strict';

  const app = document.getElementById('app');
  const gallery = document.getElementById('gallery');
  const cards = [...document.querySelectorAll('.art-card')];
  const basket = window.TuJiangCanvasBasket;
  const layoutTrigger = document.getElementById('layoutMenuTrigger');
  const layoutMenu = document.getElementById('layoutMenu');
  const layoutItems = layoutMenu ? [...layoutMenu.querySelectorAll('[data-home-layout]')] : [];
  const basketTrigger = document.getElementById('canvasBasketTrigger');
  const basketCount = document.getElementById('canvasBasketCount');
  const heroAdd = document.getElementById('heroCanvasAdd');
  const immersiveEntries = [...document.querySelectorAll('[data-immersive-trigger]')];
  const homeWorkspace = document.getElementById('homeWorkspace');
  const immersiveGallery = document.getElementById('immersiveGallery');
  const immersiveOrbArt = document.getElementById('immersiveOrbArt');
  const HOME_LAYOUT_KEY = 'tujiang-home-layout-v1';
  let toastTimer = 0;
  const failedOrbAnimations = new Set();

  if (!app || !gallery || !basket || !cards.length) return;

  const syncOrbArtwork = () => {
    if (!immersiveOrbArt) return;
    const appearance = document.documentElement.dataset.appearance === 'night' ? 'night' : 'day';
    const staticSrc = appearance === 'night'
      ? immersiveOrbArt.dataset.nightStaticSrc
      : immersiveOrbArt.dataset.dayStaticSrc;
    const animatedSrc = appearance === 'night'
      ? immersiveOrbArt.dataset.nightAnimatedSrc
      : immersiveOrbArt.dataset.dayAnimatedSrc;
    immersiveOrbArt.dataset.staticSrc = staticSrc || '';
    immersiveOrbArt.dataset.animatedSrc = animatedSrc || '';
    immersiveOrbArt.dataset.orbAppearance = appearance;
    const forceMotion = immersiveOrbArt.dataset.forceMotion === 'true';
    const immersiveOpen = immersiveGallery?.classList.contains('is-open') || immersiveGallery?.hidden === false;
    const shouldAnimate = Boolean(
      animatedSrc
      && !failedOrbAnimations.has(animatedSrc)
      && (forceMotion || !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      && app.dataset.creatorState !== 'open'
      && !homeWorkspace?.hidden
      && !immersiveOpen
    );
    const nextSrc = shouldAnimate ? animatedSrc : staticSrc;
    if (nextSrc && immersiveOrbArt.getAttribute('src') !== nextSrc) immersiveOrbArt.setAttribute('src', nextSrc);
    immersiveOrbArt.dataset.motion = shouldAnimate ? 'animated' : 'static';
  };

  immersiveOrbArt?.addEventListener('error', () => {
    if (immersiveOrbArt.getAttribute('src') !== immersiveOrbArt.dataset.animatedSrc) return;
    failedOrbAnimations.add(immersiveOrbArt.dataset.animatedSrc);
    immersiveOrbArt.dataset.motionError = 'true';
    syncOrbArtwork();
  });

  [
    immersiveOrbArt?.dataset.dayAnimatedSrc,
    immersiveOrbArt?.dataset.dayStaticSrc,
    immersiveOrbArt?.dataset.nightAnimatedSrc,
    immersiveOrbArt?.dataset.nightStaticSrc
  ].filter(Boolean).forEach((source) => {
    const preload = new Image();
    preload.src = source;
  });

  const orbStateObserver = new MutationObserver(syncOrbArtwork);
  orbStateObserver.observe(app, { attributes: true, attributeFilter: ['data-creator-state'] });
  if (homeWorkspace) orbStateObserver.observe(homeWorkspace, { attributes: true, attributeFilter: ['hidden'] });
  if (immersiveGallery) orbStateObserver.observe(immersiveGallery, { attributes: true, attributeFilter: ['class', 'hidden'] });
  orbStateObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-appearance'] });
  window.TuJiangOrbMotion = { sync: syncOrbArtwork };
  syncOrbArtwork();

  const notify = (message) => {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2200);
  };

  const makeId = (card, index) => {
    const src = card.querySelector('img')?.getAttribute('src') || '';
    const filename = src.split('/').pop()?.replace(/\.[^.]+$/, '') || `inspiration-${index + 1}`;
    return `gallery-${filename.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff-]+/g, '-')}`;
  };

  cards.forEach((card, index) => {
    card.dataset.canvasId = card.dataset.canvasId || makeId(card, index);
  });

  const cardPayload = (card) => {
    const image = card?.querySelector('img');
    return {
      id: card?.dataset.canvasId || '',
      title: card?.dataset.title || image?.alt || '未命名灵感',
      type: card?.querySelector('.card-type')?.textContent?.trim() || '视觉案例',
      model: card?.dataset.model || '图匠案例',
      src: image?.getAttribute('src') || '',
      alt: image?.alt || card?.dataset.title || '图匠视觉案例',
      category: card?.dataset.category || ''
    };
  };

  window.TuJiangCanvasPayloadForCard = cardPayload;

  const currentHeroCard = () => {
    const center = document.querySelector('.hero-slide.is-center, .hero-slide[aria-current="true"]');
    const index = Number(center?.dataset.cardIndex);
    return cards[index] || cards[0];
  };

  const updateButtonState = (button, card, { hero = false } = {}) => {
    if (!button || !card) return;
    const added = basket.has(card.dataset.canvasId);
    button.classList.toggle('is-added', added);
    button.setAttribute('aria-pressed', String(added));
    button.textContent = added ? (hero ? '已在画布' : '已加入') : (hero ? '加入画布' : '加入画布');
    button.setAttribute('aria-label', `${added ? '从 AI 画布移除' : '加入 AI 画布'}：${card.dataset.title}`);
  };

  const updateBasketUI = (detail = {}) => {
    const items = detail.items || basket.all();
    const count = items.length;
    if (basketCount) {
      basketCount.textContent = count > 99 ? '99+' : String(count);
      basketCount.dataset.empty = String(count === 0);
    }
    if (basketTrigger) basketTrigger.setAttribute('aria-label', `打开 AI 画布，当前 ${count} 张图片`);
    cards.forEach((card) => updateButtonState(card.querySelector('.canvas-add-link'), card));
    updateButtonState(heroAdd, currentHeroCard(), { hero: true });

    if (detail.reason === 'add' && basketTrigger) {
      basketTrigger.classList.remove('is-pop');
      void basketTrigger.offsetWidth;
      basketTrigger.classList.add('is-pop');
      window.setTimeout(() => basketTrigger.classList.remove('is-pop'), 360);
    }
  };

  const toggleCard = (card) => {
    const payload = cardPayload(card);
    const wasAdded = basket.has(payload.id);
    const result = basket.toggle(payload);
    const nextCount = result.items.length;
    notify(wasAdded
      ? `已从 AI 画布移除 · 还剩 ${nextCount} 张`
      : `已加入 AI 画布 · 共 ${nextCount} 张`);
  };

  cards.forEach((card) => {
    const actionSet = card.querySelector('.media-actions');
    if (!actionSet || actionSet.querySelector('.canvas-add-link')) return;
    const button = document.createElement('button');
    button.className = 'canvas-add-link';
    button.type = 'button';
    button.textContent = '加入画布';
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggleCard(card);
    });
    actionSet.append(button);
  });

  heroAdd?.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    toggleCard(currentHeroCard());
  });

  const heroObserver = new MutationObserver(() => updateButtonState(heroAdd, currentHeroCard(), { hero: true }));
  document.querySelectorAll('.hero-slide').forEach((slide) => {
    heroObserver.observe(slide, { attributes: true, attributeFilter: ['class', 'aria-current'] });
  });

  const closeSiblingMenus = () => {
    const appearance = document.getElementById('headerAppearance');
    const account = document.getElementById('accountMenuTrigger');
    if (appearance?.getAttribute('aria-expanded') === 'true') appearance.click();
    if (account?.getAttribute('aria-expanded') === 'true') account.click();
  };

  const setLayoutMenu = (open, { restoreFocus = false } = {}) => {
    if (!layoutMenu || !layoutTrigger) return;
    const shouldOpen = Boolean(open);
    layoutMenu.hidden = !shouldOpen;
    layoutTrigger.setAttribute('aria-expanded', String(shouldOpen));
    if (shouldOpen) {
      closeSiblingMenus();
      layoutMenu.querySelector('.layout-menu-item.active')?.focus({ preventScroll: true });
    } else if (restoreFocus) {
      layoutTrigger.focus({ preventScroll: true });
    }
  };

  const normalizeLayout = (value) => value === 'canvas' ? 'canvas' : 'masonry';
  const setHomeLayout = (value, { announce = false } = {}) => {
    const mode = normalizeLayout(value);
    app.dataset.homeLayout = mode;
    layoutItems.forEach((button) => {
      const active = button.dataset.homeLayout === mode;
      button.classList.toggle('active', active);
      button.setAttribute('aria-checked', String(active));
    });
    try { localStorage.setItem(HOME_LAYOUT_KEY, mode); } catch (_) {}
    if (announce) notify(mode === 'canvas' ? '已切换为大画布布局' : '已切换为瀑布流布局');
  };

  layoutTrigger?.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    setLayoutMenu(layoutMenu.hidden);
  });

  layoutItems.forEach((button) => {
    button.addEventListener('click', () => {
      setHomeLayout(button.dataset.homeLayout, { announce: true });
      setLayoutMenu(false, { restoreFocus: true });
    });
  });

  immersiveEntries.forEach((immersiveEntry) => immersiveEntry.addEventListener('click', () => {
    setLayoutMenu(false);
    closeSiblingMenus();
    if (typeof window.tujiangOpenImmersive === 'function') window.tujiangOpenImmersive(immersiveEntry);
    else window.dispatchEvent(new CustomEvent('tujiang:open-immersive', { detail: { trigger: immersiveEntry } }));
  }));

  document.addEventListener('click', (event) => {
    if (layoutMenu && !layoutMenu.hidden && !layoutMenu.contains(event.target) && !layoutTrigger?.contains(event.target)) {
      setLayoutMenu(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && layoutMenu && !layoutMenu.hidden) {
      event.preventDefault();
      setLayoutMenu(false, { restoreFocus: true });
    }
  }, true);

  window.addEventListener(basket.EVENT_NAME, (event) => updateBasketUI(event.detail));
  setHomeLayout(localStorage.getItem(HOME_LAYOUT_KEY));
  updateBasketUI({ items: basket.all(), reason: 'init' });
})();
