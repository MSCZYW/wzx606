/**
 * 姓名：王治贤 | 学号：24002120606 | 时间：2026-11-29 | 大模型：GLM-5.3-Flash
 * /api/ai 路由：POST /api/ai/chat 硅基流动代理接口
 */
const router = require('express').Router();
const wzxAiController = require('../controllers/wzx-ai-controller');

router.post('/chat', wzxAiController.wzxChat);

module.exports = router;

