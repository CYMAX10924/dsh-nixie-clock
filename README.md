# 辉光管时钟 · DeepSeek Harness 插件

给 DSH 加一个 `beijing_time` 工具，并在对话里用辉光管（Nixie tube）时钟把它的结果渲染出来；输入框旁边还常驻一个迷你时钟：可以按住拖到页面任意位置，拖四周边缘或四角能像窗口一样缩放，双击或点「复位」回到输入框下方并恢复初始大小。

## 预览

输入框下方是一条常驻的迷你钟，按住可以拖到窗口任意位置，悬停出现「复位」：

![常驻时钟](docs/screenshot-dock.png)

在真实对话里跑起来的样子（截图，工具行展开后就是这块时钟）：

![对话里的时钟](docs/screenshot-demo.png)

## 功能

- **Host 工具**：`beijing_time` 返回北京时间、时区、UTC 与 Unix 毫秒。
- **工具卡片**：把 `beijing_time` 的工具调用行换成六支辉光管，每秒走时，页脚标注调用时刻（折叠进「已完成，用时 X 秒」后展开可见）。
- **常驻时钟**：坐在输入框旁的 dock 条，显示日期（`12.05`）与时:分:秒；按住可拖到窗口任意位置，位置记在 localStorage；悬停时右侧底块展开、`复位` 滑出，点它或双击时钟回到输入框下方。

## 安装

从源码安装（暂未发布到 npm）：

```bash
git clone https://github.com/CYMAX10924/dsh-nixie-clock.git
dsh plugin install ./dsh-nixie-clock
```

也可以在 GUI 的「插件 → 添加插件」里选择克隆下来的目录。

安装后重启 DSH 生效；Web 端代码改动后需要刷新页面（`Ctrl+R`）。

## 结构

- `index.js` — Host 半：注册 `beijing_time` 工具（标准 JSON Schema + `render`）。
- `client.js` — Web 半：注册 `tool.call.toolview`（工具卡片）、`conversation.composer.dock`（停靠时钟）、`shell.overlay`（浮动时钟）。
- `cordis.patch.yml` — bundle 的 Cordis 配置补丁，插入 `nixie-clock` 行。
- `locale/`、`icon.svg` — 插件在列表里的名字、说明与图标。
- `docs/DETAIL.md`、`docs/preview.svg` — 详情页文档与预览图。

## 隐私

不做任何网络请求；时间在本地用 `Intl` 计算（`Asia/Shanghai`）；唯一的持久化是 localStorage 里的一个键 `nixie-clock:dock-pos`（浮动时钟位置）。

## 兼容性

依赖 DSH 的 Client 槽位：`tool.call.toolview`（keyed）、`conversation.composer.dock`（list）、`shell.overlay`（list）。槽位随 DSH 版本变化，升级后如果卡片不再出现，先确认这些槽位名是否还在。

## 许可证

MIT © CYMAX10924
