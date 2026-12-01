// 姓名：王治贤 学号：24002120606 全局公共脚本
// 通用工具：从本地数据源 wzxData 同步读取数据（不使用 mock，全部本地资源）
function wzxGetData(key) {
    return wzxData[key] || null;
}

// 统一 API 请求封装：浏览器控制台打印请求与响应，返回统一格式的 JSON
// wzxUrl 形如 '/api/rag/documents'；wzxOptions 同 fetch options
async function wzxFetchApi(wzxUrl, wzxOptions) {
    wzxOptions = wzxOptions || {};
    // FormData 不直接打印内容，标注为文件上传
    const wzxBodyLog = wzxOptions.body instanceof FormData
        ? 'FormData 文件上传' : (wzxOptions.body || '(无请求体)');
    console.log('[请求发出] ' + (wzxOptions.method || 'GET') + ' ' + wzxUrl, wzxBodyLog);
    try {
        const wzxResp = await fetch(wzxUrl, wzxOptions);
        const wzxData = await wzxResp.json();
        console.log('[响应收到] HTTP ' + wzxResp.status + ' ' + wzxUrl, wzxData);
        return wzxData;
    } catch (wzxErr) {
        console.error('[请求异常] ' + wzxUrl, wzxErr);
        return { code: -1, msg: '网络请求失败：' + wzxErr.message, data: null };
    }
}
