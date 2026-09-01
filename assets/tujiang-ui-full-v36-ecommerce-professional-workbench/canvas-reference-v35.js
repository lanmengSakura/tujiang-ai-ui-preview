(() => {
  'use strict';

  const basket = window.TuJiangCanvasBasket;
  const pageStage = document.getElementById('pageStage');
  if (!basket || !pageStage) return;

  const SELECTED_KEY = 'tujiang-ai-canvas-selected-v1';
  const SPATIAL_KEY = 'tujiang-ai-canvas-spatial-v35';
  const MAX_REFERENCES = 8;
  let scheduled = false;
  let currentBridgeAlign = null;

  const escapeHTML = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[char]);

  const readSelectedItems = () => {
    const all = basket.all();
    const raw = localStorage.getItem(SELECTED_KEY);
    if (raw === null) return all.slice(0, MAX_REFERENCES);
    try {
      const ids = JSON.parse(raw);
      if (!Array.isArray(ids)) return [];
      return ids.map(String).map((id) => all.find((item) => item.id === id)).filter(Boolean).slice(0, MAX_REFERENCES);
    } catch (_) {
      return [];
    }
  };

  const readSpatialState = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(SPATIAL_KEY) || '{}');
      return {
        mode: saved.mode === 'spatial' ? 'spatial' : 'independent',
        baseId: String(saved.baseId || ''),
        activeId: String(saved.activeId || ''),
        positions: saved.positions && typeof saved.positions === 'object' ? saved.positions : {}
      };
    } catch (_) {
      return { mode: 'independent', baseId: '', activeId: '', positions: {} };
    }
  };

  const saveSpatialState = (state) => {
    localStorage.setItem(SPATIAL_KEY, JSON.stringify(state));
  };

  const defaultPosition = (index) => {
    const presets = [
      { x: 66, y: 63, width: 31, rotation: -2 },
      { x: 35, y: 37, width: 25, rotation: 2 },
      { x: 72, y: 31, width: 23, rotation: 3 },
      { x: 38, y: 72, width: 22, rotation: -3 },
      { x: 55, y: 47, width: 20, rotation: 0 },
      { x: 80, y: 73, width: 18, rotation: 2 },
      { x: 20, y: 60, width: 19, rotation: -1 }
    ];
    return { ...(presets[index % presets.length]) };
  };

  const ensureSpatialState = (state, items) => {
    const ids = items.map((item) => item.id);
    if (!ids.includes(state.baseId)) state.baseId = ids[0] || '';
    const subjectIds = ids.filter((id) => id !== state.baseId);
    if (!ids.includes(state.activeId)) state.activeId = subjectIds[0] || state.baseId || '';
    subjectIds.forEach((id, index) => {
      const saved = state.positions[id];
      if (!saved || !Number.isFinite(Number(saved.x)) || !Number.isFinite(Number(saved.y))) {
        state.positions[id] = defaultPosition(index);
      } else {
        state.positions[id] = {
          x: Math.max(7, Math.min(93, Number(saved.x))),
          y: Math.max(8, Math.min(92, Number(saved.y))),
          width: Math.max(16, Math.min(42, Number(saved.width) || 26)),
          rotation: Math.max(-12, Math.min(12, Number(saved.rotation) || 0))
        };
      }
    });
    Object.keys(state.positions).forEach((id) => {
      if (!ids.includes(id) || id === state.baseId) delete state.positions[id];
    });
    return state;
  };

  const enhanceCanvas = () => {
    const world = document.getElementById('canvasWorld');
    const frame = world?.querySelector('.canvas-reference-frame');
    if (!world || !frame || frame.dataset.v35Enhanced === 'true') return;
    frame.dataset.v35Enhanced = 'true';

    const items = readSelectedItems();
    const itemMap = new Map(items.map((item) => [item.id, item]));
    const state = ensureSpatialState(readSpatialState(), items);
    saveSpatialState(state);

    const frameHeader = frame.querySelector(':scope > header');
    const headerDescription = frameHeader?.querySelector('small');
    const modebar = document.createElement('div');
    modebar.className = 'canvas-v35-modebar';
    modebar.innerHTML = `<div class="canvas-v35-mode-tabs" role="tablist" aria-label="参考图使用方式">
      <button type="button" role="tab" data-reference-mode="independent">并列参考</button>
      <button type="button" role="tab" data-reference-mode="spatial">位置参考</button>
    </div><span class="canvas-v35-mode-help"></span>`;
    frame.appendChild(modebar);

    const referenceNote = document.createElement('div');
    referenceNote.className = 'canvas-reference-note';
    referenceNote.innerHTML = '<span>每张图片只提供内容、风格或材质</span><strong>不读取节点位置</strong>';
    frame.appendChild(referenceNote);

    const composer = document.createElement('section');
    composer.className = 'canvas-spatial-composer';
    composer.hidden = true;
    frame.appendChild(composer);

    const bridge = document.createElement('div');
    bridge.className = 'canvas-spatial-bridge';
    bridge.innerHTML = '<span>位置已锁定</span>';
    world.appendChild(bridge);

    const inspectorContent = document.querySelector('.canvas-inspector-content');
    const inspectorCard = document.createElement('section');
    inspectorCard.className = 'canvas-reference-intent';
    inspectorContent?.prepend(inspectorCard);

    const renderInspector = () => {
      const subjects = items.filter((item) => item.id !== state.baseId);
      inspectorCard.dataset.mode = state.mode;
      inspectorCard.innerHTML = state.mode === 'spatial'
        ? `<small>REFERENCE LOGIC</small><strong>位置关系已开启</strong><p>只读取位置画板中的归一化坐标；外部节点摆放仍仅用于整理流程。</p><dl><div><dt>背景</dt><dd>${state.baseId ? '1 张' : '未设置'}</dd></div><div><dt>主体</dt><dd>${subjects.length} 张</dd></div><div><dt>提交</dt><dd>坐标 + 导引图</dd></div></dl>`
        : `<small>REFERENCE LOGIC</small><strong>并列参考</strong><p>图片视为同层级素材，不推断前后、大小或画面位置。</p><dl><div><dt>参考</dt><dd>${items.length} 张</dd></div><div><dt>空间</dt><dd>忽略</dd></div><div><dt>连线</dt><dd>灰色虚线</dd></div></dl>`;
    };

    const alignBridge = () => {
      if (state.mode !== 'spatial') return;
      const prompt = world.querySelector('[data-node-id="prompt-main"]');
      if (!prompt) return;
      const startX = frame.offsetLeft + frame.offsetWidth;
      const endX = prompt.offsetLeft - 7;
      bridge.style.left = `${startX}px`;
      bridge.style.top = `${prompt.offsetTop + prompt.offsetHeight / 2}px`;
      bridge.style.width = `${Math.max(12, endX - startX)}px`;
    };

    currentBridgeAlign = alignBridge;

    const bindSpatialInteractions = () => {
      composer.querySelectorAll('[data-spatial-role]').forEach((button) => {
        button.addEventListener('click', (event) => {
          event.stopPropagation();
          state.activeId = button.dataset.spatialRole;
          saveSpatialState(state);
          renderComposer();
        });
      });

      composer.querySelector('[data-spatial-set-base]')?.addEventListener('click', (event) => {
        event.stopPropagation();
        if (!state.activeId || state.activeId === state.baseId) return;
        const oldBase = state.baseId;
        state.baseId = state.activeId;
        state.activeId = oldBase;
        ensureSpatialState(state, items);
        saveSpatialState(state);
        renderComposer();
        renderInspector();
      });

      composer.querySelector('[data-spatial-reset]')?.addEventListener('click', (event) => {
        event.stopPropagation();
        if (!state.activeId || state.activeId === state.baseId) return;
        const index = items.filter((item) => item.id !== state.baseId).findIndex((item) => item.id === state.activeId);
        state.positions[state.activeId] = defaultPosition(Math.max(0, index));
        saveSpatialState(state);
        renderComposer();
      });

      const stage = composer.querySelector('.canvas-spatial-stage');
      composer.querySelectorAll('[data-spatial-layer]').forEach((layer) => {
        layer.addEventListener('pointerdown', (event) => {
          if (event.button !== 0 || !stage) return;
          event.preventDefault();
          event.stopPropagation();
          const id = layer.dataset.spatialLayer;
          state.activeId = id;
          composer.querySelectorAll('.canvas-spatial-layer, .canvas-spatial-role').forEach((node) => node.classList.remove('is-active'));
          layer.classList.add('is-active');
          composer.querySelector(`[data-spatial-role="${CSS.escape(id)}"]`)?.classList.add('is-active');
          const startX = event.clientX;
          const startY = event.clientY;
          const stageRect = stage.getBoundingClientRect();
          const origin = { ...(state.positions[id] || defaultPosition(0)) };
          let hasDragged = false;
          const dragThreshold = 5;
          try { layer.setPointerCapture?.(event.pointerId); } catch (_) {}

          const move = (moveEvent) => {
            const deltaX = moveEvent.clientX - startX;
            const deltaY = moveEvent.clientY - startY;
            if (!hasDragged && Math.hypot(deltaX, deltaY) < dragThreshold) return;
            if (!hasDragged) {
              hasDragged = true;
              layer.classList.add('is-dragging');
            }
            const position = state.positions[id] || { ...origin };
            position.x = Math.max(7, Math.min(93, origin.x + (deltaX / stageRect.width) * 100));
            position.y = Math.max(8, Math.min(92, origin.y + (deltaY / stageRect.height) * 100));
            state.positions[id] = position;
            layer.style.left = `${position.x}%`;
            layer.style.top = `${position.y}%`;
            const readout = composer.querySelector('[data-spatial-coordinate-readout]');
            if (readout) readout.innerHTML = `<b>主体坐标</b> X ${position.x.toFixed(1)} · Y ${position.y.toFixed(1)} · W ${position.width.toFixed(0)}`;
          };

          const end = (endEvent) => {
            move(endEvent);
            layer.classList.remove('is-dragging');
            try { layer.releasePointerCapture?.(event.pointerId); } catch (_) {}
            if (hasDragged) saveSpatialState(state);
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', end);
            window.removeEventListener('pointercancel', end);
          };

          window.addEventListener('pointermove', move);
          window.addEventListener('pointerup', end);
          window.addEventListener('pointercancel', end);
        });
      });
    };

    const renderComposer = () => {
      ensureSpatialState(state, items);
      const base = itemMap.get(state.baseId) || items[0];
      const subjects = items.filter((item) => item.id !== state.baseId);
      const active = itemMap.get(state.activeId) || base;
      const activePosition = active && active.id !== state.baseId ? state.positions[active.id] : null;

      if (!base) {
        composer.innerHTML = '<div class="canvas-spatial-empty"><strong>还没有可编排的图片</strong><span>请返回首页，把背景与主体图片加入画布篮后再开启位置参考。</span></div>';
        return;
      }

      const roles = items.map((item) => {
        const isBase = item.id === state.baseId;
        const isActive = item.id === state.activeId;
        return `<button class="canvas-spatial-role${isBase ? ' is-base' : ''}${isActive ? ' is-active' : ''}" type="button" data-spatial-role="${escapeHTML(item.id)}">
          <img src="${escapeHTML(item.src)}" alt=""><span><b>${escapeHTML(item.title)}</b><small>${isBase ? '背景 · 铺满画板' : '主体 · 记录坐标'}</small></span>
        </button>`;
      }).join('');

      const layers = subjects.map((item, index) => {
        const position = state.positions[item.id] || defaultPosition(index);
        const activeClass = item.id === state.activeId ? ' is-active' : '';
        return `<button class="canvas-spatial-layer${activeClass}" type="button" data-spatial-layer="${escapeHTML(item.id)}" aria-label="拖动${escapeHTML(item.title)}的位置" style="left:${position.x}%;top:${position.y}%;width:${position.width}%;transform:translate(-50%,-50%) rotate(${position.rotation}deg)">
          <img src="${escapeHTML(item.src)}" alt=""><span>${index + 1}</span>
        </button>`;
      }).join('');

      composer.innerHTML = `<header><div><strong>位置参考画板</strong><span>拖动主体，确定它在生成画面中的位置</span></div><b class="canvas-spatial-saved">坐标已记录</b></header>
        <div class="canvas-spatial-layout">
          <aside class="canvas-spatial-roles" aria-label="参考图角色">${roles}</aside>
          <div class="canvas-spatial-work">
            <div class="canvas-spatial-toolbar"><span>${subjects.length ? '选择左侧图片后可更换背景' : '再加入一张主体图即可编排'}</span><div><button type="button" data-spatial-set-base ${!active || active.id === state.baseId ? 'disabled' : ''}>设为背景</button><button type="button" data-spatial-reset ${!activePosition ? 'disabled' : ''}>恢复位置</button></div></div>
            <div class="canvas-spatial-stage" aria-label="位置参考构图区域"><img class="canvas-spatial-base" src="${escapeHTML(base.src)}" alt="${escapeHTML(base.alt || base.title)}">${layers}</div>
            <div class="canvas-spatial-coordinates"><span data-spatial-coordinate-readout>${activePosition ? `<b>主体坐标</b> X ${activePosition.x.toFixed(1)} · Y ${activePosition.y.toFixed(1)} · W ${activePosition.width.toFixed(0)}` : '<b>背景</b> 铺满整个位置画板'}</span><span>0—100 归一化坐标</span></div>
          </div>
        </div>
        <footer><span>外部节点位置只用于整理流程，不参与构图。</span><strong>提交：${base ? '1 背景' : '0 背景'} + ${subjects.length} 主体 + 导引图</strong></footer>`;
      bindSpatialInteractions();
      window.requestAnimationFrame(alignBridge);
    };

    const applyMode = (mode, persist = true) => {
      state.mode = mode === 'spatial' ? 'spatial' : 'independent';
      if (persist) saveSpatialState(state);
      world.classList.toggle('is-spatial-reference', state.mode === 'spatial');
      world.dataset.referenceMode = state.mode;
      frame.dataset.referenceMode = state.mode;
      composer.hidden = state.mode !== 'spatial';
      modebar.querySelectorAll('[data-reference-mode]').forEach((button) => {
        const active = button.dataset.referenceMode === state.mode;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-selected', String(active));
      });
      const help = modebar.querySelector('.canvas-v35-mode-help');
      if (help) help.textContent = state.mode === 'spatial' ? '只读取位置画板中的坐标' : '不读取节点摆放位置';
      if (headerDescription) headerDescription.textContent = state.mode === 'spatial' ? '背景 + 主体 · 位置关系将随任务提交' : '同层级素材 · 内容与风格并列参考';
      if (state.mode === 'spatial') renderComposer();
      renderInspector();
      window.requestAnimationFrame(alignBridge);
    };

    modebar.querySelectorAll('[data-reference-mode]').forEach((button) => {
      button.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        applyMode(button.dataset.referenceMode);
      });
    });

    applyMode(state.mode, false);
  };

  const scheduleEnhance = () => {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(() => {
      scheduled = false;
      enhanceCanvas();
    });
  };

  new MutationObserver(scheduleEnhance).observe(pageStage, { childList: true, subtree: true });
  window.addEventListener('resize', () => currentBridgeAlign?.());
  scheduleEnhance();
})();
