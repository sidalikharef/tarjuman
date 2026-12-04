# 路线图

[English](ROADMAP.md) · 简体中文

第一个里程碑是在 Fedora 上交付一个真实可安装、保留 Cicada 引擎的 Tarjuman。阿拉伯语是第一个新增语言，但在真正可用之前不会宣称已经支持。

## 阶段 0：改名与基线

- 保留 git 历史、Apache 2.0 声明和上游署名。
- 把用户可见的产品界面、元数据、文档和网站文案改为 Tarjuman。
- 在 Linux 和网站上使用 Tarjuman 图标与配色。
- 保持兼容标识稳定：bundle id、`CICADA_HOME`、记录字段、Worker 路径和发布文件名。
- 补上 Fedora 的构建、测试和冒烟说明，并加入 CI。
- 完成标准：Linux 压缩包能在 Fedora 45 上安装，测试通过，托盘和系统声音可用，除了署名外没有用户可见的 Cicada 品牌。

## 阶段 1：Fedora 打包

- 为 GTK 应用和声纹库添加原生 Fedora 包或 COPR spec。
- 声明运行时依赖：GTK 3、PyGObject、PulseAudio 客户端库、PipeWire/WirePlumber、libayatana-appindicator、GStreamer AAC。
- 添加 `.desktop` 入口、AppStream 元数据、图标和 MIME 处理。
- 让应用在 GNOME Wayland 下正常启动，并在需要时回退到 XWayland。
- 验证 `~/.local/lib/cicada` 和 XDG 数据的升级、卸载路径。
- 完成标准：`dnf install tarjuman`（或 COPR）能得到一个能用有效 key 和真实声音工作的托盘应用。

## 阶段 2：阿拉伯语基础

- 在每个平台的源语言和目标语言表里加入 `ar`。
- 把阿拉伯语加入提示词、语言检测、纪要和会议标题。
- 在纪要窗口和记录里启用 RTL 布局。
- 内置或选择支持阿拉伯语的字体（IBM Plex Sans Arabic），并验证字形连接。
- 在 `Resources/ar.lproj` 及各平台对应位置加入阿拉伯语界面文案。
- 为语言表、提示词选择、规范化和记录往返添加单元测试。
- 完成标准：阿拉伯语能被检测、转写、翻译、存储并以 RTL 渲染，布局不坏。

## 阶段 3：阿拉伯语音频质量

- 用真实阿拉伯语音频验证识别：标准阿拉伯语、埃及、海湾和黎凡特口音。
- 针对阿拉伯语调整分段、标点和说话人分组。
- 选择并测试阿拉伯语 TTS 声音；绝不把未翻译文本说进房间。
- 测试阿拉伯语与英语/法语之间的语码转换。
- 添加音频样本和回归记录。
- 完成标准：母语者在真实会议中认为转写和翻译可用。

## 阶段 4：Linux 打磨

- 添加 PulseAudio/PipeWire 设备选择，以及设备变化后的恢复。
- 在 GNOME、KDE 和 Xfce 上验证全局快捷键。
- 如果 Flatpak 能真实访问系统声音和托盘，再把它作为可选渠道。
- 改进通知、自动启动和更新检查。
- 添加 Fedora 虚拟机测试通道和真实声音检查表。
- 完成标准：Fedora 应用在核心会议流程上接近 Mac 应用。

## 阶段 5：信任与分发

- 发布校验和与签名的发布产物。
- 添加隐私页面，按平台区分本机处理和云端路径。
- 添加中英文公开更新日志。
- 发布 `https://tarjumanhub.com`，包含阿拉伯语、英语、中文、日语和韩语页面。
- 添加贡献、安全和行为准则文件。
- 完成标准：新贡献者只看 README 就能在 Fedora 上构建和测试。

## 暂时不做

- 在 Intel Mac 或任何把声音送到云端的路径上宣称阿拉伯语本机处理。
- 捆绑 GPL 的 BlackHole 驱动。
- 在没有迁移方案的情况下替换记录格式或 bundle id。
- 在上游署名和许可证完整之前从这个 fork 发布版本。
