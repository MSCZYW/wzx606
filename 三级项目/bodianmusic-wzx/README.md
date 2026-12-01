# 波点音乐移动端复刻 + RAG 知识库问答项目

> 姓名：王治贤　学号：24002120606　课程：高级网页设计 I（LLM 应用设计实验）

## 项目介绍

本项目在 QQ 音乐移动端复刻（星空黑风格、9 个页面）的基础上，按前后端分离架构扩展了
**LLM 应用能力**：Node.js + Express 中间层代理调用硅基流动大模型，实现 **知识库管理（RAG）**
选题 —— 文档上传解析、切分入库、模拟 Top-K 片段检索、基于知识库的智能问答与引用来源标注。

### 页面清单（frontend/）

| 序号 | 文件名 | 页面名称 | 说明 |
| ---- | ------ | -------- | ---- |
| 1 | index.html | 首页（发现音乐） | 一级页面，含知识库/AI 问答跳转入口 |
| 2 | category.html | 栏目首页（音乐分类） | 二级页面 |
| 3 | detail.html | 歌曲详情（内容页） | 三级页面 |
| 4 | mine.html | 我的（个人中心） | 个人页面 |
| 5 | setting.html | 个人设置 | 个人页面 |
| 6 | search.html | 搜索页面 | 功能页面 |
| 7 | playlist.html | 我的歌单 | 功能页面 |
| 8 | player.html | 播放页面 | 功能页面 |
| 9 | admin.html | 后台管理 | 后台页面 |
| 10 | kb.html | 知识库管理 | RAG：文件上传、状态展示、文档列表、删除文档 |
| 11 | rag.html | AI 知识问答 | RAG：消息气泡、Enter 发送 / Shift+Enter 换行、loading、引用来源 |

### 目录结构

```
qqmusic-wzx/
├── frontend/                 # 前端（原生 HTML/CSS/JS，无框架无 CDN）
│   ├── *.html                # 11 个页面
│   ├── css/                  # 按页面命名的样式表（含学号姓名）
│   ├── js/                   # wzx-*.js 脚本 + wzx-data.js 本地数据源
│   ├── fonts/                # iconfont 图标
│   └── images/               # 图片资源
├── backend/                  # 后端（Node.js + Express，RESTful + MVC）
│   ├── app.js                # 入口：cors、静态托管、路由、日志、异常兜底
│   ├── config/wzx-db.js      # MySQL 连接池
│   ├── routes/wzx-ai.js      # /api/ai 路由
│   ├── routes/wzx-rag.js     # /api/rag 路由 + multer 上传配置
│   ├── controllers/          # AI 代理 / RAG 业务控制器
│   ├── services/             # LLM 调用、文档解析切分、Top-K 检索、提示词拼装
│   ├── models/wzx-rag-model.js # 四张表的数据访问
│   ├── utils/wzx-response.js # 统一响应 { code, msg, data }
│   ├── yuan_interface.md     # 接口文档（错误码表 + 5 个接口明细）
│   ├── yuan_database.md      # 建库建表 SQL + 测试数据（可完整重建数据库）
│   └── .env                  # 密钥与数据库凭据（仅本地保存，已加入 .gitignore）
├── .gitignore                # 排除 node_modules、.env、backend/uploads
└── yuanlei_prompt.md         # AI 开发指令记录
```

## 后端接口清单（端口 8606，统一 /api/ 前缀）

| 接口路径 | 方法 | 功能 |
| -------- | ---- | ---- |
| /api/ai/chat | POST | 硅基流动 chat/completions 代理（密钥仅存服务端） |
| /api/rag/upload | POST | 知识库文件上传（.txt/.md，≤5MB，解析切分入库） |
| /api/rag/documents | GET | 知识库文档列表 |
| /api/rag/documents/:id | DELETE | 删除文档（连带分片与本地文件） |
| /api/rag/chat | POST | RAG 检索问答（模拟 Top-K → system 提示词 → 大模型 → 落库） |

统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，code=0 成功。
完整请求/响应示例与错误码表见 `backend/yuan_interface.md`。

## 环境要求与启动步骤

1. Node.js 24+、MySQL 8.0
2. 后端依赖：进入 `backend/` 执行 `npm i`（或 cnpm/pnpm）
3. 配置 `backend/.env`（模板已含占位符，填入真实值）：

```env
LLM_API_KEY=你的硅基流动密钥
LLM_BASE_URL=https://api.siliconflow.cn/v1
LLM_MODEL=deepseek-ai/DeepSeek-V4-Flash
DB_USER=root
DB_PASSWORD=你的MySQL密码
DB_HOST=127.0.0.1
DB_NAME=wzx_qqmusic
PORT=8606
```

> 兼容说明：`LLM_API_KEY / LLM_BASE_URL / LLM_MODEL` 与 `SILICONFLOW_API_KEY /
> SILICONFLOW_BASE_URL / SILICONFLOW_MODEL` 两组变量名均可识别，优先读取前者。

4. 建库建表：按 `backend/yuan_database.md` 顺序执行 SQL（含 8 条以上测试数据）
5. 启动：`node backend/app.js`，浏览器访问 `http://localhost:8606`
   （首页可跳转「知识库管理」「AI 知识问答」）
6. 也可直接双击 frontend 下 HTML（本地数据页面可用）；RAG 页面需经后端访问

## 安全说明

- API Key 与数据库凭据**仅**存在于 `backend/.env`，未在任何代码、前端页面、文档中硬编码
- `.env` 与 `backend/uploads/` 均已加入 `.gitignore`，不会被提交
- 前端通过后端代理访问大模型，浏览器不接触密钥

## 测试要点

- 正常输入：上传 txt/md → 列表出现 → RAG 提问命中知识库 → 回答带引用来源
- 异常分支：空问题（4001）、非法格式上传（4002）、超 5MB（4005）、空文件（4003）、
  删除不存在文档（4004）、密钥错误（5001）、大模型响应超时（5002，60s）、
  数据库未启动（5003）、非法 JSON 请求体（4001）、不存在接口（4040）
- 浏览器 console 会打印每次 fetch 的请求与响应（console.log / console.error）
- 终端会打印每次请求日志、messages 入参、Top-K 命中情况与模型返回

## 遵守的作业约束

- 前端仅原生 HTML/CSS/JS，不使用任何框架、CDN；布局选择器以 wzx 开头
- 后端 RESTful + MVC，端口固定 8606，cors 全开放，统一 JSON 响应
- 每个文件头部含「姓名：王治贤 | 学号：24002120606」注释
- 数据库凭据写入 .env，不出现于代码与文档；.env 加入 .gitignore
