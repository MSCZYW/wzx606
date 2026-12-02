/**
 * 姓名：王治贤 | 学号：24002120606 | 时间：2026-11-29 | 大模型：GLM-5.3-Flash
 * 后端入口：Express 中间层，托管 frontend 静态资源，注册 /api/ai 与 /api/rag 路由
 * 统一响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，code=0 成功
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');

const wzxResponse = require('./utils/wzx-response');
const wzxAiRoutes = require('./routes/wzx-ai');
const wzxRagRoutes = require('./routes/wzx-rag');

const wzxApp = express();
const wzxPort = Number(process.env.PORT || 8606);

// 开放全部跨域（课程作业配置）
wzxApp.use(cors());
wzxApp.use(express.json({ limit: '2mb' }));

// 请求日志：打印方法与路径，便于取证（必须注册在路由之前才能生效）
wzxApp.use((wzxReq, wzxRes, wzxNext) => {
  console.log(`[请求] ${wzxReq.method} ${wzxReq.originalUrl}`);
  wzxNext();
});

// 托管前端静态资源目录
wzxApp.use(express.static(path.join(__dirname, '..', 'frontend')));

// 业务路由（统一 /api/ 前缀）
wzxApp.use('/api/ai', wzxAiRoutes);
wzxApp.use('/api/rag', wzxRagRoutes);

// 404 兜底（自定义错误码 4040）
wzxApp.use((wzxReq, wzxRes) => {
  wzxResponse.wzxFail(wzxRes, 4040, '接口不存在：' + wzxReq.method + ' ' + wzxReq.originalUrl);
});

// 全局异常兜底（自定义错误码 5000；JSON 解析类错误映射为 4001 参数错误）
wzxApp.use((wzxErr, wzxReq, wzxRes, wzxNext) => {
  console.error('[异常]', wzxErr.message);
  if (wzxErr.type === 'entity.parse.failed') {
    return wzxResponse.wzxFail(wzxRes, 4001, '参数错误：请求体不是合法 JSON');
  }
  if (wzxErr.type === 'entity.too.large') {
    return wzxResponse.wzxFail(wzxRes, 4001, '参数错误：请求体超过 2MB 大小限制');
  }
  wzxResponse.wzxFail(wzxRes, 5000, '服务器内部错误：' + wzxErr.message);
});

wzxApp.listen(wzxPort, () => {
  console.log('后端服务已启动：http://localhost:' + wzxPort);
  const wzxBase = process.env.LLM_BASE_URL || process.env.SILICONFLOW_BASE_URL || '(未配置)';
  const wzxModel = process.env.LLM_MODEL || process.env.SILICONFLOW_MODEL || '(未配置)';
  console.log('模型配置：LLM_BASE_URL=' + wzxBase + '，LLM_MODEL=' + wzxModel);
});

module.exports = wzxApp;
