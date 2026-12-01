/**
 * 姓名：王治贤 | 学号：24002120606 | 时间：2026-11-29 | 大模型：GLM-5.3-Flash
 * /api/rag 路由：文件上传、知识库列表、文档删除、RAG 检索问答
 */
const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const wzxRagController = require('../controllers/wzx-rag-controller');
const { wzxFail } = require('../utils/wzx-response');

// 上传文件暂存目录 backend/uploads（不存在则自动创建）
const WZX_UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(WZX_UPLOAD_DIR)) fs.mkdirSync(WZX_UPLOAD_DIR, { recursive: true });

const wzxUpload = multer({
  storage: multer.diskStorage({
    destination: WZX_UPLOAD_DIR,
    filename: (wzxReq, wzxFile, wzxCb) => {
      // 时间戳 + 随机数避免重名，保留原始扩展名
      wzxCb(null, Date.now() + '-' + Math.random().toString(36).slice(2, 8) + path.extname(wzxFile.originalname));
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (wzxReq, wzxFile, wzxCb) => {
    const wzxExt = path.extname(wzxFile.originalname).toLowerCase();
    if (!['.txt', '.md'].includes(wzxExt)) {
      return wzxCb(new Error('文件格式不支持：仅支持 .txt / .md 文本文件'));
    }
    wzxCb(null, true);
  }
});

// multer 错误包装：multer 的 fileFilter / 大小限制错误会直接 next(err) 绕过控制器，
// 在此映射为统一响应格式：4005 文件过大 / 4002 格式不支持
function wzxUploadMiddleware(wzxReq, wzxRes, wzxNext) {
  wzxUpload.single('file')(wzxReq, wzxRes, (wzxErr) => {
    if (!wzxErr) return wzxNext();
    if (wzxErr.code === 'LIMIT_FILE_SIZE') {
      return wzxFail(wzxRes, 4005, '文件大小超限：最大 5MB');
    }
    return wzxFail(wzxRes, 4002, wzxErr.message || '文件上传失败');
  });
}

router.post('/upload', wzxUploadMiddleware, wzxRagController.wzxUpload);
router.get('/documents', wzxRagController.wzxListDocuments);
router.delete('/documents/:id', wzxRagController.wzxDeleteDocument);
router.post('/chat', wzxRagController.wzxRagChat);

module.exports = router;
