// 姓名：王治贤 学号：24002120606 商城页脚本
/**
 * 渲染热销抢购榜
 * 功能：遍历 mallRanking 数据生成榜单商品行，包含本地生成缩略图、红黄紫排名序号、价格与购买按钮
 */
function renderMallRank() {
    const wrap = document.getElementById('wzxMallRank');
    const list = wzxData.mallRanking || [];
    // 排名序号配色：第1红色、第2金色、第3紫色
    const rankColors = ['top1', 'top2', 'top3'];
    list.forEach(function (item, index) {
        const row = document.createElement('div');
        row.className = 'wzx-mall-rank-item';
        row.innerHTML =
            '<img src="images/gen/mall-rank-' + index + '.jpg" alt="' + item.name + '">' +
            '<div class="wzx-mall-rank-info">' +
                '<div class="wzx-mall-rank-name"><em class="' + rankColors[index] + '">' + (index + 1) + '</em>' + item.name + '</div>' +
                '<div class="wzx-mall-rank-bottom">' +
                    '<span class="wzx-mall-price">¥' + item.price + '</span>' +
                    '<span class="wzx-mall-buy">购买</span>' +
                '</div>' +
            '</div>';
        // 点击购买按钮提示，不触发行级跳转
        row.querySelector('.wzx-mall-buy').addEventListener('click', function (e) {
            e.stopPropagation();
            alert('已加入购物车：' + item.name);
        });
        wrap.appendChild(row);
    });
}

/**
 * 渲染热卖商品两列网格
 * 功能：遍历 mallGoods 数据生成商品卡片，封面使用本地生成图片，点击卡片进入播放器占位页
 */
function renderMallGoods() {
    const wrap = document.getElementById('wzxMallGoods');
    const list = wzxData.mallGoods || [];
    list.forEach(function (item, index) {
        const card = document.createElement('div');
        card.className = 'wzx-mall-card';
        card.innerHTML =
            '<img src="images/gen/mall-goods-' + index + '.jpg" alt="' + item.name + '" loading="lazy">' +
            '<div class="wzx-mall-card-name">' + item.name + '</div>' +
            '<div class="wzx-mall-card-price">¥' + item.price + '</div>';
        card.addEventListener('click', function () {
            location.href = 'player.html';
        });
        wrap.appendChild(card);
    });
}

renderMallRank();
renderMallGoods();
