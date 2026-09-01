(() => {
  "use strict";

  const ROUTES = new Set([
    "home", "suite", "ecommerce", "clone", "studio", "canvas", "video",
    "toolbox", "history", "wallet", "invite", "redeem", "settings", "admin"
  ]);
  const LABELS = {
    home: "视觉工作台",
    suite: "AI全套",
    ecommerce: "电商套图生成",
    canvas: "AI画布",
    clone: "AI克隆大师",
    studio: "AI自定义生图",
    video: "AI视频",
    toolbox: "AI工具箱",
    history: "历史记录",
    wallet: "钱包",
    invite: "邀请有奖",
    redeem: "兑换中心",
    settings: "设置",
    admin: "后台管理"
  };
  const GROUPS = [
    ["AI 创作", ["suite", "ecommerce", "canvas", "clone", "studio", "video"]],
    ["效率", ["toolbox", "history"]],
    ["账户与偏好", ["wallet", "invite", "redeem", "settings"]],
    ["管理", ["admin"]]
  ];

  const app = document.getElementById("app");
  const homeWorkspace = document.getElementById("homeWorkspace");
  const featureWorkspace = document.getElementById("featureWorkspace");
  const featureFrame = document.getElementById("featureFrame");
  const dialog = document.getElementById("detailDialog");
  const dialogTitle = document.getElementById("dialogTitle");
  const dialogEyebrow = document.getElementById("dialogEyebrow");
  const dialogBody = document.getElementById("dialogBody");
  let frameReady = false;
  let currentRoute = "home";

  function normalizeRoute(value) {
    const route = String(value || "").replace(/^#/, "");
    if (route === "prompts" || route === "gallery" || route === "workspace") return "home";
    return ROUTES.has(route) ? route : "home";
  }

  function updateNav(route) {
    document.querySelectorAll("[data-feature-route]").forEach((node) => {
      node.classList.toggle("active", node.dataset.featureRoute === route);
      if (node.matches("button")) node.setAttribute("aria-current", node.dataset.featureRoute === route ? "page" : "false");
    });
  }

  function syncFrameRoute(route) {
    const target = `tujiang-ui-full-v36-ecommerce-professional-workbench-features.html?embed=1&v=36.0#${route}`;
    if (!frameReady || !featureFrame.src) {
      featureFrame.src = target;
      return;
    }
    try {
      if (featureFrame.contentWindow.location.hash !== `#${route}`) {
        featureFrame.contentWindow.location.hash = route;
      }
    } catch (_) {
      featureFrame.src = target;
    }
  }

  function setRoute(value, options = {}) {
    const route = normalizeRoute(value);
    currentRoute = route;
    const isHome = route === "home";

    app.classList.toggle("feature-mode", !isHome);
    homeWorkspace.hidden = !isHome;
    featureWorkspace.hidden = isHome;
    updateNav(route);
    document.getElementById("toast")?.classList.remove("show");

    if (!isHome) {
      window.tujiangSetAppearance?.(false);
      window.tujiangSetQuickCreator?.(false, { restoreFocus: false });
      syncFrameRoute(route);
    }

    if (options.history !== false && location.hash !== `#${route}`) {
      history.pushState(null, "", `#${route}`);
    }
    document.title = isHome
      ? "图匠AI · 视觉工作台 · v36.0"
      : `图匠AI · ${LABELS[route]} · v36.0`;

    if (dialog?.open && options.keepDialog !== true) dialog.close();
    if (window.innerWidth <= 820) window.scrollTo({ top: 0, behavior: "instant" });
  }

  function openFeaturePicker() {
    dialogEyebrow.textContent = "图匠AI · 完整功能";
    dialogTitle.textContent = "去哪里创作？";
    dialogBody.innerHTML = `<div class="feature-picker">${GROUPS.map(([group, routes]) => (
      `<div class="feature-picker-group">${group}</div>` + routes.map((route) => (
        `<button class="feature-picker-button" type="button" data-feature-route="${route}"><b>${LABELS[route]}</b><span>›</span></button>`
      )).join("")
    )).join("")}</div>`;
    if (!dialog.open) dialog.showModal();
  }

  document.addEventListener("click", (event) => {
    const routeNode = event.target.closest("[data-feature-route]");
    if (routeNode) {
      event.preventDefault();
      setRoute(routeNode.dataset.featureRoute);
      return;
    }
    if (event.target.closest("[data-feature-menu]")) {
      event.preventDefault();
      openFeaturePicker();
    }
  });

  featureFrame.addEventListener("load", () => {
    frameReady = true;
    if (currentRoute !== "home") syncFrameRoute(currentRoute);
  });

  window.addEventListener("message", (event) => {
    if (event.source !== featureFrame.contentWindow || !event.data) return;
    if (event.data.type === "tujiang-global-theme-request") {
      window.tujiangSetGlobalTheme?.(event.data.accent);
      return;
    }
    if (event.data.type === "tujiang-route") setRoute(event.data.route);
  });

  window.addEventListener("hashchange", () => {
    const route = normalizeRoute(location.hash);
    if (route !== currentRoute) setRoute(route, { history: false });
  });

  setRoute(normalizeRoute(location.hash), { history: false });
})();
