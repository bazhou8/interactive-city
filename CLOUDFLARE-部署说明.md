# 互动城市 · 发布页部署教程（Cloudflare Pages）

这是一份从零开始的部署说明。整个站点是**纯静态**的（只有 HTML / CSS / JS / 图片），
不需要服务器、不需要数据库、不需要备案，免费即可上线。

---

## 一、你会部署什么

部署完成后，访客打开你的网址会看到一个发布页（首页），页面上有：

- 品牌与玩法介绍、手机/电脑实机小图
- 中文 / 日本語 / 한국어 / English 四个语言直达游戏入口
- 主按钮现在显示为「即将发布」（正式上线后可改回可进入）

发布页里还附带了一份**完整可玩的游戏**（`game/` 目录），包含前台与后台：

```
landing-page/                 ← 要上传的整个文件夹
├── index.html               发布页首页（入口文件）
├── images/                  14 张展示小图（手机 + 电脑）
├── game/                    完整游戏
│   ├── index.html           游戏前台
│   ├── admin.html           游戏后台（默认 PIN 1999）
│   ├── css/  js/  assets/   样式、脚本、图片资源
└── CLOUDFLARE-部署说明.md   本教程
```

> 关键点：**上传时要把整个 `landing-page` 文件夹的内容传上去**，不能只传 `index.html`，
> 否则图片和游戏会丢失。

---

## 二、部署前：本地先预览一遍

在上传到网上之前，先在电脑上双击 `index.html` 用浏览器打开，确认：

1. 首页能正常显示，图片都加载出来；
2. 点顶部「玩法亮点 / 实机画面 / 前台导览」能正常滚动跳转；
3. 点四个语言入口（中文/日本語/한국어/English）能进入游戏并正确切换语言。

如果本地打开就缺图或报错，先检查是不是移动过文件、导致 `images/`、`game/` 路径不对。

---

## 三、部署到 Cloudflare Pages（推荐，免费）

### 准备工作

1. 打开 https://dash.cloudflare.com 注册 / 登录一个账号（免费）。
2. 把 `landing-page` 文件夹**压缩成 zip**（右键 → 压缩为 zip）。

### 方法一：拖拽上传（最简单，适合一次性发布）

1. 进入 **Workers & Pages** → 点 **Create** → 选 **Pages** → 选 **Upload assets**（上传资产）。
2. 项目名称填一个英文名字，例如 `interactive-city`（只能用小写字母、数字、连字符）。
3. 把压缩包**直接拖进上传区域**，或点浏览选中它。
4. 点 **Deploy site**，等待约 30 秒。
5. 成功后会得到一个免费网址：`https://你的项目名.pages.dev`，发布页就上线了。

> 入口文件是根目录的 `index.html`，Cloudflare 会自动识别，无需任何构建配置。

### 方法二：连接 Git 仓库（适合以后经常更新）

1. 把 `landing-page` 里的**全部内容**推送到你的 GitHub / GitLab 仓库。
2. Cloudflare → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**。
3. 选择仓库，构建配置按下面填：
   - Framework preset：**None**
   - Build command：**留空**
   - Build output directory：**`/`**（根目录，因为 `index.html` 就在根目录）
4. 点 **Save and Deploy**。
5. 以后每次 `git push`，网站会自动重新发布，不用再手动上传。

### 方法三：命令行 Wrangler（适合开发者）

```bash
# 1. 安装 wrangler
npm install -g wrangler

# 2. 登录（会自动打开浏览器授权）
wrangler login

# 3. 进入发布页目录并部署
cd landing-page
wrangler pages deploy . --project-name=interactive-city
```

部署完成后，终端会直接输出访问地址。

---

## 四、绑定自己的域名（可选）

如果你想用自己的域名（例如 `game.example.com`）：

1. 进入该 Pages 项目 → **Custom domains** → **Set up a custom domain**。
2. 填入你的域名，按提示在你的域名服务商处添加一条 **CNAME** 解析记录。
3. Cloudflare 会自动签发免费 SSL 证书，等待解析生效即可用 `https://` 访问。

---

## 五、正式上线前要改的两处

目前是「即将发布」状态，正式开放游戏时建议做这两步（都在 `index.html` 里）：

1. 把三处按钮文字 `🔔 即将发布` 改回 `▶ 进入游戏`，并把
   `href="#start"` 改回 `href="game/index.html"`。
   （用编辑器搜索「即将发布」，全部替换即可。）
2. 页脚的版权 / 鸣谢文字按你的实际信息填写。

改完后重新部署一次即可生效。

---

## 六、以后如何更新内容

- **拖拽上传的项目**：回到项目页 → **Deployments** → **Create a new deployment**（或重新拖一次压缩包），会生成一个新版本。
- **Git 连接的项目**：改完文件后 `git add` → `git commit` → `git push`，Cloudflare 自动更新。
- **Wrangler**：重新执行一次 `wrangler pages deploy . --project-name=interactive-city`。

Cloudflare 会保留历史版本，出问题可以在 **Deployments** 里一键回滚到旧版本。

---

## 七、常见问题

| 问题 | 原因与解决 |
| --- | --- |
| 打开是空白页 | 确认上传的是 `index.html` 所在这一层的文件，而不是它外面的文件夹 |
| 图片不显示 | `images/` 目录没一起上传，或压缩时层级多套了一层文件夹 |
| 点语言入口进不去游戏 | `game/` 目录没上传完整，重新上传整个目录 |
| 游戏里文字没翻译 | 少数浏览器缓存了旧脚本，强制刷新（`Ctrl+F5`）再试 |
| 后台登录不了 | 默认 PIN 是 `1999`，在后台登录框输入即可 |
| 地址是 `http` 想换 `https` | 在 Custom domains 绑定域名，或确认强制 HTTPS 已开启 |

---

## 八、后台与安全提示

- 后台入口：`https://你的域名/game/admin.html`，默认 PIN `1999`。
- 部署公开后，**建议在后台「系统设置」里修改默认 PIN**，避免他人改动配置。
- 游戏存档保存在访客自己的浏览器（localStorage），不会上传到服务器；不同设备之间存档不互通。
- 四语切换只影响界面文字，不影响存档数据。

---

需要我把这份教程也导出成 Word / PDF 方便发给别人吗？

> 自动部署验证：本站已通过 Git 集成连接 GitHub，push 到 main 会自动部署。

> 自动部署验证：本站已通过 Git 集成连接 GitHub，push 到 main 会自动部署。
