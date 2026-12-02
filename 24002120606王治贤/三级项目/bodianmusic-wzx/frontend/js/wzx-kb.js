// 姓名：王治贤 学号：24002120606 知识库管理页脚本：文件上传、状态展示、文档列表、删除文档

const wzxFileInput = document.getElementById('wzx-file-input');
const wzxUploadBox = document.getElementById('wzx-upload-box');
const wzxFileNameEl = document.getElementById('wzx-file-name');
const wzxUploadBtn = document.getElementById('wzx-upload-btn');
const wzxUploadStatus = document.getElementById('wzx-upload-status');
const wzxDocList = document.getElementById('wzx-doc-list');
const wzxDocCount = document.getElementById('wzx-doc-count');

// ===== 上传状态展示 =====
function wzxShowStatus(wzxType, wzxText) {
    wzxUploadStatus.classList.remove('wzx-hidden', 'wzx-status-loading', 'wzx-status-success', 'wzx-status-error');
    wzxUploadStatus.classList.add('wzx-status-' + wzxType);
    wzxUploadStatus.textContent = wzxText;
}

// ===== 文件选择 =====
wzxUploadBox.addEventListener('click', () => wzxFileInput.click());
wzxFileInput.addEventListener('change', () => {
    if (wzxFileInput.files.length > 0) {
        wzxFileNameEl.textContent = '已选择：' + wzxFileInput.files[0].name;
    } else {
        wzxFileNameEl.textContent = '未选择文件';
    }
});

// ===== 上传并解析 =====
wzxUploadBtn.addEventListener('click', async () => {
    if (!wzxFileInput.files.length) {
        wzxShowStatus('error', '请先选择文件');
        return;
    }
    const wzxFile = wzxFileInput.files[0];
    const wzxExt = wzxFile.name.slice(wzxFile.name.lastIndexOf('.')).toLowerCase();
    if (!['.txt', '.md'].includes(wzxExt)) {
        wzxShowStatus('error', '格式不支持：仅支持 .txt / .md 文件');
        return;
    }

    const wzxFormData = new FormData();
    wzxFormData.append('file', wzxFile);

    wzxUploadBtn.disabled = true;
    wzxShowStatus('loading', '上传中，正在解析并切分文档…');
    console.log('[上传开始] 文件：' + wzxFile.name + '，大小：' + wzxFile.size + 'B');

    const wzxResult = await wzxFetchApi('/api/rag/upload', { method: 'POST', body: wzxFormData });

    wzxUploadBtn.disabled = false;
    if (wzxResult.code === 0) {
        wzxShowStatus('success', '解析成功：' + wzxResult.data.wzx_doc_name +
            '，切分出 ' + wzxResult.data.wzx_chunk_count + ' 个知识片段');
        wzxFileInput.value = '';
        wzxFileNameEl.textContent = '未选择文件';
        wzxLoadDocs();
    } else {
        wzxShowStatus('error', '上传失败：' + wzxResult.msg);
    }
});

// ===== 文档列表加载与渲染 =====
async function wzxLoadDocs() {
    wzxDocList.innerHTML = '<div class="wzx-doc-loading">列表加载中…</div>';
    const wzxResult = await wzxFetchApi('/api/rag/documents');
    if (wzxResult.code !== 0) {
        console.error('[知识库列表加载失败]', wzxResult.msg);
        wzxDocList.innerHTML = '<div class="wzx-doc-empty">加载失败：' + wzxResult.msg + '</div>';
        wzxDocCount.textContent = '0';
        return;
    }
    wzxRenderDocs(wzxResult.data.list);
}

function wzxRenderDocs(wzxList) {
    wzxDocCount.textContent = wzxList.length;
    if (!wzxList.length) {
        wzxDocList.innerHTML = '<div class="wzx-doc-empty">知识库暂无文档，先上传一份吧</div>';
        return;
    }
    wzxDocList.innerHTML = '';
    wzxList.forEach((wzxDoc) => {
        const wzxItem = document.createElement('div');
        wzxItem.className = 'wzx-doc-item';

        const wzxInfo = document.createElement('div');
        wzxInfo.className = 'wzx-doc-info';
        const wzxTitle = document.createElement('div');
        wzxTitle.className = 'wzx-doc-title';
        wzxTitle.textContent = wzxDoc.wzx_doc_name;
        const wzxMeta = document.createElement('div');
        wzxMeta.className = 'wzx-doc-meta';
        const wzxSizeKb = (wzxDoc.wzx_file_size / 1024).toFixed(1);
        wzxMeta.innerHTML = '<span class="wzx-doc-status">' + wzxDoc.wzx_status + '</span>' +
            wzxDoc.wzx_file_type.toUpperCase() + ' · ' + wzxSizeKb + 'KB · ' +
            wzxDoc.wzx_chunk_count + ' 片段 · ' + String(wzxDoc.wzx_created_at).replace('T', ' ').slice(0, 16);
        wzxInfo.appendChild(wzxTitle);
        wzxInfo.appendChild(wzxMeta);

        const wzxDelBtn = document.createElement('button');
        wzxDelBtn.className = 'wzx-doc-delete';
        wzxDelBtn.textContent = '删除';
        wzxDelBtn.addEventListener('click', () => wzxDeleteDoc(wzxDoc));

        wzxItem.appendChild(wzxInfo);
        wzxItem.appendChild(wzxDelBtn);
        wzxDocList.appendChild(wzxItem);
    });
}

// ===== 删除文档 =====
async function wzxDeleteDoc(wzxDoc) {
    if (!confirm('确定删除文档「' + wzxDoc.wzx_doc_name + '」吗？其知识片段将一并删除。')) {
        return;
    }
    const wzxResult = await wzxFetchApi('/api/rag/documents/' + wzxDoc.wzx_doc_id, { method: 'DELETE' });
    if (wzxResult.code === 0) {
        console.log('[删除成功]', wzxDoc);
        wzxLoadDocs();
    } else {
        console.error('[删除失败]', wzxResult.msg);
        alert('删除失败：' + wzxResult.msg);
    }
}

// 页面加载即拉取列表
wzxLoadDocs();
