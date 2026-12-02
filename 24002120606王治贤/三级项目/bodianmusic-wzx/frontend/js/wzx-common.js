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

// 当前播放歌曲状态：使用 localStorage 持久化，播放器页面切换歌曲后所有页面底部导航条同步更新
const WZX_NOW_PLAYING_KEY = 'wzxNowPlaying';
// 默认播放歌曲
const WZX_DEFAULT_SONG = { name: '喜剧之王', singer: '李荣浩（Ronghao Li）', cover: 'images/gen/mine-rank-1-0.jpg' };

// 读取当前播放歌曲（无记录时返回默认歌曲）
function wzxGetNowPlaying() {
    try {
        const saved = localStorage.getItem(WZX_NOW_PLAYING_KEY);
        if (saved) return JSON.parse(saved);
    } catch (e) { /* 读取失败使用默认 */ }
    return WZX_DEFAULT_SONG;
}

// 保存当前播放歌曲
function wzxSetNowPlaying(song) {
    try {
        localStorage.setItem(WZX_NOW_PLAYING_KEY, JSON.stringify(song));
    } catch (e) { /* 保存失败忽略 */ }
}

/**
 * 渲染底部悬浮导航条
 * 功能：左侧圆形按钮跳转首页，中间胶囊展示当前播放歌曲（点击进入播放器页），
 *       右侧圆形按钮跳转我的页面；固定于页面底部并随页面宽度自适应
 */
function wzxRenderDock() {
    const dock = document.getElementById('wzxDock');
    if (!dock) return;
    const song = wzxGetNowPlaying();
    dock.innerHTML =
        '<div class="wzx-dock-circle" onclick="location.href=\'index.html\'">' +
            '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#e6e6e6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/></svg>' +
        '</div>' +
        '<div class="wzx-dock-pill" onclick="location.href=\'player.html\'">' +
            '<img src="' + song.cover + '" alt="' + song.name + '">' +
            '<div class="wzx-dock-pill-info">' +
                '<div class="wzx-dock-pill-name">' + song.name + '</div>' +
                '<div class="wzx-dock-pill-singer">' + song.singer + '</div>' +
            '</div>' +
        '</div>' +
        '<div class="wzx-dock-circle" onclick="location.href=\'mine.html\'">' +
            '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#e6e6e6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M10 8.5v7"/><path d="M15 8.5l-4.5 3.5L15 15.5"/></svg>' +
        '</div>';
}

// 页面加载完成后自动渲染底部导航条
document.addEventListener('DOMContentLoaded', wzxRenderDock);
