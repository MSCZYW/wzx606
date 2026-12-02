// 姓名：王治贤 学号：24002120606 首页脚本
// JS效果1：滚动监听，顶部导航透明度渐变
(function initHeader() {
    const header = document.querySelector('.wzx-topbar');
    if (!header) return;
    window.addEventListener('scroll', function () {
        const scrollTop = window.scrollY;
        const opacity = Math.min(scrollTop / 120, 0.92);
        header.style.backgroundColor = 'rgba(11, 11, 24, ' + opacity + ')';
    });
})();

// JS效果2：横向卡片行支持鼠标拖拽左右滑动
(function initCardDrag() {
    const rows = document.querySelectorAll('.wzx-card-row, .wzx-heart-row, .wzx-treasure-row');
    rows.forEach(function (row) {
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
    });
})();

// JS效果3：渲染四个心动歌曲分组卡片（每个卡片三首歌曲，支持收藏与刷新换一批）
function renderHeartBlocks() {
    const row = document.getElementById('wzxHeartRow');
    const blocks = wzxData.heartBlocks || [];
    // 生成单个心形图标的 SVG 字符串
    function heartSvg() {
        return '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="none" stroke="#6f6f6f" stroke-width="1.6"/></svg>';
    }
    // 遍历分组数据生成卡片结构并绑定收藏、播放事件
    blocks.forEach(function (block) {
        const card = document.createElement('div');
        card.className = 'wzx-heart-block';
        let html = '';
        block.songs.forEach(function (song) {
            html +=
                '<div class="wzx-heart-song">' +
                    '<img src="' + song.cover + '" alt="' + song.name + '">' +
                    '<div class="wzx-heart-info">' +
                        '<div class="wzx-heart-song-name">' + song.name + '</div>' +
                        '<div class="wzx-heart-song-singer">' + song.singer + '</div>' +
                    '</div>' +
                    '<div class="wzx-heart-like">' + heartSvg() + '</div>' +
                '</div>';
        });
        card.innerHTML = html;
        row.appendChild(card);
        // 点击卡片整体进入播放器页面
        card.addEventListener('click', function () {
            location.href = 'player.html';
        });
        // 点击心形图标切换收藏状态，不触发卡片跳转
        card.querySelectorAll('.wzx-heart-like').forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                btn.classList.toggle('liked');
            });
        });
    });
}
renderHeartBlocks();

// 点击刷新按钮，随机打乱各卡片内歌曲顺序实现"换一批"
const wzxHeartRefreshBtn = document.getElementById('wzxHeartRefresh');
if (wzxHeartRefreshBtn) {
    wzxHeartRefreshBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        wzxData.heartBlocks.forEach(function (block) {
            block.songs.sort(function () { return Math.random() - 0.5; });
        });
        document.getElementById('wzxHeartRow').innerHTML = '';
        renderHeartBlocks();
    });
}

// 数据1：读取本地宝藏歌单数据，渲染四个大封面歌单卡片
function renderTreasure() {
    const row = document.getElementById('wzxTreasureRow');
    const list = wzxData.treasurePlaylists || [];
    // 遍历歌单数据生成卡片，封面左下角叠加播放量，下方为楷体标题
    list.forEach(function (item) {
        const card = document.createElement('div');
        card.className = 'wzx-treasure-card';
        card.innerHTML =
            '<div class="wzx-treasure-cover">' +
                '<img src="' + item.cover + '" alt="' + item.title + '">' +
                '<div class="wzx-treasure-count">' + item.playCount + '</div>' +
            '</div>' +
            '<div class="wzx-treasure-card-title">' + item.title + '</div>';
        card.addEventListener('click', function () {
            location.href = 'detail.html?id=' + item.id;
        });
        row.appendChild(card);
    });
}
renderTreasure();

// JS效果4：轮播 banner，自动横向切换并支持点击圆点跳转页面
function renderCarousel() {
    const track = document.getElementById('wzxCarouselTrack');
    const dotsWrap = document.getElementById('wzxCarouselDots');
    const slides = wzxData.bannerSlides || [];
    if (!slides.length) return;
    let current = 0;
    // 按数据生成轮播页和指示圆点
    slides.forEach(function (item, index) {
        const slide = document.createElement('div');
        slide.className = 'wzx-carousel-slide';
        slide.innerHTML =
            '<img src="' + item.img + '" alt="' + item.label + '">' +
            '<div class="wzx-carousel-label">' + item.label + '</div>' +
            '<div class="wzx-carousel-sign">' + item.sign + '</div>' +
            '<div class="wzx-carousel-artist">' + item.artist + '</div>';
        track.appendChild(slide);
        const dot = document.createElement('span');
        if (index === 0) dot.classList.add('active');
        // 点击圆点切换到对应轮播页
        dot.addEventListener('click', function () {
            current = index;
            updateSlide();
        });
        dotsWrap.appendChild(dot);
    });
    // 根据当前索引平移轨道并同步圆点高亮
    function updateSlide() {
        track.style.transform = 'translateX(-' + (current * 100) + '%)';
        dotsWrap.querySelectorAll('span').forEach(function (d, i) {
            d.classList.toggle('active', i === current);
        });
    }
    // 每三秒自动切换到下一页，最后一页后回到开头
    setInterval(function () {
        current = (current + 1) % slides.length;
        updateSlide();
    }, 3000);
}
renderCarousel();
