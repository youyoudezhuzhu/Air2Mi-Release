# Air2Mi 官方下载与发布仓库

> **让 Apple 隔空播放（AirPlay 2），直达全屋小爱音箱。**

Air2Mi 是一款局域网内运行的第三方音频桥接工具：把 iPhone / iPad / Mac 的 AirPlay 2 音频实时桥接到小米妙播音箱，支持多音箱同步播放、独立音量控制与统一 Web 管理面板，音频全程本地处理、不经云端。

## 相关链接

| 入口 | 地址 |
| --- | --- |
| 宣传主页与四端下载 | https://air2mi.yiling.win/ （备用：https://youyoudezhuzhu.github.io/Air2Mi-Release/） |
| 历史版本与安装包 | https://github.com/youyoudezhuzhu/Air2Mi-Release/releases |
| Docker 镜像（Docker Hub） | https://hub.docker.com/r/youyoudezhuzhu/air2mi-release |
| 问题反馈（GitHub Issues） | https://github.com/youyoudezhuzhu/Air2Mi-Release/issues |
| 问题反馈群（QQ） | 975129209 |

## 支持平台

| 平台 | 安装包 | 说明 |
| --- | --- | --- |
| 飞牛 fnOS（x86_64 / ARM64） | `.fpk` | 原生应用，内置引擎与 Web 控制台，按 NAS 架构选择对应安装包，推荐家庭 24 小时常驻 |
| Docker（amd64 / arm64） | `youyoudezhuzhu/air2mi-release:latest` | 适配软路由 / iStoreOS / 各品牌 NAS / Linux 服务器，必须使用 `--network host` 部署（测试版 `:beta`） |
| Android 10+（arm64-v8a） | `.apk` | 单文件内置引擎，闲置安卓手机 / 平板 / 电视盒免 Root 运行 |
| Windows 10/11（x64） | `.zip` | 绿色便携包，自带桌面窗口与系统托盘，解压即用 |

每个 Release 的各平台安装包均附有 `SHA256SUMS` 校验清单，下载后可用于核对文件完整性。

## 各平台安装

- **飞牛 fnOS**：在飞牛应用中心选择「手动安装」，x86_64 设备上传 `Air2Mi-<版本>-fnos-x86.fpk`，ARM64 设备上传 `Air2Mi-<版本>-fnos-arm64.fpk`，按向导完成安装。
- **Android**：安装 `Air2Mi-<版本>-android-arm64.apk`（Android 10 及以上、arm64-v8a），打开后按界面引导配置。
- **Windows**：将 `Air2Mi-<版本>-windows-x64.zip` 解压到任意目录，运行 `Air2Mi.exe`；管理页面地址为 `http://127.0.0.1:18080/`。首次启动时请在 Windows 防火墙弹窗中允许专用网络。
- **Docker**：见下方 [Docker 部署](#docker-部署)。

## Docker 部署

Docker 版是独立的跨平台发行版，支持 `linux/amd64` 与 `linux/arm64` 双架构（Docker 会自动匹配宿主机架构），内置完整音频引擎、mDNS 发现与 Web 管理面板（账号登录、授权激活、音箱发现、接收器配置、测试音、日志与诊断）。镜像采用纯 LGPL FFmpeg 原生 `aac` 编码器。

> **必须使用 `host` 网络模式**：AirPlay 服务广播（mDNS）与小米妙播音箱发现都依赖局域网组播。Docker Compose 使用 `network_mode: host`，Docker CLI 使用 `--network host`；普通的 `-p 8688:8688` 端口映射无法发现音箱，也无法被 Apple 设备看到 AirPlay 入口。

### 镜像标签

| 标签 | 说明 | 当前指向 |
| --- | --- | --- |
| `latest` | 最新稳定版（正式版发布后自动同步） | `0.1.0` |
| `beta` | 最新测试版（实时同步最新测试构建） | `0.0.9a2` |
| `<版本号>` | 固定版本标签，永久保留（如 `0.1.0`、`0.0.9a2`） | 对应具体构建 |

### 方式一：Docker Compose（推荐）

在 NAS 或服务器上创建目录（如 `/opt/air2mi/`），将以下内容保存为 `docker-compose.yml`：

```yaml
services:
  air2mi:
    # 稳定版使用 :latest，想尝鲜测试版可改为 :beta，或锁定具体版本号如 :0.1.0
    image: youyoudezhuzhu/air2mi-release:latest
    container_name: air2mi
    # 必须使用 host 网络模式，否则无法进行 mDNS AirPlay 广播与小米音箱局域网发现
    network_mode: host
    restart: unless-stopped
    volumes:
      # 持久化保存设备身份、音箱/接收器配置、授权信息与日志
      - ./data:/data
    environment:
      - TZ=Asia/Shanghai
      # Web 管理面板监听地址与端口（默认 8688，访问 http://宿主机IP:8688）
      - AIR2MI_LISTEN=0.0.0.0:8688
      # auto（默认，未挂载宿主机 Avahi 时自动使用内置 zeroconf）/ zeroconf / avahi
      - AIR2MI_MDNS=auto
      # 启动容器时自动拉起音频引擎
      - AIR2MI_AUTO_START=true
      # 可选：多网卡 / 主路由 / VPN 环境下手动指定局域网网卡 IPv4
      # - AIR2MI_BIND=192.168.1.100
      # 可选：面板暴露在非信任网络时设置 API 访问密钥（请求头 X-Air2Mi-Host-Key）
      # - AIR2MI_ACCESS_TOKEN=
```

启动：

```bash
docker compose pull
docker compose up -d
```

### 方式二：Docker CLI

```bash
docker run -d \
  --name air2mi \
  --network host \
  --restart unless-stopped \
  -v /opt/air2mi/data:/data \
  -e TZ=Asia/Shanghai \
  -e AIR2MI_LISTEN=0.0.0.0:8688 \
  -e AIR2MI_MDNS=auto \
  -e AIR2MI_AUTO_START=true \
  youyoudezhuzhu/air2mi-release:latest
```

### 访问管理面板

容器启动后，在浏览器打开：

```text
http://<NAS或服务器IP>:8688
```

- 容器默认自动拉起内置音频引擎（`AIR2MI_AUTO_START=true`），打开面板即可登录账号、激活授权、自动发现音箱并配置接收器。
- 如果宿主机没有安装或不想挂载 `avahi-daemon`，内置 `zeroconf` 会自动接管 AirPlay mDNS 广播（`AIR2MI_MDNS=auto`）。
- 如需复用宿主机已有 Avahi，可额外挂载 `/run/dbus/system_bus_socket` 与 `/run/avahi-daemon/socket`。

### 常用环境变量

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `AIR2MI_LISTEN` | `0.0.0.0:8688` | Web 管理面板监听地址与端口 |
| `AIR2MI_DATA` | `/data` | 持久化数据目录（设备身份、配置、授权、日志） |
| `AIR2MI_MDNS` | `auto` | `auto`（无 Avahi 时自动用内置 zeroconf）/ `zeroconf` / `avahi` |
| `AIR2MI_AUTO_START` | `true` | 容器启动时是否自动拉起音频引擎 |
| `AIR2MI_BIND` | 自动探测 | 多网卡 / 主路由 / VPN 环境下手动指定局域网物理网卡 IPv4（兼容别名 `AIR2MI_BIND_IP`），也可在管理页「设置 → 网络绑定」中切换 |
| `AIR2MI_BASE_PATH` | 空（根路径 `/`） | 反向代理到子路径时可选设置 |
| `AIR2MI_ACCESS_TOKEN` | 空 | 可选 API 访问密钥（需携带请求头 `X-Air2Mi-Host-Key`） |

### 维护与更新

```bash
# 查看日志
docker logs -f air2mi

# 健康检查
curl http://127.0.0.1:8688/internal/health

# 更新镜像（数据卷 /data 保留，配置与授权不丢失）
docker compose pull && docker compose up -d
```

- **软路由 / iStoreOS（含 br-lan）**：默认自动探测音箱所在局域网；如开机时音箱离线或存在多张网卡，可设置 `AIR2MI_BIND=192.168.8.1`，或在管理页「设置 → 网络绑定」中选择对应网卡。
- **Docker CLI 更新**：删除旧容器后重新执行上面的 `docker run`（保持 `/data` 挂载路径不变）。

## 发布新版本流程

1. 在本仓库创建新的 GitHub Release（例如 `v0.0.4`，测试版勾选 *Pre-release*）；
2. 上传各平台成品安装包（飞牛 x86 / ARM64 `.fpk`、Android `.apk`、Windows `.zip`）以及 `SHA256SUMS`；
3. 发布后，`.github/workflows/deploy-pages.yml` 会自动生成 `docs/dl/stable.json` / `docs/dl/test.json` 并重新部署 GitHub Pages，宣传页上的版本号、下载按钮、更新日志和 SHA-256 校验值将自动同步更新。

## 问题反馈

- QQ 群：**975129209**
- GitHub Issues：https://github.com/youyoudezhuzhu/Air2Mi-Release/issues

提交问题时请附上 Air2Mi 版本、运行平台（fnOS / Android / Windows / Docker）和音箱型号，便于快速定位。
