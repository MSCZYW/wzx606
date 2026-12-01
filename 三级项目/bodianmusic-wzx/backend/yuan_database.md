# 数据库记录文件

> 姓名：王治贤 | 学号：24002120606 | 时间：2026-11-29 | 大模型：GLM-5.3-Flash
>
> 本文件按执行顺序追加记录每次建表、改表或插入数据的 SQL 语句（含测试数据 INSERT），
> 要求仅凭此文件即可在新机器上完整重建数据库（禁止覆盖已有内容）。
> 每张表建立后，插入至少 8 条有真实业务意义的测试数据。

## 执行记录

### 2026-11-29 初始化数据库
```sql
-- 创建数据库（尚无建表语句，待建表后按顺序追加）
CREATE DATABASE IF NOT EXISTS wzx_qqmusic DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
```

### 2026-11-29 建 RAG 四张表（知识库文档表、文档分片表、会话表、消息表）
```sql
USE wzx_qqmusic;

-- 1. 知识库文档表
CREATE TABLE IF NOT EXISTS wzx_kb_documents (
  wzx_doc_id      INT AUTO_INCREMENT PRIMARY KEY COMMENT '文档ID',
  wzx_doc_name    VARCHAR(100) NOT NULL COMMENT '文档名称',
  wzx_file_name   VARCHAR(255) NOT NULL COMMENT '上传原始文件名',
  wzx_file_path   VARCHAR(255) NOT NULL COMMENT '服务器存储路径',
  wzx_file_type   VARCHAR(10)  NOT NULL COMMENT '文件类型 txt/md',
  wzx_file_size   INT NOT NULL DEFAULT 0 COMMENT '文件大小(字节)',
  wzx_chunk_count INT NOT NULL DEFAULT 0 COMMENT '切分出的分片数量',
  wzx_status      VARCHAR(20) NOT NULL DEFAULT '已解析' COMMENT '解析状态',
  wzx_created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='RAG知识库文档表';

-- 2. 文档分片表
CREATE TABLE IF NOT EXISTS wzx_kb_chunks (
  wzx_chunk_id    INT AUTO_INCREMENT PRIMARY KEY COMMENT '分片ID',
  wzx_doc_id      INT NOT NULL COMMENT '所属文档ID',
  wzx_chunk_index INT NOT NULL COMMENT '分片在文档中的序号(从1开始)',
  wzx_content     TEXT NOT NULL COMMENT '分片文本内容',
  wzx_created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  CONSTRAINT wzx_fk_chunk_doc FOREIGN KEY (wzx_doc_id) REFERENCES wzx_kb_documents(wzx_doc_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='RAG文档分片表';

-- 3. 会话表
CREATE TABLE IF NOT EXISTS wzx_sessions (
  wzx_session_id   INT AUTO_INCREMENT PRIMARY KEY COMMENT '会话ID',
  wzx_session_name VARCHAR(100) NOT NULL COMMENT '会话名称',
  wzx_created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='RAG问答会话表';

-- 4. 消息表
CREATE TABLE IF NOT EXISTS wzx_messages (
  wzx_message_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '消息ID',
  wzx_session_id INT NOT NULL COMMENT '所属会话ID',
  wzx_role       VARCHAR(20) NOT NULL COMMENT '角色 user/assistant',
  wzx_content    TEXT NOT NULL COMMENT '消息内容',
  wzx_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  CONSTRAINT wzx_fk_msg_session FOREIGN KEY (wzx_session_id) REFERENCES wzx_sessions(wzx_session_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='RAG问答消息表';
```

### 2026-11-29 插入测试数据（每张表 8 条以上，模拟音乐平台智能客服知识库）
```sql
USE wzx_qqmusic;

-- 知识库文档表测试数据（8 条）
INSERT INTO wzx_kb_documents (wzx_doc_id, wzx_doc_name, wzx_file_name, wzx_file_path, wzx_file_type, wzx_file_size, wzx_chunk_count, wzx_status) VALUES
(1, '会员权益说明',     '会员权益说明.txt',   'backend/uploads/1.txt', 'txt', 1024, 2, '已解析'),
(2, '歌曲下载规则',     '歌曲下载规则.txt',   'backend/uploads/2.txt', 'txt',  800, 1, '已解析'),
(3, '会员退订流程',     '会员退订流程.txt',   'backend/uploads/3.txt', 'txt',  760, 1, '已解析'),
(4, '歌单创建指南',     '歌单创建指南.md',    'backend/uploads/4.md',  'md',  1100, 2, '已解析'),
(5, '账号安全手册',     '账号安全手册.txt',   'backend/uploads/5.txt', 'txt',  690, 1, '已解析'),
(6, '音质与听力保护',   '音质与听力保护.txt', 'backend/uploads/6.txt', 'txt',  850, 1, '已解析'),
(7, '活动与奖励规则',   '活动与奖励规则.md',  'backend/uploads/7.md',  'md',  1300, 2, '已解析'),
(8, '黑名单与封禁说明', '黑名单与封禁说明.txt','backend/uploads/8.txt','txt',  620, 1, '已解析');

-- 文档分片表测试数据（12 条）
INSERT INTO wzx_kb_chunks (wzx_doc_id, wzx_chunk_index, wzx_content) VALUES
(1, 1, '云音会员分为普通会员与超级会员两档。普通会员每月8元，可享受无损音质下载、免广告收听；超级会员每月15元，额外拥有全曲库下载、会员专属曲库与每月30次歌曲识别次数。'),
(1, 2, '会员权益在购买后立即生效，有效期为30天。到期前3天系统会短信提醒续费，未自动续费的账号到期后回退为免费用户，权益立即失效。'),
(2, 1, '免费用户每日可在线试听全部歌曲，但仅可下载试听片段；会员用户可下载完整歌曲，下载文件加密存储，仅能在本应用内播放，不允许导出分发。'),
(3, 1, '会员退订流程：进入【我的】-【会员中心】-【自动续费管理】，点击关闭自动续费即可。退订当期权益保留到期末，费用不退；年卡会员如需退款请联系人工客服处理。'),
(4, 1, '创建歌单：在首页点击【我的】-【歌单】-右上角"+"，填写歌单名称与简介即可创建。每个账号最多创建99个歌单，歌单内最多收录1000首歌曲。'),
(4, 2, '歌单支持设置为公开或私密。私密歌单仅本人可见；公开歌单可被其他用户搜索、收藏与分享，收录歌曲遵循版权区域限制。'),
(5, 1, '账号安全：请勿将验证码告知他人。如遇异地登录提醒，请立即修改密码并开启登录保护。密码需8位以上，包含字母与数字，建议每90天更换一次。'),
(6, 1, '音质说明：标准音质128kbps、高品音质320kbps、无损音质 FLAC、超品母带 24bit。长时间佩戴耳机请开启听力保护模式，音量超过60%连续收听1小时会自动提示休息。'),
(7, 1, '每日签到活动：连续签到7天可领取7天会员体验卡；邀请好友注册双方各得3天会员。活动奖励将于次日10点前发放至账户，请在领取后30天内使用。'),
(7, 2, '年度听歌报告活动：每年12月31日生成个人年度听歌报告，分享报告至社交平台可参与抽奖，奖品包括会员卡与周边文创，每人限抽一次。'),
(8, 1, '违规行为（如传播盗版音频、恶意刷评论、倒卖账号）将触发封禁：首次警告7天，再次违规封禁30天，严重违规永久封禁。申诉请通过【设置】-【账号申诉】提交材料。'),
(1, 3, '学生认证：全日制在校学生可通过学生认证以5折价格购买会员，每个学年需重新认证一次，认证材料为学信网在线验证报告。');

-- 会话表测试数据（8 条）
INSERT INTO wzx_sessions (wzx_session_id, wzx_session_name) VALUES
(1, 'RAG问答-会员咨询'),
(2, 'RAG问答-下载问题'),
(3, 'RAG问答-退订流程'),
(4, 'RAG问答-歌单操作'),
(5, 'RAG问答-账号安全'),
(6, 'RAG问答-音质咨询'),
(7, 'RAG问答-活动咨询'),
(8, 'RAG问答-封禁申诉');

-- 消息表测试数据（8 条）
INSERT INTO wzx_messages (wzx_session_id, wzx_role, wzx_content) VALUES
(1, 'user', '云音会员一个月多少钱？'),
(1, 'assistant', '普通会员每月8元，超级会员每月15元，学生认证后可享5折优惠。【引用来源：片段1】'),
(2, 'user', '免费用户可以下载完整歌曲吗？'),
(2, 'assistant', '不可以。免费用户仅能下载试听片段，会员用户可下载完整歌曲且仅能在应用内播放。【引用来源：片段1】'),
(3, 'user', '怎么关闭自动续费？'),
(3, 'assistant', '进入【我的】-【会员中心】-【自动续费管理】，点击关闭即可，当期权益保留到期末。【引用来源：片段1】'),
(4, 'user', '一个歌单最多能放多少首歌？'),
(4, 'assistant', '每个歌单最多收录1000首歌曲，每个账号最多创建99个歌单。【引用来源：片段1】'),
(5, 'user', '收到异地登录提醒该怎么办？'),
(5, 'assistant', '请立即修改密码并开启登录保护，切勿将验证码告知他人。【引用来源：片段1】');
```

<!-- 后续建表/插数据时按时间顺序在下方追加 SQL。重建说明：
     仅凭本文件即可重建数据库：先执行"初始化数据库"的 CREATE DATABASE，
     再执行本节 CREATE TABLE，最后执行 INSERT 测试数据。
-->

