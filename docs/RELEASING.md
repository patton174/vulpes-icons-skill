# motion-icon 发版指南

技能仓库和图标库各自编号。每个技能版本都应有一个带注释的 Git 标签、一个 GitHub Release 和同版本的 npm 包。

## 本地预览

与 `tools/hero.mjs` 一样，生成器使用相邻的 `../vulpes-icons` 工作区。先在图标库运行 `npm ci` 和 `npm run build`。图标库放在别处时可以给预览命令加上 `--library 路径`。

```bash
npm run release:preview -- 0.1.2
```

打开 `.release/v0.1.2/index.html` 试用交互预览。`RELEASE.zh-CN.md`、`RELEASE.en.md` 和 `assets/` 是 GitHub 排版。加 `--offline` 时只读取已缓存的 GitHub 头像。

[0.1.2 样例](./releases/0.1.2.json) 的 `snapshot` 与 `base` 来自 npm 的 [0.1.2](https://registry.npmjs.org/vulpes-icons-skill/0.1.2) 和 [0.1.1](https://registry.npmjs.org/vulpes-icons-skill/0.1.1) 对应提交。这个样例只展示已发布的功能，不会补发版本。

## 新版本

1. 将样例另存为 `docs/releases/X.Y.Z.json`，删掉 `snapshot`，将 `base` 设为上次正式标签或对应提交。修改中英文标题和简介。每个功能填写动作图标名、功能名称、实现文件、说明和实际贡献者的 GitHub 账号。
2. 提交功能变更后运行 `npm run release:preview -- X.Y.Z`，检查安装范围、功能动图和署名。预览不打标签、不推送、不发布。
3. 正式发版时同步 `package.json` 和锁文件。Shields.io 会自动更新 README 里的 npm 版本和 GitHub Star 数。插图或导航有变动时运行 `node tools/hero.mjs`。提交版本变更并检查 `npm pack --dry-run`。随后运行 `npm run release:preview -- X.Y.Z --final`，提交生成的 `docs/releases/vX.Y.Z/assets/`。复核最终提交与安装包。
4. 在验证通过的提交上打带注释的标签 `vX.Y.Z`，推送该标签。从同一个提交发布 `vulpes-icons-skill@X.Y.Z` 并检查安装。
5. 使用 `gh release create vX.Y.Z --verify-tag --title "vulpes-icons-skill vX.Y.Z" --notes-file .release/vX.Y.Z/RELEASE.en.md` 创建对应的 GitHub Release。检查链接与动图，不覆盖已存在的标签。

## Release checklist

The skill has its own version. With the sibling icon library built, copy the example spec, remove `snapshot` and point `base` to the last release. Run `npm run release:preview -- X.Y.Z`. Check the install commands, animations, source links and author credits.

For an approved release, update and commit the version and lockfile. Shields.io updates the npm and GitHub Stars badges automatically. Use `--final` to generate tag-pinned notes. Commit the SVG assets, verify the package, tag the tested commit, publish the npm package and create the matching GitHub Release with `--verify-tag`.
