(() => {
  'use strict';

  const gallery = document.getElementById('immersiveGallery');
  const stage = document.getElementById('immersiveStage');
  const world = document.getElementById('immersiveWorld');
  const trigger = document.getElementById('immersiveEntry');
  const exitButton = document.getElementById('immersiveExit');
  const counter = document.getElementById('immersiveCounter');
  const intro = document.getElementById('immersiveIntro');
  const focusPanel = document.getElementById('immersiveFocus');
  const focusType = document.getElementById('immersiveFocusType');
  const focusTitle = document.getElementById('immersiveFocusTitle');
  const progressBar = document.getElementById('immersiveProgress');
  const status = document.getElementById('immersiveStatus');
  const swapCue = document.getElementById('immersiveSwapCue');
  const swapCueLabel = document.getElementById('immersiveSwapCueLabel');
  const app = document.getElementById('app');
  const controlKeycaps = [...document.querySelectorAll('[data-control-key]')];
  const basket = window.TuJiangCanvasBasket;

  if (!gallery || !stage || !world || !trigger || !app) return;

  const sourceCards = [...document.querySelectorAll('.art-card')].slice(0, 21);
  if (!sourceCards.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const order = [15, 13, 9, 14, 18, 2, 12, 8, 20, 4, 10, 1, 11, 7, 17, 3, 16, 5, 19, 0, 6];
  const placements = [
    [-0.78, -0.22, -5.5, 0.225],
    [0.07, -0.16, 3.4, 0.205],
    [0.78, 0.14, -4.2, 0.23],
    [-0.28, 0.53, 2.7, 0.16],
    [0.42, 0.45, -2.3, 0.18],
    [-0.55, -0.53, 4.8, 0.19],
    [0.22, -0.48, -3.6, 0.15],
    [0.67, -0.42, 2.1, 0.205],
    [-0.69, 0.31, -4.6, 0.17],
    [-0.04, 0.18, 3.8, 0.25],
    [0.48, 0.05, -2.8, 0.16],
    [-0.38, -0.12, 4.1, 0.21],
    [0.82, 0.49, -5.1, 0.19],
    [-0.81, -0.45, 2.9, 0.2],
    [0.14, 0.59, -3.2, 0.185],
    [0.56, -0.58, 3.2, 0.17],
    [-0.53, 0.08, -3.9, 0.245],
    [0.31, -0.27, 4.7, 0.185],
    [0.75, -0.16, -3.7, 0.21],
    [-0.18, -0.58, 2.4, 0.17],
    [-0.74, 0.55, -4.4, 0.19]
  ];

  const nearZ = 520;
  const farZ = -3440;
  const depthSpan = nearZ - farZ;
  const depthStep = depthSpan / sourceCards.length;
  const layerSize = 3;
  const travelSpeed = 760;
  const keyTapDistance = 126;
  const wheelDistanceScale = 1.25;
  const swapSpeedMultiplier = 3;
  const swapDuration = Math.round(980 / swapSpeedMultiplier);
  const items = [];
  let isOpen = false;
  let frameId = 0;
  let closeTimer = 0;
  let swapCueTimer = 0;
  let currentTravel = 0;
  let targetTravel = 0;
  let selected = null;
  let lastCounterIndex = -1;
  let lastTrigger = trigger;
  let viewportWidth = window.innerWidth;
  let viewportHeight = window.innerHeight;
  let pointerTargetX = 0;
  let pointerTargetY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let touchY = null;
  let introDismissed = false;
  let activeLayerIndex = 0;
  let lastFrameTime = 0;
  const pressedControls = new Set();

  const controlByCode = {
    KeyW: 'forward',
    ArrowUp: 'forward',
    KeyS: 'backward',
    ArrowDown: 'backward',
    KeyA: 'left',
    ArrowLeft: 'left',
    KeyD: 'right',
    ArrowRight: 'right'
  };

  const isEditableTarget = (target) => target instanceof Element
    && Boolean(target.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]'));

  const setControlVisual = (control, active) => {
    controlKeycaps
      .filter((keycap) => keycap.dataset.controlKey === control)
      .forEach((keycap) => keycap.classList.toggle('is-active', active));
  };

  const clearPressedControls = () => {
    pressedControls.forEach((control) => setControlVisual(control, false));
    pressedControls.clear();
  };

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const lerp = (from, to, amount) => from + (to - from) * amount;
  const cubicBezier = (x1, y1, x2, y2) => {
    const cx = 3 * x1;
    const bx = 3 * (x2 - x1) - cx;
    const ax = 1 - cx - bx;
    const cy = 3 * y1;
    const by = 3 * (y2 - y1) - cy;
    const ay = 1 - cy - by;
    const sampleX = (time) => ((ax * time + bx) * time + cx) * time;
    const sampleY = (time) => ((ay * time + by) * time + cy) * time;
    const sampleDerivativeX = (time) => (3 * ax * time + 2 * bx) * time + cx;

    return (value) => {
      const target = clamp(value, 0, 1);
      let time = target;
      for (let iteration = 0; iteration < 8; iteration += 1) {
        const offset = sampleX(time) - target;
        if (Math.abs(offset) < 0.00001) return sampleY(time);
        const derivative = sampleDerivativeX(time);
        if (Math.abs(derivative) < 0.000001) break;
        time -= offset / derivative;
      }

      let low = 0;
      let high = 1;
      time = target;
      for (let iteration = 0; iteration < 14; iteration += 1) {
        const estimate = sampleX(time);
        if (Math.abs(estimate - target) < 0.00001) break;
        if (estimate < target) low = time;
        else high = time;
        time = (low + high) / 2;
      }
      return sampleY(time);
    };
  };
  const easeBannerPlayback = cubicBezier(0.42, 0, 0.58, 1);
  const wrapDepth = (value) => {
    let wrapped = value;
    while (wrapped > nearZ) wrapped -= depthSpan;
    while (wrapped < farZ) wrapped += depthSpan;
    return wrapped;
  };

  const itemSource = (card, fallbackIndex) => {
    const image = card.querySelector('img');
    const type = card.querySelector('.card-type')?.textContent?.trim() || '视觉案例';
    const model = card.querySelector('.model-tag')?.textContent?.trim() || '图匠案例';
    return {
      sourceCard: card,
      id: card.dataset.canvasId || `immersive-${fallbackIndex + 1}`,
      title: card.dataset.title || `灵感作品 ${fallbackIndex + 1}`,
      type,
      model,
      src: image?.getAttribute('src') || '',
      alt: image?.alt || card.dataset.title || '图匠视觉案例',
      category: card.dataset.category || ''
    };
  };

  const buildGallery = () => {
    const orderedCards = order
      .map((index) => sourceCards[index])
      .filter(Boolean)
      .concat(sourceCards.filter((_, index) => !order.includes(index)))
      .slice(0, 21);

    orderedCards.forEach((sourceCard, index) => {
      const source = itemSource(sourceCard, index);
      const [x, y, rotation, size] = placements[index % placements.length];
      const button = document.createElement('button');
      const image = document.createElement('img');
      const meta = document.createElement('span');
      const title = document.createElement('strong');
      const model = document.createElement('span');

      button.className = 'depth-card';
      button.type = 'button';
      button.dataset.depthIndex = String(index);
      button.dataset.layerIndex = String(Math.floor(index / layerSize));
      button.dataset.slotIndex = String(index % layerSize);
      button.setAttribute('aria-label', `聚焦作品：${source.title}`);
      button.style.setProperty('--depth-card-width', '280px');
      button.style.setProperty('--depth-card-ratio', '4 / 3');

      image.src = source.src;
      image.alt = source.alt;
      image.loading = 'eager';
      image.decoding = 'async';
      image.draggable = false;

      meta.className = 'depth-card-meta';
      title.textContent = source.title;
      model.textContent = source.model;
      meta.append(title, model);
      button.append(image, meta);
      world.append(button);

      const item = {
        ...source,
        index,
        element: button,
        image,
        x,
        y,
        rotation,
        targetX: x,
        targetY: y,
        targetRotation: rotation,
        size,
        layerIndex: Math.floor(index / layerSize),
        slotIndex: index % layerSize,
        swapMotion: null,
        baseZ: nearZ - (index + 0.68) * depthStep,
        currentZ: nearZ - (index + 0.68) * depthStep
      };

      const setRatio = () => {
        if (!image.naturalWidth || !image.naturalHeight) return;
        const ratio = image.naturalWidth / image.naturalHeight;
        button.style.setProperty('--depth-card-ratio', String(ratio));
      };

      image.addEventListener('load', setRatio, { once: true });
      image.addEventListener('error', () => {
        button.hidden = true;
        status.textContent = `一张作品素材未能载入：${source.title}`;
      }, { once: true });
      if (image.complete) setRatio();

      button.addEventListener('click', () => selectItem(item, { moveToFront: true }));
      items.push(item);
    });
  };

  const resizeCards = () => {
    viewportWidth = window.innerWidth;
    viewportHeight = window.innerHeight;
    items.forEach((item) => {
      const mobileBoost = viewportWidth < 700 ? 1.28 : 1;
      const width = clamp(viewportWidth * item.size * mobileBoost, 142, viewportWidth < 700 ? 290 : 430);
      item.element.style.setProperty('--depth-card-width', `${Math.round(width)}px`);
    });
  };

  const dismissIntro = () => {
    if (introDismissed) return;
    introDismissed = true;
    intro?.classList.add('is-dismissed');
  };

  const updateFocus = (item) => {
    if (!focusPanel || !focusType || !focusTitle) return;
    focusPanel.hidden = false;
    focusType.textContent = item.type;
    focusTitle.textContent = item.title;
    const canvasButton = focusPanel.querySelector('[data-immersive-action="canvas"]');
    const added = Boolean(basket?.has(item.id));
    if (canvasButton) {
      canvasButton.classList.toggle('is-added', added);
      canvasButton.setAttribute('aria-pressed', String(added));
      canvasButton.textContent = added ? '已在画布' : '加入画布';
    }
    status.textContent = `已聚焦：${item.title}`;
  };

  const selectItem = (item, { moveToFront = false } = {}) => {
    items.forEach((candidate) => candidate.element.classList.toggle('is-selected', candidate === item));
    selected = item;
    updateFocus(item);
    dismissIntro();

    if (moveToFront) {
      const desiredZ = 170;
      targetTravel += desiredZ - item.currentZ;
    }

    lastCounterIndex = item.index;
    counter.textContent = `${String(item.index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
  };

  const clearSelection = () => {
    selected = null;
    items.forEach((item) => item.element.classList.remove('is-selected'));
    if (focusPanel) focusPanel.hidden = true;
  };

  const clearSwapState = (item) => {
    item.swapMotion = null;
    item.element.classList.remove('is-layer-swapping');
    item.element.style.setProperty('--layer-swap-scale', '1');
  };

  const render = (time = 0) => {
    if (!isOpen) return;

    const frameDelta = lastFrameTime ? clamp(time - lastFrameTime, 8, 40) : 16.67;
    lastFrameTime = time;
    const frameSeconds = frameDelta / 1000;
    const travelDirection = Number(pressedControls.has('forward')) - Number(pressedControls.has('backward'));

    if (travelDirection) targetTravel += travelDirection * travelSpeed * frameSeconds;

    if (reducedMotion.matches) {
      currentTravel = targetTravel;
    } else {
      const remainingTravel = targetTravel - currentTravel;
      const frameTravel = travelSpeed * frameSeconds;
      currentTravel += clamp(remainingTravel, -frameTravel, frameTravel);
    }
    pointerX += (pointerTargetX - pointerX) * (reducedMotion.matches ? 1 : 0.055);
    pointerY += (pointerTargetY - pointerY) * (reducedMotion.matches ? 1 : 0.055);

    const nearestTarget = 145;
    let nearest = null;
    let nearestDistance = Infinity;

    items.forEach((item) => {
      let layerSwapScale = 1;
      if (item.swapMotion) {
        const rawProgress = clamp((time - item.swapMotion.start) / item.swapMotion.duration, 0, 1);
        const progress = easeBannerPlayback(rawProgress);
        item.x = lerp(item.swapMotion.fromX, item.swapMotion.toX, progress);
        item.y = lerp(item.swapMotion.fromY, item.swapMotion.toY, progress);
        item.rotation = lerp(item.swapMotion.fromRotation, item.swapMotion.toRotation, progress);
        if (rawProgress >= 1) {
          item.x = item.swapMotion.toX;
          item.y = item.swapMotion.toY;
          item.rotation = item.swapMotion.toRotation;
          clearSwapState(item);
          layerSwapScale = 1;
        }
      } else {
        const slotEasing = reducedMotion.matches ? 1 : 0.115;
        item.x += (item.targetX - item.x) * slotEasing;
        item.y += (item.targetY - item.y) * slotEasing;
        item.rotation += (item.targetRotation - item.rotation) * slotEasing;
      }
      const z = wrapDepth(item.baseZ + currentTravel);
      const depth = clamp((z - farZ) / depthSpan, 0, 1);
      const farFade = clamp((z - farZ) / 680, 0, 1);
      const nearFade = z > 365 ? clamp((nearZ - z) / 155, 0, 1) : 1;
      const opacity = clamp(farFade * nearFade * (0.24 + depth * 0.94), 0, 1);
      const drift = reducedMotion.matches ? 0 : Math.sin(time * 0.00022 + item.index * 1.7) * (2 + depth * 3.5);
      const parallax = 0.38 + depth * 0.95;
      const focusWeight = item === selected ? clamp(1 - Math.abs(z - 170) / 880, 0, 1) : 0;
      const layoutX = item.x * (1 - focusWeight);
      const layoutY = item.y * (1 - focusWeight) - 0.04 * focusWeight;
      const x = layoutX * viewportWidth * 0.47 + pointerX * 28 * parallax * (1 - focusWeight * 0.55);
      const y = layoutY * viewportHeight * 0.43 + pointerY * 19 * parallax * (1 - focusWeight * 0.55) + drift;
      const rotateY = (-pointerX * 2.7 * parallax + item.x * -2.6) * (1 - focusWeight);
      const rotateX = (pointerY * 1.8 * parallax + item.y * 1.2) * (1 - focusWeight);
      const rotateZ = item.rotation * (1 - focusWeight);
      const brightness = clamp(0.28 + depth * 0.86, 0.28, 1.03);
      const saturation = clamp(0.58 + depth * 0.5, 0.58, 1.02);

      item.currentZ = z;
      item.element.dataset.currentZ = z.toFixed(1);
      item.element.style.setProperty('--layer-swap-scale', layerSwapScale.toFixed(3));
      item.element.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) rotateZ(${rotateZ.toFixed(2)}deg) scale(var(--depth-card-scale)) scale(var(--layer-swap-scale, 1))`;
      item.element.style.opacity = opacity.toFixed(3);
      item.element.style.filter = `brightness(${brightness.toFixed(3)}) saturate(${saturation.toFixed(3)})`;
      item.element.style.zIndex = String(Math.round(z + 3600));
      item.element.style.pointerEvents = opacity > 0.22 && z > -2350 ? 'auto' : 'none';

      const distance = Math.abs(z - nearestTarget);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = item;
      }
    });

    if (nearest) {
      activeLayerIndex = nearest.layerIndex;
      gallery.dataset.activeLayer = String(activeLayerIndex);
    }
    gallery.dataset.travelTarget = targetTravel.toFixed(1);
    gallery.dataset.swapMotion = items.some((item) => item.swapMotion) ? 'active' : 'idle';

    const modulo = ((currentTravel % depthSpan) + depthSpan) % depthSpan;
    progressBar.style.transform = `scaleX(${(modulo / depthSpan).toFixed(4)})`;

    const counterItem = selected || nearest;
    if (counterItem && counterItem.index !== lastCounterIndex) {
      lastCounterIndex = counterItem.index;
      counter.textContent = `${String(counterItem.index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
    }

    frameId = window.requestAnimationFrame(render);
  };

  const openImmersive = (sourceTrigger = trigger) => {
    if (isOpen) return;
    window.clearTimeout(closeTimer);
    isOpen = true;
    lastTrigger = sourceTrigger instanceof HTMLElement
      ? sourceTrigger
      : document.activeElement instanceof HTMLElement ? document.activeElement : trigger;
    clearSelection();
    introDismissed = false;
    intro?.classList.remove('is-dismissed');
    pointerTargetX = 0;
    pointerTargetY = 0;
    pointerX = 0;
    pointerY = 0;
    activeLayerIndex = 0;
    lastFrameTime = 0;
    clearPressedControls();
    window.clearTimeout(swapCueTimer);
    swapCue?.classList.remove('is-visible');
    window.tujiangSetQuickCreator?.(false, { restoreFocus: false });

    gallery.hidden = false;
    gallery.inert = false;
    gallery.setAttribute('aria-hidden', 'false');
    app.inert = true;
    app.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.add('immersive-active');
    document.body.classList.add('immersive-active');
    resizeCards();

    window.requestAnimationFrame(() => {
      gallery.classList.add('is-open');
      exitButton?.focus({ preventScroll: true });
    });

    status.textContent = `沉浸穿行已打开，共 ${items.length} 张独立作品`;
    window.cancelAnimationFrame(frameId);
    frameId = window.requestAnimationFrame(render);
  };

  const closeImmersive = ({ restoreFocus = true } = {}) => {
    if (!isOpen) return;
    isOpen = false;
    gallery.classList.remove('is-open');
    document.documentElement.classList.remove('immersive-active');
    document.body.classList.remove('immersive-active');
    app.inert = false;
    app.removeAttribute('aria-hidden');
    clearPressedControls();
    window.clearTimeout(swapCueTimer);
    swapCue?.classList.remove('is-visible');
    items.forEach((item) => {
      clearSwapState(item);
    });
    lastFrameTime = 0;
    window.cancelAnimationFrame(frameId);
    frameId = 0;
    closeTimer = window.setTimeout(() => {
      gallery.hidden = true;
      gallery.inert = true;
      gallery.setAttribute('aria-hidden', 'true');
      if (restoreFocus) (lastTrigger || trigger).focus?.({ preventScroll: true });
    }, reducedMotion.matches ? 10 : 540);
  };

  const nudgeTravel = (delta) => {
    targetTravel += delta;
    dismissIntro();
    if (selected) clearSelection();
  };

  const showSwapCue = (direction) => {
    if (!swapCue) return;
    const label = direction > 0 ? '向右轮换' : '向左轮换';
    swapCue.dataset.direction = direction > 0 ? 'right' : 'left';
    if (swapCueLabel) swapCueLabel.textContent = label;
    swapCue.classList.remove('is-visible');
    void swapCue.offsetWidth;
    swapCue.classList.add('is-visible');
    window.clearTimeout(swapCueTimer);
    swapCueTimer = window.setTimeout(() => swapCue.classList.remove('is-visible'), 560);
  };

  const rotateCurrentLayer = (direction) => {
    if (items.some((item) => item.swapMotion)) {
      status.textContent = '同层换位动画播放中';
      return;
    }
    const layerIndex = selected?.layerIndex ?? activeLayerIndex;
    const layerItems = items.filter((item) => item.layerIndex === layerIndex);
    if (layerItems.length < 2) return;

    const slots = layerItems.map((item) => ({
      x: item.targetX,
      y: item.targetY,
      rotation: item.targetRotation,
      slotIndex: item.slotIndex
    }));

    const motionStart = performance.now();

    layerItems.forEach((item, index) => {
      const sourceIndex = (index - direction + layerItems.length) % layerItems.length;
      const slot = slots[sourceIndex];
      item.targetX = slot.x;
      item.targetY = slot.y;
      item.targetRotation = slot.rotation;
      item.slotIndex = slot.slotIndex;
      item.element.dataset.slotIndex = String(slot.slotIndex);
      clearSwapState(item);
      item.swapMotion = {
        start: motionStart,
        duration: swapDuration,
        fromX: item.x,
        fromY: item.y,
        fromRotation: item.rotation,
        toX: slot.x,
        toY: slot.y,
        toRotation: slot.rotation,
        direction
      };
      item.element.classList.add('is-layer-swapping');
    });

    dismissIntro();
    gallery.dataset.lastSwapDirection = direction > 0 ? 'right' : 'left';
    showSwapCue(direction);
    status.textContent = `同层换位：第 ${layerIndex + 1} 层 · ${direction > 0 ? '向右轮换' : '向左轮换'}`;
  };

  buildGallery();
  gallery.dataset.itemCount = String(items.length);
  gallery.dataset.depthStep = String(depthStep);
  gallery.dataset.depthSpan = String(depthSpan);
  gallery.dataset.holdSpeed = String(travelSpeed);
  gallery.dataset.playbackSpeed = String(travelSpeed);
  gallery.dataset.wheelScale = String(wheelDistanceScale);
  gallery.dataset.swapProfile = 'banner-click-playback';
  gallery.dataset.swapDuration = String(swapDuration);
  gallery.dataset.swapInputMode = 'discrete-one-shot';
  gallery.dataset.swapSpeedMultiplier = String(swapSpeedMultiplier);
  gallery.dataset.forceSwapMotion = 'true';
  resizeCards();
  window.tujiangOpenImmersive = openImmersive;
  window.tujiangCloseImmersive = closeImmersive;
  window.addEventListener('tujiang:open-immersive', (event) => openImmersive(event.detail?.trigger));

  exitButton?.addEventListener('click', () => closeImmersive());

  stage.addEventListener('wheel', (event) => {
    if (!isOpen) return;
    event.preventDefault();
    const delta = clamp(event.deltaY, -140, 140);
    nudgeTravel(delta * wheelDistanceScale);
  }, { passive: false });

  stage.addEventListener('pointermove', (event) => {
    if (!isOpen || event.pointerType === 'touch') return;
    pointerTargetX = clamp((event.clientX / viewportWidth - 0.5) * 2, -1, 1);
    pointerTargetY = clamp((event.clientY / viewportHeight - 0.5) * 2, -1, 1);
  });

  stage.addEventListener('pointerleave', () => {
    pointerTargetX = 0;
    pointerTargetY = 0;
  });

  stage.addEventListener('touchstart', (event) => {
    touchY = event.touches[0]?.clientY ?? null;
  }, { passive: true });

  stage.addEventListener('touchmove', (event) => {
    if (!isOpen || touchY === null || !event.touches[0]) return;
    event.preventDefault();
    const nextY = event.touches[0].clientY;
    nudgeTravel((touchY - nextY) * 2.3);
    touchY = nextY;
  }, { passive: false });

  stage.addEventListener('touchend', () => {
    touchY = null;
  }, { passive: true });

  focusPanel?.addEventListener('click', (event) => {
    const action = event.target.closest('[data-immersive-action]')?.dataset.immersiveAction;
    if (!action || !selected) return;
    if (action === 'canvas') {
      const payload = window.TuJiangCanvasPayloadForCard?.(selected.sourceCard) || selected;
      const wasAdded = Boolean(basket?.has(payload.id));
      const result = basket?.toggle(payload);
      updateFocus(selected);
      status.textContent = wasAdded
        ? `已从 AI 画布移除：${selected.title}`
        : `已加入 AI 画布：${selected.title} · 共 ${result?.items?.length || 0} 张`;
      return;
    }
    const sourceCard = selected.sourceCard;
    const selector = action === 'apply' ? '.use-link' : '.prompt-link';
    closeImmersive({ restoreFocus: false });
    window.setTimeout(() => {
      const target = sourceCard.querySelector(selector);
      if (target) target.click();
      else sourceCard.click();
    }, reducedMotion.matches ? 20 : 560);
  });

  document.addEventListener('keydown', (event) => {
    if (isOpen) {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeImmersive();
        return;
      }

      if (isEditableTarget(event.target)) return;

      const control = controlByCode[event.code];
      if (control) {
        event.preventDefault();
        if (!pressedControls.has(control)) {
          pressedControls.add(control);
          setControlVisual(control, true);
          dismissIntro();
          if (control === 'left' || control === 'right') {
            rotateCurrentLayer(control === 'right' ? 1 : -1);
          } else {
            if (selected) clearSelection();
            if (control === 'forward') targetTravel += keyTapDistance;
            if (control === 'backward') targetTravel -= keyTapDistance;
            status.textContent = control === 'forward'
              ? '键盘控制：向前穿行'
              : '键盘控制：向后穿行';
          }
        }
      } else if (event.key === 'PageDown') {
        event.preventDefault();
        nudgeTravel(460);
      } else if (event.key === 'PageUp') {
        event.preventDefault();
        nudgeTravel(-460);
      } else if (event.key === 'Home') {
        event.preventDefault();
        targetTravel = 0;
        dismissIntro();
      } else if (event.key === 'End') {
        event.preventDefault();
        targetTravel += depthSpan - (((targetTravel % depthSpan) + depthSpan) % depthSpan);
        dismissIntro();
      }
      return;
    }

  }, true);

  document.addEventListener('keyup', (event) => {
    if (!isOpen || isEditableTarget(event.target)) return;
    const control = controlByCode[event.code];
    if (!control) return;
    event.preventDefault();
    pressedControls.delete(control);
    setControlVisual(control, false);
  }, true);

  window.addEventListener('resize', resizeCards, { passive: true });
  window.addEventListener('blur', clearPressedControls);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearPressedControls();
  });
  reducedMotion.addEventListener?.('change', () => {
    if (isOpen) resizeCards();
  });
  window.addEventListener(basket?.EVENT_NAME || 'tujiang:canvas-basket-change', () => {
    if (selected) updateFocus(selected);
  });
})();
