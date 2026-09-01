window.TUJIANG_UI_DATA = {
  navGroups: [
    {
      title: "发现与灵感",
      items: [
        { id: "home", label: "视觉工作台", icon: "home", badge: "灵感" }
      ]
    },
    {
      title: "AI 创作",
      items: [
        { id: "suite", label: "AI全套", icon: "layers" },
        { id: "ecommerce", label: "电商套图生成", icon: "image" },
        { id: "canvas", label: "AI画布", icon: "canvas" },
        { id: "clone", label: "AI克隆大师", icon: "copy" },
        { id: "studio", label: "AI自定义生图", icon: "wand" },
        { id: "video", label: "AI视频", icon: "play" }
      ]
    },
    {
      title: "效率工具",
      items: [
        { id: "toolbox", label: "AI工具箱", icon: "tools" },
        { id: "history", label: "历史记录", icon: "clock" }
      ]
    },
    {
      title: "资产与账户",
      items: [
        { id: "wallet", label: "钱包", icon: "wallet" },
        { id: "invite", label: "邀请有奖", icon: "gift" },
        { id: "redeem", label: "兑换中心", icon: "ticket" }
      ]
    },
    {
      title: "个人",
      items: [
        { id: "settings", label: "账户设置", icon: "sliders" }
      ]
    }
  ],

  pages: {
    home: { title: "视觉工作台", kicker: "DISCOVER", description: "从作品进入工具，让灵感、商品素材和生成任务在同一个工作台里流动。" },
    prompts: { title: "提示词广场", kicker: "PROMPT GALLERY", description: "按画面而不是按参数浏览提示词，找到合适作品后直接带入自定义生图。" },
    suite: { title: "AI 全套", kicker: "FULL CAMPAIGN", description: "用五步完成商品主图与详情图全案，所有关键选择在提交前集中确认。" },
    ecommerce: { title: "电商套图生成", kicker: "E-COMMERCE SET", description: "从一键套图或模板单图进入专业工作台，用平台、行业与视觉预设完成可控的整套编排。" },
    clone: { title: "AI 克隆大师", kicker: "REFERENCE CLONE", description: "同时提供商品图与竞品参考，先解析视觉方案，再批量生成同构画面。" },
    studio: { title: "AI 自定义生图", kicker: "IMAGE STUDIO", description: "支持文生图与参考图生图，把画面描述、比例和生成数量集中在同一个工作区。" },
    canvas: { title: "AI 画布", kicker: "NODE CANVAS", description: "用节点组织图片、提示词与生成结果，适合反复迭代和多版本探索。" },
    video: { title: "AI 视频", kicker: "VIDEO STUDIO", description: "覆盖带货视频、一键克隆和任务管理；模型能力由后台配置后启用。" },
    toolbox: { title: "AI 工具箱", kicker: "UTILITY LAB", description: "AI 做图与本地实用工具共用同一工作区，上传、处理、结果一屏完成。" },
    history: { title: "历史记录", kicker: "TASK ARCHIVE", description: "按创作类型与状态检索任务，继续编辑、复用参数或下载结果。" },
    wallet: { title: "钱包", kicker: "ACCOUNT", description: "积分余额、充值入口和明细统一管理；原型不读取或显示真实账户数据。" },
    invite: { title: "邀请有奖", kicker: "REFERRAL", description: "分享专属邀请入口并查看规则；账户数据等待接入线上服务。" },
    redeem: { title: "兑换中心", kicker: "REDEEM", description: "输入兑换码完成权益兑换，历史与有效期由线上接口返回。" },
    settings: { title: "设置", kicker: "ACCOUNT SETTINGS", description: "集中查看当前账户、积分、充值、钱包、邀请、兑换、后台与退出入口；界面主题由主页右上角独立控制。" },
    admin: { title: "后台管理", kicker: "ADMIN CONSOLE", description: "面向管理员的业务、模型、内容与运营配置；与前台创作导航保持隔离。" }
  },

  adminTabs: [
    ["dashboard", "概览", "grid"],
    ["users", "用户管理", "user"],
    ["rebates", "返利记录", "gift"],
    ["tasks", "生图任务", "image"],
    ["api", "AI 调用 API 管理", "link"],
    ["video", "AI 视频配置", "play"],
    ["prompts", "提示词管理", "book"],
    ["ecommerceTemplates", "电商视觉模板", "layers"],
    ["promptGallery", "提示词广场", "spark"],
    ["toolboxPrompts", "工具箱提示词", "tools"],
    ["settings", "系统配置", "sliders"],
    ["orders", "充值订单", "wallet"],
    ["redeem", "兑换码管理", "ticket"],
    ["logs", "调用日志", "clock"]
  ],

  accountVisuals: {
      avatar: "assets/tujiang-ui-full-v29-immersive-controls/images/account-anime-avatar.png",
      wallet: "assets/tujiang-ui-full-v29-immersive-controls/images/account-wallet-creative-credits.png",
      invite: "assets/tujiang-ui-full-v29-immersive-controls/images/account-invite-creative-connection.png",
      redeem: "assets/tujiang-ui-full-v29-immersive-controls/images/account-redeem-creative-pass.png"
  },

  gallery: [
    { image: "assets/tujiang-brand/gallery/07-mediterranean-food.jpg", title: "地中海沙拉 · 悬浮食材", model: "Nano Banana Pro", tag: "美食摄影", prompt: "明亮自然光下的地中海沙拉，食材在餐盘上方形成有秩序的悬浮构图，商业摄影，真实材质。" },
    { image: "assets/tujiang-brand/gallery/03-director-pitch-board.jpg", title: "电影角色视觉设定板", model: "GPT Image 2", tag: "角色设定", prompt: "深色电影角色视觉设定板，同一人物多角度造型、材质细节、情绪特写与色板，编辑部排版。" },
    { image: "assets/tujiang-brand/gallery/06-london-fashion.jpg", title: "伦敦街头时装叙事", model: "GPT Image 2", tag: "时尚场景", prompt: "伦敦街头时尚纪实，人物完整步态，橱窗反射，暖金色电影光，长焦摄影与杂志版式感。" },
    { image: "assets/tujiang-brand/gallery/01-sticker-architecture.jpg", title: "雪山建筑立体贴纸", model: "GPT-4o", tag: "商品视觉", prompt: "雪山木屋建筑切片，立体珐琅贴纸质感，柔和蓝色背景，清晰轮廓与真实投影。" },
    { image: "assets/tujiang-brand/gallery/05-rose-garden-portrait.jpg", title: "风中玫瑰花园肖像", model: "GPT Image 2", tag: "人像", prompt: "清晨玫瑰园中的自然人像，花瓣被微风带动，低饱和肤色，逆光，细腻胶片颗粒。" },
    { image: "assets/tujiang-brand/gallery/08-nordic-mountain-portrait.jpg", title: "北欧山野电影人像", model: "GPT Image 2", tag: "旅行人像", prompt: "北欧山地环境人像，阴天漫射光，冷暖克制，高级户外品牌广告，真实风与衣料细节。" },
    { image: "assets/tujiang-brand/gallery/09-miniature-cafe.webp", title: "杯中微缩咖啡馆", model: "Nano Banana", tag: "微缩场景", prompt: "咖啡杯内部是一间温暖的微缩咖啡馆，精细木材和灯光，浅景深，趣味产品广告。" },
    { image: "assets/tujiang-brand/gallery/04-chinese-wedding.jpg", title: "新中式婚礼插画套图", model: "GPT-4o", tag: "插画", prompt: "新中式婚礼主题插画，红金配色，人物与传统器物组成连续叙事，现代扁平质感。" },
    { image: "assets/tujiang-brand/gallery/02-cinematic-portrait.jpg", title: "现代黑色电影肖像", model: "GPT Image 2", tag: "电影感", prompt: "现代黑色电影人物肖像，低照度硬光，雨夜城市背景，克制表情，精细皮肤与布料纹理。" }
  ],

  quickStarts: [
    { route: "suite", label: "AI全套", hint: "主图＋详情图", icon: "layers" },
    { route: "ecommerce", label: "电商套图生成", hint: "专业预设批量出图", icon: "image" },
    { route: "canvas", label: "AI画布", hint: "节点式迭代", icon: "canvas" },
    { route: "clone", label: "AI克隆大师", hint: "参考竞品构图", icon: "copy" },
    { route: "studio", label: "AI自定义生图", hint: "从提示词开始", icon: "wand" },
    { route: "toolbox", label: "AI工具箱", hint: "快捷处理图片", icon: "tools" }
  ],

  toolGroups: [
    {
      title: "AI 做图快捷工具",
      items: [
        { id: "white-transparent", label: "白底图转透明底图", hint: "AI 识别主体", icon: "erase" },
        { id: "cutout", label: "AI 抠图", hint: "复杂边缘处理", icon: "scissors" },
        { id: "resize", label: "智能高清改尺寸", hint: "扩图与高清", icon: "resize" },
        { id: "transparent-white", label: "透明底图转白底图", hint: "电商标准底色", icon: "square" },
        { id: "enhance", label: "图片变清晰", hint: "细节增强", icon: "spark" },
        { id: "batch", label: "批量改图", hint: "多图统一处理", icon: "grid" }
      ]
    },
    {
      title: "实用工具",
      items: [
        { id: "format", label: "图片格式转换", hint: "PNG / JPG / WEBP", icon: "refresh" },
        { id: "heic", label: "HEIC 转换", hint: "手机照片兼容", icon: "phone" },
        { id: "raster", label: "位图处理", hint: "压缩与裁剪", icon: "image" },
        { id: "vector", label: "矢量处理", hint: "SVG 预览转换", icon: "pen" },
        { id: "taobao", label: "淘宝素材工具", hint: "链接与素材整理", icon: "link" },
        { id: "title", label: "标题组合器", hint: "商品标题整理", icon: "type" },
        { id: "profit", label: "利润计算器", hint: "快速估算", icon: "calculator" }
      ]
    }
  ]
};
