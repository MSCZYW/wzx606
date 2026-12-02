// 姓名：王治贤 学号：24002120606 消息中心页脚本
/**
 * 生成消息类型对应的白色线性 SVG 图标
 * @param {string} type - 图标类型（user/like/star/comment/bell/hash/smile）
 * @returns {string} SVG 图标 HTML 字符串
 */
function messageIconSvg(type) {
    const icons = {
        user: '<svg viewBox="0 0 24 24" width="24" height="24" fill="#ffffff"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 19c.8-3.2 3.6-5 7-5s6.2 1.8 7 5v1H5v-1z"/></svg>',
        like: '<svg viewBox="0 0 24 24" width="24" height="24" fill="#ffffff"><path d="M7 10v10H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h3zm2 10V10l4.2-6.3a1.5 1.5 0 0 1 2.7 1L15 9h4.2a1.8 1.8 0 0 1 1.8 2.1l-1.2 7A1.8 1.8 0 0 1 18 20H9z"/></svg>',
        star: '<svg viewBox="0 0 24 24" width="24" height="24" fill="#ffffff"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>',
        comment: '<svg viewBox="0 0 24 24" width="24" height="24" fill="#ffffff"><path d="M12 3c5 0 9 3.4 9 7.6s-4 7.6-9 7.6c-1 0-2-.1-2.9-.4L4 20l1.2-3.6C3.8 15.1 3 13.4 3 10.6 3 6.4 7 3 12 3z"/></svg>',
        bell: '<svg viewBox="0 0 24 24" width="24" height="24" fill="#ffffff"><path d="M12 3a6 6 0 0 0-6 6v3.5L4.5 16h15L18 12.5V9a6 6 0 0 0-6-6z"/><path d="M10 18a2 2 0 0 0 4 0h-4z"/></svg>',
        hash: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"><path d="M9 4L7 20M17 4l-2 16M4.5 9h16M3.5 15h16"/></svg>',
        smile: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="9" cy="10" r="1.2" fill="#ffffff" stroke="none"/><circle cx="15" cy="10" r="1.2" fill="#ffffff" stroke="none"/><path d="M8.5 14c.9 1.3 2.1 2 3.5 2s2.6-.7 3.5-2"/></svg>'
    };
    return icons[type] || icons.user;
}

/**
 * 渲染官方消息列表
 * 功能：遍历 messageTypes 数据生成消息行，每行含渐变圆形图标（内嵌 SVG）、楷体标题与灰色描述
 */
function renderMessageList() {
    const wrap = document.getElementById('wzxMsgOfficial');
    const list = wzxData.messageTypes || [];
    list.forEach(function (item) {
        const row = document.createElement('div');
        row.className = 'wzx-msg-item';
        row.innerHTML =
            '<div class="wzx-msg-icon" style="background:' + item.gradient + '">' + messageIconSvg(item.icon) + '</div>' +
            '<div class="wzx-msg-info">' +
                '<div class="wzx-msg-name">' + item.name + '</div>' +
                '<div class="wzx-msg-desc">' + item.desc + '</div>' +
            '</div>';
        row.addEventListener('click', function () {
            alert('「' + item.name + '」暂无新消息');
        });
        wrap.appendChild(row);
    });
}

// 初始化官方 / 私信切换
function initMessageTabs() {
    const tabs = document.querySelectorAll('.wzx-msg-tab');
    tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            tabs.forEach(function (t) { t.classList.remove('active'); });
            tab.classList.add('active');
            // 切换官方列表与私信空状态的显示
            document.getElementById('wzxMsgOfficial').classList.toggle('wzx-hidden', tab.dataset.tab !== 'official');
            document.getElementById('wzxMsgDm').classList.toggle('wzx-hidden', tab.dataset.tab !== 'dm');
        });
    });
}

renderMessageList();
initMessageTabs();
