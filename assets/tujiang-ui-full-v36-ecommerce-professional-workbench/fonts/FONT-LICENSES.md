# 字体许可说明（FONT-LICENSES）

本目录下的字体文件均为**可免费用于商业用途**的开源字体，采用 SIL Open Font License 1.1（见本目录下三份许可文件），允许网页嵌入（@font-face）、修改与再分发。字体已按页面实际用途做子集化处理并转为 WOFF2，全部本地化，无任何 CDN 引用。

| 文件 | 字体 | 用途 | 许可 | 来源 |
| --- | --- | --- | --- | --- |
| `NotoSerifSC-Variable.woff2` | Noto Serif SC（思源宋体，简体中文，可变字重 wght 200–900） | 保留的历史标题字体；v35.7 不启用 | SIL OFL 1.1；见 `OFL-NotoSerifSC.txt` | https://github.com/google/fonts/tree/main/ofl/notoserifsc |
| `NotoSansSC-Variable.woff2` | Noto Sans SC（思源黑体，简体中文，可变字重 wght 100–900） | v35.7 的标题、正文与全部功能 UI（--title-font / --body-font） | SIL OFL 1.1；见 `OFL.txt` | https://github.com/google/fonts/tree/main/ofl/notosanssc |
| `TujiangChillRoundBanner-Medium-GB2312.woff2` | 寒蝉圆黑体 Medium 的网页子集（CSS 家族名 `Tujiang ChillRound Banner`） | v35.9 仅用于首页及功能壳 Banner 大标题 | SIL OFL 1.1；见 `OFL-ChillRoundGothic.txt` | https://github.com/Warren2060/ChillRoundGothic/tree/53505f0818983d2fcdda00dc66e051ad13e81ffb |

- 三款字体都采用 SIL Open Font License 1.1，但官方版权声明不同，因此分别保留原始许可文件：`OFL.txt` 对应 Noto Sans SC，`OFL-NotoSerifSC.txt` 对应 Noto Serif SC，`OFL-ChillRoundGothic.txt` 对应寒蝉圆黑体。
- 官方版权声明：Noto Sans SC 为 Adobe 2014–2021；Noto Serif SC 为 Google Inc. 2012。具体文字以各自许可文件为准。
- 子集化方式：字体最初以两个 v4 HTML 与对应 JavaScript 中出现的全部字符（约 969 字）+ 可打印 ASCII + 常用中文标点为字符集生成；v5–v8 复用同一套文字内容与字体文件。使用 fonttools `pyftsubset` 生成，保留 wght 可变字重轴；缺失字符会回退到系统字体栈，不影响功能。
- 寒蝉圆黑体子集固定取官方提交 `53505f0818983d2fcdda00dc66e051ad13e81ffb` 的 Medium TTF，以 GB2312 全字符、当前页面额外用字、可打印 ASCII 和常用标点生成 WOFF2。原 TTF 为 12,528,572 bytes，网页子集为 1,345,992 bytes；SHA-256 为 `B7ED4832C3B484F8F45579153217FD28234731494333A362393BC3437421C85F`。缺少的生僻字自动回退到 Noto Sans SC。
- 如需重新生成子集，见 `.tmp/fonts-build/subset.py`（构建脚本，不随页面发布）。
