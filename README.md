# Air2Mi 官方下载与发布仓库

> **让 Apple 隔空播放（AirPlay 2），直达全屋小爱音箱。**

- 宣传主页与四端下载：https://youyoudezhuzhu.github.io/Air2Mi-Release/
- 历史版本与安装包：https://github.com/youyoudezhuzhu/Air2Mi-Release/releases
- 问题反馈：https://github.com/youyoudezhuzhu/Air2Mi-Release/issues
- 问题反馈群（QQ）：975129209

## 支持平台

| 平台 | 安装包 | 说明 |
| --- | --- | --- |
| 飞牛 fnOS (x86_64) | `.fpk` | 原生应用，内置引擎与 Web 控制台，推荐家庭 24 小时常驻 |
| Docker (amd64 / arm64) | `youyoudezhuzhu/air2mi-release:latest` | 适配软路由 / iStoreOS / 各品牌 NAS / Linux 服务器，使用 `--network host` 部署（测试版 `:beta`） |
| Android 10+ (arm64-v8a) | `.apk` | 单文件内置引擎，闲置安卓手机 / 平板 / 电视盒免 Root 运行 |
| Windows 10/11 (x64) | `.zip` | 绿色便携包，解压即用 |

## 发布新版本流程

1. 在本仓库创建新的 GitHub Release（例如 `v0.0.4`，测试版勾选 *Pre-release*）；
2. 上传三端成品安装包（`.fpk`、`.apk`、`.zip`）以及可选的 `SHA256SUMS.txt`；
3. 发布后，`.github/workflows/deploy-pages.yml` 会自动生成 `docs/dl/stable.json` / `docs/dl/test.json` 并重新部署 GitHub Pages，宣传页上的版本号、下载按钮、更新日志和 SHA-256 校验值将自动同步更新。

## 问题反馈

- QQ 群：**975129209**
- GitHub Issues：https://github.com/youyoudezhuzhu/Air2Mi-Release/issues

提交问题时请附上 Air2Mi 版本、运行平台（fnOS / Android / Windows / Docker）和音箱型号，便于快速定位。
