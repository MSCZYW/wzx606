# 接口记录文件

> 姓名：王治贤 | 学号：24002120606 | 时间：2026-11-29 | 大模型：GLM-5.3-Flash
>
> 本文件用于记录所有后端接口。每次创建或修改接口后追加一条记录（禁止覆盖已有内容），
> 格式：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间。
> 统一 JSON 响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，code=0 表示成功，非 0 表示失败。

## 错误码约定

| 错误码 | 含义 |
| --- | --- |
| 0 | 成功 |
| 4001 | 参数错误 |
| 4002 | 文件格式不支持（仅支持 .txt / .md） |
| 4003 | 文件内容为空 |
| 4004 | 文档或会话不存在 |
| 4005 | 上传文件大小超限（> 5MB） |
| 4040 | 接口不存在 |
| 5000 | 服务器内部错误 |
| 5001 | 大模型调用失败（含平台错误、网络错误） |
| 5002 | 大模型响应超时（60s） |
| 5003 | 数据库操作失败 |

> 补充：请求体非法 JSON / 超过 2MB 时，全局异常处理统一返回 4001。

## 接口明细

### 1. POST /api/ai/chat —— 大模型对话代理（硅基流动）
- 修改时间：2026-11-29
- 请求参数：body JSON，`messages` 为必填非空数组，元素形如 `{ "role": "system|user|assistant", "content": "文本" }`
- 请求示例：
```json
{
  "messages": [
    { "role": "system", "content": "你是一个友好的音乐助手" },
    { "role": "user", "content": "推荐三首适合跑步的歌" }
  ]
}
```
- 响应示例（成功）：
```json
{ "code": 0, "msg": "对话成功", "data": "推荐以下三首歌：……" }
```
- 响应示例（失败）：
```json
{ "code": 5001, "msg": "大模型调用失败：大模型平台返回错误：HTTP 401", "data": null }
```
- 说明：后端从 .env 读取 LLM_API_KEY / LLM_BASE_URL / LLM_MODEL 组装请求转发至硅基流动
  `/chat/completions`（stream=false），前端不接触密钥；终端打印 messages 入参与模型返回。

### 2. POST /api/rag/upload —— 知识库文件上传（解析切分入库）
- 修改时间：2026-11-29
- 请求参数：multipart/form-data，字段名 `file`，仅支持 .txt / .md，大小 ≤ 5MB
- 请求示例：`curl -F "file=@知识库.txt" http://localhost:8606/api/rag/upload`
- 响应示例（成功）：
```json
{
  "code": 0, "msg": "上传并解析成功",
  "data": { "wzx_doc_id": 9, "wzx_doc_name": "知识库", "wzx_file_name": "知识库.txt", "wzx_file_size": 1024, "wzx_chunk_count": 3 }
}
```
- 响应示例（失败，格式不支持）：
```json
{ "code": 4002, "msg": "文件格式不支持：仅支持 .txt / .md 文本文件", "data": null }
```
- 响应示例（失败，大小超限）：
```json
{ "code": 4005, "msg": "文件大小超限：最大 5MB", "data": null }
```

### 3. GET /api/rag/documents —— 知识库文档列表
- 修改时间：2026-11-29
- 请求参数：无
- 响应示例（成功）：
```json
{
  "code": 0, "msg": "查询成功",
  "data": { "total": 2, "list": [
    { "wzx_doc_id": 2, "wzx_doc_name": "歌曲下载规则", "wzx_file_name": "歌曲下载规则.txt", "wzx_file_type": "txt", "wzx_file_size": 800, "wzx_chunk_count": 1, "wzx_status": "已解析", "wzx_created_at": "2026-11-29T14:00:00.000Z" },
    { "wzx_doc_id": 1, "wzx_doc_name": "会员权益说明", "wzx_file_name": "会员权益说明.txt", "wzx_file_type": "txt", "wzx_file_size": 1024, "wzx_chunk_count": 2, "wzx_status": "已解析", "wzx_created_at": "2026-11-29T14:00:00.000Z" }
  ] }
}
```

### 4. DELETE /api/rag/documents/:id —— 文档删除（连带分片与本地文件）
- 修改时间：2026-11-29
- 请求参数：路径参数 `id`（正整数），如 `/api/rag/documents/2`
- 响应示例（成功）：
```json
{ "code": 0, "msg": "删除成功", "data": { "wzx_doc_id": 2 } }
```
- 响应示例（失败，文档不存在）：
```json
{ "code": 4004, "msg": "文档不存在：ID=99", "data": null }
```

### 5. POST /api/rag/chat —— RAG 检索问答
- 修改时间：2026-11-29
- 说明：模拟 Top-K 片段检索（关键词打分，默认 K=3）→ 拼装 system 提示词（约束仅基于知识库作答并标注引用）→ 转发大模型 → 会话/消息落库
- 请求参数：body JSON，`question` 必填；`session_id` 可选（不传则新建会话）；`top_k` 可选
- 请求示例：
```json
{ "question": "云音会员一个月多少钱？", "session_id": 1, "top_k": 3 }
```
- 响应示例（成功）：
```json
{
  "code": 0, "msg": "检索问答成功",
  "data": {
    "wzx_session_id": 1,
    "wzx_answer": "普通会员每月8元，超级会员每月15元……【引用来源：片段1】",
    "wzx_sources": [
      { "wzx_chunk_id": 1, "wzx_doc_id": 1, "wzx_doc_name": "会员权益说明", "wzx_score": 4 },
      { "wzx_chunk_id": 2, "wzx_doc_id": 1, "wzx_doc_name": "会员权益说明", "wzx_score": 1 }
    ],
    "wzx_hit_count": 2
  }
}
```
- 响应示例（失败）：
```json
{ "code": 4001, "msg": "参数错误：question 不能为空", "data": null }
```

