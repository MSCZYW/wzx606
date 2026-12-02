// 姓名：王治贤 学号：24002120606 设置页脚本
// 设置分组数据（title 分组名，rows 内 type 为 link 箭头跳转项 / toggle 开关项 / cache 缓存项）
const wzxSettingGroups = [
    {
        title: '账号',
        rows: [
            { type: 'link', name: '编辑个人资料' },
            { type: 'link', name: '账号与绑定' }
        ]
    },
    {
        title: '播放',
        rows: [
            { type: 'link', name: '播放设置' },
            { type: 'link', name: '下载设置' },
            { type: 'link', name: '显示设置' },
            { type: 'link', name: '播放器样式' },
            { type: 'link', name: '黑名单' },
            { type: 'toggle', name: '桌面歌词', on: false },
            { type: 'toggle', name: '蓝牙歌词', on: false, desc: '用户设备蓝牙连接可显示实时歌词' },
            { type: 'link', name: '播放音质' },
            { type: 'link', name: '定时关闭' }
        ]
    },
    {
        title: '通用',
        rows: [
            { type: 'link', name: '个性开关' },
            { type: 'toggle', name: '浅色模式', on: false },
            { type: 'toggle', name: '消息通知', on: true },
            { type: 'cache', name: '清除缓存', value: '657.58M' },
            { type: 'link', name: '隐私设置' },
            { type: 'toggle', name: '摇一摇及波点小镇', on: false }
        ]
    },
    {
        title: '其它',
        rows: [
            { type: 'link', name: '帮助与反馈' },
            { type: 'link', name: '注销账号' },
            { type: 'link', name: '关于' },
            { type: 'link', name: '未成年人模式' },
            { type: 'link', name: '第三方信息共享清单' },
            { type: 'link', name: '个人信息收集清单' },
            { type: 'link', name: '系统权限管理' }
        ]
    }
];

/**
 * 渲染分组设置列表
 * 功能：遍历 wzxSettingGroups 数据生成「分组标签 + 深色面板 + 设置行」结构，
 *       行类型分为箭头跳转行、可交互开关行、带缓存数值行
 */
function renderSettingList() {
    const wrap = document.getElementById('wzxSettingList');
    wzxSettingGroups.forEach(function (group) {
        const groupTitle = document.createElement('div');
        groupTitle.className = 'wzx-set-group-title';
        groupTitle.textContent = group.title;
        wrap.appendChild(groupTitle);
        const panel = document.createElement('div');
        panel.className = 'wzx-set-group';
        group.rows.forEach(function (row) {
            const rowEl = document.createElement('div');
            rowEl.className = 'wzx-set-row';
            // 行右侧控件：开关 / 缓存数值+箭头 / 仅箭头
            let right = '<span class="wzx-set-arrow"></span>';
            if (row.type === 'toggle') {
                right = '<div class="wzx-set-switch' + (row.on ? ' on' : '') + '"><i></i></div>';
            } else if (row.type === 'cache') {
                right = '<span class="wzx-set-cache" id="wzxCacheSize">' + row.value + '</span><span class="wzx-set-arrow"></span>';
            }
            rowEl.innerHTML =
                '<div class="wzx-set-row-info">' +
                    '<div class="wzx-set-row-name">' + row.name + '</div>' +
                    (row.desc ? '<div class="wzx-set-row-desc">' + row.desc + '</div>' : '') +
                '</div>' + right;
            bindSettingRow(rowEl, row);
            panel.appendChild(rowEl);
        });
        wrap.appendChild(panel);
    });
}

/**
 * 绑定单条设置行的交互事件
 * @param {HTMLElement} rowEl - 设置行元素
 * @param {Object} row - 行数据（type/name/value）
 * 功能：开关行点击切换开/关并提示状态；缓存行点击清零缓存数值；箭头行点击弹出演示提示
 */
function bindSettingRow(rowEl, row) {
    if (row.type === 'toggle') {
        // 点击开关切换状态
        const switchEl = rowEl.querySelector('.wzx-set-switch');
        rowEl.addEventListener('click', function () {
            switchEl.classList.toggle('on');
            const isOn = switchEl.classList.contains('on');
            alert('「' + row.name + '」已' + (isOn ? '开启' : '关闭'));
        });
    } else if (row.type === 'cache') {
        // 点击清除缓存：数值归零并提示
        rowEl.addEventListener('click', function () {
            document.getElementById('wzxCacheSize').textContent = '0M';
            alert('缓存已清除');
        });
    } else {
        // 普通箭头行：弹出功能演示提示
        rowEl.addEventListener('click', function () {
            alert('进入「' + row.name + '」演示');
        });
    }
}

// 初始化退出登录按钮：确认后返回首页
function initLogout() {
    const btn = document.getElementById('wzxLogoutBtn');
    btn.addEventListener('click', function () {
        if (confirm('确定退出登录吗？')) {
            alert('已退出登录');
            location.href = 'index.html';
        }
    });
}

renderSettingList();
initLogout();
