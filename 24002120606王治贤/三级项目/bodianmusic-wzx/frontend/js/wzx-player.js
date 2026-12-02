// 姓名：王治贤 学号：24002120606 播放页脚本

// 播放列表：点击播放列表图标在此循环切换，底部导航条同步更新
const wzxPlayerSongs = [
    { name: '喜剧之王', singer: '李荣浩', lyric: '喜剧之王 - 李荣浩（Ronghao Li）', side: 'RONGHAO LI', album: '2nd ALBUM', cover: 'images/gen/player-cover.jpg' },
    { name: '哪里都是你', singer: '队长', lyric: '哪里都是你 - 队长', side: 'DUIZHANG', album: '1st EP', cover: 'images/gen/mine-rank-0-0.jpg' },
    { name: '发如雪', singer: '周杰伦', lyric: '发如雪 - 周杰伦（Jay Chou）', side: 'JAY CHOU', album: '11月的萧邦', cover: 'images/gen/mine-rank-0-1.jpg' }
];
let wzxPlayerSongIndex = 0;

// 渲染大幅专辑封面：封面图 + 右侧竖排歌手英文名 + 底部专辑信息条
function renderPlayerCover() {
    const song = wzxPlayerSongs[wzxPlayerSongIndex];
    document.getElementById('wzxPlrCover').innerHTML =
        '<img src="' + song.cover + '" alt="专辑封面">' +
        '<div class="wzx-plr-cover-side">' + song.side + '</div>' +
        '<div class="wzx-plr-cover-artist">' + song.singer + '</div>' +
        '<div class="wzx-plr-cover-bar"><span>' + song.album + '</span><i></i><span>' + song.singer + '</span></div>';
}

/**
 * 切换到下一曲
 * 功能：循环切换播放列表歌曲，更新封面、歌名、歌手、歌词与播放进度，
 *       并通过 localStorage 保存当前播放歌曲，使所有页面底部导航条同步变化
 */
function wzxSwitchSong() {
    wzxPlayerSongIndex = (wzxPlayerSongIndex + 1) % wzxPlayerSongs.length;
    const song = wzxPlayerSongs[wzxPlayerSongIndex];
    renderPlayerCover();
    document.getElementById('wzxPlrName').textContent = song.name;
    document.getElementById('wzxPlrSinger').textContent = song.singer;
    document.getElementById('wzxPlrLyric').textContent = song.lyric;
    // 重置播放进度并继续播放
    wzxCurrentSecond = 0;
    wzxUpdateProgress();
    // 保存当前播放歌曲，底部导航条（其他页面）随之更新
    wzxSetNowPlaying({ name: song.name, singer: song.singer, cover: song.cover });
}
renderPlayerCover();

// JS效果7：模拟播放进度推进 + 播放/暂停切换 + 进度条点击跳转
const wzxProgressInner = document.getElementById('wzxPlrProgressInner');
const wzxProgressDot = document.getElementById('wzxPlrProgressDot');
const wzxProgress = document.getElementById('wzxPlrProgress');
const wzxToggleBtn = document.getElementById('wzxPlrToggle');

let wzxIsPlaying = true;
let wzxCurrentSecond = 96;
const wzxTotalSecond = 225; // 3分45秒
let wzxTimer = null;

// 播放中与暂停状态的按钮图标
const WZX_PLR_ICON_PLAY = '<svg viewBox="0 0 24 24" fill="#e6e6e6"><path d="M8 5v14l11-7z"/></svg>';
const WZX_PLR_ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="#e6e6e6"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';

// 时间格式化：秒数转 mm:ss
function wzxFormatTime(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return (min < 10 ? '0' : '') + min + ':' + (sec < 10 ? '0' : '') + sec;
}

// 每秒推进一次进度，同步进度条填充与拖动点位置
function wzxTick() {
    wzxCurrentSecond++;
    if (wzxCurrentSecond > wzxTotalSecond) {
        wzxCurrentSecond = 0;
    }
    wzxUpdateProgress();
}

// 根据当前秒数更新进度条与拖动点
function wzxUpdateProgress() {
    const percent = (wzxCurrentSecond / wzxTotalSecond) * 100;
    wzxProgressInner.style.width = percent + '%';
    wzxProgressDot.style.left = percent + '%';
    wzxToggleBtn.title = wzxFormatTime(wzxCurrentSecond) + ' / ' + wzxFormatTime(wzxTotalSecond);
}

// 渲染播放/暂停按钮图标并启停计时器
function wzxRenderToggleIcon() {
    wzxToggleBtn.innerHTML = wzxIsPlaying ? WZX_PLR_ICON_PAUSE : WZX_PLR_ICON_PLAY;
    if (wzxIsPlaying) {
        wzxTimer = setInterval(wzxTick, 1000);
    } else {
        clearInterval(wzxTimer);
    }
}

// 点击进度条任意位置跳转到对应进度
wzxProgress.addEventListener('click', function (e) {
    const rect = wzxProgress.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    wzxCurrentSecond = Math.round(ratio * wzxTotalSecond);
    wzxUpdateProgress();
});

// 点击播放胶囊切换播放/暂停
wzxToggleBtn.addEventListener('click', function () {
    wzxIsPlaying = !wzxIsPlaying;
    wzxRenderToggleIcon();
});

// 点赞互动：切换红色填充状态
document.getElementById('wzxPlrLike').addEventListener('click', function () {
    const path = this.querySelector('path');
    const liked = path.getAttribute('fill') !== 'none';
    path.setAttribute('fill', liked ? 'none' : '#ff4d6d');
    path.setAttribute('stroke', liked ? '#cfcfcf' : '#ff4d6d');
});

// 点击播放列表图标切换下一曲，底部导航条内容同步更新
document.getElementById('wzxPlrQueue').addEventListener('click', wzxSwitchSong);

wzxRenderToggleIcon();
wzxUpdateProgress();
