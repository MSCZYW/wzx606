/**
 * 姓名：王治贤 | 学号：24002120606 | 时间：2026-11-29 | 大模型：GLM-5.3-Flash
 * 大模型调用服务：代理转发硅基流动 chat/completions，API Key 仅保存在服务端
 * 终端打印 messages 入参与模型返回，便于取证
 */
const LLM_TIMEOUT_MS = 60000;

// 环境变量兼容读取：优先实验约定的 LLM_*，回退到 SILICONFLOW_* 命名
function wzxLlmConfig() {
  return {
    wzxApiKey: process.env.LLM_API_KEY || process.env.SILICONFLOW_API_KEY,
    wzxBaseUrl: (process.env.LLM_BASE_URL || process.env.SILICONFLOW_BASE_URL || '').replace(/\/+$/, ''),
    wzxModel: process.env.LLM_MODEL || process.env.SILICONFLOW_MODEL
  };
}

/**
 * 调用大模型
 * @param {Array<{role:string, content:string}>} wzxMessages
 * @returns {Promise<{content:string, raw:object}>}
 * 抛出自定义错误对象 { wzxCode, message }
 */
async function wzxCallLlm(wzxMessages) {
  const { wzxApiKey, wzxBaseUrl, wzxModel } = wzxLlmConfig();
  if (!wzxApiKey || !wzxBaseUrl || !wzxModel) {
    throw { wzxCode: 5001, message: '大模型配置缺失：请在 backend/.env 中配置 LLM_API_KEY/SILICONFLOW_API_KEY、LLM_BASE_URL/SILICONFLOW_BASE_URL、LLM_MODEL/SILICONFLOW_MODEL' };
  }
  console.log('[LLM 请求体 messages 入参]：', JSON.stringify(wzxMessages, null, 2));

  const wzxController = new AbortController();
  const wzxTimer = setTimeout(() => wzxController.abort(), LLM_TIMEOUT_MS);

  let wzxResp;
  try {
    wzxResp = await fetch(wzxBaseUrl + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + wzxApiKey
      },
      body: JSON.stringify({
        model: wzxModel,
        messages: wzxMessages,
        stream: false
      }),
      signal: wzxController.signal
    });
  } catch (wzxErr) {
    clearTimeout(wzxTimer);
    if (wzxErr.name === 'AbortError') {
      throw { wzxCode: 5002, message: '大模型响应超时（' + LLM_TIMEOUT_MS / 1000 + 's）' };
    }
    throw { wzxCode: 5001, message: '大模型网络请求失败：' + wzxErr.message };
  }
  clearTimeout(wzxTimer);

  const wzxData = await wzxResp.json().catch(() => ({}));
  if (!wzxResp.ok) {
    // 平台侧错误（如密钥无效 401、模型不存在）统一映射为 5001
    const wzxDetail = (wzxData && wzxData.message) || ('HTTP ' + wzxResp.status);
    throw { wzxCode: 5001, message: '大模型平台返回错误：' + wzxDetail };
  }

  const wzxContent = wzxData.choices && wzxData.choices[0] && wzxData.choices[0].message
    ? wzxData.choices[0].message.content : null;
  if (!wzxContent) {
    throw { wzxCode: 5001, message: '大模型返回内容为空' };
  }

  console.log('[LLM 模型返回]：', wzxContent);
  return { content: wzxContent, raw: wzxData };
}

module.exports = { wzxCallLlm };
