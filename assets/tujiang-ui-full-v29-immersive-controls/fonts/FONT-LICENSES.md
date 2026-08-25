# 字体许可说明（FONT-LICENSES）

本目录下的字体文件均为**可免费用于商业用途**的开源字体，采用 SIL Open Font License 1.1（见本目录下两份许可文件），允许网页嵌入（@font-face）、修改与再分发。字体已按页面实际用字做子集化处理并转为 WOFF2，全部本地化，无任何 CDN 引用。

| 文件 | 字体 | 用途 | 许可 | 来源 |
| --- | --- | --- | --- | --- |
| `NotoSerifSC-Variable.woff2` | Noto Serif SC（思源宋体，简体中文，可变字重 wght 200–900） | 标题字（--title-font） | SIL OFL 1.1；见 `OFL-NotoSerifSC.txt` | https://github.com/google/fonts/tree/main/ofl/notoserifsc |
| `NotoSansSC-Variable.woff2` | Noto Sans SC（思源黑体，简体中文，可变字重 wght 100–900） | 正文字（--body-font） | SIL OFL 1.1；见 `OFL.txt` | https://github.com/google/fonts/tree/main/ofl/notosanssc |

- 两款字体都采用 SIL Open Font License 1.1，但官方版权声明不同，因此分别保留原始许可文件：`OFL.txt` 对应 Noto Sans SC，`OFL-NotoSerifSC.txt` 对应 Noto Serif SC。
- 官方版权声明：Noto Sans SC 为 Adobe 2014–2021；Noto Serif SC 为 Google Inc. 2012。具体文字以各自许可文件为准。
- 子集化方式：字体最初以两个 v4 HTML 与对应 JavaScript 中出现的全部字符（约 969 字）+ 可打印 ASCII + 常用中文标点为字符集生成；v5–v8 复用同一套文字内容与字体文件。使用 fonttools `pyftsubset` 生成，保留 wght 可变字重轴；缺失字符会回退到系统字体栈，不影响功能。
- 如需重新生成子集，见 `.tmp/fonts-build/subset.py`（构建脚本，不随页面发布）。
