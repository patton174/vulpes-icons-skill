<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/images/logo-dark.svg">
  <img src="./docs/images/logo-light.svg" width="224" alt="motion-icon 的标志：名字居中，外面三圈小线条图标由内向外渐淡、缓缓转动；内圈图标轮流放大、变成金色，演一遍点击时的小故事。">
</picture>

<p align="center">
<a href="https://www.npmjs.com/package/vulpes-icons-skill"><img src="https://img.shields.io/npm/v/vulpes-icons-skill?style=flat-square&amp;labelColor=25282f&amp;label=vulpes-icons-skill&amp;logo=npm&amp;logoColor=ffffff&amp;color=ae454a" alt="vulpes-icons-skill on npm"></a>
<a href="./skills/motion-icon/SKILL.md"><img src="https://img.shields.io/badge/Agents-70%2B-16759f?style=flat-square&amp;labelColor=25282f" alt="Works in 70+ agents"></a>
<a href="./LICENSE.md"><img src="https://img.shields.io/badge/License-MIT%20%2B%20Commons%20Clause-626775?style=flat-square&amp;labelColor=25282f" alt="MIT with Commons Clause"></a>
<a href="https://github.com/patton174/vulpes-icons-skill/stargazers"><img src="https://img.shields.io/github/stars/patton174/vulpes-icons-skill?style=flat-square&amp;labelColor=25282f&amp;logo=github&amp;logoColor=white&amp;label=Stars&amp;color=e6b75d" alt="GitHub Stars"></a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/images/hero-zh-dark.svg">
  <img src="./docs/images/hero-zh-light.svg" width="100%" alt="终端里，有人让 agent 把 Tabler 的铃铛做成通知按钮的动态图标；技能取图、写故事、检查通过、写出文件。旁边的铃铛响了起来。">
</picture>

<!-- nav:start -->
<p align="center"><a href="https://patton174.github.io/vulpes-icons/"><img src="./docs/images/nav-site-zh.svg" width="25%" height="48" alt="在线看图标"></a><a href="https://github.com/patton174/vulpes-icons"><img src="./docs/images/nav-all-zh.svg" width="29%" height="48" alt="图标库"></a><a href="./skills/motion-icon/SKILL.md"><img src="./docs/images/nav-guide-zh.svg" width="27%" height="48" alt="SKILL.md"></a><a href="./README.md"><img src="./docs/images/nav-lang-zh.svg" width="19%" height="48" alt="English"></a></p>
<!-- nav:end -->

</div>

<br>

给 AI agent 一个线条图标，它会交回一个动态版本：静止时和原图一模一样，悬停时播一段简短的预告，点击时演一个跟按钮用途有关的小故事；做完用一套量化标准检查。

原型可以取自 **Lucide、Tabler、Heroicons、Iconoir、Feather**。做出来的图标由 [vulpes-icons](https://github.com/patton174/vulpes-icons) 播放，React、Vue、普通 JS、网页组件都能用。

## 流程

| | 步骤 | 做什么 |
|---|---|---|
| 1 | **故事** | 先用一两句话写清：这个按钮是干什么的，怎么演出来 |
| 2 | **原型** | `fetch.mjs` 取原图，列出每一笔和坐标 |
| 3 | **骨架** | `new.mjs` 按原型生成 `<名字>.icon.mjs` |
| 4 | **部件和动作** | agent 把笔画分成部件，先写点击，再写悬停 |
| 5 | **检查** | `check.mjs` 直到通过：时长、幅度、不急停急起、悬停中点击接得上、静止画面等于原图 |
| 6 | **预览** | `preview.mjs` 出一个预览页：16–96 px、浅色深色、慢放 |
| 7 | **导出** | `export.mjs` 导出运行时播放用的 JSON，附用法 |
| 8 | **提交** | 只在你要求时：`contribute.mjs` 以 pull request 提交到图标库 |

详见 [SKILL.md](./skills/motion-icon/SKILL.md)。

## 安装

一条命令装进你在用的编程 agent。它会找出本机装了的 Claude Code、Codex、Cursor、Gemini CLI、OpenCode、GitHub Copilot 等七十多种 agent，问你装进哪几个：

```bash
npx vulpes-icons-skill                           # 自己选 agent，所有项目都能用
npx vulpes-icons-skill -a claude-code codex -y   # 直接装进这两个，不再询问
npx vulpes-icons-skill --project                 # 只装进当前项目
```

安装命令需要 Node 22.20 以上。认得哪些 agent、各自的技能放在哪，用的是 [skills](https://github.com/vercel-labs/skills) 命令行，所以 `skills add` 的参数这里也能用（`--copy`、`--list` 等）；安装时默认关掉它的匿名使用统计，自己设了 `DISABLE_TELEMETRY` 或 `DO_NOT_TRACK` 就按你的来。

不想用 npm：`npx skills add patton174/vulpes-icons-skill -g`，或者把 `skills/motion-icon/`（标准的 `SKILL.md` 格式）复制到 agent 读技能的位置，例如 Claude Code 是 `~/.claude/skills/`。

技能里的脚本需要 Node 20 以上，还要能联网（从 npm 经 jsDelivr 或 Iconify 取原图标）。其他什么都不用装，运行时和检查器已经打包在 `skills/motion-icon/scripts/lib/` 里。

## 提交到图标库

做出满意的图标，可以让 agent 提交，或者自己运行：

```bash
node skills/motion-icon/scripts/contribute.mjs bell.icon.mjs --agent "Claude Code" --story "响一下再停稳"
```

装好并登录 [GitHub CLI](https://cli.github.com/) 后，它会再检查一遍图标，确认库里还没有，然后 fork [vulpes-icons](https://github.com/patton174/vulpes-icons) 开 pull request，只有两个文件：纯 JSON 的图标和原图。署名是你的 GitHub 账号加你写的 agent 名字；合并后，官网会在图标旁显示你的头像和 agent 的 logo。审核机器人会检查并留一条带循环动图的评论。加 `--dry-run` 则只把两个文件写到 `./vulpes-icons-pr/`。详见图标库的 [CONTRIBUTING.zh-CN.md](https://github.com/patton174/vulpes-icons/blob/main/CONTRIBUTING.zh-CN.md)。

## 出自 Vulpes

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/images/vulpes-app-zh-dark.webp">
  <img src="./docs/images/vulpes-app-zh-light.webp" width="880" alt="Vulpes，写网文的 AI 编辑部：写到第三百章，也不吃书。免费下载：novel-agent.cn">
</picture>

这个技能检查用的那套标准，是给 **[Vulpes](https://novel-agent.cn/)** 画图标时一点点定下来的。Vulpes 是写长篇小说的 AI 工作台：四个 AI 助手陪你开书、写章、查错、去 AI 味；人物、设定、伏笔和每一章发生过的事都替你记着，写到第三百章也不吃书。模型用你自己的 Key，书稿只存在你的电脑上。免费，有 macOS 和 Windows 版。**[免费下载 →](https://novel-agent.cn/download/)**

## 许可证

MIT 许可证加 [Commons Clause](https://commonsclause.com/) 附加条款：

- **随便用**：个人、公司、开源或商业项目都可以，给客户做付费的活也可以；
- **不能拿技能卖钱**：不能转卖技能本身，也不能做主要靠它赚钱的收费产品、托管服务或付费支持；
- **用它做出来的图标归你**，可以商用。

完整条款见 [LICENSE.md](./LICENSE.md)。图标的静止画面沿用原型所属图标库的许可证（五个库都允许商用，`reference/libraries.md` 有列表）。示例图标的静止画面来自 Lucide（ISC）和 Tabler Icons（MIT）；`scripts/lib/` 是 vulpes-icons 的副本，只用 MIT。声明见 [THIRD-PARTY.md](./THIRD-PARTY.md)。Vulpes 横幅（`docs/images/vulpes-app-*`）里是 Vulpes 应用的截图和标志，不在这份许可范围内。
