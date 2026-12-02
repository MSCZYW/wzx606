/**
 * 姓名：王治贤 | 学号：24002120606 | 时间：2026-11-29 | 大模型：GLM-5.3-Flash
 * /api/ai 控制器：大模型对话代理
 * 错误码约定：4001 参数错误 | 5001 大模型调用失败 | 5002 大模型响应超时
 */
const wzxResponse = require('../utils/wzx-response');
const wzxLlmService = require('../services/wzx-llm-service');

const wzxChat = async (wzxReq, wzxRes) => {
  const { messages } = wzxReq.body || {};
  console.log('请求体：', messages);

  // 参数校验：messages 必须为非空数组，且每条含合法 role 与 content
  const wzxValidRoles = ['system', 'user', 'assistant'];
  const wzxInvalid = !Array.isArray(messages) || messages.length === 0 ||
    messages.some((wzxMsg) => !wzxMsg || !wzxValidRoles.includes(wzxMsg.role) ||
      typeof wzxMsg.content !== 'string' || wzxMsg.content.trim() === '');
  if (wzxInvalid) {
    return wzxResponse.wzxFail(wzxRes, 4001,
      '参数错误：messages 必须为非空数组，元素形如 { role: "system|user|assistant", content: "文本" }');
  }

  try {
    const wzxResult = await wzxLlmService.wzxCallLlm(messages);
    console.log('模型返回：', wzxResult.content)
    return wzxResponse.wzxOk(wzxRes, wzxResult.content, '对话成功');
  } catch (wzxErr) {
    console.error('[/api/ai/chat 调用失败]：', wzxErr.message);
    return wzxResponse.wzxFail(wzxRes, wzxErr.wzxCode || 5001, '大模型调用失败：' + wzxErr.message);
  }
};

module.exports = { wzxChat };
