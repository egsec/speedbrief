[English](../README.md) · [Türkçe](README.tr.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português (Brasil)](README.pt-BR.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · **简体中文** · [العربية](README.ar.md) · [हिन्दी](README.hi.md)

# SpeedBrief

Chrome 扩展（Manifest V3）。对当前页面运行 Google PageSpeed Insights 审计，并将结果转换为供 Claude Code 使用的 `CLAUDE.md` 修复计划。全站模式最多审计 10 个关键页面（移动端 + 桌面端，取 3 次运行的中位数），并生成一份合并的 brief。

## 安装（加载已解压的扩展程序）

1. 克隆此仓库。
2. 打开 `chrome://extensions`，启用 **Developer mode**。
3. 点击 **Load unpacked**，选择仓库文件夹。

## 使用方法

1. 打开任意 http/https 页面，点击 SpeedBrief 图标。
2. 选择移动端或桌面端，点击分析。
3. 将生成的 `CLAUDE.md` brief 复制到你的项目中。

## PageSpeed API 密钥（可选）

没有密钥时，Google 会很快限制请求。请在 Google Cloud Console 中创建免费密钥（启用 "PageSpeed Insights API"），并粘贴到弹窗中。密钥仅保存在你浏览器的 `chrome.storage.local` 中。

## 权限

| 权限 | 用途 |
|---|---|
| `activeTab`, `scripting` | 读取当前标签页的 URL 并检测网站技术栈 |
| `storage` | 在本地保存结果、策略和你的 API 密钥 |
| `https://www.googleapis.com/*` | 调用 PageSpeed Insights API |

参见 [PRIVACY.md](../PRIVACY.md).

## 结构

- `manifest.json`: 扩展清单
- `background.js`: service worker，运行审计
- `lib.js`: PSI 客户端、摘要、brief 生成
- `popup.html` / `popup.js`: 界面

无构建步骤，无依赖。

## 许可证

[MIT](../LICENSE)
