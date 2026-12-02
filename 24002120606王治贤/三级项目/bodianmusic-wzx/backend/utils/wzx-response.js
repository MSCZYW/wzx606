/**
 * 姓名：王治贤 | 学号：24002120606 | 时间：2026-11-29 | 大模型：GLM-5.3-Flash
 * 统一 JSON 响应工具：{ "code": 0, "msg": "提示信息", "data": {...} }
 */
function wzxOk(wzxRes, wzxData, wzxMsg) {
  wzxRes.json({ code: 0, msg: wzxMsg || 'ok', data: wzxData === undefined ? null : wzxData });
}

function wzxFail(wzxRes, wzxCode, wzxMsg) {
  wzxRes.json({ code: wzxCode, msg: wzxMsg, data: null });
}

module.exports = { wzxOk, wzxFail };
