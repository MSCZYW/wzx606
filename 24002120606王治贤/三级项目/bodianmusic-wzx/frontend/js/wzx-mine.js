// 姓名：王治贤 学号：24002120606 我的页面脚本
/**
 * 渲染用户信息卡
 * 功能：读取 userInfo 数据生成头像（本地预生成图片）、用户名、¥1开通徽标与会员中心/活动中心按钮
 */
function loadUserInfo() {
    const user = wzxData.userInfo || {};
    const card = document.getElementById('wzxUserCard');
    card.innerHTML =
        '<div class="wzx-user-card-top">' +
            '<img src="images/gen/mine-avatar.jpg" alt="头像">' +
            '<div>' +
                '<div class="wzx-user-name">' + (user.userName || '王治贤') + '</div>' +
                '<div class="wzx-user-open">' +
                    '<svg viewBox="0 0 24 24" width="12" height="12" fill="#f5c542"><path d="M3 8.5l4.2 3.6L12 5.5l4.8 6.6L21 8.5V18H3V8.5z"/></svg>' +
                    '¥1开通' +
                '</div>' +
            '</div>' +
        '</div>' +
        '<div class="wzx-user-card-btns">' +
            '<div class="wzx-mine-btn-vip" onclick="alert(\'会员中心演示：会员特权千万福利\')">会员中心<small>会员特权千万福利</small></div>' +
            '<div class="wzx-mine-btn-act" onclick="alert(\'活动中心演示\')">活动中心</div>' +
        '</div>';
}

/**
 * 渲染喜欢 / 最近 / 本地 三张媒体卡片
 * 功能：遍历 mineCards 数据生成卡片，封面使用本地预生成图片并做模糊压暗处理，点击给出统计提示
 */
function renderMineCards() {
    const wrap = document.getElementById('wzxMineCards');
    const cards = wzxData.mineCards || [];
    // 点击卡片时的提示文案
    const tips = { '喜欢': '当前共收藏 18 首歌曲', '最近': '当前共播放历史 32 条记录', '本地': '本地歌曲暂无' };
    cards.forEach(function (item, index) {
        const card = document.createElement('div');
        card.className = 'wzx-mine-media-card';
        card.innerHTML =
            '<img src="images/gen/mine-card-' + index + '.jpg" alt="' + item.label + '">' +
            '<div class="wzx-mine-media-label">' + item.label + (item.count ? ' ' + item.count : '') + '</div>' +
            '<div class="wzx-mine-media-play"><i></i></div>';
        card.addEventListener('click', function () {
            alert(tips[item.label] || '卡片点击演示');
        });
        wrap.appendChild(card);
    });
}

/**
 * 渲染收藏歌单面板
 * 功能：遍历 favPlaylists 数据生成歌单行，封面使用本地预生成图片，点击进入播放器
 */
function renderFavPlaylists() {
    const panel = document.getElementById('wzxPanelFav');
    const list = wzxData.favPlaylists || [];
    list.forEach(function (item, index) {
        const row = document.createElement('div');
        row.className = 'wzx-mine-fav-item';
        row.innerHTML =
            '<img src="images/gen/mine-fav-' + index + '.jpg" alt="' + item.name + '">' +
            '<div>' +
                '<div class="wzx-mine-fav-name">' + item.name + '</div>' +
                '<div class="wzx-mine-fav-count">' + item.count + '</div>' +
            '</div>';
        row.addEventListener('click', function () {
            location.href = 'player.html';
        });
        panel.appendChild(row);
    });
}

/**
 * 渲染波波排行榜横向卡片
 * 功能：遍历 mineRankCards 数据生成榜单卡片（标题 + 绿色播放胶囊 + 更新日期 + 三首歌曲行），封面使用本地预生成图片
 */
function renderMineRank() {
    const row = document.getElementById('wzxMineRankRow');
    const cards = wzxData.mineRankCards || [];
    cards.forEach(function (cardData, ci) {
        const card = document.createElement('div');
        card.className = 'wzx-mine-rank-card';
        let html =
            '<div class="wzx-mine-rank-card-head">' +
                '<div class="wzx-mine-rank-card-title">' + cardData.title + '</div>' +
                '<div class="wzx-mine-rank-play"><i></i></div>' +
            '</div>' +
            '<div class="wzx-mine-rank-date">' + cardData.date + '</div>';
        cardData.songs.forEach(function (song, si) {
            html +=
                '<div class="wzx-mine-rank-song">' +
                    '<img src="images/gen/mine-rank-' + ci + '-' + si + '.jpg" alt="' + song.name + '">' +
                    '<span class="rank">' + song.rank + '</span>' +
                    '<div style="min-width:0">' +
                        '<div class="wzx-mine-rank-song-name">' + song.name + '</div>' +
                        '<div class="wzx-mine-rank-song-singer">' + song.singer + '</div>' +
                    '</div>' +
                '</div>';
        });
        card.innerHTML = html;
        card.addEventListener('click', function () {
            location.href = 'player.html';
        });
        row.appendChild(card);
    });
}

// 初始化自建歌单 / 收藏歌单切换
function initMineTabs() {
    const tabs = document.querySelectorAll('.wzx-mine-tab');
    tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            tabs.forEach(function (t) { t.classList.remove('active'); });
            tab.classList.add('active');
            // 切换两个面板的显示状态
            document.getElementById('wzxPanelOwn').classList.toggle('wzx-hidden', tab.dataset.tab !== 'own');
            document.getElementById('wzxPanelFav').classList.toggle('wzx-hidden', tab.dataset.tab !== 'fav');
        });
    });
}

// 初始化排行榜卡片行的鼠标拖拽左右滑动
function initMineRankDrag() {
    const row = document.getElementById('wzxMineRankRow');
    if (!row) return;
    let isDown = false;
    let startX = 0;
    let startScroll = 0;
    let moved = false;
    // 鼠标按下，记录拖拽起点位置
    row.addEventListener('mousedown', function (e) {
        isDown = true;
        moved = false;
        startX = e.pageX;
        startScroll = row.scrollLeft;
    });
    // 鼠标移动时按位移量同步横向滚动
    row.addEventListener('mousemove', function (e) {
        if (!isDown) return;
        const dx = e.pageX - startX;
        if (Math.abs(dx) > 5) {
            moved = true;
            row.scrollLeft = startScroll - dx;
        }
    });
    // 鼠标抬起，结束拖拽
    window.addEventListener('mouseup', function () {
        isDown = false;
    });
    // 拖拽过的松手不触发卡片点击跳转
    row.addEventListener('click', function (e) {
        if (moved) {
            e.preventDefault();
            e.stopPropagation();
            moved = false;
        }
    }, true);
}

loadUserInfo();
renderMineCards();
renderFavPlaylists();
renderMineRank();
initMineTabs();
initMineRankDrag();
