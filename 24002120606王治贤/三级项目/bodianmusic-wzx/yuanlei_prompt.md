# AI 开发指令记录

> 姓名：王治贤 | 学号：24002120606 | 时间：2026-11-29 | 大模型：GLM-5.3-Flash
>
> 本文件追加记录每次向 AI 发出的开发指令（禁止覆盖已有内容），格式：时间 | 提示词全文 | 大模型名称。

## 2026-11-29 | 大模型：GLM-5.3-Flash

先搭建完整项目目录骨架：frontend/、backend/。
生成：.gitignore、backend/.env 配置注释样例、backend/yuan_interface.md、backend/yuan_database.md、yuanlei_prompt.md。
初始化 backend/package.json，安装依赖 express dotenv cors multer mysql2。
.env 文件仅写占位配置：LLM_API_KEY、LLM_BASE_URL、LLM_MODEL、MySQL 连接配置，不要填入真实密钥。

## 2026-11-29 | 大模型：GLM-5.3-Flash

基于已经生成的项目骨架完成后端开发：
1. 实现POST /api/ai/chat硅基流动代理接口，参考实验文档样例；统一响应格式，终端打印messages入参、模型返回，异常捕获自定义错误码。
2. 在backend/yuan_database.md编写MySQL建表SQL：知识库文档表、文档分片表、会话表、消息表，附带至少8条测试数据。
3. 实现RAG全部后端业务接口：文件上传、知识库列表、文档删除、RAG检索问答接口；实现文档解析切分，模拟Top‑K片段检索；拼装system提示词，约束模型基于知识库作答。
4. 更新 backend/yuan_interface.md，补全全部接口文档。
输出所有修改后的后端全部代码文件。

## 2026-11-29 | 大模型：GLM-5.3-Flash

基于已经完成的后端代码，编辑全部前端代码，仅原生HTML/CSS/JS，禁止框架、禁止CDN。
1. frontend/index.html首页放置页面跳转入口；
2. 知识库管理页面：实现文件上传、上传状态展示、文件列表展示、删除文档；
3. RAG问答聊天页面：消息气泡区分用户与AI；Enter发送，Shift+Enter换行；loading状态；回答展示知识库引用来源；
4. 所有fetch请求，浏览器console打印请求与响应，页面做简单自适应；
输出frontend目录全部完整文件代码。

## 2026-11-29 | 大模型：GLM-5.3-Flash

对整个RAG知识库项目做整体检查：
1. 确认端口8606；确认密钥只存在.env，无硬编码泄露；
2. 核对统一响应格式 {code,msg,data}；
3. 核对 yuan_interface.md、yuan_database.md、README.md文档完整；
4. 补全异常分支：空输入、上传非法文件、接口超时、大模型调用失败兜底；
输出修正后的完整文件，同时简单说明项目测试要点。

## 2026-11-30 | 大模型：GLM-5.3-Flash

帮我启动后端服务器，并检验知识库与ai回答是否可运行
