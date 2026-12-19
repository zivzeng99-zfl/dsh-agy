# dsh-agy（中文文档）

为 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 提供 Google Antigravity (agy) 接入：
OAuth 认证、多账号池 + 自动 429 轮换、设备指纹伪装，以及 CLI 与 Web 双管理入口。

> **DSH 0.3 兼容构建 —— `0.4.6-compat.1`。** 本仓库把 [chaos-03x/dsh-agy](https://github.com/chaos-03x/dsh-agy) 的 `main`（`5a03ffb`）适配到 **DSH 0.3.0-rc.4**：
> `engines.dsh` 与 `@deepseek-ai/dsh-llm` peer 范围均声明 `^0.3.0-rc.4`。移除了已下线的
> `dsh-client-runtime` 接入，改用 Cordis `Context` 和当前客户端服务包；UI primitives 改从
> `/client` 入口加载；DSH 0.3 移除的 `useAnchoredPosition` 改由插件本地实现；错误码使用
> DSH 0.3 的 LLM 错误词汇。**本兼容分支不再声明支持 DSH 0.1.x / 0.2.x**，这些版本请继续用
> 上游 `0.4.6`。独立 CLI 不变；DSH 0.3 请安装本分支打好的预构建 tarball（见下）。

> English: [README.md](../README.md)

## 在 DeepSeek 桌面客户端中使用（主要用法）

本兼容分支主要面向 **DeepSeek Harness 桌面客户端（DSH Desktop）0.3.0-rc.4**。
桌面客户端和 `dsh web` 读取的是不同 profile：只安装到 `web` 时，桌面客户端里不会出现这个插件。
在 DeepSeek 客户端中使用，需要把它安装到 `desktop` profile。

### 1. 把预构建包安装到 DSH Desktop

请使用 Release 里的 tarball。它已经包含构建好的 `lib/`，不需要本机安装编译器，也不需要允许安装脚本。

1. 打开 [v0.4.6-compat.1 Release](https://github.com/zivzeng99-zfl/dsh-agy/releases/tag/v0.4.6-compat.1)，下载
   [dsh-agy-0.4.6-compat.1.tgz](https://github.com/zivzeng99-zfl/dsh-agy/releases/download/v0.4.6-compat.1/dsh-agy-0.4.6-compat.1.tgz)。
2. 打开 DSH Desktop，点击左侧 **插件（Plugins）** → **添加插件（Add plugin）** → **安装第三方插件（Install a third-party plugin）**。
3. 在 **包名或地址（Package name or address）** 中粘贴下载文件的**完整本地路径**，例如
   `C:\Users\<你的用户名>\Downloads\dsh-agy-0.4.6-compat.1.tgz`，然后点击 **安装（Install）** 并确认。
   该输入框也支持直接填 Release 的 `.tgz` 下载直链；如果 GitHub 下载较慢或无法访问，用本地文件更稳妥。
4. 安装完成后，**完全退出 DeepSeek Harness Desktop 再重新打开**。Windows 请在系统托盘退出 DSH，macOS 使用 `Cmd+Q`。
   桌面客户端在启动时加载新安装或更换位置的插件包，只关闭设置面板不够。

如果本机已经把 `dsh` 加进 `PATH`，也可以在终端执行等价命令：

```sh
dsh plugin --profile desktop add "C:\Users\<你的用户名>\Downloads\dsh-agy-0.4.6-compat.1.tgz"
```

桌面客户端请用 `--profile desktop`，不要用 `--profile web`。

### 2. 登录 Antigravity 账号

1. 在 DSH Desktop 左下角打开 **更多（More）→ 设置（Settings）**（Windows 也可按 `Ctrl+Alt+,`），
   然后点击设置左侧的 **Antigravity**。它是与「通用」「模型」同级的顶层分区。
2. 在 **账号（Accounts）** 页点击右上角的 **登录（Sign in）**。安装插件不会自动登录，请在弹出的浏览器中完成
   Google 官方 OAuth 授权；过程中保持 DSH 运行，以便本机回调完成。
3. 授权完成后，账号会出现在 Antigravity → 账号列表里。需要重新读取账号或额度时，点击面板右上角的 **刷新（Refresh）**。

### 3. 选择模型并开始对话

1. 回到对话页，点击输入框右下角的 **选择模型（Select model）**。
2. 在 **Antigravity (agy)** 分组下选择一个具体模型，然后像平常一样输入并发送消息。
   模型列表以你账号实际显示的为准；请选择这个分组里的模型，让请求通过插件的 `agy` 提供商发出。
3. 会话、工具与权限仍由 DSH 管理；Antigravity 的回复会流式返回到当前 DeepSeek Desktop 对话中。
4. 其他管理功能都在 **设置 → Antigravity**：
   - **账号**：登录、切换当前账号、查看 5 小时/每周配额窗口、测试调用、配置代理与指纹。
   - **模型**：把不需要的 Antigravity 模型从模型选择器中隐藏或重新显示。
   - **配置**：调整思考预算、多模态文件内联上限，以及可选择开启的会话头部配额徽章。
   - **用量 / 凭据**：查看本地用量统计、导入或导出账号凭据。

### 4. 确认已经生效

重启后应能看到：

- 左侧 **插件** 页面列出 `dsh-agy`，版本为 `0.4.6-compat.1`，组件正在运行。
- 设置的左侧导航出现 **Antigravity** 分区。
- 模型选择器出现 **Antigravity (agy)** 分组。

如果没看到，请依次确认：安装的是 `desktop` profile、已经**完全退出并重启** DSH Desktop、DSH 版本为本次适配并实测的 `0.3.0-rc.4`。

### 5. 在 DSH Desktop 中更新或卸载

- **更新**：进入 **插件 → dsh-agy**，先卸载旧包，再添加新版本的 Release tarball，最后完全重启 DSH Desktop。
- **卸载**：进入 **插件 → dsh-agy → 卸载（Uninstall）**，然后重启。账号数据的可选清理见下文[卸载](#卸载)一节。


## 功能

- **OAuth 登录**: 通过浏览器 OAuth 回调一键登录，支持 headless 粘贴 URL 模式与远程粘贴凭据 blob 通道。
- **双管理入口**: web 和 cli 任选其一，核心功能一致。
- **多账号池**: 加密账号存储、用量感知选号（模型族配额 + OMP 对齐排名）、限流自动轮换、冷却到真实 reset 时间、每账号设备指纹。
- **内联设置界面**: DSH 设置内的 Antigravity 分区，含五个标签页——账号（登录、激活、分组的 5 小时/每周配额窗口、测试调用、指纹与代理管理）、
  模型（逐模型可见性）、配置（思考预算、多模态内联上限）、用量（累计 token 与请求统计）、凭据（导入/导出）。不再是独立页面：入口只存在于 DSH 设置之内。
- **会话头部配额徽章**: 把当前账号最紧的配额窗口（5 小时 / 每周）显示为会话头部的单个数字，
  悬停展开各窗口的剩余额度与重置时间。读取的就是设置面板同一份分组配额窗口，两处不会互相矛盾。
- **模型可见性开关**: 把单个模型从 DSH 模型选择器中隐藏。黑名单语义——只有你主动关闭的才隐藏，
  服务端后续新增的模型仍然可见。
- **用量统计**: 输入 / 输出 / 缓存读 / 缓存写 token、请求数、失败数、限流、轮换、延迟与首 token 时间，
  按账号与模型两个维度聚合。**包含不经过 DSH 的调用**（CLI、验证、测试），这是任何基于会话的统计都看不到的部分。
- **CLI**: `dsh-agy login|status|import|verify|logout`，独立于 harness 运行。

## 效果演示

DSH 设置内的 Antigravity 分区。账号邮箱与项目名已打码。

| 账号 | 模型 |
|:---:|:---:|
| ![账号](https://raw.githubusercontent.com/chaos-03x/dsh-agy/main/assets/zh_accounts.png) | ![模型](https://raw.githubusercontent.com/chaos-03x/dsh-agy/main/assets/zh_models.png) |
| **限额** —— 5 小时与每周窗口 | **用量** —— 累计、按模型、按账号 |
| ![限额](https://raw.githubusercontent.com/chaos-03x/dsh-agy/main/assets/zh_limits.png) | ![用量](https://raw.githubusercontent.com/chaos-03x/dsh-agy/main/assets/zh_usage.png) |

## 其他安装方式

### 路径 A：DSH Web profile（可选，仅用于浏览器里的 `dsh web`）

DSH Desktop 用户请直接看上面的[在 DeepSeek 桌面客户端中使用](#在-deepseek-桌面客户端中使用主要用法)。
只有运行 `dsh web` 的浏览器界面才使用 `web` profile：

```sh
# 1. 向 DSH web profile 安装本分支打好的兼容 tarball（可选）
#    包内已含 lib/，安装时无需再执行构建脚本
dsh plugin --profile web add /absolute/path/to/dsh-agy-0.4.6-compat.1.tgz

# 2. 启动 DSH Web
dsh web

# 3. 打开 设置 → Antigravity，点击该分区内的「登录 / Sign in」
# 完成 Google 授权后，在模型选择器的 Antigravity (agy) 分组中选择模型
```

该分区位于 **设置 → Antigravity**（与「通用」「模型」同级）。没有独立仪表盘页面：旧的 `/agy` 地址已废弃。
本兼容分支没有发布到 npm；npm 上的旧版 `dsh-agy@0.4.6` 不包含 DSH 0.3 适配。


### 路径 B：无桌面 / 纯终端环境（CLI 独立使用）

适用于 Linux VPS、SSH 远程服务器或纯脚本自动化环境：

```sh
# 免全局安装即用（npx / pnpx）
npx dsh-agy login
npx dsh-agy status

# 或全局安装后使用
npm install -g dsh-agy
dsh-agy login          # 交互式 OAuth（浏览器 / --headless 粘贴 / --blob）
dsh-agy status         # 账号列表 + 每模型配额摘要
dsh-agy verify         # 逐账号 refresh + userinfo 校验
dsh-agy import <file>  # 导入 agy CLI auth.json 或凭据 blob（--blob）
dsh-agy logout         # 删除账号
```

## CLI 命令参考

| 命令 | 参数 | 说明 |
|---|---|---|
| `dsh-agy login` | `--headless` — 打印授权 URL，等待粘贴重定向 URL<br>`--blob` — 输出凭据 blob 而不保存账号<br>`--port <n>` — loopback 回调端口（默认 `51121`）<br>`--project <id>` — 绑定登录到指定项目<br>`--timeout <ms>` — 回调超时（默认 `300000`） | 交互式 Google OAuth |
| `dsh-agy status` | — | 账号列表 + 每模型配额摘要 |
| `dsh-agy import <文件...>` | `--blob` — 输入是凭据 blob<br>`--email <email>` — 指定邮箱（跳过 userinfo 校验）<br>`--overwrite` — 覆盖同邮箱的已有账号 | 导入 agy auth.json 文件或凭据 blob（多文件 / 多行粘贴 = 批量导入） |
| `dsh-agy export` | `--index <n>` — 只导出指定账号（默认全部）<br>`--out <dir>` — 每账号写一个 `dsh-agy-<index>.blob` 文件（默认输出到 stdout，每行一个 blob） | 将账号凭据导出为粘贴 blob |
| `dsh-agy verify` | `--index <n>` — 只验证指定账号（默认全部） | refresh + 健康检查 |
| `dsh-agy health` | `--index <n...>` — 只检查指定账号（默认全部启用账号）<br>`--interval <ms>` — 按间隔重复检查 | 批量健康检查（refresh + userinfo），凭据恢复有效的账号自动重新启用 |
| `dsh-agy logout` | `--index <n>` — 账号索引（默认当前 active）<br>`--email <email>` — 账号邮箱 | 删除账号 |

### 每账号代理（Per-account proxy）

每个账号可独立配置代理；凭据落盘加密，展示时脱敏为 `protocol//host:port`。

```sh
dsh-agy login --proxy socks5://user:pass@host:1080
dsh-agy import --proxy <url> file.json
dsh-agy proxy set --index 0 --proxy <url>   # 设置/更新
dsh-agy proxy clear --index 0               # 清除（回退到环境变量代理）
dsh-agy proxy test --index 0                # TCP 2s fast-fail 探测
dsh-agy proxy list                          # 脱敏列表
dsh-agy status                              # 展示 proxy 列（脱敏 host:port）
```

回退：未配置每账号代理时，请求走 `EnvHttpProxyAgent`（`HTTP_PROXY`/`HTTPS_PROXY` 且遵循 `NO_PROXY`）。每账号代理忽略 `NO_PROXY`、fail-closed（代理不可达则跳过该账号、不写冷却并清除亲和），且 loopback 目标（`localhost`/`127.0.0.1`/`::1`）始终强制直连。

设置 → Antigravity → 账号详情内有 Proxy 行 `[输入框] [保存][清除][测试]`，显示脱敏 `host:port`；读写与探测都走管理 RPC（`account.proxy` / `account.proxyTest`）。「保存」要求输入非空——清除已有代理是显式的「清除」动作，不会因误点空保存而丢失。「测试」探测的是输入框里的内容，所以未保存的代理可以先测再存；结果在提示行里显示可达/不可达，无可探测对象时按钮置灰并把原因放在悬停提示上。

工具栏「刷新」除重载账号列表与用量账本外，还会突破 5 小时/每周配额窗口的 10 分钟 TTL 缓存重新测量——这次强制探测会回报刷新了几个账号，因此点击不会毫无反馈。自动重载仍遵守 TTL，不产生上游调用。

### 路径 C：本地源码开发与调试（Link 模式，本兼容分支）

```sh
git clone https://github.com/zivzeng99-zfl/dsh-agy.git
cd dsh-agy && pnpm install && pnpm run build
dsh plugin --profile web link .
```

独立 CLI 要求 Node >= 20.18.1。DSH 0.3 本身要求 Node 24.22.3+（或 26.13.1+）；
本兼容构建及校验使用 DSH 随附的 Node 24.22.3 / pnpm 11.28.5 完成。

## 卸载

```sh
# 1. 从已安装该插件的 profile 移除 DSH 插件
#    DSH Desktop 建议直接在 插件 → dsh-agy → 卸载，然后重启客户端
dsh plugin --profile desktop remove dsh-agy
# 如果也装进了独立的 dsh web profile，可再执行：
dsh plugin --profile web remove dsh-agy

# 2. 卸载 CLI
npm uninstall -g dsh-agy

# 3. 可选：删除本地账号数据（整个 agy 数据文件夹）
dsh-agy logout              # 先删除账号（或跳过）
rm -rf ~/.dsh/agy           # 账号、用量统计、模型可见性、思考预算、最近请求
# 只删除 ~/.dsh/.credentials.yaml 中的 AGY_MASTER_KEY 行——保留其他键！
# （从 ≤0.4 升级可能在 ~/.dsh 本身留下旧版文件：rm -f ~/.dsh/agy-*.json）

# 4. 可选：撤销 Google 侧授权
#    Google 账号安全设置 → 第三方访问 → 撤销 "Antigravity"
```

删除本地文件**不会**撤销 Google 侧的 token——refresh token 在过期或你在 Google 账号
安全设置中手动撤销前仍然有效。

## 其他你可能关心的事

### 思考预算（reasoning effort）

思考预算是 API 里的一个隐藏参数，用来控制模型思考的努力程度。上游给其中几个取值起了名字，这就是你在模型选择器里看到的 reasoning effort（high / medium / low）。填入预算会替换掉原本的 high / medium / low 传给模型，而不是叠加。

因此，自定义预算可以达到以下效果：

- **让低档想得更多** —— 在 `Low` 行填入较大数值。
- **让高档想得更少**（更快、更省）—— 在 `High` 行填入较小数值。
- **获得最大思考** —— 直接选 `High`，不必填值。
- **恢复该档默认** —— 清空该行。

模型会基于预算，根据问题难度自适应调整思考长短。这张表格展示了测试中，Gemini 3.8 Flash 在不同预算下，对不同难度题目的实际思考消耗（单位：token）：

| 设置 | 简单题 | 中等题 | 困难题 |
|---|---|---|---|
| Default | ~135 | ~1,100 | ~48,700 |
| Low | ~50 | 0 | ~9,000 |
| Medium | ~150 | ~870 | ~60,400 |
| High | ~165 | ~1,855 | ~63,400 |
| 填入 65535 | ~185 | ~2,130 | ~62,900 |

填入最大值（65535）与选 High 在困难题上完全相同，但可以提高简单题和中等题的思考程度（约 10–15%）。数值决定效果——同一数值填在任意一行，发出的请求完全相同。

注：困难题使用一道组合计数推导题（推导铺砖递推式并求第 40 项），中等题使用一道数论证明题（证明 n⁴+4 恒为合数），简单题使用一道两位数乘法。

### 轮换机制

用量感知选号：多账号时，按请求模型对应的后端计数器族（`gemini-*` → Google、
`claude-*` → Anthropic、`gpt-*` → OpenAI）排序——即将到期且仍有额度的账号优先
使用（"不用白不用"），接近耗尽的族会被避开，完全耗尽的族会把账号阻断到真实
reset 时间。

每个族都测量**两个**窗口，因为它们按不同节奏回满：

| 窗口 | 回满周期 | 判定耗尽 | 阻断至 |
|---|---|---|---|
| 5 小时滚动 | 每 5 小时 | 剩余低于 15% | 5 小时窗口的 reset |
| 每周 | 每 7 天 | 剩余不足 1% | **周**窗口的 reset |

两个闸门互相独立。一个族完全可能 5 小时预算还剩 90%、但周额度已经用尽——四次
5 小时回满也换不回周预算——因此周额度耗尽的账号会被轮换掉，而不是被选中后请求
失败。两个阈值刻意不同（5 小时的 15% ≈ 45 分钟余量；一周的 1% ≈ 1.7 小时）：
5 小时判断晚了的代价是最多等五小时，周判断晚了的代价是账号停摆数天。

周额度只来自 `retrieveUserQuotaSummary`——逐模型的 `fetchAvailableModels` 探测
完全没有窗口字段——且一次两个窗口都未上报的探测无法抹掉已知耗尽的读数。

429 (Too Many Requests)响应：

| 分类 | 行为 |
|---|---|
| `soft_rate_limit`（Retry-After < 3s） | 同账号立即重试，不冷却 |
| `rate_limited` | 冷却到服务端上报的 reset 时间（上限 30 分钟，无上报时 5 分钟）+ 切换到下一账号（单账号时冷却后重试同号） |
| `quota_exhausted`（"quota reached"/"individual quota"/RESOURCE_EXHAUSTED…） | 冷却到服务端上报的 reset 时间（上限 24 小时）——到点前不再尝试调用该账号 |
| `unknown` | 指数退避 |

401/403 → 账号吊销（标记需重新认证）。成功重置失败计数。

### 风险管控（环境开关）

| 环境变量 | 作用 |
|---|---|
| `DSH_AGY_DISABLE=1` | 总开关：插件不注册任何东西（provider + 设置分区 + 会话头部配额徽章 + OAuth 回调），CLI 拒绝运行。 |
| `DSH_AGY_FINGERPRINT_MODE=stable` | 每账号固定一个客户端身份——不做逐请求随机头、不再生指纹（OMP 式固定客户端姿态）。默认 `dynamic` 保持逐请求随机。 |
| `DSH_AGY_HEALTH_INTERVAL_MS=<ms>` | harness 内后台批量健康探测（按间隔 refresh + userinfo）；默认关闭。 |
| `DSH_AGY_IDLE_TIMEOUT_MS=<ms>` | 单次 SSE 读的静默预算（默认 `180000`，即 3 分钟；`0` 关闭）。body 不再出字节时放弃该次读取，而不是让整轮挂死；每来一个字节即重置，因此长时间的推理停顿不受影响。亦接受 `AGY_IDLE_TIMEOUT_MS` 别名。 |
| `DSH_AGY_MULTIMODAL_MAX_INLINE_MB=<mb>` | 非图片多模态文件的单文件内联上限（MB，1–100）。优先于「配置」标签页里的设置；无法解析或越界的值会被忽略，回落到已保存值或 20MB 默认值。 |
| `AGY_CLIENT_ID` / `AGY_CLIENT_SECRET` | 自备 OAuth App 逃生通道：覆盖内置的公开 Antigravity 客户端凭据。 |


### 关于缓存命中：为什么达不到 DeepSeek V4 的 99%？

结论：**缓存命中策略由模型提供商（在我们的项目中，指的是 Antigravity）的缓存机制决定；agy 的机制有
两处和 DeepSeek 不同，决定了它的命中率天然比 DeepSeek 低一截。**

**第一处不同：缓存的启用门槛。** DeepSeek 的缓存默认开启没有门槛，
它的第一个请求就能命中之前缓存的系统提示。而 agy 的 gemini 系模型要求
请求消息前缀达到约 16k token 才开始缓存，而 DSH 的默认裸系统提示
（System Prompt）只有约 13k token，低于这个门槛——所以每个新对话的
前一两个请求必然是 0%，要累积消息大小 > 16k 才开始命中。

**第二处不同：缓存更新的速度。** DeepSeek 在每个请求结束时立即更新缓存，
每轮对话中只有最新那条消息没命中，命中率接近 100%。agy 的缓存更新慢半拍，
本轮新增的内容，不会在下一轮被命中——要等大约两轮后才进入缓存生效，中间这一
两轮对相同内容的请求全部算"未命中"。结果每轮都有约 1.5 到2 倍新增量的内容
无法命中。长对话的命中率会随上下文增长持续上升，理论上限由模型上下文窗口决定。

**实用建议**

- 别期待 agy 能达到 99%：差距来自上游机制，没有优化空间。
- 如果你真的有什么奇怪的数字强迫症，往 System Prompt 里塞一些自定义内容（MCP / 工具定义 / 角色扮演 ...）。

### 存储与密钥

所有 agy 数据文件统一放在一个文件夹 `~/.dsh/agy/`（`$DSH_HOME` 可整体迁移）。
从 ≤0.4 升级后，首次启动时会把 `~/.dsh/` 下的旧版文件一次性原子改名挪进去；此后
如果旧路径又出现同名文件，说明还有旧版本进程在运行——会有一次警告说明这一点。

- 账号：`~/.dsh/agy/agy-accounts.json`，AES-256-GCM 加密；主密钥在
  `~/.dsh/.credentials.yaml`（`AGY_MASTER_KEY`，0600）。`$DSH_HOME` 可整体迁移。
- 模型可见性：`~/.dsh/agy/agy-models.json`（0600）——被隐藏模型的名单，只记录你关闭掉的模型，重新打开即删除对应条目。
- 多模态内联上限：`~/.dsh/agy/agy-multimodal.json`（0600）——单文件内联上限（MB）。
  字段缺失即表示使用内置的 20MB 默认值。
- 用量统计：`~/.dsh/agy/agy-stats.json`（0600）——累计计数器加一个滚动 30 天窗口。计数在文件锁下合并，
  因此多个进程（桌面端、web profile 服务、CLI）可并发记录而不会互相覆盖。
- 最近请求：`~/.dsh/agy/agy-recent.json`（0600）——最近 200 条请求与轮换记录，落盘后
  面板在重启后仍可见，也能看到其他进程的历史（外部进程的新记录 ≤30s 到达）。
- 指纹池（版本串/SDK 客户端）可通过 `~/.dsh/agy/agy-fingerprint-data.json` 覆盖——
  无需发版即可更新。
- 以上文件均不存 token、代理或 project id——只存账号 email；token 加密存在账号文件里，
  主密钥存在凭据文档里。


## ⚠️ 风险声明

本插件使用 Antigravity 桌面产品内置的 Google consumer OAuth 客户端，并在该产品
之外使用 Antigravity Cloud Code API。这可能违反 Antigravity 服务条款。
**风险自负**——账号可能被限流、降级或封禁。多账号轮换、设备指纹与
签名绕过 sentinel 默认开启，设计上用于规避上游限制；请自行评估使用方式与账号后果。


## 参考项目与借鉴内容

本项目参考了以下 MIT 许可项目的逻辑与数据：

| 来源 | 内容 |
|---|---|
| [opencode-antigravity-auth](https://github.com/NoeFabris/opencode-antigravity-auth)（已归档） | OAuth 流程形态、账号存储 schema 与版本化迁移、429/退避概念、指纹设计 |
| [antigravity-claude-proxy PR #170](https://github.com/badrisnarayanan/antigravity-claude-proxy/pull/170) | 设备指纹生成（经 opencode-antigravity-auth 移植） |
| [OmniRoute](https://github.com/diegosouzapw/OmniRoute) | Wire 格式（envelope/头/SSE）、端点顺序、`agy` token 文件解析、粘贴凭据 blob 编解码、thoughtSignature 重放、429 分类引擎 |
| [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) | 插件壳、`LlmAdapter` seam、DSH 约定 |

## 开发

```sh
pnpm install
pnpm test                      # vitest，fixture 驱动，无网络
pnpm run record:fixtures       # 重新录制真实 API fixture（需真实账号）
pnpm run e2e                   # 真实账号端到端（需 AGY_REFRESH_TOKEN）
pnpm run debug:request         # 端点/头二分探测
pnpm run verify:tools          # 真实两轮工具签名验证
npm pack --dry-run             # 验证发布产物
```
