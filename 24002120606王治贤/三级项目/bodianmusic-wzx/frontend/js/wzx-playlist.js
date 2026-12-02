// 姓名：王治贤 学号：24002120606 歌单页脚本
/**
 * 渲染音乐风格分区列表
 * 功能：遍历 genreSections 数据，每个分区生成中文标签 + 彩色英文标题 + 四张封面，
 *       封面使用本地预生成图片 images/gen/genre-<分区索引>-<序号>.jpg
 */
function renderGenres() {
    const wrap = document.getElementById('wzxGenreList');
    const sections = wzxData.genreSections || [];
    sections.forEach(function (genre, gi) {
        const section = document.createElement('div');
        section.className = 'wzx-genre-section';
        // 生成分区标题结构
        let html = '<div class="wzx-genre-zh">' + genre.zh + '</div>' +
            '<div class="wzx-genre-name" style="color:' + genre.color + '">' + genre.en + '</div>' +
            '<div class="wzx-genre-covers">';
        // 每个分区生成四张本地封面，绑定跳转播放器事件
        for (let si = 0; si < 4; si++) {
            const url = 'images/gen/genre-' + gi + '-' + si + '.jpg';
            html += '<img src="' + url + '" alt="' + genre.zh + '封面" loading="lazy" onclick="location.href=\'player.html\'">';
        }
        html += '</div>';
        section.innerHTML = html;
        wrap.appendChild(section);
    });
}
renderGenres();
