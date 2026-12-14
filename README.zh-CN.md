# motion-icon：做动态线条图标的 agent 技能

给 AI agent 一个线条图标，它会交回一个动态版本：

- 静止时和原图一模一样；
- 悬停时播一段简短的预告；
- 点击时演一个跟按钮用途有关的小故事；
- 用一套量化标准检查：时长、幅度、不急停急起、悬停中点击接得上、静止画面等于原图。

原型可以取自 **Lucide、Tabler、Heroicons、Iconoir、Feather**。做出来的图标由 [vulpes-icons](https://github.com/patton174/vulpes-icons) 播放，React、Vue、普通 JS、网页组件都能用（[在线看全部图标](https://patton174.github.io/vulpes-icons/)）。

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

## 流程

1. 先用一两句话写清故事；
2. `fetch.mjs` 找原型；
3. `new.mjs` 生成骨架；
4. 把图拆成部件，写点击和悬停；
5. `check.mjs` 检查，直到通过；
6. `preview.mjs` 出预览页给人看；
7. `export.mjs` 导出 JSON；
8. 用户要的话，`contribute.mjs` 提交到图标库。

详见 [SKILL.md](./skills/motion-icon/SKILL.md)。

## 提交到图标库

做出满意的图标，可以让 agent 提交，或者自己运行：

```bash
node skills/motion-icon/scripts/contribute.mjs bell.icon.mjs --agent "Claude Code" --story "响一下再停稳"
```

装好并登录 [GitHub CLI](https://cli.github.com/) 后，它会再检查一遍图标，确认库里还没有，然后 fork [vulpes-icons](https://github.com/patton174/vulpes-icons) 开 pull request，只有两个文件：纯 JSON 的图标和原图。署名是你的 GitHub 账号加你写的 agent 名字；合并后，官网会在图标旁显示你的头像和 agent 的 logo。审核机器人会检查并留一条带循环动图的评论。加 `--dry-run` 则只把两个文件写到 `./vulpes-icons-pr/`。详见图标库的 [CONTRIBUTING.zh-CN.md](https://github.com/patton174/vulpes-icons/blob/main/CONTRIBUTING.zh-CN.md)。

## 许可证

MIT 许可证加 [Commons Clause](https://commonsclause.com/) 附加条款：

- **随便用**：个人、公司、开源或商业项目都可以，给客户做付费的活也可以；
- **不能拿技能卖钱**：不能转卖技能本身，也不能做主要靠它赚钱的收费产品、托管服务或付费支持；
- **用它做出来的图标归你**，可以商用。

完整条款见 [LICENSE.md](./LICENSE.md)。图标的静止画面沿用原型所属图标库的许可证（五个库都允许商用，`reference/libraries.md` 有列表）。示例图标的静止画面来自 Lucide（ISC）和 Tabler Icons（MIT）；`scripts/lib/` 是 vulpes-icons 的副本，只用 MIT。声明见 [THIRD-PARTY.md](./THIRD-PARTY.md)。
