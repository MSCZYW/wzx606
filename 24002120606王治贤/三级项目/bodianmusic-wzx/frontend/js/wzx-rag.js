// 姓名：王治贤 学号：24002120606 RAG问答页脚本：消息气泡、Enter发送、loading状态、引用来源展示

const wzxChatList = document.getElementById('wzx-chat-list');
const wzxChatInput = document.getElementById('wzx-chat-input');
const wzxChatSendBtn = document.getElementById('wzx-chat-send');

let wzxSessionId = null; // 会话ID：首次提问由后端创建，之后复用以支持多轮上下文
let wzxSending = false;  // 发送锁：发送中禁止重复提交

// ===== 消息气泡构建 =====
function wzxAppendBubble(wzxClass, wzxText) {
    const wzxBubble = document.createElement('div');
    wzxBubble.className = 'wzx-msg ' + wzxClass;
    wzxBubble.textContent = wzxText;
    wzxChatList.appendChild(wzxBubble);
    wzxScrollBottom();
    return wzxBubble;
}

function wzxAppendLoading() {
    const wzxBubble = document.createElement('div');
    wzxBubble.className = 'wzx-msg wzx-msg-ai wzx-msg-loading';
    wzxBubble.innerHTML = '检索知识库中<span class="wzx-dot"></span><span class="wzx-dot"></span><span class="wzx-dot"></span>';
    wzxChatList.appendChild(wzxBubble);
    wzxScrollBottom();
    return wzxBubble;
}

// 构建带引用来源的 AI 气泡
function wzxAppendAiAnswer(wzxAnswer, wzxSources) {
    const wzxBubble = document.createElement('div');
    wzxBubble.className = 'wzx-msg wzx-msg-ai';
    wzxBubble.textContent = wzxAnswer;

    if (wzxSources && wzxSources.length) {
        const wzxSourceBox = document.createElement('div');
        wzxSourceBox.className = 'wzx-msg-sources';
        wzxSourceBox.textContent = '引用来源（' + wzxSources.length + ' 个片段）：';
        wzxSources.forEach((wzxSrc) => {
            const wzxTag = document.createElement('span');
            wzxTag.className = 'wzx-source-tag';
            wzxTag.textContent = wzxSrc.wzx_doc_name + ' #' + wzxSrc.wzx_chunk_id + '（相关度 ' + wzxSrc.wzx_score + '）';
            wzxSourceBox.appendChild(wzxTag);
        });
        wzxBubble.appendChild(wzxSourceBox);
    }
    wzxChatList.appendChild(wzxBubble);
    wzxScrollBottom();
    return wzxBubble;
}

function wzxScrollBottom() {
    window.scrollTo(0, document.body.scrollHeight);
}

// ===== 输入框自适应高度 =====
wzxChatInput.addEventListener('input', () => {
    wzxChatInput.style.height = 'auto';
    wzxChatInput.style.height = Math.min(wzxChatInput.scrollHeight, 110) + 'px';
});

// ===== Enter 发送、Shift+Enter 换行 =====
wzxChatInput.addEventListener('keydown', (wzxEvent) => {
    if (wzxEvent.key === 'Enter' && !wzxEvent.shiftKey) {
        wzxEvent.preventDefault();
        wzxSend();
    }
});
wzxChatSendBtn.addEventListener('click', wzxSend);

// ===== 发送问题 =====
async function wzxSend() {
    const wzxQuestion = wzxChatInput.value.trim();
    if (!wzxQuestion) {
        console.log('[发送跳过] 输入内容为空');
        return;
    }
    if (wzxSending) {
        console.log('[发送跳过] 上一条仍在处理中');
        return;
    }
    wzxSending = true;
    wzxChatSendBtn.disabled = true;

    wzxAppendBubble('wzx-msg-user', wzxQuestion);
    wzxChatInput.value = '';
    wzxChatInput.style.height = 'auto';
    const wzxLoadingBubble = wzxAppendLoading();

    const wzxResult = await wzxFetchApi('/api/rag/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: wzxQuestion, session_id: wzxSessionId })
    });

    wzxLoadingBubble.remove();
    if (wzxResult.code === 0) {
        wzxSessionId = wzxResult.data.wzx_session_id;
        console.log('[本轮引用来源]', wzxResult.data.wzx_sources);
        wzxAppendAiAnswer(wzxResult.data.wzx_answer, wzxResult.data.wzx_sources);
    } else {
        console.error('[问答失败]', wzxResult.msg);
        wzxAppendBubble('wzx-msg-error', '出错了：' + wzxResult.msg);
    }

    wzxSending = false;
    wzxChatSendBtn.disabled = false;
    wzxChatInput.focus();
}

// 欢迎消息
wzxAppendBubble('wzx-msg-ai', '你好，我是"云音"智能客服。请先在知识库页上传文档，然后向我提问，我会基于知识库内容作答并标注引用来源。');
