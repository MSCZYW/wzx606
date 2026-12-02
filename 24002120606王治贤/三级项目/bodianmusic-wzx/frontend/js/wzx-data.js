// 姓名：王治贤 学号：24002120606 本地数据源
// 不使用 mock 接口，所有数据均为本地资源，直接读取即可
const wzxData = {
    // 首页推荐歌单
    recommend: [
        { id: 1, title: '星空夜曲', cover: 'images/cover1.png', author: '歌手A', playCount: '128万' },
        { id: 2, title: '晚风漫游', cover: 'images/cover2.png', author: '歌手B', playCount: '96万' },
        { id: 3, title: '深海回响', cover: 'images/cover3.png', author: '歌手C', playCount: '201万' },
        { id: 4, title: '银河漫游指南', cover: 'images/cover4.png', author: '歌手D', playCount: '75万' }
    ],
    // 栏目首页分类及歌曲
    category: [
        {
            id: 101,
            cateName: '流行',
            songList: [
                { sid: 1001, name: '流行曲目1', singer: '歌手A' },
                { sid: 1002, name: '流行曲目2', singer: '歌手B' }
            ]
        },
        {
            id: 102,
            cateName: '古风',
            songList: [
                { sid: 2001, name: '古风曲目1', singer: '歌手C' },
                { sid: 2002, name: '古风曲目2', singer: '歌手D' }
            ]
        },
        {
            id: 103,
            cateName: '电子',
            songList: [
                { sid: 3001, name: '电音曲目1', singer: '歌手E' },
                { sid: 3002, name: '电音曲目2', singer: '歌手F' }
            ]
        }
    ],
    // 歌曲详情内容页
    songDetail: {
        sid: 1001,
        songName: '流行曲目1',
        singer: '歌手A',
        album: '星河专辑',
        lyric: '星光落在窗前，晚风轻轻蔓延\n城市灯火明灭，回忆渐渐浮现\n你哼着熟悉的旋律\n一步一步走进我心里'
    },
    // 我的页面数据（图片均由 AI 自动生成）
    // 顶部三张媒体卡片（喜欢 / 最近 / 本地）
    mineCards: [
        { label: '喜欢', count: '', keyword: 'dark blurred abstract album cover artwork, moody grain texture' },
        { label: '最近', count: '4', keyword: 'dark film grain portrait album cover, moody black and white' },
        { label: '本地', count: '', keyword: 'dark abstract vinyl record cover art, subtle neon glow' }
    ],
    // 收藏歌单列表
    favPlaylists: [
        { name: '星河收藏夹', count: '8 首', keyword: 'galaxy nebula album cover art, deep purple and blue tones' },
        { name: '夜晚轻音乐', count: '12 首', keyword: 'calm night moon album cover art, dark blue minimalist' }
    ],
    // 波波排行榜横向卡片（热歌榜 / 新歌榜）
    mineRankCards: [
        {
            title: '热歌榜', date: '12-01更新',
            songs: [
                { rank: 1, name: '哪里都是你', singer: '队长', keyword: 'minimal white album cover with black bar design' },
                { rank: 2, name: '发如雪', singer: '周杰伦', keyword: 'dark moody chinese ink style album cover' },
                { rank: 3, name: '我不难过', singer: '孙燕姿', keyword: 'melancholic portrait album cover, soft light' }
            ]
        },
        {
            title: '新歌榜', date: '12-01更新',
            songs: [
                { rank: 1, name: '喜剧之王', singer: '王治贤', keyword: 'retro film cinema album cover, warm tone' },
                { rank: 2, name: '晚风漫游', singer: '歌手B', keyword: 'evening breeze landscape album cover, twilight' },
                { rank: 3, name: '深海回响', singer: '歌手C', keyword: 'deep sea abstract album cover, blue tones' }
            ]
        }
    ],
    // 消息中心数据（官方消息类型：name 名称、desc 描述、gradient 图标渐变色、icon 图标类型）
    messageTypes: [
        { name: '密友', desc: '看看谁要霸占你的桌面', gradient: 'linear-gradient(135deg, #ff7a9d, #ff4d6d)', icon: 'user' },
        { name: '粉丝', desc: '看看谁偷偷关注了你', gradient: 'linear-gradient(135deg, #ff7ac8, #d94dff)', icon: 'user' },
        { name: '赞', desc: '看看有谁十分欣赏你', gradient: 'linear-gradient(135deg, #8f7dff, #5c9dff)', icon: 'like' },
        { name: '收藏', desc: '你的歌单被收藏了么', gradient: 'linear-gradient(135deg, #5c9dff, #7a5cff)', icon: 'star' },
        { name: '评论', desc: 'TA对你的作品/评论说了点儿什么', gradient: 'linear-gradient(135deg, #ffc94d, #ff9a4d)', icon: 'comment' },
        { name: '系统公告', desc: '小音波助理来喽~', gradient: 'linear-gradient(135deg, #4dd0c4, #3ee17a)', icon: 'bell' },
        { name: '话题', desc: '看看谁赞/关注/回答了你的音乐话题', gradient: 'linear-gradient(135deg, #6ee17a, #3ecc5f)', icon: 'hash' },
        { name: '波点小镇互动消息', desc: '快看看吧，谁在和你互动哦', gradient: 'linear-gradient(135deg, #5be0a0, #2eb88a)', icon: 'smile' }
    ],
    // 我的页面底部迷你播放器当前歌曲
    mineMiniPlayer: { name: '喜剧之王', singer: '王治贤', keyword: 'retro film cinema album cover, warm tone' },
    // 商城页热销抢购榜数据（name 商品名、price 价格、keyword 商品图生成提示词）
    mallRanking: [
        { name: '1号专辑《SKE48》46% SALE 限定版', price: 279, keyword: 'black heart shaped vinyl record album, product photography, dark moody background' },
        { name: 'billkin《China Opera》ARTIST BOX 签名版', price: 195, keyword: 'white premium artist box merchandise packaging, product photography, studio light' },
        { name: '林洲夏日限定徽章盲盒纪念套装', price: 63, keyword: 'cute enamel badge pin blind box set, product photography, white background' }
    ],
    // 商城页热卖商品数据（两列商品网格）
    mallGoods: [
        { name: '权志龙 8th EP《迷你3辑》TO THE WORLD 专辑', price: 165, keyword: 'k-pop album photobook with polaroid cards, product photography, studio light' },
        { name: 'G-DRAGON 同款应援星形手幅徽章套装', price: 72, keyword: 'star shaped photo banner merchandise with ribbon, product photography' },
        { name: 'WEEEK 巡演卡通贴纸包纪念套装', price: 71, keyword: 'sticker pack sheets with cartoon characters, product photography, white background' },
        { name: 'CHANYEOL 城市巡演限定花束礼盒', price: 172, keyword: 'yellow flower bouquet gift box, product photography, studio light' },
        { name: 'Loopy 玉桂狗粉色公仔挂件', price: 99, keyword: 'cute pink puppy plush toy keychain, product photography, soft background' },
        { name: 'SEVENTEEN 迷你应援棒钥匙扣', price: 19, keyword: 'pink mini concert light stick keychain, product photography' },
        { name: 'Taylor Swift《The Tortured Poets Department》黑胶唱片', price: 90, keyword: 'vinyl record album sleeve, product photography, beige background' },
        { name: 'SEVENTEEN BEST ALBUM《Always Yours》CD', price: 108, keyword: 'cd album box set with booklet, product photography, studio light' },
        { name: 'NCT DREAM 巡演周边帆布袋', price: 85, keyword: 'canvas tote bag merchandise with print, product photography' },
        { name: 'Loopy 大耳狗绿色帆布斜挎包', price: 83, keyword: 'green canvas crossbody bag with cute mascot print, product photography' },
        { name: '官方联名折叠野餐垫周边', price: 28, keyword: 'foldable picnic mat rolled up, product photography, white background' },
        { name: 'BLACKPINK「DEADLINE」巡演小卡收集册', price: 53, keyword: 'k-pop photocard set in collection binder, product photography' }
    ],
    // 歌单页音乐风格分区数据（zh 中文标签、en 英文标题、color 标题颜色、keyword 封面生成提示词）
    genreSections: [
        { zh: '乡村音乐', en: 'COUNTRY MUSIC', color: '#ff5a4e', keyword: 'country music album cover, acoustic guitar and cowboy hat in golden field, warm vintage tones' },
        { zh: '影视原声', en: 'FILM SCORE', color: '#ff5aa0', keyword: 'cinematic film score album cover, dramatic orchestra stage, moody cinematic lighting' },
        { zh: '摇滚音乐', en: 'ROCK MUSIC', color: '#3ee17a', keyword: 'rock music album cover, electric guitar engulfed in flames, gritty grunge poster style' },
        { zh: '非洲节拍', en: 'AFROBEATS', color: '#8f7dff', keyword: 'afrobeats album cover, vibrant african patterns, colorful sunset dance scene' },
        { zh: '爵士音乐', en: 'JAZZ MUSIC', color: '#ffc94d', keyword: 'jazz music album cover, saxophone player in smoky night club, warm neon glow' },
        { zh: '韩日流行', en: 'K-POP / J-POP', color: '#ff7ac8', keyword: 'k-pop album cover, stylish idol portrait with pastel stage lights, glossy modern design' },
        { zh: '古典音乐', en: 'CLASSICAL', color: '#ff8a4d', keyword: 'classical music album cover, grand piano and violin, elegant baroque interior' },
        { zh: '情歌精选', en: 'LOVE SONGS', color: '#ff9ff0', keyword: 'romantic love songs album cover, couple silhouette at dusk, soft pink bokeh' },
        { zh: '新浪潮', en: 'NEW WAVE', color: '#d6d6d6', keyword: 'new wave album cover, retro 80s synthwave neon grid, purple horizon' },
        { zh: '韩国音乐', en: 'KOREAN MUSIC', color: '#ff6b6b', keyword: 'korean ballad album cover, seoul night street with neon signs, melancholic mood' },
        { zh: '音乐剧原声', en: 'BROADWAY SOUNDTRACK', color: '#5be0a0', keyword: 'broadway musical album cover, theater stage with red curtains and spotlights' },
        { zh: '拉丁音乐', en: 'LATIN MUSIC', color: '#5c9dff', keyword: 'latin music album cover, salsa dancers in vibrant tropical street, festive colors' },
        { zh: '民谣音乐', en: 'FOLK MUSIC', color: '#ffd66b', keyword: 'folk music album cover, banjo and campfire in forest, hand drawn illustration style' },
        { zh: '雷鬼音乐', en: 'REGGAE MUSIC', color: '#4dcc8f', keyword: 'reggae album cover, tropical beach with palm trees, green gold red colors' },
        { zh: '美洲音乐', en: 'AMERICANA', color: '#ffc266', keyword: 'americana music album cover, vintage route 66 highway landscape, retro poster' },
        { zh: '黑金属', en: 'BLACK METAL', color: '#e8e8e8', keyword: 'black metal album cover, dark foggy forest, black and white dramatic atmosphere' }
    ],
    // 首页轮播 banner 数据（img 封面、label 左上角小标签、sign 手写签名文字、artist 右下角歌手名）
    bannerSlides: [
        { img: 'images/4.jpg', label: 'You&Me', sign: 'You & Me', artist: '黄景瑜' },
        { img: 'images/cover1.png', label: 'Star', sign: 'Star Light', artist: '歌手A' },
        { img: 'images/cover2.png', label: 'Deep Sea', sign: 'Deep Sea', artist: '歌手C' },
        { img: 'images/cover3.png', label: 'Night', sign: 'Night Vibe', artist: '歌手B' }
    ],
    // 宝藏歌单库数据（四个横向卡片）
    treasurePlaylists: [
        { id: 1, title: '崩坏星穹铁道人声歌曲甄选', playCount: '1.3w', cover: 'images/cover1.png' },
        { id: 2, title: '进击的巨人｜封神歌曲精选全集', playCount: '1.1w', cover: 'images/cover2.png' },
        { id: 3, title: '沧元图·高燃战斗神曲合集', playCount: '1.0w', cover: 'images/cover3.png' },
        { id: 4, title: '深夜学习专注纯音乐精选', playCount: '0.9w', cover: 'images/cover4.png' }
    ],
    // 首页心动歌曲分组（四个横向卡片，每个卡片包含三首歌曲）
    heartBlocks: [
        {
            blockTitle: '心动推荐',
            songs: [
                { name: 'HELL', singer: 'G.E.M.邓紫棋', cover: 'images/cover1.png' },
                { name: '我们的爱（眼泪啊永远…）', singer: '黄霄雲', cover: 'images/cover2.png' },
                { name: 'Do What Makes You Feel', singer: '张靓颖', cover: 'images/cover3.png' }
            ]
        },
        {
            blockTitle: '深夜充电指南',
            songs: [
                { name: '星空夜曲', singer: '歌手A', cover: 'images/cover4.png' },
                { name: '晚风漫游', singer: '歌手B', cover: 'images/cover2.png' },
                { name: '深海回响', singer: '歌手C', cover: 'images/cover3.png' }
            ]
        },
        {
            blockTitle: '经典回忆杀',
            songs: [
                { name: '银河漫游指南', singer: '歌手D', cover: 'images/cover1.png' },
                { name: '流行曲目1', singer: '歌手A', cover: 'images/cover2.png' },
                { name: '古风曲目1', singer: '歌手C', cover: 'images/cover4.png' }
            ]
        },
        {
            blockTitle: '私人雷达歌单',
            songs: [
                { name: '电音曲目1', singer: '歌手E', cover: 'images/cover3.png' },
                { name: '深海回响', singer: '歌手C', cover: 'images/cover1.png' },
                { name: '晚风漫游', singer: '歌手B', cover: 'images/cover4.png' }
            ]
        }
    ],
    // 用户个人信息
    userInfo: {
        uid: 24002120606,
        userName: '王治贤',
        avatar: 'images/logo.png',
        favoriteNum: 18,
        historyNum: 32
    }
};
