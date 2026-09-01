(function () {
  "use strict";

  const DATA = window.TUJIANG_UI_DATA;
  const html = document.documentElement;
  const body = document.body;
  const isEmbedded = window.self !== window.top;
  const appShell = document.getElementById("appShell");
  const pageStage = document.getElementById("pageStage");
  const mainNav = document.getElementById("mainNav");
  const pageTitle = document.getElementById("pageTitle");
  const breadcrumbCurrent = document.getElementById("breadcrumbCurrent");
  const themeMenu = document.getElementById("themeMenu");
  const commandLayer = document.getElementById("commandLayer");
  const commandInput = document.getElementById("commandInput");
  const commandResults = document.getElementById("commandResults");
  const modalLayer = document.getElementById("modalLayer");
  const modalContent = document.getElementById("modalContent");
  const toastStack = document.getElementById("toastStack");

  const icons = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-7h6v7"/>',
    book: '<path d="M4 5.5A3.5 3.5 0 0 1 7.5 2H11v17H7.5A3.5 3.5 0 0 0 4 22Z"/><path d="M20 5.5A3.5 3.5 0 0 0 16.5 2H13v17h3.5A3.5 3.5 0 0 1 20 22Z"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 2-2 5 5"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    wand: '<path d="m15 4 5 5L8 21l-5-5Z"/><path d="m6 14 4 4"/><path d="M14 2v3M21 9h-3M5 2v2M2 6h2"/>',
    canvas: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 8h4v4H8zM14 14h3v3h-3zM12 10l2 4"/>',
    play: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m10 9 5 3-5 3Z"/>',
    tools: '<path d="M14.7 6.3a4 4 0 0 0-5-5L12 3.6 9.6 6 7.3 3.7a4 4 0 0 0 5 5L4 17a2.1 2.1 0 0 0 3 3l8.3-8.3a4 4 0 0 0 5-5L18 9l-2.4-2.4L18 4.3a4 4 0 0 0-3.3 2Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    wallet: '<path d="M4 6h14a2 2 0 0 1 2 2v11H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/><path d="M16 11h5v5h-5a2.5 2.5 0 0 1 0-5Z"/>',
    gift: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M7.5 8C5 8 4 6.7 4.7 5.2 5.8 3 9.3 5.1 12 8M16.5 8c2.5 0 3.5-1.3 2.8-2.8C18.2 3 14.7 5.1 12 8"/>',
    ticket: '<path d="M3 8a2 2 0 0 0 0 4v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4a2 2 0 0 0 0-4V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2Z"/><path d="M13 7v2M13 12v2M13 17v1"/>',
    command: '<rect x="8" y="3" width="8" height="18" rx="4"/><rect x="3" y="8" width="18" height="8" rx="4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
    spark: '<path d="m12 2 1.7 5.3L19 9l-5.3 1.7L12 16l-1.7-5.3L5 9l5.3-1.7Z"/><path d="m19 15 .7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7Z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M6 9h0M6 13h0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrow: '<path d="M5 12h14M14 7l5 5-5 5"/>',
    back: '<path d="M19 12H5M10 7l-5 5 5 5"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    download: '<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 19h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    sliders: '<path d="M4 6h7M15 6h5M4 12h3M11 12h9M4 18h10M18 18h2"/><circle cx="13" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',
    erase: '<path d="m7 21-4-4 11-11 4 4-9 9"/><path d="m14 6 3-3 4 4-3 3M7 21h14"/>',
    scissors: '<circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="m8.7 8.3 12.3 6.2M8.7 15.7 21 9.5"/>',
    resize: '<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/><path d="m3 8 6-6M21 8l-6-6M3 16l6 6M21 16l-6 6"/>',
    square: '<rect x="4" y="4" width="16" height="16" rx="2"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    refresh: '<path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M6.1 8A7 7 0 0 1 19 12M5 12a7 7 0 0 0 12.9 4"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M10 5h4M11 19h2"/>',
    pen: '<path d="m4 20 4.5-1 10-10-3.5-3.5-10 10Z"/><path d="m13 7 3.5 3.5M4 20l1-4.5"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.1 1"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.1-1"/>',
    type: '<path d="M5 5h14M12 5v14M8 19h8"/>',
    calculator: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8v3H8zM8 13h0M12 13h0M16 13h0M8 17h0M12 17h0M16 17h0"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    more: '<circle cx="5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1" fill="currentColor" stroke="none"/>',
    zoomin: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5M10 7v6M7 10h6"/>',
    zoomout: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5M7 10h6"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'
  };

  const ECOMMERCE_PLATFORMS = [
    { id: "tmall", label: "淘宝 / 天猫", note: "主图与详情页" },
    { id: "jd", label: "京东", note: "参数与信任感" },
    { id: "amazon", label: "Amazon", note: "白底与 A+" },
    { id: "tiktok", label: "TikTok Shop", note: "竖版高转化" },
    { id: "shopify", label: "Shopify", note: "品牌独立站" }
  ];
  const ECOMMERCE_CATEGORIES = [
    { id: "beauty", label: "美妆个护" },
    { id: "food", label: "食品饮料" },
    { id: "digital", label: "3C 数码" },
    { id: "fashion", label: "服饰鞋包" },
    { id: "home", label: "家居生活" }
  ];
  const ECOMMERCE_PRESETS = [
    { id: "warm-rock", name: "暖岩晨光", note: "自然侧光 · 温润石材", group: "recommended beauty light", tone: "warm", image: "assets/tujiang-brand/gallery-generated-a-v28/A-10-serum-travertine.webp" },
    { id: "paper-air", name: "纸上留白", note: "东方构图 · 克制材质", group: "recommended home composition", tone: "soft", image: "assets/tujiang-brand/gallery-generated-a-v28/A-12-tea-ritual-rice-paper.webp" },
    { id: "mineral", name: "冷筑折光", note: "建筑场景 · 金属高光", group: "digital composition light", tone: "mineral", image: "assets/tujiang-brand/gallery-generated-a-v28/A-13-chrome-handbag-concrete.webp" },
    { id: "night-edge", name: "漆黑边光", note: "暗场陈列 · 精准轮廓", group: "recommended digital light", tone: "night", image: "assets/tujiang-brand/gallery-generated-a-v28/A-19-black-lacquer-watch.webp" },
    { id: "moss", name: "雾谷回声", note: "自然湿润 · 生态氛围", group: "home beauty scene", tone: "moss", image: "assets/tujiang-brand/gallery-generated-a-v28/A-11-ceramic-speaker-moss.webp" },
    { id: "orange-paper", name: "橙日纸林", note: "图形构图 · 促销焦点", group: "recommended food composition", tone: "orange", image: "assets/tujiang-brand/gallery-generated-a-v28/A-17-paper-forest-orange-sun.webp" },
    { id: "mini-cafe", name: "杯中微景", note: "微缩叙事 · 趣味场景", group: "food scene", tone: "warm", image: "assets/tujiang-brand/gallery/09-miniature-cafe.webp" },
    { id: "fresh-motion", name: "鲜味悬浮", note: "动态食材 · 明亮商业光", group: "recommended food composition", tone: "soft", image: "assets/tujiang-brand/gallery/07-mediterranean-food.jpg" }
  ];
  const ECOMMERCE_SLOTS = [
    { id: "hero", label: "商品主图", ratio: "1 : 1", note: "首屏点击" },
    { id: "benefit", label: "核心卖点", ratio: "1 : 1", note: "利益点聚焦" },
    { id: "scene", label: "使用场景", ratio: "4 : 5", note: "建立代入感" },
    { id: "detail", label: "质地细节", ratio: "4 : 5", note: "材质与工艺" },
    { id: "size", label: "规格尺寸", ratio: "3 : 4", note: "参数与比例" },
    { id: "compare", label: "对比证明", ratio: "3 : 4", note: "增强信任" },
    { id: "conversion", label: "转化收尾", ratio: "3 : 4", note: "优惠与行动" }
  ];

  const state = {
    route: validRoute(normalizeRoute(location.hash.slice(1))) ? normalizeRoute(location.hash.slice(1)) : "home",
    theme: localStorage.getItem("tujiang-full-theme") || "orange",
    appearance: localStorage.getItem("tujiang-full-appearance") || "day",
    suiteStep: 1,
    ecommerceMode: "set",
    ecommercePlatform: "tmall",
    ecommerceCategory: "beauty",
    ecommercePresetTab: "recommended",
    ecommercePreset: "warm-rock",
    ecommerceSlot: "hero",
    ecommerceZoom: 100,
    cloneMode: "quick",
    studioMode: "text",
    studioPrompt: "",
    promptTag: "全部",
    homeQuery: "",
    videoTab: "commerce",
    activeTool: "white-transparent",
    historyFilter: "all",
    settingsSection: "overview",
    canvasNodes: [
      { id: "prompt-main", type: "prompt", x: 610, y: 250, title: "视觉意图", prompt: "保留参考图的构图张力与真实材质，用暖白自然光统一画面，主体清晰，背景克制。" },
      { id: "model-main", type: "model", x: 1010, y: 285, title: "生成模型", model: "Nano Banana Pro", ratio: "1 : 1", count: 4 },
      { id: "output-main", type: "output", x: 1340, y: 235, title: "生成结果" }
    ],
    canvasPositions: {},
    canvasTool: "select",
    selectedNode: "prompt-main",
    zoom: 100,
    canvasViewport: { left: 0, top: 0 },
    canvasRuntimeNodes: [],
    adminTab: "dashboard"
  };
  let canvasSpacePressed = false;
  let canvasWheelZoomFrame = 0;
  let canvasWheelZoomIntent = null;
  const CANVAS_ZOOM_MIN = 40;
  const CANVAS_ZOOM_MAX = 180;
  const CANVAS_ZOOM_STEP = 10;
  const CANVAS_NODE_LABELS = { image: "参考图", prompt: "提示词", model: "模型", output: "输出" };

  function validRoute(route) { return Boolean(DATA.pages[route]); }
  function normalizeRoute(route) { return route === "prompts" ? "home" : route; }
  function icon(name, className) {
    return '<svg class="' + (className || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (icons[name] || icons.spark) + "</svg>";
  }
  function escapeHTML(value) {
    return String(value || "").replace(/[&<>'"]/g, function (char) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char];
    });
  }

  function renderCanvasInspectorMarkup(selected) {
    if (!selected) return '<div class="canvas-inspector-empty">选择一个节点后查看属性</div>';
    const nodeLabel = CANVAS_NODE_LABELS;
    return '<div class="canvas-inspector-preview">' + (selected.type === "image" ? '<img src="' + escapeHTML(selected.image) + '" alt="">' : '<span>' + icon(selected.type === "prompt" ? "type" : selected.type === "model" ? "spark" : "grid") + '</span>') + '<div><small>' + nodeLabel[selected.type] + '</small><strong>' + escapeHTML(selected.title) + '</strong></div></div>' +
      '<div class="canvas-inspector-section"><label><span>节点名称</span><input value="' + escapeHTML(selected.title) + '" aria-label="节点名称"></label>' +
      (selected.type === "image" ? '<label><span>参考作用</span><select><option>构图与质感</option><option>主体参考</option><option>色彩参考</option></select></label><label><span>参考强度 <b>72%</b></span><input type="range" min="0" max="100" value="72"></label>' : '') +
      (selected.type === "prompt" ? '<label><span>提示词权重 <b>85%</b></span><input type="range" min="0" max="100" value="85"></label><label><span>负向描述</span><textarea placeholder="不希望出现在画面里的内容"></textarea></label>' : '') +
      (selected.type === "model" ? '<label><span>生成模型</span><select><option>Nano Banana Pro</option><option>GPT Image 2</option></select></label><div class="canvas-inspector-pair"><label><span>比例</span><select><option>1 : 1</option><option>3 : 4</option><option>16 : 9</option></select></label><label><span>张数</span><select><option>4 张</option><option>2 张</option><option>8 张</option></select></label></div>' : '') +
      '</div>' +
      (selected.type === "image" ? '<button class="canvas-inspector-remove" type="button" data-canvas-remove-basket="' + escapeHTML(selected.id) + '">' + icon("trash") + '从画布移除</button>' : '');
  }

  function selectCanvasNodeInPlace(nodeId) {
    const selected = state.canvasRuntimeNodes.find(function (node) { return node.id === nodeId; });
    if (!selected) return false;
    state.selectedNode = nodeId;
    document.querySelectorAll(".canvas-pro-node[data-node-id]").forEach(function (node) {
      const active = node.dataset.nodeId === nodeId;
      node.classList.toggle("is-selected", active);
      node.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".canvas-layer-item[data-select-node]").forEach(function (node) {
      const active = node.dataset.selectNode === nodeId;
      node.classList.toggle("is-active", active);
      node.setAttribute("aria-pressed", String(active));
    });
    const detail = document.querySelector(".canvas-node-inspector-detail");
    if (detail) detail.innerHTML = renderCanvasInspectorMarkup(selected);
    return true;
  }

  function renderNav() {
    mainNav.innerHTML = DATA.navGroups.map(function (group) {
      return '<section class="nav-group"><span class="nav-group-title">' + group.title + "</span>" + group.items.map(function (item) {
        return '<button class="nav-link' + (state.route === item.id ? " active" : "") + '" type="button" data-route="' + item.id + '" title="' + item.label + '">' +
          '<span class="nav-icon">' + icon(item.icon) + '</span><span class="nav-label">' + item.label + "</span>" +
          (item.badge ? '<span class="nav-badge">' + item.badge + "</span>" : "") + "</button>";
      }).join("") + "</section>";
    }).join("");
  }

  function heading(actions) {
    const meta = DATA.pages[state.route];
    return '<div class="section-heading"><div><p class="section-kicker">' + meta.kicker + "</p><h2>" + meta.title + "</h2><p>" + meta.description + "</p></div>" +
      (actions ? '<div class="section-actions">' + actions + "</div>" : "") + "</div>";
  }

  function uploadZone(label, hint, id) {
    return '<label class="upload-zone" data-upload-id="' + id + '">' + icon("upload") + '<strong>' + label + '</strong><small>' + hint + '</small><input type="file" accept="image/*" aria-label="' + label + '"></label>';
  }

  function segmented(key, items, current) {
    return '<div class="segmented" data-segment="' + key + '">' + items.map(function (item) {
      return '<button type="button" class="' + (current === item[0] ? "active" : "") + '" data-segment-value="' + item[0] + '">' + item[1] + "</button>";
    }).join("") + "</div>";
  }

  function choice(key, value, title, note, active) {
    return '<button class="choice-card' + (active ? " active" : "") + '" type="button" data-choice-key="' + key + '" data-choice-value="' + value + '"><span class="choice-check">✓</span><strong>' + title + "</strong><small>" + note + "</small></button>";
  }

  function renderHome() {
    const quick = DATA.quickStarts.map(function (item) {
      return '<button class="quick-card" type="button" data-route="' + item.route + '"><span class="quick-icon">' + icon(item.icon) + '</span><span class="quick-copy"><strong>' + item.label + "</strong><small>" + item.hint + "</small></span></button>";
    }).join("");
    const tags = ["全部", "电商主图", "人像", "杂志感", "美食", "场景合成"];
    const gallery = DATA.gallery.map(function (item, index) {
      return '<article class="work-card" tabindex="0" data-gallery-card data-tag="' + item.tag + '" data-search="' + escapeHTML(item.title + " " + item.prompt + " " + item.model) + '" data-gallery-index="' + index + '"><img src="' + item.image + '" alt="' + item.title + '"><div class="work-card-title"><strong>' + item.title + '</strong><small>' + item.model + '</small></div><div class="work-actions"><button class="btn btn-sm btn-primary" type="button" data-use-prompt="' + index + '">应用同款</button><button class="btn btn-sm" type="button" data-open-prompt="' + index + '">提示词</button></div></article>';
    }).join("");
    return '<div class="page-wrap">' +
      '<section class="hero-triptych" aria-label="精选视觉主题">' +
        '<article class="hero-card side"><img src="' + DATA.gallery[4].image + '" alt="玫瑰园人像"><div class="hero-content"><span class="chip dark">编辑精选</span><h3>自然人像叙事</h3><p>把光线和情绪带进品牌画面。</p></div></article>' +
        '<article class="hero-card"><img src="' + DATA.gallery[0].image + '" alt="悬浮食材商品视觉"><div class="hero-content"><span class="chip dark">本周视觉专题</span><h2>先看见画面，再开始创作</h2><p>从作品出发，沿用提示词、构图与工具路径。图片始终是这个工作台的重心。</p><div class="hero-actions"><button class="btn btn-primary" type="button" data-scroll-target="gallery">浏览灵感</button><button class="btn btn-ghost" type="button" data-route="suite">开始全案</button></div></div></article>' +
        '<article class="hero-card side"><img src="' + DATA.gallery[2].image + '" alt="伦敦时装视觉"><div class="hero-content"><span class="chip dark">场景专题</span><h3>商业时装氛围</h3><p>把街景变成商品叙事的一部分。</p></div></article>' +
      '</section>' +
      '<section><div class="section-heading"><div><p class="section-kicker">START WITH A TASK</p><h2>从一个明确任务开始</h2><p>核心创作入口保持短路径；历史、钱包与兑换收进资产区，不干扰做图。</p></div></div><div class="quick-start">' + quick + "</div></section>" +
      '<section id="mergedGallery"><div class="section-heading"><div><p class="section-kicker">VISUALS & PROMPTS</p><h2>灵感与提示词</h2><p>提示词广场已经并入瀑布流：看图、筛选、查看提示词和应用同款都在这一页完成。</p></div><div class="section-actions"><button class="btn btn-dark" type="button" data-route="studio">直接开始创作 ' + icon("arrow") + '</button></div></div><div class="filter-bar merged-filter"><label class="filter-search">' + icon("search") + '<input class="input" id="homePromptSearch" type="search" value="' + escapeHTML(state.homeQuery) + '" placeholder="搜索画面、提示词或模型"></label></div><div class="filter-chips">' + tags.map(function (tag) { return '<button class="filter-chip' + (state.promptTag === tag ? " active" : "") + '" type="button" data-home-tag="' + tag + '">' + tag + "</button>"; }).join("") + '</div><div class="masonry" id="homeGallery">' + gallery + '</div><div class="empty-state" id="homeGalleryEmpty" hidden>' + icon("search") + '<div><strong>没有找到匹配作品</strong><p>换一个关键词，或切回“全部”分类。</p></div></div></section></div>';
  }

  function suiteStepContent() {
    if (state.suiteStep === 1) {
      return '<div class="field"><div class="field-label">选择图片类型<span>可同时生成</span></div><div class="choice-grid">' + choice("suite-type", "main", "商品主图", "电商平台首屏与卖点展示", true) + choice("suite-type", "detail", "产品详情图", "产品信息、场景与信任构建", true) + '</div></div><div class="field"><div class="field-label">生成数量<span>两类合计最多 15 张</span></div><div class="choice-grid"><label><span class="tiny muted">商品主图</span><select class="select"><option>1 张</option><option selected>6 张</option><option>9 张</option><option>15 张</option></select></label><label><span class="tiny muted">产品详情图</span><select class="select"><option>6 张</option><option selected>8 张</option><option>10 张</option><option>15 张</option></select></label></div></div><div class="field"><div class="field-label">画面规格</div><div class="choice-grid cols-3">' + choice("suite-ratio", "1:1", "1 : 1", "电商主图", true) + choice("suite-ratio", "3:4", "3 : 4", "内容平台", false) + choice("suite-ratio", "auto", "智能", "按类型适配", false) + "</div></div>";
    }
    if (state.suiteStep === 2) {
      return '<div class="field"><div class="field-label">商品素材<span>支持多角度</span></div>' + uploadZone("上传商品图片", "白底或干净背景效果更稳定", "suite-product") + '</div><div class="field"><div class="field-label">补充参考<span>选填</span></div>' + uploadZone("上传品牌 / 场景参考", "用于统一色彩、材质与氛围", "suite-reference") + "</div>";
    }
    if (state.suiteStep === 3) {
      return '<div class="field"><div class="field-label">商品名称</div><input class="input" value="天然低脂地中海沙拉" aria-label="商品名称"></div><div class="field"><div class="field-label">核心卖点<span>每行一个</span></div><textarea class="textarea">新鲜蔬菜与橄榄\n高蛋白低负担\n适合轻食午餐</textarea></div><div class="field"><div class="field-label">品牌语气</div>' + segmented("suite-tone", [["clean","干净克制"],["warm","温暖生活"],["bold","强烈促销"]], "clean") + "</div>";
    }
    if (state.suiteStep === 4) {
      return '<div class="step-note">视觉方案先作为可编辑草案展示。确认色调、场景和文案后，才进入最终生成。</div><div class="field"><div class="field-label">主视觉方向</div><div class="choice-grid">' + choice("suite-plan", "light", "自然窗边", "明亮生活方式与真实食材", true) + choice("suite-plan", "studio", "影棚悬浮", "高对比商业广告构图", false) + '</div></div><div class="field"><div class="field-label">色彩与材质</div><textarea class="textarea">暖白背景、自然木色、蔬菜保持真实饱和度；玻璃与金属反光克制。</textarea></div><button class="btn btn-soft" type="button" data-action="prototype">重新规划视觉方案</button>';
    }
    return '<div class="step-note">以下仅为本地 UI 确认页，不会向线上创建真实任务。</div><div class="field"><div class="field-label">任务摘要</div><div class="choice-card active"><strong>商品主图 6 张 · 产品详情图 8 张</strong><small>1:1 主图 / 智能详情比例 · 自然窗边视觉方案</small></div></div><div class="field"><div class="field-label">消耗积分</div><div class="choice-card"><strong>等待接口计算</strong><small>连接账户与计费接口后显示准确积分，不在原型中估算。</small></div></div><label class="choice-card active"><span class="choice-check">✓</span><strong>我已确认素材与方案</strong><small>提交前仍可返回上一步修改。</small></label>';
  }

  function renderSuite() {
    const steps = ["图片类型", "商品素材", "商品信息", "视觉方案", "确认生成"];
    const stepper = steps.map(function (label, index) {
      const num = index + 1;
      const stepState = num === state.suiteStep ? "is-active" : num < state.suiteStep ? "is-done" : "";
      const ariaState = num === state.suiteStep ? "，当前步骤" : num < state.suiteStep ? "，已完成" : "";
      return '<li class="suite-rail-item ' + stepState + '"><button class="suite-rail-step" type="button" data-suite-step="' + num + '" aria-label="第 ' + num + ' 步，' + label + ariaState + '"' + (num === state.suiteStep ? ' aria-current="step"' : '') + '><span class="suite-rail-node">' + num + '</span><span class="suite-rail-label">' + label + "</span></button></li>";
    }).join("");
    const progress = (state.suiteStep - 1) * 20;
    const image = state.suiteStep < 3 ? DATA.gallery[0] : state.suiteStep === 4 ? DATA.gallery[3] : DATA.gallery[6];
    return '<div class="page-wrap suite-page suite-step-' + state.suiteStep + '">' + heading('<button class="btn" type="button" data-route="history">查看全案任务</button>') + '<nav class="suite-rail" aria-label="AI 全套生成步骤" style="--suite-progress:' + progress + '%"><ol class="suite-rail-list">' + stepper + '</ol></nav><div class="workbench-layout suite-workbench"><section class="panel settings-panel"><div class="panel-head"><div><h3>步骤 ' + state.suiteStep + " · " + steps[state.suiteStep - 1] + '</h3><p>完成当前内容后继续</p></div><span class="chip accent">' + state.suiteStep + ' / 5</span></div><div class="panel-body">' + suiteStepContent() + '<div class="settings-footer"><button class="btn" type="button" data-suite-back' + (state.suiteStep === 1 ? " disabled" : "") + '>' + icon("back") + '上一步</button><button class="btn btn-primary" type="button" data-suite-next>' + (state.suiteStep === 5 ? "确认并准备生成" : "下一步") + icon("arrow") + '</button></div></div></section><section class="panel preview-panel"><div class="panel-head"><div><h3>全案画面预览</h3><p>随步骤展示结构与方向，不代表真实生成结果</p></div><div class="preview-toolbar"><span class="chip"><i class="status-dot ready"></i>自动保存</span><button class="btn btn-sm" data-action="prototype">展开预览</button></div></div><div class="preview-canvas grid"><div class="preview-art"><img src="' + image.image + '" alt="全案视觉示例"><div class="preview-overlay"><span class="chip dark">第 ' + state.suiteStep + ' 步预览</span><br><br><strong>' + image.title + '</strong></div></div></div></section></div></div>';
  }

  function ecommerceOptionButtons(items, selected, attribute) {
    return items.map(function (item) {
      return '<button class="ecommerce-option' + (item.id === selected ? ' is-active' : '') + '" type="button" ' + attribute + '="' + item.id + '" aria-pressed="' + String(item.id === selected) + '"><strong>' + item.label + '</strong>' + (item.note ? '<small>' + item.note + '</small>' : '') + '</button>';
    }).join("");
  }

  function renderEcommercePresetCards() {
    return ECOMMERCE_PRESETS.map(function (preset) {
      const visible = state.ecommercePresetTab === "recommended" ? preset.group.includes("recommended") : preset.group.includes(state.ecommercePresetTab);
      return '<button class="ecommerce-preset-card' + (preset.id === state.ecommercePreset ? ' is-active' : '') + '" type="button" data-ecommerce-preset="' + preset.id + '" data-preset-groups="' + preset.group + '"' + (visible ? '' : ' hidden') + ' aria-pressed="' + String(preset.id === state.ecommercePreset) + '"><span class="ecommerce-preset-thumb"><img src="' + preset.image + '" alt="' + preset.name + '电商视觉参考"><i>✓</i></span><span><strong>' + preset.name + '</strong><small>' + preset.note + '</small></span></button>';
    }).join("");
  }

  function renderEcommerceSlots(setActive, activePreset) {
    const slots = setActive ? ECOMMERCE_SLOTS : ECOMMERCE_SLOTS.slice(0, 4);
    return slots.map(function (slot, index) {
      const thumb = ECOMMERCE_PRESETS[(ECOMMERCE_PRESETS.findIndex(function (preset) { return preset.id === activePreset.id; }) + index) % ECOMMERCE_PRESETS.length].image;
      return '<button class="ecommerce-slot-card' + (slot.id === state.ecommerceSlot ? ' is-active' : '') + '" type="button" data-ecommerce-slot="' + slot.id + '" aria-pressed="' + String(slot.id === state.ecommerceSlot) + '"><span class="ecommerce-slot-thumb"><img src="' + thumb + '" alt=""></span><span class="ecommerce-slot-copy"><strong>' + slot.label + '</strong><small>' + slot.ratio + ' · ' + slot.note + '</small></span><i>' + String(index + 1).padStart(2, "0") + '</i></button>';
    }).join("");
  }

  function renderEcommerce() {
    const setActive = state.ecommerceMode === "set";
    const activePreset = ECOMMERCE_PRESETS.find(function (preset) { return preset.id === state.ecommercePreset; }) || ECOMMERCE_PRESETS[0];
    const activeSlot = ECOMMERCE_SLOTS.find(function (slot) { return slot.id === state.ecommerceSlot; }) || ECOMMERCE_SLOTS[0];
    const platform = ECOMMERCE_PLATFORMS.find(function (item) { return item.id === state.ecommercePlatform; }) || ECOMMERCE_PLATFORMS[0];
    const category = ECOMMERCE_CATEGORIES.find(function (item) { return item.id === state.ecommerceCategory; }) || ECOMMERCE_CATEGORIES[0];
    const presetTabs = [["recommended", "推荐"], ["beauty", "美妆"], ["food", "食品"], ["digital", "数码"], ["composition", "构图"]];
    const modeCopy = setActive ? "按完整套系批量编排，代表性结构会扩展为 12 张输出。" : "先选单图用途，再沿用相同的商品资料与专业预设。";

    return '<div class="page-wrap ecommerce-professional-page">' +
      heading('<button class="btn" type="button" data-ecommerce-save>' + icon("check") + '保存草稿</button><button class="btn" type="button" data-route="history">套图任务</button>') +
      '<nav class="ecommerce-flow" aria-label="电商套图工作流程">' +
        '<div class="is-done"><span>01</span><div><strong>商品资料</strong><small>示例商品已识别</small></div></div>' +
        '<div class="is-current"><span>02</span><div><strong>套图策略</strong><small>' + platform.label + ' · ' + category.label + '</small></div></div>' +
        '<div><span>03</span><div><strong>专业预设</strong><small>' + activePreset.name + '</small></div></div>' +
        '<div><span>04</span><div><strong>生成与精修</strong><small>整套生成或送入画布</small></div></div>' +
      '</nav>' +
      '<div class="ecommerce-professional-grid">' +
        '<aside class="panel ecommerce-brief-panel">' +
          '<div class="panel-head"><div><h3>套图简报</h3><p>先定交付目标，再使用专业预设</p></div><span class="chip accent">已读取商品</span></div>' +
          '<div class="ecommerce-brief-scroll">' +
            '<div class="ecommerce-mode-block"><div class="ecommerce-block-label"><strong>生成方式</strong><span>' + (setActive ? "12 张" : "1 张") + '</span></div>' + segmented("ecommerceMode", [["set", "一键套图"], ["single", "模板单图"]], state.ecommerceMode) + '<p>' + modeCopy + '</p></div>' +
            '<div class="ecommerce-product-card"><img src="assets/tujiang-brand/gallery-generated-a-v28/A-10-serum-travertine.webp" alt="暮光修护精华示例商品"><div><small>演示商品 · 信息已识别</small><strong>暮光修护精华</strong><span>屏障修护 · 水感质地 · 日常维稳</span></div><button type="button" data-action="prototype">更换</button></div>' +
            '<section class="ecommerce-brief-section"><div class="ecommerce-block-label"><strong>发布平台</strong><span>自动适配尺寸</span></div><div class="ecommerce-option-grid platform">' + ecommerceOptionButtons(ECOMMERCE_PLATFORMS, state.ecommercePlatform, "data-ecommerce-platform") + '</div></section>' +
            '<section class="ecommerce-brief-section"><div class="ecommerce-block-label"><strong>商品行业</strong><span>决定默认结构</span></div><div class="ecommerce-option-grid category">' + ecommerceOptionButtons(ECOMMERCE_CATEGORIES, state.ecommerceCategory, "data-ecommerce-category") + '</div></section>' +
            '<section class="ecommerce-brief-section"><div class="ecommerce-block-label"><strong>套图目标</strong><span>AI 已形成草案</span></div><div class="ecommerce-goal-card"><i></i><div><strong>' + (setActive ? "上新转化套系" : activeSlot.label + "模板") + '</strong><small>' + (setActive ? "主图、卖点、场景、细节、规格与收尾共用一套视觉语言" : "围绕单一用途生成，后续仍可扩展为整套") + '</small></div><button type="button" data-action="prototype">调整</button></div></section>' +
          '</div>' +
        '</aside>' +
        '<main class="panel ecommerce-director-panel">' +
          '<div class="panel-head ecommerce-director-head"><div><h3>套图导演台</h3><p>所见即所得地检查构图、锁定项与套系节奏</p></div><div class="ecommerce-director-badges"><span class="chip"><i class="status-dot ready"></i>自动保存</span><span class="chip accent">专业预设已应用</span></div></div>' +
          '<div class="ecommerce-director-body">' +
            '<div class="ecommerce-preview-stage" id="ecommercePreviewStage" data-tone="' + activePreset.tone + '" style="--ecommerce-zoom:' + (state.ecommerceZoom / 100).toFixed(2) + '">' +
              '<div class="ecommerce-preview-media"><img id="ecommercePreviewImage" src="' + activePreset.image + '" alt="' + activePreset.name + '电商套图预览"></div><div class="ecommerce-preview-shade"></div><div class="ecommerce-preview-gridlines" aria-hidden="true"></div>' +
              '<span class="ecommerce-pin product">01<small>商品</small></span><span class="ecommerce-pin light">02<small>光线</small></span><span class="ecommerce-pin copy">03<small>文案</small></span>' +
              '<div class="ecommerce-preview-copy"><span id="ecommercePreviewPreset">' + activePreset.name + ' · ' + category.label + '</span><h3 id="ecommercePreviewSlot">暮光修护精华 · ' + activeSlot.label + '</h3><p id="ecommercePreviewNote">' + activeSlot.note + '，保持包装比例与商品文字准确。</p></div>' +
              '<div class="ecommerce-preview-contract"><i></i><span>商品、Logo、包装文字保持锁定</span></div>' +
            '</div>' +
            '<div class="ecommerce-stage-toolbar"><div class="ecommerce-locks" aria-label="生成锁定项"><span>锁定</span><button class="is-active" type="button" data-ecommerce-lock="product" aria-pressed="true">商品</button><button class="is-active" type="button" data-ecommerce-lock="logo" aria-pressed="true">Logo</button><button class="is-active" type="button" data-ecommerce-lock="copy" aria-pressed="true">包装文字</button></div><div class="ecommerce-zoom"><button type="button" data-ecommerce-zoom="-10" aria-label="缩小">−</button><span id="ecommerceZoomValue">' + state.ecommerceZoom + '%</span><button type="button" data-ecommerce-zoom="10" aria-label="放大">＋</button><button type="button" data-ecommerce-fit>复位</button></div></div>' +
            '<section class="ecommerce-slot-section"><div class="ecommerce-slot-heading"><div><strong>' + (setActive ? "套图结构" : "单图用途") + '</strong><span id="ecommerceSlotStatus">正在预览：' + activeSlot.label + '</span></div><span>' + (setActive ? "7 种结构 · 12 张输出" : "选择 1 种用途 · 1 张输出") + '</span></div><div class="ecommerce-slot-list">' + renderEcommerceSlots(setActive, activePreset) + '</div></section>' +
          '</div>' +
        '</main>' +
        '<aside class="panel ecommerce-preset-panel">' +
          '<div class="panel-head"><div><h3>专业预设库</h3><p>看图选择，预置构图、材质与光线</p></div><span class="chip">8 套</span></div>' +
          '<nav class="ecommerce-preset-tabs" aria-label="专业预设分类">' + presetTabs.map(function (tab) { return '<button class="' + (state.ecommercePresetTab === tab[0] ? 'is-active' : '') + '" type="button" data-ecommerce-preset-tab="' + tab[0] + '">' + tab[1] + '</button>'; }).join("") + '</nav>' +
          '<div class="ecommerce-preset-grid" id="ecommercePresetGrid">' + renderEcommercePresetCards() + '</div>' +
          '<div class="ecommerce-preset-contract"><div class="ecommerce-block-label"><strong>当前参考协议</strong><span>可继续调整</span></div><div><span>参考：场景</span><span>参考：光线</span><span>参考：构图</span></div><p>只继承视觉关系，不替换商品主体、品牌标识与包装文字。</p></div>' +
        '</aside>' +
      '</div>' +
      '<footer class="ecommerce-action-dock"><div><span class="status-dot ready"></span><p><strong id="ecommercePlanSummary">' + platform.label + ' · ' + category.label + ' · ' + activePreset.name + '</strong><small>所有内容仅在本地原型中演示，未调用生成与计费接口</small></p></div><div><button class="btn" type="button" data-ecommerce-save>保存方案</button><button class="btn" type="button" data-ecommerce-send-canvas>' + icon("canvas") + '加入 AI 画布</button><button class="btn btn-primary" type="button" data-ecommerce-generate><span>' + (setActive ? "生成整套" : "生成单图") + '</span>' + icon("spark") + '</button></div></footer>' +
    '</div>';
  }

  function renderClone() {
    return '<div class="page-wrap">' + heading('<button class="btn" type="button" data-route="history">克隆任务</button>') + '<div class="workbench-layout"><section class="panel settings-panel"><div class="panel-head"><div><h3>克隆设置</h3><p>解析参考图，不复制品牌标识</p></div><span class="chip accent">图像到图像</span></div><div class="panel-body"><div class="field">' + segmented("cloneMode", [["quick","快速克隆"],["custom","自定义克隆"]], state.cloneMode) + '</div><div class="field"><div class="field-label">两组必要素材</div><div class="dual-upload">' + uploadZone("我的商品", "上传 1–6 张", "clone-product") + uploadZone("竞品参考", "上传 1–6 张", "clone-reference") + '</div></div><div class="field"><div class="field-label">克隆强度<span id="cloneStrengthText">68%</span></div><div class="range-row"><input id="cloneStrength" type="range" min="10" max="100" value="68"><span class="range-value">68</span></div></div><div class="field"><div class="field-label">生成目标</div><div class="choice-grid">' + choice("clone-target", "main", "主图", "聚焦单一卖点", true) + choice("clone-target", "detail", "详情图", "完整信息结构", false) + '</div></div>' + (state.cloneMode === "custom" ? '<div class="field"><div class="field-label">自定义要求</div><textarea class="textarea" placeholder="保留哪些构图关系？需要替换哪些场景或文字？"></textarea></div>' : '') + '<div class="settings-footer"><button class="btn btn-primary" type="button" data-action="prototype">解析克隆方案' + icon("spark") + '</button></div></div></section><section class="panel preview-panel"><div class="panel-head"><div><h3>参考解析</h3><p>构图、光线、文字密度和商品位置会拆开显示</p></div><span class="chip"><i class="status-dot"></i>等待素材</span></div><div class="preview-canvas grid"><div class="empty-state">' + icon("copy") + '<div><strong>上传两组素材后开始解析</strong><p>解析结果先以可编辑方案呈现，确认后再进入批量生成。</p></div></div></div></section></div></div>';
  }

  function renderStudio() {
    const prompt = escapeHTML(state.studioPrompt);
    return '<div class="page-wrap">' + heading('<button class="btn" type="button" data-route="home" data-scroll-target="gallery">从灵感库选择</button>') + '<div class="workbench-layout"><section class="panel settings-panel"><div class="panel-head"><div><h3>生成设置</h3><p>先描述画面，再补专业参数</p></div><span class="chip accent">创作模式</span></div><div class="panel-body"><div class="field">' + segmented("studioMode", [["text","文生图"],["reference","参考图生图"]], state.studioMode) + '</div>' + (state.studioMode === "reference" ? '<div class="field">' + uploadZone("上传参考图片", "最多可组合 6 张参考图", "studio-reference") + '</div>' : '') + '<div class="field"><div class="field-label">画面描述<span id="promptCount">' + prompt.length + ' / 2000</span></div><div class="textarea-wrap"><textarea id="studioPrompt" class="textarea" maxlength="2000" placeholder="描述主体、场景、光线、构图与材质…">' + prompt + '</textarea></div></div><div class="field"><div class="field-label">画面比例与数量</div><div class="choice-grid"><select class="select"><option>1 : 1</option><option>3 : 4</option><option>4 : 3</option><option>16 : 9</option><option>9 : 16</option></select><select class="select"><option>1 张</option><option>2 张</option><option>4 张</option></select></div></div><div class="field"><div class="field-label">模型与清晰度</div><div class="choice-grid"><select class="select"><option>自动选择模型</option><option>GPT Image 2</option><option>Nano Banana Pro</option></select><select class="select"><option>标准</option><option>高清</option></select></div></div><div class="settings-footer"><button class="btn btn-primary" type="button" data-action="prototype">准备生成' + icon("spark") + '</button></div></div></section><section class="panel preview-panel"><div class="panel-head"><div><h3>生成结果</h3><p>结果可继续进入画布、克隆或下载</p></div><div class="preview-toolbar"><button class="btn btn-sm" type="button" data-route="canvas">进入画布</button><button class="btn btn-sm" type="button" disabled>下载</button></div></div><div class="preview-canvas grid"><div class="empty-state">' + icon("image") + '<div><strong>画面会在这里出现</strong><p>当前是全功能 UI 原型，生成按钮不会消耗积分或调用线上服务。</p></div></div></div></section></div></div>';
  }

  function renderPrompts() {
    const tags = ["全部", "电商主图", "人像", "美食", "空间", "插画", "电影感", "产品设计"];
    const cards = DATA.gallery.map(function (item, index) {
      return '<article class="prompt-card" data-prompt-card data-tag="' + item.tag + '" data-search="' + escapeHTML(item.title + " " + item.prompt + " " + item.model) + '"><div class="prompt-media"><img src="' + item.image + '" alt="' + item.title + '"><span class="prompt-model chip dark">' + item.model + '</span></div><div class="prompt-card-body"><h3>' + item.title + '</h3><p>' + item.prompt + '</p><div class="prompt-card-actions"><button class="btn btn-sm" type="button" data-open-prompt="' + index + '">查看</button><button class="btn btn-sm btn-primary" type="button" data-use-prompt="' + index + '">应用同款</button></div></div></article>';
    }).join("");
    return '<div class="page-wrap">' + heading('<button class="btn btn-dark" type="button" data-route="studio">打开自定义生图' + icon("arrow") + '</button>') + '<div class="filter-bar"><label class="filter-search">' + icon("search") + '<input class="input" id="promptSearch" type="search" placeholder="搜索标题、提示词、作者或模型"></label><button class="btn" type="button" data-action="prototype">我的收藏</button></div><div class="filter-chips">' + tags.map(function (tag) { return '<button class="filter-chip' + (state.promptTag === tag ? " active" : "") + '" type="button" data-prompt-tag="' + tag + '">' + tag + "</button>"; }).join("") + '</div><div class="prompt-grid" id="promptGrid">' + cards + '</div><div class="empty-state" id="promptEmpty" hidden>' + icon("search") + '<div><strong>没有找到匹配作品</strong><p>试试缩短关键词，或切换到“全部”分类。</p></div></div></div>';
  }

  function renderToolbox() {
    const allTools = DATA.toolGroups.reduce(function (acc, group) { return acc.concat(group.items); }, []);
    const active = allTools.find(function (item) { return item.id === state.activeTool; }) || allTools[0];
    const list = DATA.toolGroups.map(function (group) {
      return '<span class="tool-section-label">' + group.title + '</span>' + group.items.map(function (item) {
        return '<button class="tool-item' + (item.id === active.id ? " active" : "") + '" type="button" data-tool-id="' + item.id + '"><span class="tool-item-icon">' + icon(item.icon) + '</span><span><strong>' + item.label + '</strong><small>' + item.hint + '</small></span></button>';
      }).join("");
    }).join("");
    const isCalculator = active.id === "profit";
    const isTitle = active.id === "title";
    let workInput = uploadZone("上传待处理图片", "点击或拖放图片到这里", "tool-file");
    if (isCalculator) workInput = '<div class="field"><div class="field-label">商品售价</div><input class="input" type="number" placeholder="0.00"></div><div class="field"><div class="field-label">商品成本</div><input class="input" type="number" placeholder="0.00"></div><div class="field"><div class="field-label">平台与履约成本</div><input class="input" type="number" placeholder="0.00"></div>';
    if (isTitle) workInput = '<div class="field"><div class="field-label">商品关键词<span>每行一个</span></div><textarea class="textarea" placeholder="品类\n核心卖点\n规格\n使用场景"></textarea></div><div class="field"><div class="field-label">标题长度</div>' + segmented("titleLength", [["short","精简"],["medium","标准"],["long","完整"]], "medium") + '</div>';
    return '<div class="page-wrap">' + heading('<button class="btn" type="button" data-route="history">工具处理记录</button>') + '<div class="tool-layout"><aside class="panel tool-list">' + list + '</aside><section class="panel tool-workspace"><section><div class="panel-head"><div><h3>' + active.label + '</h3><p>' + active.hint + '</p></div><span class="chip accent">' + (isCalculator || isTitle || ["format","heic","raster","vector","taobao"].includes(active.id) ? "本地工具" : "AI 工具") + '</span></div><div class="panel-body"><div class="field">' + workInput + '</div><div class="field"><div class="field-label">处理设置</div><div class="choice-grid">' + choice("tool-quality", "balanced", "标准处理", "速度与质量平衡", true) + choice("tool-quality", "fine", "精细处理", "保留更多边缘细节", false) + '</div></div><div class="settings-footer"><button class="btn btn-primary" type="button" data-action="prototype">开始处理' + icon("arrow") + '</button></div></div></section><section><div class="panel-head"><div><h3>处理结果</h3><p>可对比、下载或继续进入画布</p></div><button class="btn btn-sm" type="button" disabled>下载结果</button></div><div class="panel-body"><div class="empty-state">' + icon(active.icon) + '<div><strong>等待开始处理</strong><p>本地 UI 不会上传文件；接入对应工具接口后显示真实结果。</p></div></div></div></section></section></div></div>';
  }

  function renderVideo() {
    const tabLabels = { commerce: "带货视频", clone: "一键克隆", tasks: "视频任务" };
    let content;
    if (state.videoTab === "tasks") {
      content = '<section class="panel"><div class="panel-head"><div><h3>视频任务</h3><p>按生成状态继续查看或下载</p></div><button class="btn btn-sm" type="button" data-action="prototype">刷新</button></div><div class="empty-state">' + icon("play") + '<div><strong>尚未读取线上任务</strong><p>登录并接入任务接口后，这里展示排队、生成中、完成与失败状态。</p></div></div></section>';
    } else {
      const clone = state.videoTab === "clone";
      content = '<div class="video-grid"><section class="panel settings-panel"><div class="panel-head"><div><h3>' + tabLabels[state.videoTab] + '设置</h3><p>' + (clone ? "用参考视频解析镜头与节奏" : "从商品图片和脚本生成短视频") + '</p></div><span class="chip accent">模型待配置</span></div><div class="panel-body"><div class="field">' + uploadZone(clone ? "上传参考视频" : "上传商品图片", clone ? "用于解析镜头，不立即创建任务" : "建议主体清晰、背景干净", "video-source") + '</div><div class="field"><div class="field-label">视频脚本<span>可由 AI 生成后修改</span></div><textarea class="textarea" placeholder="输入商品卖点、口播文案与镜头要求…"></textarea><div class="script-card"><strong>脚本助手</strong><p>先提取商品信息，再生成 3–5 个短镜头。每个镜头包含画面、口播和转场建议。</p></div></div><div class="field"><div class="field-label">时长与比例</div><div class="choice-grid"><select class="select"><option>15 秒</option><option>30 秒</option><option>60 秒</option></select><select class="select"><option>9 : 16</option><option>16 : 9</option><option>1 : 1</option></select></div></div><div class="settings-footer"><button class="btn btn-primary" type="button" data-action="prototype">检查模型配置' + icon("arrow") + '</button></div></div></section><section class="panel"><div class="panel-head"><div><h3>视频预览</h3><p>镜头、字幕和音轨在生成后统一校对</p></div><span class="chip"><i class="status-dot warn"></i>未配置</span></div><div class="video-stage"><div class="phone-preview"><img src="' + DATA.gallery[2].image + '" alt="竖屏视频预览占位"></div></div></section></div>';
    }
    return '<div class="page-wrap">' + heading('<button class="btn" type="button" data-route="history">全部视频任务</button>') + '<div class="segmented video-tabs" data-segment="videoTab"><button class="' + (state.videoTab === "commerce" ? "active" : "") + '" data-segment-value="commerce" type="button">带货视频</button><button class="' + (state.videoTab === "clone" ? "active" : "") + '" data-segment-value="clone" type="button">一键克隆</button><button class="' + (state.videoTab === "tasks" ? "active" : "") + '" data-segment-value="tasks" type="button">视频任务</button></div>' + content + "</div>";
  }

  function renderCanvas() {
    const basket = window.TuJiangCanvasBasket;
    const basketAllItems = basket ? basket.all() : [];
    let selectedReferenceIds = null;
    try {
      const savedSelection = localStorage.getItem("tujiang-ai-canvas-selected-v1");
      if (savedSelection !== null) {
        const parsedSelection = JSON.parse(savedSelection);
        selectedReferenceIds = Array.isArray(parsedSelection) ? parsedSelection.map(String) : [];
      }
    } catch (_) {
      selectedReferenceIds = [];
    }
    const basketItems = selectedReferenceIds === null
      ? basketAllItems.slice(0, 8)
      : selectedReferenceIds.map(function (id) {
          return basketAllItems.find(function (item) { return item.id === id; });
        }).filter(Boolean).slice(0, 8);
    const rows = Math.max(1, Math.ceil(basketItems.length / 3));
    const referenceHeight = Math.max(430, 130 + rows * 188);
    const promptY = Math.max(290, Math.min(720, Math.round(referenceHeight / 2 - 60)));
    const coreNodes = state.canvasNodes.map(function (node) {
      if (node.id === "prompt-main") return Object.assign({}, node, { x: 820, y: promptY });
      if (node.id === "model-main") return Object.assign({}, node, { x: 1220, y: promptY + 35 });
      if (node.id === "output-main") return Object.assign({}, node, { x: 1550, y: promptY - 15 });
      return node;
    });
    const importedNodes = basketItems.map(function (item, index) {
      return {
        id: item.id,
        type: "image",
        x: 76 + (index % 3) * 216,
        y: 154 + Math.floor(index / 3) * 194,
        title: item.title,
        image: item.src,
        itemType: item.type,
        model: item.model
      };
    });
    const allNodes = importedNodes.concat(coreNodes).map(function (node) {
      const saved = state.canvasPositions[node.id];
      return saved ? Object.assign({}, node, saved) : node;
    });
    state.canvasRuntimeNodes = allNodes;
    const selected = allNodes.find(function (node) { return node.id === state.selectedNode; }) || allNodes[0] || null;
    if (selected && !allNodes.some(function (node) { return node.id === state.selectedNode; })) state.selectedNode = selected.id;

    const nodeLabel = CANVAS_NODE_LABELS;
    const renderNodeBody = function (node) {
      if (node.type === "image") {
        return '<div class="canvas-pro-image"><img src="' + escapeHTML(node.image) + '" alt="' + escapeHTML(node.title) + '"></div>' +
          '<div class="canvas-pro-image-copy"><strong>' + escapeHTML(node.title) + '</strong><span>' + escapeHTML(node.itemType || "灵感参考") + '</span></div>';
      }
      if (node.type === "prompt") {
        return '<label class="canvas-pro-prompt"><span>画面描述</span><textarea id="canvasPromptEditor" aria-label="视觉意图">' + escapeHTML(node.prompt || "") + '</textarea><small><b id="canvasPromptCount">' + String((node.prompt || "").length) + '</b> / 1200</small></label>' +
          '<div class="canvas-pro-tags"><span>真实材质</span><span>自然光</span><span>构图参考</span></div>';
      }
      if (node.type === "model") {
        return '<div class="canvas-pro-model-name"><span class="canvas-pro-model-mark">N</span><div><strong>' + escapeHTML(node.model) + '</strong><small>图像生成模型</small></div></div>' +
          '<dl class="canvas-pro-model-meta"><div><dt>比例</dt><dd>' + escapeHTML(node.ratio) + '</dd></div><div><dt>批次</dt><dd>' + node.count + ' 张</dd></div><div><dt>质量</dt><dd>精细</dd></div></dl>';
      }
      return '<div class="canvas-pro-output-grid"><i></i><i></i><i></i><i></i></div><div class="canvas-pro-output-copy"><strong>等待生成</strong><span>确认连接与参数后开始生成</span></div>';
    };
    const nodes = allNodes.map(function (node) {
      const selectedClass = state.selectedNode === node.id ? " is-selected" : "";
      return '<article class="canvas-pro-node canvas-pro-node--' + node.type + selectedClass + '" data-node-id="' + escapeHTML(node.id) + '" data-node-type="' + node.type + '" style="left:' + node.x + 'px;top:' + node.y + 'px">' +
        '<span class="canvas-pro-port canvas-pro-port--in" aria-hidden="true"></span><span class="canvas-pro-port canvas-pro-port--out" aria-hidden="true"></span>' +
        '<header class="canvas-pro-node-head"><span><i>' + icon(node.type === "image" ? "image" : node.type === "prompt" ? "type" : node.type === "model" ? "spark" : "grid") + '</i><b>' + nodeLabel[node.type] + '</b></span><button type="button" data-select-node="' + escapeHTML(node.id) + '" aria-label="选择' + escapeHTML(node.title) + '">' + icon("more") + '</button></header>' +
        '<div class="canvas-pro-node-body">' + renderNodeBody(node) + '</div></article>';
    }).join("");
    const referenceEdges = importedNodes.map(function (node) {
      return '<path class="canvas-pro-edge canvas-pro-edge--reference" data-edge-from="' + escapeHTML(node.id) + '" data-edge-to="prompt-main" marker-end="url(#canvasArrowMuted)"></path>';
    }).join("");
    const edges = referenceEdges +
      '<path class="canvas-pro-edge canvas-pro-edge--active" data-edge-from="prompt-main" data-edge-to="model-main" marker-end="url(#canvasArrowAccent)"></path>' +
      '<path class="canvas-pro-edge canvas-pro-edge--pending" data-edge-from="model-main" data-edge-to="output-main" marker-end="url(#canvasArrowMuted)"></path>';

    const emptyReferences = basketItems.length ? "" : '<button class="canvas-pro-empty-reference" type="button" data-route="home"><span>' + icon("image") + '</span><strong>还没有参考图片</strong><small>回到灵感首页，把喜欢的作品加入 AI 画布</small><b>去挑选作品 ' + icon("arrow") + '</b></button>';
    const inspectorBody = renderCanvasInspectorMarkup(selected);
    const layers = allNodes.map(function (node) {
      return '<button class="canvas-layer-item' + (node.id === state.selectedNode ? ' is-active' : '') + '" type="button" data-select-node="' + escapeHTML(node.id) + '"><span>' + icon(node.type === "image" ? "image" : node.type === "prompt" ? "type" : node.type === "model" ? "spark" : "grid") + '</span><b>' + escapeHTML(node.title) + '</b><i>' + nodeLabel[node.type] + '</i></button>';
    }).join("");
    const sceneHeight = Math.max(1200, referenceHeight + 260);

    return '<div class="canvas-pro-page">' +
      '<section class="canvas-pro-shell" id="canvasBoard" style="--canvas-zoom:' + (state.zoom / 100) + '">' +
        '<header class="canvas-pro-commandbar"><div class="canvas-project"><span class="canvas-project-mark">匠</span><div><strong>灵感编排 01</strong><small><i class="status-dot ready"></i>本地自动保存 · ' + basketItems.length + ' 张参考图</small></div></div>' +
        '<div class="canvas-tool-switch" role="toolbar" aria-label="画布工具"><button class="' + (state.canvasTool === "select" ? "is-active" : "") + '" type="button" data-canvas-tool="select" title="选择">' + icon("arrow") + '<span>选择</span></button><button class="' + (state.canvasTool === "hand" ? "is-active" : "") + '" type="button" data-canvas-tool="hand" title="移动画布">' + icon("command") + '<span>移动</span></button><button class="' + (state.canvasTool === "link" ? "is-active" : "") + '" type="button" data-canvas-tool="link" title="连线">' + icon("link") + '<span>连线</span></button></div>' +
        '<div class="canvas-command-actions"><button type="button" data-canvas-arrange>' + icon("grid") + '<span>自动整理</span></button><button class="is-primary" type="button" data-action="prototype">' + icon("spark") + '<span>开始生成</span></button></div></header>' +
        '<div class="canvas-pro-body"><aside class="canvas-node-dock" aria-label="添加节点"><span>节点</span><button type="button" data-canvas-add-type="image" title="加入图片">' + icon("image") + '<small>图片</small></button><button type="button" data-canvas-add-type="prompt" title="添加提示词">' + icon("type") + '<small>提示词</small></button><button type="button" data-canvas-add-type="model" title="添加模型">' + icon("spark") + '<small>模型</small></button><button type="button" data-canvas-add-type="output" title="添加输出">' + icon("grid") + '<small>输出</small></button></aside>' +
          '<div class="canvas-pro-scroll" id="canvasScroll"><div class="canvas-pro-world" id="canvasWorld" style="height:' + sceneHeight + 'px"><section class="canvas-reference-frame" style="height:' + referenceHeight + 'px"><header><span>01</span><div><strong>参考素材</strong><small>从灵感首页加入 · 可拖动并调整权重</small></div><b>' + basketItems.length + '</b></header>' + emptyReferences + '</section><svg class="canvas-pro-connectors" aria-hidden="true"><defs><marker id="canvasArrowAccent" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 8 4 0 8Z"></path></marker><marker id="canvasArrowMuted" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 8 4 0 8Z"></path></marker></defs>' + edges + '</svg>' + nodes + '</div></div>' +
          '<aside class="canvas-inspector"><header><div><small>INSPECTOR</small><strong>节点属性</strong></div><button type="button" data-action="prototype" aria-label="收起属性栏">' + icon("panel") + '</button></header><div class="canvas-inspector-content"><div class="canvas-node-inspector-detail">' + inspectorBody + '</div></div><section class="canvas-layers"><header><strong>图层与节点</strong><span>' + allNodes.length + '</span></header><div>' + layers + '</div></section></aside></div>' +
        '<footer class="canvas-pro-footer"><div class="canvas-zoom" aria-label="画布缩放"><button type="button" data-canvas-zoom="-10" aria-label="缩小画布">' + icon("zoomout") + '</button><button class="canvas-zoom-value" type="button" data-canvas-reset aria-label="恢复 100% 并回到画布起点"><span id="zoomValue" aria-live="polite">' + state.zoom + '%</span><small>0</small></button><button type="button" data-canvas-zoom="10" aria-label="放大画布">' + icon("zoomin") + '</button><button type="button" data-canvas-fit aria-label="适配全部画布内容">适合内容</button></div><div class="canvas-help" id="canvasControlHelp"><span><kbd>Space</kbd>拖动</span><span><kbd>滚轮</kbd>缩放</span><span><kbd>WASD</kbd><kbd>↑↓←→</kbd>平移</span></div><button class="canvas-basket-return" type="button" data-route="home">' + icon("image") + '继续挑选参考图 <span>' + basketItems.length + '</span></button></footer>' +
      '</section></div>';
  }

  function updateCanvasConnectors() {
    const world = document.getElementById("canvasWorld");
    if (!world) return;
    world.querySelectorAll("[data-edge-from][data-edge-to]").forEach(function (path) {
      const from = world.querySelector('[data-node-id="' + CSS.escape(path.dataset.edgeFrom) + '"]');
      const to = world.querySelector('[data-node-id="' + CSS.escape(path.dataset.edgeTo) + '"]');
      if (!from || !to) { path.setAttribute("d", ""); return; }
      const startX = from.offsetLeft + from.offsetWidth;
      const startY = from.offsetTop + from.offsetHeight / 2;
      const endX = to.offsetLeft;
      const endY = to.offsetTop + to.offsetHeight / 2;
      const bend = Math.max(72, Math.abs(endX - startX) * .42);
      path.setAttribute("d", "M " + startX.toFixed(1) + " " + startY.toFixed(1) + " C " + (startX + bend).toFixed(1) + " " + startY.toFixed(1) + ", " + (endX - bend).toFixed(1) + " " + endY.toFixed(1) + ", " + endX.toFixed(1) + " " + endY.toFixed(1));
    });
  }

  function captureCanvasViewport() {
    const scroll = document.getElementById("canvasScroll");
    if (!scroll) return;
    state.canvasViewport = { left: scroll.scrollLeft, top: scroll.scrollTop };
  }

  function isCanvasTypingTarget(target) {
    return Boolean(target?.closest?.("input, textarea, select, [contenteditable='true']"));
  }

  function clampCanvasZoom(value) {
    return Math.max(CANVAS_ZOOM_MIN, Math.min(CANVAS_ZOOM_MAX, value));
  }

  function syncCanvasViewportVisuals() {
    const scroll = document.getElementById("canvasScroll");
    if (!scroll) return;
    const scale = state.zoom / 100;
    scroll.style.setProperty("--canvas-grid-major", (90 * scale).toFixed(2) + "px");
    scroll.style.setProperty("--canvas-grid-minor", (18 * scale).toFixed(2) + "px");
    scroll.style.setProperty("--canvas-grid-x", (-scroll.scrollLeft).toFixed(2) + "px");
    scroll.style.setProperty("--canvas-grid-y", (-scroll.scrollTop).toFixed(2) + "px");
    state.canvasViewport = { left: scroll.scrollLeft, top: scroll.scrollTop };
  }

  function updateCanvasZoomUI() {
    const board = document.getElementById("canvasBoard");
    const zoomValue = document.getElementById("zoomValue");
    if (board) {
      board.style.setProperty("--canvas-zoom", state.zoom / 100);
      board.dataset.canvasScale = String(state.zoom);
    }
    if (zoomValue) zoomValue.textContent = Math.round(state.zoom) + "%";
  }

  function cancelQueuedCanvasWheelZoom() {
    if (canvasWheelZoomFrame) window.cancelAnimationFrame(canvasWheelZoomFrame);
    canvasWheelZoomFrame = 0;
    canvasWheelZoomIntent = null;
  }

  function setCanvasZoom(nextZoom, focalPoint) {
    cancelQueuedCanvasWheelZoom();
    const scroll = document.getElementById("canvasScroll");
    const world = document.getElementById("canvasWorld");
    if (!scroll || !world) return;
    const previousScale = state.zoom / 100;
    const rect = scroll.getBoundingClientRect();
    const anchorX = focalPoint ? Math.max(0, Math.min(scroll.clientWidth, focalPoint.clientX - rect.left)) : scroll.clientWidth / 2;
    const anchorY = focalPoint ? Math.max(0, Math.min(scroll.clientHeight, focalPoint.clientY - rect.top)) : scroll.clientHeight / 2;
    const contentX = (scroll.scrollLeft + anchorX) / Math.max(previousScale, .01);
    const contentY = (scroll.scrollTop + anchorY) / Math.max(previousScale, .01);
    state.zoom = Math.round(clampCanvasZoom(nextZoom) * 10) / 10;
    updateCanvasZoomUI();
    window.requestAnimationFrame(function () {
      const nextScale = state.zoom / 100;
      scroll.scrollLeft = contentX * nextScale - anchorX;
      scroll.scrollTop = contentY * nextScale - anchorY;
      syncCanvasViewportVisuals();
      updateCanvasConnectors();
    });
  }

  function queueCanvasWheelZoom(deltaY, deltaMode, focalPoint) {
    const scroll = document.getElementById("canvasScroll");
    const world = document.getElementById("canvasWorld");
    if (!scroll || !world) return;

    const rect = scroll.getBoundingClientRect();
    const anchorX = Math.max(0, Math.min(scroll.clientWidth, focalPoint.clientX - rect.left));
    const anchorY = Math.max(0, Math.min(scroll.clientHeight, focalPoint.clientY - rect.top));
    const pending = canvasWheelZoomIntent && canvasWheelZoomIntent.scroll === scroll ? canvasWheelZoomIntent : null;
    const baseZoom = pending ? pending.zoom : state.zoom;
    const baseScale = Math.max(baseZoom / 100, .01);
    const virtualLeft = pending ? pending.contentX * baseScale - pending.anchorX : scroll.scrollLeft;
    const virtualTop = pending ? pending.contentY * baseScale - pending.anchorY : scroll.scrollTop;
    const contentX = (virtualLeft + anchorX) / baseScale;
    const contentY = (virtualTop + anchorY) / baseScale;
    const deltaPixels = deltaMode === 1 ? deltaY * 16 : deltaMode === 2 ? deltaY * scroll.clientHeight : deltaY;
    const boundedDelta = Math.max(-240, Math.min(240, deltaPixels));
    const factor = Math.exp(-boundedDelta * .00125);
    const zoom = Math.round(clampCanvasZoom(baseZoom * factor) * 10) / 10;

    canvasWheelZoomIntent = { scroll, contentX, contentY, anchorX, anchorY, zoom };
    if (canvasWheelZoomFrame) return;
    canvasWheelZoomFrame = window.requestAnimationFrame(function () {
      canvasWheelZoomFrame = 0;
      const intent = canvasWheelZoomIntent;
      canvasWheelZoomIntent = null;
      if (!intent || !intent.scroll.isConnected) return;
      state.zoom = intent.zoom;
      updateCanvasZoomUI();
      const nextScale = state.zoom / 100;
      intent.scroll.scrollLeft = intent.contentX * nextScale - intent.anchorX;
      intent.scroll.scrollTop = intent.contentY * nextScale - intent.anchorY;
      syncCanvasViewportVisuals();
      updateCanvasConnectors();
    });
  }

  function resetCanvasView() {
    cancelQueuedCanvasWheelZoom();
    const scroll = document.getElementById("canvasScroll");
    if (!scroll) return;
    state.zoom = 100;
    updateCanvasZoomUI();
    window.requestAnimationFrame(function () {
      scroll.scrollTo({ left: 0, top: 0, behavior: "smooth" });
      window.setTimeout(syncCanvasViewportVisuals, 240);
      updateCanvasConnectors();
    });
  }

  function fitCanvasView() {
    cancelQueuedCanvasWheelZoom();
    const scroll = document.getElementById("canvasScroll");
    const world = document.getElementById("canvasWorld");
    if (!scroll || !world) return;
    const visibleItems = Array.from(world.querySelectorAll(".canvas-reference-frame, .canvas-pro-node")).filter(function (node) {
      return node.offsetParent !== null;
    });
    if (!visibleItems.length) { resetCanvasView(); return; }
    const minX = Math.min.apply(null, visibleItems.map(function (node) { return node.offsetLeft; }));
    const minY = Math.min.apply(null, visibleItems.map(function (node) { return node.offsetTop; }));
    const maxX = Math.max.apply(null, visibleItems.map(function (node) { return node.offsetLeft + node.offsetWidth; }));
    const maxY = Math.max.apply(null, visibleItems.map(function (node) { return node.offsetTop + node.offsetHeight; }));
    const contentWidth = Math.max(1, maxX - minX);
    const contentHeight = Math.max(1, maxY - minY);
    const fitted = Math.floor(Math.min((scroll.clientWidth - 84) / contentWidth, (scroll.clientHeight - 84) / contentHeight, 1.15) * 100 / 5) * 5;
    state.zoom = clampCanvasZoom(fitted);
    updateCanvasZoomUI();
    window.requestAnimationFrame(function () {
      const scale = state.zoom / 100;
      scroll.scrollLeft = Math.max(0, (minX + contentWidth / 2) * scale - scroll.clientWidth / 2);
      scroll.scrollTop = Math.max(0, (minY + contentHeight / 2) * scale - scroll.clientHeight / 2);
      syncCanvasViewportVisuals();
      updateCanvasConnectors();
    });
  }

  function panCanvasBy(left, top) {
    const scroll = document.getElementById("canvasScroll");
    if (!scroll) return;
    scroll.scrollBy({ left: left, top: top, behavior: "auto" });
    syncCanvasViewportVisuals();
  }

  function initCanvasPro() {
    cancelQueuedCanvasWheelZoom();
    const world = document.getElementById("canvasWorld");
    const scroll = document.getElementById("canvasScroll");
    if (!world || !scroll) return;

    scroll.classList.toggle("is-hand-tool", state.canvasTool === "hand");
    scroll.scrollLeft = state.canvasViewport.left || 0;
    scroll.scrollTop = state.canvasViewport.top || 0;
    updateCanvasZoomUI();
    syncCanvasViewportVisuals();
    scroll.addEventListener("scroll", syncCanvasViewportVisuals, { passive: true });
    scroll.addEventListener("wheel", function (event) {
      const nestedScroller = event.target.closest?.(".canvas-spatial-roles, textarea, select, input");
      if (nestedScroller && !event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      queueCanvasWheelZoom(event.deltaY, event.deltaMode, { clientX: event.clientX, clientY: event.clientY });
    }, { passive: false });
    window.requestAnimationFrame(updateCanvasConnectors);
    scroll.addEventListener("pointerdown", function (event) {
      const backgroundTarget = event.target === scroll || event.target === world || Boolean(event.target.closest?.(".canvas-pro-connectors"));
      const blockedTarget = Boolean(event.target.closest?.("input, textarea, select, button, [contenteditable='true'], .canvas-spatial-stage"));
      const canPan = event.button === 1 || canvasSpacePressed || state.canvasTool === "hand" || (event.button === 0 && backgroundTarget);
      const canStartHere = backgroundTarget || (!blockedTarget && (event.button === 1 || canvasSpacePressed || state.canvasTool === "hand"));
      if (!canPan || !canStartHere) return;
      event.preventDefault();
      const startX = event.clientX;
      const startY = event.clientY;
      const originLeft = scroll.scrollLeft;
      const originTop = scroll.scrollTop;
      let hasDragged = false;
      const dragThreshold = 5;
      try { scroll.setPointerCapture?.(event.pointerId); } catch (error) {}
      const move = function (moveEvent) {
        const deltaX = moveEvent.clientX - startX;
        const deltaY = moveEvent.clientY - startY;
        if (!hasDragged && Math.hypot(deltaX, deltaY) < dragThreshold) return;
        if (!hasDragged) {
          hasDragged = true;
          scroll.classList.add("is-panning");
        }
        scroll.scrollLeft = originLeft - deltaX;
        scroll.scrollTop = originTop - deltaY;
        syncCanvasViewportVisuals();
      };
      const end = function () {
        scroll.classList.remove("is-panning");
        try { scroll.releasePointerCapture?.(event.pointerId); } catch (error) {}
        syncCanvasViewportVisuals();
        scroll.removeEventListener("pointermove", move);
        scroll.removeEventListener("pointerup", end);
        scroll.removeEventListener("pointercancel", end);
      };
      scroll.addEventListener("pointermove", move);
      scroll.addEventListener("pointerup", end);
      scroll.addEventListener("pointercancel", end);
    });
    const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(updateCanvasConnectors) : null;
    world.querySelectorAll(".canvas-pro-node").forEach(function (node) {
      resizeObserver?.observe(node);
      const handle = node.querySelector(".canvas-pro-node-head");
      if (!handle) return;
      handle.addEventListener("pointerdown", function (event) {
        if (event.button !== 0 || event.target.closest("button, input, textarea, select")) return;
        if (state.canvasTool === "hand" || canvasSpacePressed) return;
        event.preventDefault();
        const zoom = state.zoom / 100;
        const startX = event.clientX;
        const startY = event.clientY;
        const originX = node.offsetLeft;
        const originY = node.offsetTop;
        const maxX = world.offsetWidth - node.offsetWidth - 24;
        const maxY = world.offsetHeight - node.offsetHeight - 24;
        let hasDragged = false;
        const dragThreshold = 5;
        try { handle.setPointerCapture?.(event.pointerId); } catch (error) {}

        const move = function (moveEvent) {
          const deltaX = moveEvent.clientX - startX;
          const deltaY = moveEvent.clientY - startY;
          if (!hasDragged && Math.hypot(deltaX, deltaY) < dragThreshold) return;
          if (!hasDragged) {
            hasDragged = true;
            node.classList.add("is-dragging");
          }
          const nextX = Math.max(20, Math.min(maxX, originX + deltaX / zoom));
          const nextY = Math.max(62, Math.min(maxY, originY + deltaY / zoom));
          node.style.left = nextX + "px";
          node.style.top = nextY + "px";
          updateCanvasConnectors();
        };
        const end = function () {
          node.classList.remove("is-dragging");
          if (hasDragged) state.canvasPositions[node.dataset.nodeId] = { x: parseFloat(node.style.left), y: parseFloat(node.style.top) };
          try { handle.releasePointerCapture?.(event.pointerId); } catch (error) {}
          handle.removeEventListener("pointermove", move);
          handle.removeEventListener("pointerup", end);
          handle.removeEventListener("pointercancel", end);
        };
        handle.addEventListener("pointermove", move);
        handle.addEventListener("pointerup", end);
        handle.addEventListener("pointercancel", end);
      });
    });
  }

  function renderHistory() {
    const filters = [["all","全部"],["suite","AI 全套"],["ecommerce","电商套图"],["canvas","AI 画布"],["clone","克隆大师"],["studio","自定义生图"],["toolbox","工具箱"]];
    const tasks = [
      { type: "suite", title: "轻食品牌主图与详情全案", status: "演示 · 待接入", time: "本地原型记录", image: DATA.gallery[0].image },
      { type: "studio", title: "北欧山野电影人像", status: "演示 · 已完成", time: "本地原型记录", image: DATA.gallery[5].image },
      { type: "clone", title: "雪山建筑立体贴纸", status: "演示 · 方案确认", time: "本地原型记录", image: DATA.gallery[3].image }
    ].filter(function (task) { return state.historyFilter === "all" || state.historyFilter === task.type; });
    const cards = tasks.length ? tasks.map(function (task) { return '<article class="task-card"><div class="task-thumb"><img src="' + task.image + '" alt="' + task.title + '"></div><div class="task-info"><h3>' + task.title + '</h3><div class="task-meta"><span><i class="status-dot ready"></i>' + task.status + '</span><span>' + task.time + '</span></div></div><div class="task-actions"><button class="btn btn-sm" type="button" data-action="prototype">查看</button><button class="btn btn-sm btn-primary" type="button" data-action="prototype">继续编辑</button></div></article>'; }).join("") : '<div class="panel empty-state">' + icon("clock") + '<div><strong>这个分类暂无演示记录</strong><p>连接线上任务接口后，会按真实状态展示内容。</p></div></div>';
    return '<div class="page-wrap">' + heading('<button class="btn" type="button" data-action="prototype">导出记录</button>') + '<div class="filter-chips">' + filters.map(function (item) { return '<button class="filter-chip' + (state.historyFilter === item[0] ? " active" : "") + '" type="button" data-history-filter="' + item[0] + '">' + item[1] + "</button>"; }).join("") + '</div><div class="history-layout"><aside class="panel history-summary"><p class="section-kicker">PROTOTYPE DATA</p><div class="summary-stat"><strong>3</strong><span>演示记录，不代表线上任务</span></div><div class="summary-stat"><strong>--</strong><span>真实任务总数待接口返回</span></div><div class="summary-stat"><strong>--</strong><span>积分消耗待接口返回</span></div></aside><section class="task-list">' + cards + '</section></div></div>';
  }

  function renderWallet() {
    return '<div class="page-wrap">' + heading() + '<div class="account-grid"><section class="account-hero"><div class="account-hero-copy"><span class="chip dark">账户积分</span><h2>--</h2><p>本地视觉稿不读取账户余额、充值套餐或消费明细。接入后所有真实数字从账户接口返回。</p><div class="section-actions"><button class="btn btn-primary" type="button" data-action="prototype">查看充值方案</button><button class="btn btn-ghost" type="button" data-route="redeem">兑换积分</button></div></div><div class="account-art"><img src="' + DATA.accountVisuals.wallet + '" alt="玻璃积分片与金属托盘"></div></section><section class="panel info-card"><span class="info-card-icon">' + icon("wallet") + '</span><h3>充值方案</h3><p>套餐、赠送积分和支付方式均由后台配置，不在原型里写死。</p><button class="btn" type="button" data-action="prototype">选择套餐</button></section><section class="panel info-card"><span class="info-card-icon">' + icon("clock") + '</span><h3>积分明细</h3><p>查看充值、生成、退款与兑换记录，并按时间筛选。</p><button class="btn" type="button" data-action="prototype">查看明细</button></section><section class="panel info-card"><span class="info-card-icon">' + icon("gift") + '</span><h3>邀请奖励</h3><p>邀请入口与奖励规则独立展示，避免与充值操作混在一起。</p><button class="btn" type="button" data-route="invite">前往邀请</button></section></div><section class="panel" style="margin-top:14px"><div class="panel-head"><div><h3>最近积分明细</h3><p>等待账户接口</p></div></div><div class="panel-body"><table class="ledger-table"><thead><tr><th>时间</th><th>类型</th><th>说明</th><th>积分变化</th></tr></thead><tbody><tr><td colspan="4" class="muted" style="text-align:center;padding:30px">尚未载入真实账户数据</td></tr></tbody></table></div></section></div>';
  }

  function renderInvite() {
    return '<div class="page-wrap">' + heading() + '<div class="account-grid"><section class="account-hero"><div class="account-hero-copy"><span class="chip dark">邀请计划</span><h2>把好工具，分享给做图的人</h2><p>邀请链接、奖励进度和规则由真实账户接口生成。本页只确定信息层级与交互位置。</p><div class="redeem-box"><input value="登录后生成专属邀请链接" readonly aria-label="邀请链接"><button class="btn btn-primary" type="button" data-action="prototype">复制链接</button></div></div><div class="account-art"><img src="' + DATA.accountVisuals.invite + '" alt="创作邀请连接装置"></div></section><section class="panel info-card"><span class="info-card-icon">' + icon("link") + '</span><h3>1. 分享链接</h3><p>复制专属链接，或生成适合社交平台的邀请海报。</p></section><section class="panel info-card"><span class="info-card-icon">' + icon("gift") + '</span><h3>2. 好友完成条件</h3><p>具体条件由运营规则配置，并在这里清晰说明。</p></section><section class="panel info-card"><span class="info-card-icon">' + icon("wallet") + '</span><h3>3. 奖励到账</h3><p>到账状态与明细同步进入钱包，避免重复统计。</p></section></div></div>';
  }

  function renderRedeem() {
    return '<div class="page-wrap">' + heading() + '<div class="account-grid"><section class="account-hero"><div class="account-hero-copy"><span class="chip dark">兑换码</span><h2>兑换权益</h2><p>输入有效兑换码后，系统会返回权益内容、有效期和到账状态。原型不会发送兑换请求。</p><div class="redeem-box"><input id="redeemInput" placeholder="输入兑换码" autocomplete="off"><button class="btn btn-primary" type="button" data-action="prototype">立即兑换</button></div></div><div class="account-art"><img src="' + DATA.accountVisuals.redeem + '" alt="权益兑换通行券"></div></section><section class="panel info-card"><span class="info-card-icon">' + icon("ticket") + '</span><h3>兑换说明</h3><p>每个兑换码的适用账户、次数与有效期以活动规则为准。</p></section><section class="panel info-card"><span class="info-card-icon">' + icon("check") + '</span><h3>到账状态</h3><p>兑换成功后在钱包和兑换记录中同时展示。</p></section><section class="panel info-card"><span class="info-card-icon">' + icon("clock") + '</span><h3>兑换记录</h3><p>等待线上接口读取；本地原型不制造历史数据。</p></section></div></div>';
  }

  function settingsRouteCard(route, iconName, title, description, meta) {
    return '<button class="settings-action-card" type="button" data-route="' + route + '"><span class="settings-row-icon">' + icon(iconName) + '</span><span><strong>' + title + '</strong><small>' + description + '</small></span><em>' + meta + '</em>' + icon("chevron") + '</button>';
  }

  function settingsContent() {
    const avatar = DATA.accountVisuals.avatar;
    if (state.settingsSection === "billing") {
      return '<section class="panel settings-detail"><div class="panel-head"><div><h3>充值与钱包</h3><p>与原站的充值、钱包和兑换入口保持同一层级</p></div><span class="chip accent">账户积分</span></div><div class="panel-body"><div class="settings-balance-band"><div><small>当前积分</small><strong>--</strong><p>接入正式账户接口后动态显示余额与明细，本地演示不放入真实数值。</p></div><button class="btn btn-primary" type="button" data-route="wallet">进入充值与钱包' + icon("arrow") + '</button></div><div class="settings-action-grid">' + settingsRouteCard("wallet", "wallet", "充值积分", "查看套餐、到账状态与积分明细", "原站入口") + settingsRouteCard("wallet", "clock", "钱包记录", "集中查看充值、生成与退款记录", "账户明细") + settingsRouteCard("redeem", "ticket", "兑换中心", "使用兑换码领取积分或其他权益", "独立入口") + '</div></div></section>';
    }
    if (state.settingsSection === "rewards") {
      return '<section class="panel settings-detail"><div class="panel-head"><div><h3>邀请与兑换</h3><p>沿用原站账户区的“邀请有奖”和“兑换中心”</p></div><span class="chip">账户权益</span></div><div class="panel-body"><div class="settings-action-grid">' + settingsRouteCard("invite", "gift", "邀请有奖", "获取专属邀请链接并查看奖励规则", "分享入口") + settingsRouteCard("redeem", "ticket", "兑换中心", "输入兑换码并查看权益到账状态", "权益入口") + settingsRouteCard("wallet", "wallet", "奖励明细", "邀请与兑换到账后统一进入钱包", "统一记录") + '</div><div class="settings-source-note"><strong>信息结构说明</strong><p>原站将邀请、兑换和钱包作为独立账户功能，因此这里不把它们塞进通用偏好设置，而是提供稳定的正式入口。</p></div></div></section>';
    }
    if (state.settingsSection === "access") {
      return '<section class="panel settings-detail"><div class="panel-head"><div><h3>登录与权限</h3><p>保留后台与退出操作位置，不读取或展示真实账号身份</p></div><span class="chip">本地预览</span></div><div class="settings-list"><div class="settings-row"><span class="settings-row-icon">' + icon("user") + '</span><div><strong>图匠创作者</strong><p>示例账号 · 演示状态</p></div><span class="settings-static-tag">示例身份</span></div><div class="settings-row"><span class="settings-row-icon">' + icon("sliders") + '</span><div><strong>后台管理</strong><p>进入用户、任务、模型、内容与系统配置。</p></div><button class="btn" type="button" data-route="admin">进入后台</button></div><div class="settings-row danger-row"><span class="settings-row-icon">' + icon("back") + '</span><div><strong>退出登录</strong><p>正式环境中结束当前登录会话；本地预览不会清除真实状态。</p></div><button class="btn" type="button" data-action="logout">退出登录</button></div></div></section>';
    }
    return '<section class="panel settings-detail"><div class="panel-head"><div><h3>账户概览</h3><p>使用虚构示例身份展示账号、积分与常用账户入口</p></div><span class="chip">示例用户</span></div><div class="panel-body"><div class="settings-profile"><img class="settings-avatar" src="' + avatar + '" alt="二次元示例用户头像"><div><strong>图匠创作者</strong><p>虚构演示身份 · 未读取真实账号</p></div><button class="btn" type="button" data-route="admin">后台管理</button></div><div class="settings-overview-grid"><div class="settings-overview-card"><small>显示名称</small><strong>图匠创作者</strong><span>示例资料</span></div><div class="settings-overview-card"><small>当前积分</small><strong>--</strong><span>接口接入后显示</span></div><div class="settings-overview-card"><small>账户角色</small><strong>示例用户</strong><span>非真实身份</span></div><div class="settings-overview-card"><small>登录状态</small><strong>演示状态</strong><span>不读取会话</span></div></div><div class="settings-action-grid compact">' + settingsRouteCard("wallet", "wallet", "充值与钱包", "积分余额、套餐与明细", "打开") + settingsRouteCard("invite", "gift", "邀请有奖", "邀请链接与奖励进度", "打开") + settingsRouteCard("redeem", "ticket", "兑换中心", "兑换码与到账记录", "打开") + '</div></div></section>';
  }

  function renderSettings() {
    const sections = [["overview", "账户概览", "user"], ["billing", "充值与钱包", "wallet"], ["rewards", "邀请与兑换", "gift"], ["access", "登录与权限", "check"]];
    const index = sections.map(function (item) {
      return '<button class="settings-section-tab' + (state.settingsSection === item[0] ? ' active' : '') + '" type="button" data-settings-section="' + item[0] + '"><span>' + icon(item[2]) + '</span><b>' + item[1] + '</b><i>›</i></button>';
    }).join("");
    return '<div class="page-wrap settings-page">' + heading('<button class="btn" type="button" data-route="home">返回工作台</button>') + '<div class="user-settings-layout"><aside class="panel settings-index"><div class="settings-index-head"><img class="settings-avatar small" src="' + DATA.accountVisuals.avatar + '" alt=""><div><strong>图匠创作者</strong><small>示例账号</small></div></div><nav aria-label="设置分类">' + index + '</nav><p>账户、积分与权益入口按原站导航整理；主题显示独立放在主页右上角。</p></aside><div class="settings-content">' + settingsContent() + '</div></div></div>';
  }

  function adminEmptyTable(headers, note) {
    return '<div class="admin-table-wrap"><table class="admin-table"><thead><tr>' + headers.map(function (item) { return '<th>' + item + '</th>'; }).join("") + '</tr></thead><tbody><tr><td class="empty-row" colspan="' + headers.length + '">' + (note || "等待管理员接口返回数据") + '</td></tr></tbody></table></div>';
  }

  function adminListPage(title, subtitle, headers) {
    return '<section class="panel"><div class="panel-head"><div><h3>' + title + '</h3><p>' + subtitle + '</p></div><button class="btn btn-sm" type="button" data-action="prototype">刷新</button></div><div class="panel-body"><div class="admin-filter"><label>状态<select class="select"><option>全部状态</option><option>启用 / 成功</option><option>停用 / 失败</option></select></label><label>搜索<input class="input" placeholder="关键词 / 编号 / 邮箱"></label><label>时间范围<select class="select"><option>最近 7 天</option><option>最近 30 天</option><option>全部时间</option></select></label><label>每页<select class="select"><option>20 条</option><option>50 条</option><option>100 条</option></select></label></div>' + adminEmptyTable(headers) + '</div></section>';
  }

  function adminContent() {
    if (state.adminTab === "dashboard") {
      return '<div class="admin-metrics"><section class="panel metric-card"><small>用户总数</small><strong>--</strong><span>等待后台统计</span></section><section class="panel metric-card"><small>运行中任务</small><strong>--</strong><span>等待任务接口</span></section><section class="panel metric-card"><small>今日 AI 调用</small><strong>--</strong><span>等待日志接口</span></section><section class="panel metric-card"><small>今日积分消耗</small><strong>--</strong><span>等待计费接口</span></section></div><section class="panel"><div class="panel-head"><div><h3>最近 AI 调用</h3><p>只展示关键摘要，完整请求与错误进入调用日志</p></div><button class="btn btn-sm" type="button" data-admin-tab="logs">查看全部</button></div>' + adminEmptyTable(["时间", "用途", "模型", "状态", "耗时", "用户", "任务号"]) + '</section>';
    }
    const tablePages = {
      users: ["用户管理", "筛选角色、状态并处理积分与账户状态", ["ID", "邮箱", "用户名", "角色", "状态", "积分", "注册 IP", "注册时间", "操作"]],
      rebates: ["返利记录", "核对邀请发生账户、奖励账户和关联业务", ["发生账户", "奖励账户", "奖励类型", "奖励积分", "关联业务", "奖励后余额", "发生时间"]],
      tasks: ["生图任务", "查看任务进度、失败摘要，并处理取消或重试", ["任务号", "产品", "用户", "状态", "进度", "张数", "积分", "错误摘要", "创建时间", "操作"]],
      orders: ["充值订单", "按订单号、用户、套餐与支付状态检索", ["订单号", "用户", "套餐", "金额", "积分", "状态", "创建时间", "操作"]],
      redeem: ["兑换码管理", "创建、批量管理并追踪兑换状态", ["选择", "ID", "兑换码", "积分", "状态", "使用用户", "过期时间", "操作"]],
      logs: ["调用日志", "排查模型请求、响应、耗时和错误摘要", ["时间", "用途", "接口配置", "模型", "状态", "耗时", "用户", "任务号", "操作"]]
    };
    if (tablePages[state.adminTab]) return adminListPage.apply(null, tablePages[state.adminTab]);

    if (state.adminTab === "api") {
      return '<div class="admin-config-grid"><section class="panel config-card"><div class="config-card-head"><div><h3>新建 AI 调用配置</h3><p>同一 API Key 可分别启用对话与 Images 能力。</p></div><span class="chip accent">OpenAI 兼容</span></div><div class="admin-form-grid"><label>配置名称<input class="input" value="OpenAI API"></label><label>Base URL<input class="input" placeholder="https://api.example.com/v1"></label><label class="full">API Key<input class="input" type="password" placeholder="连接后台后安全写入"></label><label>对话模型<input class="input" placeholder="模型名称"></label><label>图像模型<input class="input" placeholder="模型名称"></label></div><div class="settings-footer"><button class="btn btn-primary" type="button" data-action="prototype">保存配置</button></div></section><section class="panel config-card"><div class="config-card-head"><div><h3>已配置接口</h3><p>启停、测试连接、排序和费用都在这里管理。</p></div></div><div class="empty-state">' + icon("link") + '<div><strong>尚未读取后台配置</strong><p>真实密钥不会出现在本地 UI 文件中。</p></div></div></section></div>';
    }
    if (state.adminTab === "video") {
      return '<section class="panel"><div class="panel-head"><div><h3>AI 视频配置</h3><p>维护 OpenAI 兼容视频模型、业务场景、时长价格与内置提示词</p></div><button class="btn btn-primary btn-sm" type="button" data-action="prototype">保存视频配置</button></div><div class="panel-body"><div class="admin-form-grid"><label>展示名称<input class="input" placeholder="例如：带货视频模型"></label><label>上游模型名称<input class="input" placeholder="model-name"></label><label class="full">Base URL<input class="input" placeholder="https://api.example.com/v1"></label><label class="full">API Key<input class="input" type="password" placeholder="后台加密保存"></label><label>支持业务<select class="select"><option>带货视频 + 一键克隆</option><option>仅带货视频</option><option>仅克隆</option></select></label><label>默认时长<select class="select"><option>4 秒</option><option>8 秒</option><option>12 秒</option></select></label><label class="full">系统提示词<textarea class="textarea" placeholder="维护视频脚本或克隆分析的系统约束"></textarea></label></div><div class="admin-note" style="margin-top:14px">配置未验证并启用前，前台视频页保持“暂未开放”，不会向用户提供不可用的生成按钮。</div></div></section>';
    }
    if (state.adminTab === "prompts") {
      return '<section class="panel"><div class="panel-head"><div><h3>提示词管理</h3><p>按编码、类型、语言与版本维护业务提示词</p></div><button class="btn btn-primary btn-sm" type="button" data-action="prototype">保存提示词</button></div><div class="panel-body"><div class="admin-form-grid"><label>编码<input class="input" value="ECOMMERCE_IMAGE_PROMPT_ZH"></label><label>名称<input class="input" value="电商营销图片生成提示词"></label><label>类型<select class="select"><option>IMAGE</option><option>COPY</option><option>TOOLBOX</option></select></label><label>语言<select class="select"><option>zh-CN</option><option>en-US</option></select></label><label class="full">提示词内容<textarea class="textarea" placeholder="支持 {{productName}} 等变量"></textarea></label></div><div style="margin-top:16px">' + adminEmptyTable(["编码", "名称", "类型", "语言", "版本", "状态", "更新时间", "操作"], "尚未载入提示词配置") + '</div></div></section>';
    }
    if (state.adminTab === "ecommerceTemplates") {
      return '<div class="admin-config-grid"><section class="panel config-card"><div class="config-card-head"><div><h3>电商视觉模板</h3><p>配置模板名称、用途、画面比例与视觉指令。</p></div><span class="chip accent">模板单图</span></div><div class="admin-form-grid"><label>模板名称<input class="input" placeholder="首屏卖点主图"></label><label>图片用途<select class="select"><option>首屏主图</option><option>卖点说明</option><option>使用场景</option></select></label><label>画面比例<select class="select"><option>1 : 1</option><option>3 : 4</option><option>智能</option></select></label><label>状态<select class="select"><option>启用</option><option>停用</option></select></label><label class="full">视觉指令<textarea class="textarea"></textarea></label></div><div class="settings-footer"><button class="btn btn-primary" type="button" data-action="prototype">保存模板</button></div></section><section class="panel config-card"><div class="empty-state">' + icon("layers") + '<div><strong>模板列表等待接口</strong><p>保存后可在前台“模板单图”路径中选择。</p></div></div></section></div>';
    }
    if (state.adminTab === "promptGallery") {
      return '<section class="panel"><div class="panel-head"><div><h3>提示词广场导入</h3><p>导入前按指纹与相似度查重，图片转存到项目 OSS / CDN</p></div><button class="btn btn-sm" type="button" data-action="prototype">刷新状态</button></div><div class="panel-body"><div class="admin-form-grid"><label>导入来源<select class="select"><option>原提示词广场</option><option>GitHub 开源提示词</option><option>Infinite Canvas 提示词库</option></select></label><label>起始页<input class="input" type="number" value="1"></label><label>每页数量<select class="select"><option>24 条</option><option>36 条</option><option>48 条</option></select></label><label>导入页数<input class="input" type="number" value="1"></label><label>图片处理<select class="select"><option>下载并上传 OSS</option><option>仅导入文本</option></select></label></div><div class="settings-footer"><button class="btn btn-primary" type="button" data-action="prototype">开始导入</button><button class="btn" type="button" data-route="home" data-scroll-target="gallery">查看前台</button></div><div class="admin-note" style="margin-top:14px">当前导入状态与总量显示为 --，连接管理接口后再填充真实数据。</div></div></section>';
    }
    if (state.adminTab === "toolboxPrompts") {
      const tools = DATA.toolGroups[0].items.slice(0, 4).map(function (tool) { return '<section class="panel config-card"><div class="config-card-head"><div><h3>' + tool.label + '</h3><p>系统提示词 · ' + tool.id + '</p></div><span class="chip">AI 工具</span></div><textarea class="textarea" placeholder="支持 {{count}}、{{toolName}} 等变量"></textarea></section>'; }).join("");
      return '<div class="section-actions" style="justify-content:flex-end;margin-bottom:10px"><button class="btn btn-primary" type="button" data-action="prototype">保存全部</button></div><div class="admin-config-grid">' + tools + '</div>';
    }
    return '<section class="panel"><div class="panel-head"><div><h3>系统配置</h3><p>计费、邮箱验证码、客服、邀请奖励、首页弹窗与注册安全</p></div><button class="btn btn-primary btn-sm" type="button" data-action="prototype">保存当前分组</button></div><div class="panel-body"><div class="admin-config-grid"><section class="panel config-card"><div class="config-card-head"><div><h3>计费与充值</h3><p>每张图片积分、注册送积分与支付宝套餐。</p></div></div><div class="admin-form-grid"><label>每张图片积分<input class="input" type="number" placeholder="由后台返回"></label><label>注册送积分<input class="input" type="number" placeholder="0"></label></div></section><section class="panel config-card"><div class="config-card-head"><div><h3>邮箱验证码</h3><p>SMTP 服务器、端口、授权码和发件人。</p></div></div><div class="admin-form-grid"><label>SMTP 服务器<input class="input"></label><label>端口<input class="input" type="number" placeholder="465"></label></div></section><section class="panel config-card"><div class="config-card-head"><div><h3>客服弹窗</h3><p>二维码地址、标题与用户联系说明。</p></div></div><div class="admin-form-grid"><label class="full">二维码地址<input class="input" placeholder="https://..."></label><label class="full">说明<textarea class="textarea"></textarea></label></div></section><section class="panel config-card"><div class="config-card-head"><div><h3>邀请奖励</h3><p>注册奖励积分与充值返利比例。</p></div></div><div class="admin-form-grid"><label>注册奖励<input class="input" type="number" placeholder="0"></label><label>充值返利 %<input class="input" type="number" placeholder="0"></label></div></section></div></div></section>';
  }

  function renderAdmin() {
    const tabs = DATA.adminTabs.map(function (tab) {
      return '<button class="admin-tab' + (state.adminTab === tab[0] ? " active" : "") + '" type="button" data-admin-tab="' + tab[0] + '">' + icon(tab[2]) + '<span>' + tab[1] + '</span></button>';
    }).join("");
    return '<div class="page-wrap">' + heading('<button class="btn" type="button" data-route="home">返回前台</button><button class="btn btn-dark" type="button" data-action="prototype">管理员操作记录</button>') + '<div class="admin-layout"><aside class="panel admin-tabs"><div class="admin-tabs-head"><strong>ADMIN CONSOLE</strong><small>14 个原站管理栏目</small></div>' + tabs + '</aside><section class="admin-content">' + adminContent() + '</section></div></div>';
  }

  function renderPage() {
    captureCanvasViewport();
    if (!validRoute(state.route)) state.route = "home";
    const meta = DATA.pages[state.route];
    body.classList.toggle("is-canvas-route", state.route === "canvas");
    pageTitle.textContent = meta.title;
    breadcrumbCurrent.textContent = meta.title;
    document.title = "图匠AI · " + meta.title + " · v36.0";
    renderNav();
    const renderers = {
      home: renderHome,
      suite: renderSuite,
      ecommerce: renderEcommerce,
      clone: renderClone,
      studio: renderStudio,
      prompts: renderPrompts,
      toolbox: renderToolbox,
      video: renderVideo,
      canvas: renderCanvas,
      history: renderHistory,
      wallet: renderWallet,
      invite: renderInvite,
      redeem: renderRedeem,
      settings: renderSettings,
      admin: renderAdmin
    };
    pageStage.innerHTML = renderers[state.route]();
    pageStage.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
    alignSuiteRail();
    injectGlobalIcons();
    applyPromptFilter();
    if (state.route === "canvas") initCanvasPro();
  }

  function alignSuiteRail() {
    if (state.route !== "suite") return;
    const rail = pageStage.querySelector(".suite-rail");
    const active = pageStage.querySelector(".suite-rail-item.is-active");
    if (!rail || !active || rail.scrollWidth <= rail.clientWidth) return;
    const centered = active.offsetLeft + active.offsetWidth / 2 - rail.clientWidth / 2;
    const maxScroll = rail.scrollWidth - rail.clientWidth;
    rail.scrollLeft = Math.max(0, Math.min(centered, maxScroll));
  }

  function routeTo(route, scrollTarget) {
    route = normalizeRoute(route);
    if (!validRoute(route)) return;
    if (isEmbedded) {
      window.parent.postMessage({ type: "tujiang-route", route: route }, "*");
      if (route === "home") return;
    }
    state.route = route;
    if (location.hash !== "#" + route) history.pushState(null, "", "#" + route);
    renderPage();
    closeMobileNav();
    if (scrollTarget === "gallery") window.setTimeout(scrollToMergedGallery, 30);
  }

  function scrollToMergedGallery() {
    const target = document.getElementById("mergedGallery");
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }

  function injectGlobalIcons() {
    document.querySelectorAll("[data-icon]").forEach(function (node) {
      if (!node.querySelector("svg")) node.innerHTML = icon(node.dataset.icon);
    });
    const collapse = document.getElementById("sidebarCollapse");
    const mobile = document.getElementById("mobileMenu");
    const close = document.querySelector(".modal-close");
    if (collapse) collapse.innerHTML = icon(appShell.classList.contains("sidebar-mini") ? "chevron" : "panel");
    if (mobile) mobile.innerHTML = icon("menu");
    if (close) close.innerHTML = icon("close");
  }

  function applyTheme(theme) {
    const labels = { orange: "暖橙", coral: "珊瑚红", green: "松针绿", blue: "雾霾蓝", violet: "鸢尾紫" };
    state.theme = labels[theme] ? theme : "orange";
    html.dataset.theme = state.theme;
    localStorage.setItem("tujiang-full-theme", state.theme);
    const label = document.querySelector(".theme-label");
    if (label) label.textContent = labels[state.theme];
  }

  function applyAppearance(appearance) {
    state.appearance = appearance === "night" ? "night" : "day";
    html.dataset.appearance = state.appearance;
    localStorage.setItem("tujiang-full-appearance", state.appearance);
  }

  function showToast(title, message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = '<i></i><div><strong>' + escapeHTML(title) + '</strong><span>' + escapeHTML(message) + "</span></div>";
    toastStack.appendChild(toast);
    window.setTimeout(function () { toast.remove(); }, 3600);
  }

  function openPrompt(index) {
    const item = DATA.gallery[index];
    if (!item) return;
    modalContent.innerHTML = '<img class="modal-image" src="' + item.image + '" alt="' + item.title + '"><div class="modal-content-pad"><span class="chip accent">' + item.model + '</span><h2 id="modalTitle">' + item.title + '</h2><p>' + item.prompt + '</p><div class="section-actions"><button class="btn" type="button" data-copy-prompt="' + index + '">复制提示词</button><button class="btn btn-primary" type="button" data-use-prompt="' + index + '">应用同款' + icon("arrow") + "</button></div></div>";
    modalLayer.hidden = false;
    injectGlobalIcons();
  }

  function closeModal() { modalLayer.hidden = true; }
  function openAccountMenu() {
    modalContent.innerHTML = '<div class="account-menu-head"><img class="account-avatar" src="' + DATA.accountVisuals.avatar + '" alt=""><div><h2 id="modalTitle">图匠创作者</h2><p>示例账号 · 积分 --</p></div></div><div class="account-menu-list"><button class="account-menu-item" type="button" data-route="settings">' + icon("user") + '<span><strong>账户设置</strong><small>账户概览、积分、权益与登录权限</small></span>' + icon("chevron") + '</button><button class="account-menu-item" type="button" data-route="admin">' + icon("sliders") + '<span><strong>进入后台管理</strong><small>用户、任务、模型、内容与系统配置</small></span>' + icon("chevron") + '</button><button class="account-menu-item" type="button" data-open-support>' + icon("user") + '<span><strong>联系客服</strong><small>充值、积分到账与生成问题</small></span>' + icon("chevron") + '</button><button class="account-menu-item" type="button" data-action="logout">' + icon("back") + '<span><strong>退出登录</strong><small>本地预览不会清除真实登录状态</small></span>' + icon("chevron") + '</button></div>';
    modalLayer.hidden = false;
    injectGlobalIcons();
  }
  function openSupport() {
    modalContent.innerHTML = '<div class="modal-content-pad"><h2 id="modalTitle">联系客服</h2><p>联系时请提供登录邮箱、充值订单号或任务编号，便于快速定位。</p><div class="support-box-ui"><div class="support-qr-placeholder">后台配置客服二维码后<br>显示在这里</div><div><h3>人工支持</h3><p class="muted" style="line-height:1.8">当前本地稿没有读取线上客服配置，也不会伪造二维码。接入后将显示管理员配置的标题、说明和二维码图片。</p><button class="btn" type="button" data-action="close-modal">我知道了</button></div></div></div>';
    modalLayer.hidden = false;
    injectGlobalIcons();
  }
  function openCommand() {
    renderCommandResults("");
    commandLayer.hidden = false;
    window.setTimeout(function () { commandInput.focus(); }, 30);
  }
  function closeCommand() { commandLayer.hidden = true; commandInput.value = ""; }
  function renderCommandResults(query) {
    const flat = DATA.navGroups.reduce(function (acc, group) {
      return acc.concat(group.items.map(function (item) { return Object.assign({ group: group.title }, item); }));
    }, []);
    const q = String(query || "").trim().toLowerCase();
    const items = flat.filter(function (item) { return !q || (item.label + item.group).toLowerCase().includes(q); });
    commandResults.innerHTML = items.length ? items.map(function (item) {
      return '<button class="command-result" type="button" data-route="' + item.id + '"><span class="quick-icon">' + icon(item.icon) + '</span><span class="quick-copy"><strong>' + item.label + '</strong><small>' + item.group + "</small></span></button>";
    }).join("") : '<div class="empty-state" style="min-height:130px">' + icon("search") + '<div><strong>没有匹配功能</strong><p>试试“画布”“套图”或“钱包”。</p></div></div>';
  }

  function applyPromptFilter() {
    if (state.route !== "prompts" && state.route !== "home") return;
    const merged = state.route === "home";
    const queryNode = document.getElementById(merged ? "homePromptSearch" : "promptSearch");
    const q = (queryNode ? queryNode.value : "").trim().toLowerCase();
    let visible = 0;
    document.querySelectorAll(merged ? "[data-gallery-card]" : "[data-prompt-card]").forEach(function (card) {
      const categoryMap = {
        "电商主图": ["商品视觉", "美食摄影", "微缩场景"],
        "人像": ["人像", "旅行人像", "电影感"],
        "杂志感": ["角色设定", "时尚场景", "电影感"],
        "美食": ["美食摄影", "微缩场景"],
        "场景合成": ["商品视觉", "微缩场景", "插画", "角色设定"]
      };
      const mappedTags = categoryMap[state.promptTag] || [state.promptTag];
      const tagMatch = state.promptTag === "全部" || mappedTags.some(function (tag) { return card.dataset.tag.includes(tag); });
      const queryMatch = !q || card.dataset.search.toLowerCase().includes(q);
      card.hidden = !(tagMatch && queryMatch);
      if (!card.hidden) visible += 1;
    });
    const empty = document.getElementById(merged ? "homeGalleryEmpty" : "promptEmpty");
    if (empty) empty.hidden = visible > 0;
  }

  function closeMobileNav() { body.classList.remove("mobile-nav-open"); }

  function handleSegment(segment, value) {
    const map = { ecommerceMode: "ecommerceMode", cloneMode: "cloneMode", studioMode: "studioMode", videoTab: "videoTab" };
    if (map[segment]) {
      state[map[segment]] = value;
      if (segment === "ecommerceMode" && value === "single" && !ECOMMERCE_SLOTS.slice(0, 4).some(function (slot) { return slot.id === state.ecommerceSlot; })) state.ecommerceSlot = "hero";
      renderPage();
      return;
    }
    document.querySelectorAll('[data-segment="' + segment + '"] button').forEach(function (button) { button.classList.toggle("active", button.dataset.segmentValue === value); });
  }

  function ecommerceCurrentPreset() {
    return ECOMMERCE_PRESETS.find(function (preset) { return preset.id === state.ecommercePreset; }) || ECOMMERCE_PRESETS[0];
  }

  function ecommerceCurrentSlot() {
    return ECOMMERCE_SLOTS.find(function (slot) { return slot.id === state.ecommerceSlot; }) || ECOMMERCE_SLOTS[0];
  }

  function updateEcommercePlanSummary() {
    const platform = ECOMMERCE_PLATFORMS.find(function (item) { return item.id === state.ecommercePlatform; }) || ECOMMERCE_PLATFORMS[0];
    const category = ECOMMERCE_CATEGORIES.find(function (item) { return item.id === state.ecommerceCategory; }) || ECOMMERCE_CATEGORIES[0];
    const preset = ecommerceCurrentPreset();
    const summary = document.getElementById("ecommercePlanSummary");
    const previewPreset = document.getElementById("ecommercePreviewPreset");
    if (summary) summary.textContent = platform.label + " · " + category.label + " · " + preset.name;
    if (previewPreset) previewPreset.textContent = preset.name + " · " + category.label;
  }

  function selectEcommercePreset(presetId) {
    const preset = ECOMMERCE_PRESETS.find(function (item) { return item.id === presetId; });
    if (!preset) return;
    state.ecommercePreset = preset.id;
    document.querySelectorAll("[data-ecommerce-preset]").forEach(function (button) {
      const active = button.dataset.ecommercePreset === preset.id;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    const stage = document.getElementById("ecommercePreviewStage");
    const image = document.getElementById("ecommercePreviewImage");
    if (stage) {
      stage.classList.remove("is-refreshing");
      void stage.offsetWidth;
      stage.classList.add("is-refreshing");
      stage.dataset.tone = preset.tone;
    }
    if (image) {
      image.src = preset.image;
      image.alt = preset.name + "电商套图预览";
    }
    updateEcommercePlanSummary();
    window.setTimeout(function () { stage?.classList.remove("is-refreshing"); }, 460);
  }

  function filterEcommercePresets(tab) {
    state.ecommercePresetTab = tab;
    document.querySelectorAll("[data-ecommerce-preset-tab]").forEach(function (button) {
      button.classList.toggle("is-active", button.dataset.ecommercePresetTab === tab);
    });
    document.querySelectorAll("[data-ecommerce-preset]").forEach(function (card) {
      const groups = card.dataset.presetGroups || "";
      card.hidden = tab === "recommended" ? !groups.includes("recommended") : !groups.includes(tab);
    });
  }

  document.addEventListener("click", function (event) {
    const route = event.target.closest("[data-route]");
    if (route) { routeTo(route.dataset.route, route.dataset.scrollTarget); closeCommand(); closeModal(); return; }

    const scrollTarget = event.target.closest("[data-scroll-target]");
    if (scrollTarget) { if (scrollTarget.dataset.scrollTarget === "gallery") scrollToMergedGallery(); return; }

    const action = event.target.closest("[data-action]");
    if (action) {
      const name = action.dataset.action;
      if (name === "theme-menu") themeMenu.hidden = !themeMenu.hidden;
      else if (name === "open-search" || name === "open-shortcuts") openCommand();
      else if (name === "close-command") closeCommand();
      else if (name === "close-modal") closeModal();
      else if (name === "prototype") showToast("界面已响应", "这是本地全功能 UI 原型，不会调用生成、提交、充值或兑换接口。");
      else if (name === "workspace-menu") showToast("工作空间", "后续可在这里切换品牌空间与团队权限。");
      else if (name === "account-menu") openAccountMenu();
      else if (name === "notifications") showToast("通知", "任务完成、积分变化与系统消息会集中显示在这里。");
      else if (name === "logout") showToast("退出登录需要账户服务", "本地预览不会清除浏览器中的真实登录状态。");
      return;
    }

    const theme = event.target.closest("[data-theme-value]");
    if (theme) {
      applyTheme(theme.dataset.themeValue);
      window.parent.postMessage({ type: "tujiang-global-theme-request", accent: state.theme }, "*");
      themeMenu.hidden = true;
      showToast("主题已切换", "首页、快速创作与功能页将使用同一主题色。");
      return;
    }

    const step = event.target.closest("[data-suite-step]");
    if (step) { state.suiteStep = Number(step.dataset.suiteStep); renderPage(); return; }
    if (event.target.closest("[data-suite-back]")) { state.suiteStep = Math.max(1, state.suiteStep - 1); renderPage(); return; }
    if (event.target.closest("[data-suite-next]")) {
      if (state.suiteStep < 5) { state.suiteStep += 1; renderPage(); }
      else showToast("已完成 UI 确认", "真实提交被安全停在接口调用前；当前不会消耗积分。");
      return;
    }

    const ecommercePlatform = event.target.closest("[data-ecommerce-platform]");
    if (ecommercePlatform) {
      state.ecommercePlatform = ecommercePlatform.dataset.ecommercePlatform;
      document.querySelectorAll("[data-ecommerce-platform]").forEach(function (button) {
        const active = button === ecommercePlatform;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      updateEcommercePlanSummary();
      return;
    }
    const ecommerceCategory = event.target.closest("[data-ecommerce-category]");
    if (ecommerceCategory) {
      state.ecommerceCategory = ecommerceCategory.dataset.ecommerceCategory;
      document.querySelectorAll("[data-ecommerce-category]").forEach(function (button) {
        const active = button === ecommerceCategory;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      updateEcommercePlanSummary();
      return;
    }
    const ecommercePresetTab = event.target.closest("[data-ecommerce-preset-tab]");
    if (ecommercePresetTab) { filterEcommercePresets(ecommercePresetTab.dataset.ecommercePresetTab); return; }
    const ecommercePreset = event.target.closest("[data-ecommerce-preset]");
    if (ecommercePreset) { selectEcommercePreset(ecommercePreset.dataset.ecommercePreset); return; }
    const ecommerceSlot = event.target.closest("[data-ecommerce-slot]");
    if (ecommerceSlot) {
      state.ecommerceSlot = ecommerceSlot.dataset.ecommerceSlot;
      const slot = ecommerceCurrentSlot();
      document.querySelectorAll("[data-ecommerce-slot]").forEach(function (button) {
        const active = button === ecommerceSlot;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      const title = document.getElementById("ecommercePreviewSlot");
      const note = document.getElementById("ecommercePreviewNote");
      const status = document.getElementById("ecommerceSlotStatus");
      if (title) title.textContent = "暮光修护精华 · " + slot.label;
      if (note) note.textContent = slot.note + "，保持包装比例与商品文字准确。";
      if (status) status.textContent = "正在预览：" + slot.label;
      document.getElementById("ecommercePreviewStage")?.classList.add("is-slot-switching");
      window.setTimeout(function () { document.getElementById("ecommercePreviewStage")?.classList.remove("is-slot-switching"); }, 420);
      return;
    }
    const ecommerceLock = event.target.closest("[data-ecommerce-lock]");
    if (ecommerceLock) {
      const active = ecommerceLock.classList.toggle("is-active");
      ecommerceLock.setAttribute("aria-pressed", String(active));
      const activeLocks = Array.from(document.querySelectorAll("[data-ecommerce-lock].is-active")).map(function (button) { return button.textContent.trim(); });
      const contract = document.querySelector(".ecommerce-preview-contract span");
      if (contract) contract.textContent = activeLocks.length ? activeLocks.join("、") + "保持锁定" : "当前允许 AI 重构全部画面元素";
      return;
    }
    const ecommerceZoom = event.target.closest("[data-ecommerce-zoom]");
    if (ecommerceZoom) {
      state.ecommerceZoom = Math.max(80, Math.min(150, state.ecommerceZoom + Number(ecommerceZoom.dataset.ecommerceZoom)));
      document.getElementById("ecommercePreviewStage")?.style.setProperty("--ecommerce-zoom", (state.ecommerceZoom / 100).toFixed(2));
      const value = document.getElementById("ecommerceZoomValue");
      if (value) value.textContent = state.ecommerceZoom + "%";
      return;
    }
    if (event.target.closest("[data-ecommerce-fit]")) {
      state.ecommerceZoom = 100;
      document.getElementById("ecommercePreviewStage")?.style.setProperty("--ecommerce-zoom", "1");
      const value = document.getElementById("ecommerceZoomValue");
      if (value) value.textContent = "100%";
      return;
    }
    if (event.target.closest("[data-ecommerce-save]")) {
      showToast("电商套图方案已保存", "商品资料、平台、专业预设与套图结构已保存在本地原型中。");
      return;
    }
    if (event.target.closest("[data-ecommerce-send-canvas]")) {
      const preset = ecommerceCurrentPreset();
      const slot = ecommerceCurrentSlot();
      window.TuJiangCanvasBasket?.add({ id: "ecommerce-" + preset.id + "-" + slot.id, title: "暮光修护精华 · " + slot.label, type: "电商套图", model: "专业预设 · " + preset.name, src: preset.image, alt: slot.label + "电商画面", category: state.ecommerceCategory });
      showToast("已加入 AI 画布", "当前套图画面会作为参考节点进入自由精修流程。");
      window.setTimeout(function () { routeTo("canvas"); }, 160);
      return;
    }
    const ecommerceGenerate = event.target.closest("[data-ecommerce-generate]");
    if (ecommerceGenerate) {
      if (ecommerceGenerate.disabled) return;
      ecommerceGenerate.disabled = true;
      const label = ecommerceGenerate.querySelector("span");
      if (label) label.textContent = "正在编排";
      document.getElementById("ecommercePreviewStage")?.classList.add("is-generating");
      window.setTimeout(function () {
        ecommerceGenerate.disabled = false;
        if (label) label.textContent = state.ecommerceMode === "set" ? "生成整套" : "生成单图";
        document.getElementById("ecommercePreviewStage")?.classList.remove("is-generating");
        showToast("专业套图方案已准备", "原型演示已停在生成接口前，不会消耗积分或创建真实任务。");
      }, 1100);
      return;
    }

    const choiceNode = event.target.closest("[data-choice-key]");
    if (choiceNode) {
      const key = choiceNode.dataset.choiceKey;
      const value = choiceNode.dataset.choiceValue;
      if (key === "ecommerceMode") { state.ecommerceMode = value; renderPage(); return; }
      document.querySelectorAll('[data-choice-key="' + key + '"]').forEach(function (node) { node.classList.toggle("active", node === choiceNode); });
      return;
    }

    const segment = event.target.closest("[data-segment-value]");
    if (segment) { handleSegment(segment.parentElement.dataset.segment, segment.dataset.segmentValue); return; }

    const promptOpen = event.target.closest("[data-open-prompt]");
    if (promptOpen) { openPrompt(Number(promptOpen.dataset.openPrompt)); return; }
    const promptUse = event.target.closest("[data-use-prompt]");
    if (promptUse) {
      const item = DATA.gallery[Number(promptUse.dataset.usePrompt)];
      state.studioPrompt = item.prompt;
      routeTo("studio");
      showToast("提示词已带入", "已进入自定义生图，画面描述可继续修改。");
      return;
    }
    const promptCopy = event.target.closest("[data-copy-prompt]");
    if (promptCopy) {
      const item = DATA.gallery[Number(promptCopy.dataset.copyPrompt)];
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(item.prompt).catch(function () {});
      showToast("已复制提示词", "可以粘贴到任意创作流程中。");
      return;
    }
    const promptTag = event.target.closest("[data-prompt-tag]");
    if (promptTag) { state.promptTag = promptTag.dataset.promptTag; renderPage(); return; }
    const homeTag = event.target.closest("[data-home-tag]");
    if (homeTag) { state.promptTag = homeTag.dataset.homeTag; renderPage(); window.setTimeout(scrollToMergedGallery, 20); return; }

    const tool = event.target.closest("[data-tool-id]");
    if (tool) { state.activeTool = tool.dataset.toolId; renderPage(); return; }
    const historyFilter = event.target.closest("[data-history-filter]");
    if (historyFilter) { state.historyFilter = historyFilter.dataset.historyFilter; renderPage(); return; }

    const settingsSection = event.target.closest("[data-settings-section]");
    if (settingsSection) { state.settingsSection = settingsSection.dataset.settingsSection; renderPage(); return; }

    const adminTab = event.target.closest("[data-admin-tab]");
    if (adminTab) { state.adminTab = adminTab.dataset.adminTab; renderPage(); return; }
    if (event.target.closest("[data-open-support]")) { openSupport(); return; }

    const removeBasketNode = event.target.closest("[data-canvas-remove-basket]");
    if (removeBasketNode) {
      window.TuJiangCanvasBasket?.remove(removeBasketNode.dataset.canvasRemoveBasket);
      state.selectedNode = "prompt-main";
      renderPage();
      showToast("已从 AI 画布移除", "首页中的作品仍然保留，可随时重新加入。");
      return;
    }
    const canvasTool = event.target.closest("[data-canvas-tool]");
    if (canvasTool) {
      state.canvasTool = canvasTool.dataset.canvasTool;
      document.querySelectorAll("[data-canvas-tool]").forEach(function (button) { button.classList.toggle("is-active", button === canvasTool); });
      document.getElementById("canvasScroll")?.classList.toggle("is-hand-tool", state.canvasTool === "hand");
      showToast("画布工具", { select: "选择并拖动节点", hand: "拖动画布查看更大范围", link: "从节点端口创建连接" }[state.canvasTool] || "工具已切换");
      return;
    }
    const addType = event.target.closest("[data-canvas-add-type], [data-canvas-add]");
    if (addType) {
      const type = addType.dataset.canvasAddType || "prompt";
      if (type === "image") {
        routeTo("home");
        showToast("从灵感首页挑选", "每张作品悬停后都可直接加入 AI 画布。");
        return;
      }
      const requiredId = { prompt: "prompt-main", model: "model-main", output: "output-main" }[type];
      const existing = state.canvasNodes.find(function (node) { return node.id === requiredId; });
      if (existing) {
        selectCanvasNodeInPlace(existing.id);
        showToast("节点已经在画布中", "已为你选中对应节点。");
        return;
      }
      const id = type + "-" + Date.now();
      state.canvasNodes.push({ id: id, type: type, x: 720, y: 500, title: type === "prompt" ? "新提示词" : type === "model" ? "生成模型" : "生成结果", prompt: type === "prompt" ? "描述你想生成的画面…" : "", model: "Nano Banana Pro", ratio: "1 : 1", count: 4 });
      state.selectedNode = id;
      renderPage();
      showToast("已添加节点", "节点可拖动，连线会随位置自动更新。");
      return;
    }
    if (event.target.closest("[data-canvas-arrange]")) {
      state.canvasPositions = {};
      renderPage();
      showToast("已自动整理", "参考素材与生成链路已恢复为清晰的从左到右结构。");
      return;
    }
    const selectNode = event.target.closest("[data-select-node], [data-node-id]");
    if (selectNode) {
      const node = selectNode.closest("[data-node-id]");
      const nodeId = selectNode.dataset.selectNode || node?.dataset.nodeId;
      if (nodeId && !event.target.closest("textarea, input, select")) {
        selectCanvasNodeInPlace(nodeId);
      }
      return;
    }
    if (event.target.closest("[data-canvas-delete]")) {
      if (state.selectedNode == null) { showToast("没有选中节点", "先点击一个节点再删除。"); return; }
      state.canvasNodes = state.canvasNodes.filter(function (node) { return node.id !== state.selectedNode; });
      state.selectedNode = null;
      renderPage();
      showToast("节点已从本地画布移除", "此操作只影响原型页面。");
      return;
    }
    if (event.target.closest("[data-canvas-fit]")) {
      fitCanvasView();
      return;
    }
    if (event.target.closest("[data-canvas-reset]")) {
      resetCanvasView();
      return;
    }
    const zoom = event.target.closest(".canvas-zoom button[data-canvas-zoom]");
    if (zoom) {
      setCanvasZoom(state.zoom + Number(zoom.dataset.canvasZoom));
      return;
    }

    if (!event.target.closest("#themeMenu") && !event.target.closest('[data-action="theme-menu"]')) themeMenu.hidden = true;
  });

  document.addEventListener("input", function (event) {
    if (event.target.id === "commandInput") renderCommandResults(event.target.value);
    if (event.target.id === "promptSearch") applyPromptFilter();
    if (event.target.id === "homePromptSearch") { state.homeQuery = event.target.value; applyPromptFilter(); }
    if (event.target.id === "studioPrompt") {
      state.studioPrompt = event.target.value;
      const count = document.getElementById("promptCount");
      if (count) count.textContent = event.target.value.length + " / 2000";
    }
    if (event.target.id === "canvasPromptEditor") {
      const promptNode = state.canvasNodes.find(function (node) { return node.id === "prompt-main"; });
      if (promptNode) promptNode.prompt = event.target.value;
      const count = document.getElementById("canvasPromptCount");
      if (count) count.textContent = event.target.value.length;
    }
    if (event.target.id === "cloneStrength") {
      const value = event.target.value;
      const valueNode = event.target.parentElement.querySelector(".range-value");
      const textNode = document.getElementById("cloneStrengthText");
      if (valueNode) valueNode.textContent = value;
      if (textNode) textNode.textContent = value + "%";
    }
  });

  document.addEventListener("change", function (event) {
    if (event.target.matches('.upload-zone input[type="file"]')) {
      const zone = event.target.closest(".upload-zone");
      const file = event.target.files && event.target.files[0];
      if (file) {
        zone.classList.add("has-file");
        zone.querySelector("strong").textContent = file.name;
        zone.querySelector("small").textContent = "已在本地选择，未上传到服务器";
        showToast("素材已选择", "文件仍留在本机，原型不会自动上传。");
      }
    }
  });

  document.getElementById("sidebarCollapse").addEventListener("click", function () {
    appShell.classList.toggle("sidebar-mini");
    injectGlobalIcons();
  });
  document.getElementById("mobileMenu").addEventListener("click", function () { body.classList.add("mobile-nav-open"); });
  document.getElementById("mobileScrim").addEventListener("click", closeMobileNav);

  document.addEventListener("keydown", function (event) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); openCommand(); }
    const canvasKeyboardReady = state.route === "canvas" && !isCanvasTypingTarget(event.target);
    if (canvasKeyboardReady && event.code === "Space") {
      event.preventDefault();
      canvasSpacePressed = true;
      document.getElementById("canvasScroll")?.classList.add("is-space-ready");
    }
    if (canvasKeyboardReady && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const key = event.key.toLowerCase();
      const panStep = event.shiftKey ? 132 : 54;
      const panMap = {
        arrowleft: [-panStep, 0], a: [-panStep, 0],
        arrowright: [panStep, 0], d: [panStep, 0],
        arrowup: [0, -panStep], w: [0, -panStep],
        arrowdown: [0, panStep], s: [0, panStep]
      };
      if (panMap[key]) {
        event.preventDefault();
        panCanvasBy(panMap[key][0], panMap[key][1]);
        return;
      }
      if (["+", "="].includes(event.key) || event.code === "NumpadAdd") {
        event.preventDefault();
        setCanvasZoom(state.zoom + CANVAS_ZOOM_STEP);
        return;
      }
      if (["-", "_"].includes(event.key) || event.code === "NumpadSubtract") {
        event.preventDefault();
        setCanvasZoom(state.zoom - CANVAS_ZOOM_STEP);
        return;
      }
      if (event.code === "Digit0" || event.code === "Numpad0") {
        event.preventDefault();
        resetCanvasView();
        return;
      }
      if (key === "f") {
        event.preventDefault();
        fitCanvasView();
        return;
      }
    }
    if (canvasKeyboardReady && (event.key === "Delete" || event.key === "Backspace")) {
      event.preventDefault();
      const required = ["prompt-main", "model-main", "output-main"];
      if (!state.selectedNode) return;
      if (window.TuJiangCanvasBasket?.has(state.selectedNode)) {
        window.TuJiangCanvasBasket.remove(state.selectedNode);
        state.selectedNode = "prompt-main";
        renderPage();
        showToast("参考图已移出", "可从灵感首页重新加入。");
      } else if (required.includes(state.selectedNode)) {
        showToast("保留核心链路", "视觉意图、模型与输出是当前生成流程的必要节点。");
      } else {
        state.canvasNodes = state.canvasNodes.filter(function (node) { return node.id !== state.selectedNode; });
        state.selectedNode = "prompt-main";
        renderPage();
        showToast("节点已删除", "连线已随节点同步更新。");
      }
    }
    if (event.key === "Escape") { closeCommand(); closeModal(); themeMenu.hidden = true; closeMobileNav(); }
  });
  document.addEventListener("keyup", function (event) {
    if (event.code !== "Space") return;
    canvasSpacePressed = false;
    document.getElementById("canvasScroll")?.classList.remove("is-space-ready");
  });
  window.addEventListener("blur", function () {
    canvasSpacePressed = false;
    document.getElementById("canvasScroll")?.classList.remove("is-space-ready");
  });
  window.addEventListener("hashchange", function () {
    const route = normalizeRoute(location.hash.slice(1));
    if (validRoute(route) && route !== state.route) { state.route = route; renderPage(); }
  });

  window.addEventListener("message", function (event) {
    const message = event.data;
    if (!message || message.type !== "tujiang-global-theme") return;
    applyTheme(message.accent);
    applyAppearance(message.appearance);
  });

  window.addEventListener(window.TuJiangCanvasBasket?.EVENT_NAME || "tujiang:canvas-basket-change", function () {
    if (state.route === "canvas") renderPage();
  });

  applyTheme(state.theme);
  applyAppearance(state.appearance);
  renderPage();
})();
