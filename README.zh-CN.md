# motion-icon：做动态线条图标的 agent 技能

给 AI agent 一个线条图标，它会交回一个动态版本：

- 静止时和原图一模一样；
- 悬停时播一段简短的预告；
- 点击时演一个跟按钮用途有关的小故事；
- 用一套量化标准检查：时长、幅度、不急停急起、悬停中点击接得上、静止画面等于原图。

原型可以取自 **Lucide、Tabler、Heroicons、Iconoir、Feather**。做出来的图标由 [vulpes-icons](https://github.com/patton174/vulpes-icons) 播放，React、Vue、普通 JS、网页组件都能用（[在线看全部图标](https://patton174.github.io/vulpes-icons/)）。

## 安装

技能就是 `motion-icon/` 这个文件夹（标准的 `SKILL.md` 格式），复制到 agent 读技能的位置即可，例如 Claude Code 是 `~/.claude/skills/` 或项目里的 `.claude/skills/`。

脚本需要 Node 20 以上，还要能联网（从 npm 经 jsDelivr 或 Iconify 取原图标）。其他什么都不用装，运行时和检查器已经打包在 `motion-icon/scripts/lib/` 里。

## 流程

1. 先用一两句话写清故事；
2. `fetch.mjs` 找原型；
3. `new.mjs` 生成骨架；
4. 把图拆成部件，写点击和悬停；
5. `check.mjs` 检查，直到通过；
6. `preview.mjs` 出预览页给人看；
7. `export.mjs` 导出 JSON。

详见 [SKILL.md](./motion-icon/SKILL.md)。

## 许可证

本仓库用 MIT 许可证。示例图标的静止画面来自 Lucide（ISC 许可证）和 Tabler Icons（MIT 许可证），声明见 [THIRD-PARTY.md](./THIRD-PARTY.md)。自己做的图标，沿用原型所属图标库的许可证。
