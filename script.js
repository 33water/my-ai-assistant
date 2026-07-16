// ==================== API 密钥管理 ====================

// 页面加载时，从 localStorage 读取密钥并填充到输入框
function loadApiKey() {
    const savedKey = localStorage.getItem('openai_api_key');
    const input = document.getElementById('apiKeyInput');
    const status = document.getElementById('apiStatus');

    if (savedKey) {
        if (input) input.value = savedKey;
        window.API_KEY = savedKey;
        if (status) {
            status.textContent = '✅ 密钥已加载（保存在本地浏览器）';
            status.style.color = '#2da44e';
        }
    } else {
        if (status) {
            status.textContent = '⚠️ 请粘贴你的 API Key 并点击「保存」';
            status.style.color = '#d97706';
        }
    }
}

function saveApiKey() {
    const input = document.getElementById('apiKeyInput');
    const status = document.getElementById('apiStatus');
    const key = input.value.trim();

    if (!key) {
        if (status) {
            status.textContent = '❌ 密钥不能为空，请粘贴有效密钥';
            status.style.color = '#dc2626';
        }
        return;
    }

    localStorage.setItem('openai_api_key', key);
    window.API_KEY = key;

    if (status) {
        status.textContent = '✅ 密钥保存成功！';
        status.style.color = '#2da44e';
    }
    setTimeout(() => {
        if (status && status.textContent === '✅ 密钥保存成功！') {
            status.textContent = '✅ 密钥已保存';
        }
    }, 3000);
}

document.addEventListener('DOMContentLoaded', function () {
    loadApiKey();

    const saveBtn = document.getElementById('saveApiKeyBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', saveApiKey);
    }

    const input = document.getElementById('apiKeyInput');
    if (input) {
        input.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                saveApiKey();
            }
        });
    }
});

// ==================== 数据键名常量 ====================
const STORAGE_KEYS = {
    CHAT_HISTORY: 'chatHistory',
    CURRENT_CHAT_ID: 'currentChatId',
    CHAT_SESSIONS: 'chatSessions',
    APP_SETTINGS: 'appSettings'
};

// ==================== 时间戳配置 ====================
const TIMESTAMP_CONFIG = {
    FORMATS: [
        { id: 'time_only', name: '时间', format: (d) => `${d.hour}:${d.minute}` },
        { id: 'weekday_time', name: '星期+时间', format: (d) => `${d.weekday} ${d.hour}:${d.minute}` },
        { id: 'full_date', name: '完整日期', format: (d) => `${d.year}-${d.month}-${d.day} ${d.weekday} ${d.hour}:${d.minute}` },
        { id: 'full_datetime', name: '完整时间', format: (d) => `${d.year}-${d.month}-${d.day} ${d.weekday} ${d.hour}:${d.minute}:${d.second}` },
        { id: 'relative', name: '相对时间', format: (d) => d.relativeTime }
    ],
    DEFAULT_FORMAT: 'time_only',
    STORAGE_KEY: 'timestampFormat'
};

// ==================== 时间戳工具类 ====================
class TimestampUtils {
    constructor() {
        this.currentFormat = this.loadFormat();
        this.messageTimers = new Map();
        this.currentTimestamp = null;
    }

    loadFormat() {
        return localStorage.getItem(TIMESTAMP_CONFIG.STORAGE_KEY) || TIMESTAMP_CONFIG.DEFAULT_FORMAT;
    }

    saveFormat(format) {
        this.currentFormat = format;
        localStorage.setItem(TIMESTAMP_CONFIG.STORAGE_KEY, format);
    }

    formatTimestamp(timestamp, format = this.currentFormat) {
        const timeData = this.getTimeData(timestamp);
        const formatObj = TIMESTAMP_CONFIG.FORMATS.find(f => f.id === format);
        return formatObj ? formatObj.format(timeData) : TIMESTAMP_CONFIG.FORMATS[0].format(timeData);
    }

    getTimeData(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();

        const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        const weekday = weekdays[date.getDay()];
        const hour = date.getHours().toString().padStart(2, '0');
        const minute = date.getMinutes().toString().padStart(2, '0');
        const second = date.getSeconds().toString().padStart(2, '0');
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');

        let relativeTime = '';
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) {
            relativeTime = '刚刚';
        } else if (diffMins < 60) {
            relativeTime = `${diffMins}分钟前`;
        } else if (diffHours < 24) {
            relativeTime = `${diffHours}小时前`;
        } else if (diffDays < 30) {
            relativeTime = `${diffDays}天前`;
        } else {
            relativeTime = `${month}-${day} ${hour}:${minute}`;
        }

        return {
            timestamp: timestamp,
            date: date,
            weekday: weekday,
            hour: hour,
            minute: minute,
            second: second,
            year: year,
            month: month,
            day: day,
            relativeTime: relativeTime,
            isoString: date.toISOString(),
            localeString: date.toLocaleString('zh-CN')
        };
    }

    startMessageTimer(messageId) {
        this.messageTimers.set(messageId, Date.now());
    }

    getMessageDuration(messageId) {
        const startTime = this.messageTimers.get(messageId);
        if (!startTime) return null;
        const duration = Date.now() - startTime;
        this.messageTimers.delete(messageId);

        if (duration < 1000) return `${duration}ms`;
        if (duration < 60000) return `${(duration / 1000).toFixed(1)}s`;
        const mins = Math.floor(duration / 60000);
        const secs = Math.floor((duration % 60000) / 1000);
        return secs > 0 ? `${mins}m${secs}s` : `${mins}m`;
    }

    showTimestampDialog(timestamp, element) {
        this.currentTimestamp = timestamp;
        this.removeTimestampDialog();

        const timeData = this.getTimeData(timestamp);

        const modal = document.createElement('div');
        modal.className = 'timestamp-dialog';
        modal.id = 'timestampDialog';
        modal.innerHTML = `
            <div class="timestamp-dialog-content">
                <div class="dialog-header">
                    <h4><i class="fas fa-clock"></i> 时间格式设置</h4>
                    <button class="dialog-close-btn" id="closeDialogBtn">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="time-preview-section">
                    <div class="current-time-display">
                        <span class="time-label">当前时间：</span>
                        <span class="time-value" id="currentTimeDisplay">${timeData.localeString}</span>
                    </div>
                    <div class="preview-display" id="timePreview">
                        ${this.formatTimestamp(timestamp)}
                    </div>
                </div>
                <div class="format-section">
                    <h5>选择显示格式：</h5>
                    <div class="format-options" id="formatOptions">
                        ${TIMESTAMP_CONFIG.FORMATS.map((format, index) => `
                            <label class="format-option ${format.id === this.currentFormat ? 'active' : ''}">
                                <input type="radio" name="timestampFormat" value="${format.id}" 
                                       ${format.id === this.currentFormat ? 'checked' : ''}>
                                <span class="format-name">${format.name}</span>
                                <span class="format-example">${format.format(timeData)}</span>
                            </label>
                        `).join('')}
                    </div>
                </div>
                <div class="dialog-actions">
                    <button class="dialog-btn copy-btn" id="copyTimeBtn">
                        <i class="fas fa-copy"></i> 复制时间
                    </button>
                    <button class="dialog-btn apply-btn" id="applyFormatBtn">
                        <i class="fas fa-check"></i> 应用格式
                    </button>
                </div>
                <div class="time-details">
                    <div class="detail-item">
                        <span class="detail-label">时间戳：</span>
                        <span class="detail-value">${timestamp}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">ISO格式：</span>
                        <span class="detail-value">${timeData.isoString}</span>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        document.getElementById('closeDialogBtn').addEventListener('click', () => {
            this.removeTimestampDialog();
        });

        document.getElementById('copyTimeBtn').addEventListener('click', () => {
            navigator.clipboard.writeText(timeData.localeString).then(() => {
                showNotification('时间已复制到剪贴板', 'success');
            }).catch(() => {
                showNotification('复制失败，请手动复制', 'error');
            });
        });

        document.getElementById('applyFormatBtn').addEventListener('click', () => {
            this.applyFormatToElement(element);
        });

        const formatOptions = document.querySelectorAll('input[name="timestampFormat"]');
        formatOptions.forEach(option => {
            option.addEventListener('change', (e) => {
                this.currentFormat = e.target.value;
                this.updatePreview();
                document.querySelectorAll('.format-option').forEach(opt => {
                    opt.classList.remove('active');
                });
                e.target.closest('.format-option').classList.add('active');
            });
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.removeTimestampDialog();
            }
        });

        const escHandler = (e) => {
            if (e.key === 'Escape' && document.getElementById('timestampDialog')) {
                this.removeTimestampDialog();
            }
        };
        document.addEventListener('keydown', escHandler);
        this.escHandler = escHandler;
    }

    updatePreview() {
        if (!this.currentTimestamp) return;
        const previewElement = document.getElementById('timePreview');
        if (previewElement) {
            previewElement.textContent = this.formatTimestamp(this.currentTimestamp);
        }
    }

    applyFormatToElement(element) {
        if (!this.currentTimestamp || !element) return;
        const newText = this.formatTimestamp(this.currentTimestamp);
        element.textContent = newText;
        this.removeTimestampDialog();
        showNotification('时间格式已更新', 'success');
    }

    removeTimestampDialog() {
        const dialog = document.getElementById('timestampDialog');
        if (dialog) {
            if (this.escHandler) {
                document.removeEventListener('keydown', this.escHandler);
            }
            dialog.remove();
        }
    }
}

const timestampUtils = new TimestampUtils();

// ==================== 全局变量 ====================
let chatDataManager = null;
let isSendingMessage = false;
let currentChatId = null;

// ==================== DOM 元素 ====================
const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');
const chatHistoryList = document.getElementById('chatHistoryList');
const currentChatTitle = document.getElementById('currentChatTitle');

// ==================== 安全的 DOMContentLoaded ====================
document.addEventListener('DOMContentLoaded', function () {
    console.log('DOM加载完成，初始化AI助手...');

    chatDataManager = new ChatDataManager();
    currentChatId = chatDataManager.getCurrentChatId();

    function showMissingKeyHint() {
        const existingMessages = chatMessages.querySelectorAll('.message');
        if (existingMessages.length > 0) return;

        const emptyState = chatMessages.querySelector('.empty-state');
        if (emptyState) emptyState.remove();

        const hintDiv = document.createElement('div');
        hintDiv.className = 'message ai-message';
        hintDiv.innerHTML = `
            <div class="message-header">
                <span class="sender">系统提示</span>
            </div>
            <div class="message-content" style="background: #fff3cd; border: 1px solid #ffc107; color: #856404;">
                🔑 请先在右侧（或侧边栏）的 <strong>API 密钥</strong> 输入框中粘贴你的 API Key，然后点击「保存」即可开始对话。
            </div>
        `;
        chatMessages.appendChild(hintDiv);
    }

    loadApiKey();

    if (!window.API_KEY) {
        showMissingKeyHint();
    }

    if (!deepSeekApi.validateConfig()) {
        console.warn('API密钥未配置');
    } else {
        console.log('API配置验证通过');
        const existingMessages = chatMessages.querySelectorAll('.message');
        if (existingMessages.length === 0 && window.API_KEY) {
            addMessageToScreen('👋 你好！我已经连接到DeepSeek AI，可以开始智能对话了！', false);
        }
    }

    initEventListeners();
    initChatHistoryEvents();
    initTimestampEvents();
    loadChatHistory();

    const currentChat = chatDataManager.getChatById(currentChatId);
    if (currentChat && currentChat.messages && currentChat.messages.length > 0) {
        chatMessages.innerHTML = '';
        loadMessages(currentChat.messages);
    } else {
        if (!window.API_KEY) {
            const existingHint = chatMessages.querySelector('.message .message-content');
            if (!existingHint || !existingHint.textContent.includes('API Key')) {
                showMissingKeyHint();
            }
        }
    }
});

// ==================== 以下所有函数保持不变 ====================

function initEventListeners() {
    if (sendButton) {
        sendButton.addEventListener('click', handleSend);
        console.log('发送按钮事件监听器已绑定');
    }

    if (userInput) {
        userInput.addEventListener('keypress', function (event) {
            if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                handleSend();
            }
        });
        console.log('输入框事件监听器已绑定');
    }
}

function initChatHistoryEvents() {
    const newChatBtn = document.getElementById('newChat');
    if (newChatBtn) {
        newChatBtn.addEventListener('click', createNewChat);
    }

    const renameChatBtn = document.getElementById('renameChat');
    if (renameChatBtn) {
        renameChatBtn.addEventListener('click', openRenameModal);
    }

    const exportChatBtn = document.getElementById('exportChat');
    if (exportChatBtn) {
        exportChatBtn.addEventListener('click', exportChat);
    }

    const importChatBtn = document.getElementById('importChat');
    if (importChatBtn) {
        importChatBtn.addEventListener('click', importChat);
    }

    const clearAllChatsBtn = document.getElementById('clearAllChats');
    if (clearAllChatsBtn) {
        clearAllChatsBtn.addEventListener('click', clearAllChats);
    }

    const renameModal = document.getElementById('renameModal');
    const closeRenameButtons = document.querySelectorAll('.close-rename');
    const saveChatTitleBtn = document.getElementById('saveChatTitle');
    const newChatTitleInput = document.getElementById('newChatTitle');

    closeRenameButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            renameModal.style.display = 'none';
            newChatTitleInput.value = '';
        });
    });

    if (saveChatTitleBtn) {
        saveChatTitleBtn.addEventListener('click', saveChatTitle);
    }

    const importConfirmModal = document.getElementById('importConfirmModal');
    const closeImportButtons = document.querySelectorAll('.close-import');
    const confirmImportBtn = document.getElementById('confirmImport');

    closeImportButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            importConfirmModal.style.display = 'none';
        });
    });

    if (confirmImportBtn) {
        confirmImportBtn.addEventListener('click', confirmImport);
    }

    window.addEventListener('click', (e) => {
        if (e.target === renameModal) {
            renameModal.style.display = 'none';
            newChatTitleInput.value = '';
        }
        if (e.target === importConfirmModal) {
            importConfirmModal.style.display = 'none';
        }
    });
}

function initTimestampEvents() {
    document.addEventListener('click', function (event) {
        const timestampElement = event.target.closest('.time-timestamp');
        if (timestampElement) {
            event.preventDefault();
            event.stopPropagation();
            const timestamp = parseInt(timestampElement.dataset.timestamp);
            if (!isNaN(timestamp)) {
                timestampUtils.showTimestampDialog(timestamp, timestampElement);
            }
        }
    });
}

function getCurrentTime() {
    const now = new Date();
    return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
        return '今天';
    } else if (diffDays === 1) {
        return '昨天';
    } else if (diffDays < 7) {
        return `${diffDays}天前`;
    } else {
        return date.toLocaleDateString('zh-CN', {
            month: 'short',
            day: 'numeric'
        });
    }
}

function parseTimestamp(timestamp) {
    if (typeof timestamp === 'number') return timestamp;
    if (typeof timestamp === 'string') {
        const timeMatch = timestamp.match(/(\d{1,2}):(\d{1,2})/);
        if (timeMatch) {
            const now = new Date();
            now.setHours(parseInt(timeMatch[1]), parseInt(timeMatch[2]), 0, 0);
            return now.getTime();
        }
        const date = new Date(timestamp);
        if (!isNaN(date.getTime())) {
            return date.getTime();
        }
    }
    return Date.now();
}

function formatDuration(ms) {
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    return secs > 0 ? `${mins}m${secs}s` : `${mins}m`;
}

function addMessageToScreen(content, isUser, timestamp = null, skipSave = false, status = 'sending', duration = null) {
    if (!chatMessages) {
        console.error('聊天消息容器未找到');
        return null;
    }

    const emptyState = chatMessages.querySelector('.empty-state');
    if (emptyState) {
        emptyState.remove();
    }

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'ai-message'}`;
    messageDiv.dataset.status = status;
    messageDiv.dataset.content = content;
    const messageId = 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    messageDiv.dataset.messageId = messageId;

    const currentTime = timestamp || getCurrentTime();
    const messageTime = timestamp ? parseTimestamp(timestamp) : Date.now();
    const formattedTime = timestampUtils.formatTimestamp(messageTime);

    let durationHtml = '';
    if (duration !== null) {
        const durationText = formatDuration(duration);
        durationHtml = `<span class="duration-display">${durationText}</span>`;
    }

    let processedContent = '';
    if (isUser) {
        processedContent = content
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/\n/g, '<br>');
    } else {
        if (markdownUtils.containsMarkdown(content)) {
            try {
                processedContent = markdownUtils.render(content);
            } catch (error) {
                console.warn('Markdown渲染失败，使用纯文本:', error);
                processedContent = markdownUtils.simpleFormat(content);
            }
        } else {
            processedContent = markdownUtils.simpleFormat(content);
        }
    }

    let statusHtml = '';
    if (isUser) {
        switch (status) {
            case 'sending':
                statusHtml = '<span class="message-status status-sending"><i class="fas fa-spinner fa-spin"></i> 发送中</span>';
                break;
            case 'success':
                statusHtml = '<span class="message-status status-success"><i class="fas fa-check"></i> 发送成功</span>';
                break;
            case 'failed':
                statusHtml = `
                    <span class="message-status status-failed">
                        <i class="fas fa-exclamation-circle"></i> 发送失败
                        <button class="resend-btn" onclick="resendMessage(this)">重发</button>
                    </span>
                `;
                break;
        }
    }

    let actionButtons = '';
    if (isUser) {
        actionButtons = `
            <div class="message-actions">
                <button class="message-action-btn copy" title="复制" onclick="copyMessage(this)">
                    <i class="fas fa-copy"></i>
                </button>
                <button class="message-action-btn edit" title="编辑" onclick="editMessage(this)">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="message-action-btn delete" title="删除" onclick="deleteMessage(this)">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    } else {
        actionButtons = `
            <div class="message-actions">
                <button class="message-action-btn copy" title="复制" onclick="copyMessage(this)">
                    <i class="fas fa-copy"></i>
                </button>
                <button class="message-action-btn regenerate" title="重新生成" onclick="regenerateMessage(this)">
                    <i class="fas fa-redo-alt"></i>
                </button>
                <button class="message-action-btn delete" title="删除" onclick="deleteMessage(this)">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    }

    messageDiv.innerHTML = `
        <div class="message-header">
            <div>
                <span class="sender">${isUser ? '你' : 'AI助手'}</span>
                <div class="timestamp-container">
                    <span class="time-timestamp" data-timestamp="${messageTime}">${formattedTime}</span>
                    ${durationHtml}
                </div>
            </div>
            ${statusHtml}
        </div>
        <div class="message-content ${isUser ? '' : 'markdown-content'}">${processedContent}</div>
        ${actionButtons}
    `;

    const shouldScrollToBottom = isAtBottom();
    chatMessages.appendChild(messageDiv);

    if (shouldScrollToBottom) {
        setTimeout(() => {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 100);
    }

    messageDiv.style.opacity = '0';
    messageDiv.style.transform = 'translateY(10px)';
    messageDiv.style.transition = 'opacity 0.3s ease, transform 0.3s ease';

    setTimeout(() => {
        messageDiv.style.opacity = '1';
        messageDiv.style.transform = 'translateY(0)';
    }, 10);

    if (!skipSave && chatDataManager) {
        chatDataManager.saveMessage(content, isUser, currentTime);
        loadChatHistory();
    }

    if (isUser) {
        timestampUtils.startMessageTimer(messageId);
    }

    return messageDiv;
}

function isAtBottom() {
    const tolerance = 10;
    return Math.abs(chatMessages.scrollHeight - chatMessages.scrollTop - chatMessages.clientHeight) < tolerance;
}

function updateMessageStatus(messageElement, status) {
    if (!messageElement) return;
    messageElement.dataset.status = status;
    const statusContainer = messageElement.querySelector('.message-status');
    if (!statusContainer) return;

    switch (status) {
        case 'sending':
            statusContainer.className = 'message-status status-sending';
            statusContainer.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 发送中';
            break;
        case 'success':
            statusContainer.className = 'message-status status-success';
            statusContainer.innerHTML = '<i class="fas fa-check"></i> 发送成功';
            break;
        case 'failed':
            statusContainer.className = 'message-status status-failed';
            statusContainer.innerHTML = `
                <i class="fas fa-exclamation-circle"></i> 发送失败
                <button class="resend-btn" onclick="resendMessage(this)">重发</button>
            `;
            break;
    }
}

function updateMessageDuration(messageId, durationText) {
    const messageElement = document.querySelector(`[data-message-id="${messageId}"]`);
    if (!messageElement) return;
    const timestampContainer = messageElement.querySelector('.timestamp-container');
    if (!timestampContainer) return;

    let durationElement = timestampContainer.querySelector('.duration-display');
    if (!durationElement) {
        durationElement = document.createElement('span');
        durationElement.className = 'duration-display';
        const timestampElement = timestampContainer.querySelector('.time-timestamp');
        if (timestampElement) {
            timestampElement.after(durationElement);
        }
    }
    durationElement.textContent = durationText;
}

async function resendMessage(button) {
    const messageElement = button.closest('.message');
    const content = messageElement.dataset.content;

    if (!content) {
        showNotification('无法获取消息内容', 'error');
        return;
    }

    updateMessageStatus(messageElement, 'sending');

    try {
        showThinkingIndicator();
        const aiResponse = await callDeepSeekAPI(content);
        hideThinkingIndicator();
        updateMessageStatus(messageElement, 'success');
        addMessageToScreen(aiResponse, false);
        showNotification('消息已重新发送', 'success');
    } catch (error) {
        hideThinkingIndicator();
        updateMessageStatus(messageElement, 'failed');
        showNotification(`发送失败: ${error.message}`, 'error');
    }
}

function copyMessage(button) {
    const messageElement = button.closest('.message');
    const messageContent = messageElement.querySelector('.message-content');
    const textToCopy = messageContent.textContent || messageContent.innerText;

    navigator.clipboard.writeText(textToCopy)
        .then(() => {
            const originalHTML = button.innerHTML;
            const originalTitle = button.title;

            button.innerHTML = '<i class="fas fa-check"></i>';
            button.title = '已复制';
            button.style.background = '#4CAF50';
            button.style.color = 'white';

            setTimeout(() => {
                button.innerHTML = originalHTML;
                button.title = originalTitle;
                button.style.background = '';
                button.style.color = '';
            }, 1500);

            showNotification('消息已复制到剪贴板', 'success');
        })
        .catch(err => {
            console.error('复制失败:', err);
            const textArea = document.createElement('textarea');
            textArea.value = textToCopy;
            document.body.appendChild(textArea);
            textArea.select();
            textArea.setSelectionRange(0, 99999);

            try {
                const successful = document.execCommand('copy');
                if (successful) {
                    showNotification('消息已复制', 'success');
                } else {
                    showNotification('复制失败，请手动复制', 'error');
                }
            } catch (e) {
                showNotification('复制失败，请手动复制', 'error');
            }

            document.body.removeChild(textArea);
        });
}

function deleteMessage(button) {
    const messageElement = button.closest('.message');
    const isUserMessage = messageElement.classList.contains('user-message');

    if (confirm(`确定要删除这条${isUserMessage ? '你发送的' : 'AI回复的'}消息吗？`)) {
        const messageId = messageElement.dataset.messageId;

        messageElement.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
        messageElement.style.opacity = '0';
        messageElement.style.transform = 'translateX(-100px)';
        messageElement.style.maxHeight = '0';
        messageElement.style.marginTop = '0';
        messageElement.style.marginBottom = '0';
        messageElement.style.paddingTop = '0';
        messageElement.style.paddingBottom = '0';
        messageElement.style.overflow = 'hidden';
        messageElement.style.border = 'none';

        setTimeout(() => {
            messageElement.remove();

            if (chatDataManager) {
                chatDataManager.deleteMessage(messageId);
                loadChatHistory();
            }

            const messages = chatMessages.querySelectorAll('.message');
            if (messages.length === 0) {
                const emptyState = document.createElement('div');
                emptyState.className = 'empty-state';
                emptyState.innerHTML = `  
                    <p>对话将在这里显示</p>  
                    <p class="hint">试试发送一条消息开始对话吧！</p>  
                `;
                chatMessages.appendChild(emptyState);
            }

            showNotification('消息已删除', 'success');
        }, 400);
    }
}

function editMessage(button) {
    const messageElement = button.closest('.message');
    const messageContent = messageElement.querySelector('.message-content');
    const originalContent = messageElement.dataset.content;

    if (!messageContent || !originalContent) return;
    if (messageElement.querySelector('.message-edit-input')) return;

    messageElement.dataset.originalContent = originalContent;

    const editInput = document.createElement('textarea');
    editInput.className = 'message-edit-input';
    editInput.value = originalContent;
    editInput.rows = 3;

    const buttonGroup = document.createElement('div');
    buttonGroup.className = 'message-edit-buttons';
    buttonGroup.innerHTML = `
        <button class="cancel-edit-btn" onclick="cancelEdit(this)">
            <i class="fas fa-times"></i> 取消
        </button>
        <button class="edit-btn" onclick="saveEdit(this)">
            <i class="fas fa-paper-plane"></i> 保存并发送
        </button>
    `;

    messageContent.style.display = 'none';
    messageContent.parentNode.insertBefore(editInput, messageContent.nextSibling);
    messageContent.parentNode.insertBefore(buttonGroup, editInput.nextSibling);

    editInput.focus();
    editInput.setSelectionRange(editInput.value.length, editInput.value.length);

    const actionButtons = messageElement.querySelector('.message-actions');
    if (actionButtons) {
        actionButtons.style.display = 'none';
    }
}

function cancelEdit(button) {
    const messageElement = button.closest('.message');
    const messageContent = messageElement.querySelector('.message-content');
    const editInput = messageElement.querySelector('.message-edit-input');
    const buttonGroup = messageElement.querySelector('.message-edit-buttons');

    if (editInput) editInput.remove();
    if (buttonGroup) buttonGroup.remove();
    messageContent.style.display = '';

    const actionButtons = messageElement.querySelector('.message-actions');
    if (actionButtons) {
        actionButtons.style.display = '';
    }
}

async function saveEdit(button) {
    const messageElement = button.closest('.message');
    const messageContent = messageElement.querySelector('.message-content');
    const editInput = messageElement.querySelector('.message-edit-input');
    const buttonGroup = messageElement.querySelector('.message-edit-buttons');

    if (!editInput) return;

    const newContent = editInput.value.trim();
    if (!newContent) {
        showNotification('消息不能为空', 'error');
        return;
    }

    if (editInput) editInput.remove();
    if (buttonGroup) buttonGroup.remove();

    const escapedContent = newContent
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br>');

    messageContent.innerHTML = escapedContent;
    messageContent.style.display = '';
    messageElement.dataset.content = newContent;

    const actionButtons = messageElement.querySelector('.message-actions');
    if (actionButtons) {
        actionButtons.style.display = '';
    }

    updateMessageStatus(messageElement, 'sending');

    try {
        showThinkingIndicator();
        const aiResponse = await callDeepSeekAPI(newContent);
        hideThinkingIndicator();
        updateMessageStatus(messageElement, 'success');
        addMessageToScreen(aiResponse, false);
        showNotification('消息已编辑并重新发送', 'success');
    } catch (error) {
        hideThinkingIndicator();
        updateMessageStatus(messageElement, 'failed');
        showNotification(`发送失败: ${error.message}`, 'error');
    }
}

async function regenerateMessage(button) {
    const messageElement = button.closest('.message');
    const messageContent = messageElement.querySelector('.message-content');

    const messages = document.querySelectorAll('.message');
    let previousUserMessage = null;

    for (let i = 0; i < messages.length; i++) {
        if (messages[i] === messageElement) {
            for (let j = i - 1; j >= 0; j--) {
                if (messages[j].classList.contains('user-message')) {
                    previousUserMessage = messages[j].dataset.content;
                    break;
                }
            }
            break;
        }
    }

    if (!previousUserMessage) {
        showNotification('未找到对应的用户消息', 'error');
        return;
    }

    const originalHTML = messageContent.innerHTML;
    messageContent.innerHTML = '<div class="regenerating"><i class="fas fa-spinner fa-spin"></i> 正在重新生成...</div>';

    const actionButtons = messageElement.querySelector('.message-actions');
    if (actionButtons) {
        actionButtons.style.opacity = '0.5';
        actionButtons.style.pointerEvents = 'none';
    }

    try {
        const aiResponse = await callDeepSeekAPI(previousUserMessage);

        let newContent = '';
        if (markdownUtils.containsMarkdown(aiResponse)) {
            try {
                newContent = markdownUtils.render(aiResponse);
            } catch (error) {
                newContent = markdownUtils.simpleFormat(aiResponse);
            }
        } else {
            newContent = markdownUtils.simpleFormat(aiResponse);
        }

        messageContent.innerHTML = newContent;
        messageElement.dataset.content = aiResponse;

        if (actionButtons) {
            actionButtons.style.opacity = '1';
            actionButtons.style.pointerEvents = 'auto';
        }

        showNotification('消息已重新生成', 'success');
    } catch (error) {
        messageContent.innerHTML = originalHTML;
        if (actionButtons) {
            actionButtons.style.opacity = '1';
            actionButtons.style.pointerEvents = 'auto';
        }
        showNotification(`重新生成失败: ${error.message}`, 'error');
    }
}

async function handleSend() {
    if (isSendingMessage) {
        showNotification('请等待上一条消息发送完成', 'warning');
        return;
    }

    const message = userInput.value.trim();
    if (!message) {
        showNotification('请输入消息内容', 'warning');
        userInput.focus();
        return;
    }

    userInput.value = '';
    isSendingMessage = true;

    if (sendButton) {
        sendButton.disabled = true;
        sendButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    }

    const messageElement = addMessageToScreen(message, true, null, false, 'sending');
    const messageId = messageElement.dataset.messageId;

    try {
        showThinkingIndicator();
        const startTime = Date.now();
        const aiResponse = await callDeepSeekAPI(message);
        const duration = Date.now() - startTime;

        updateMessageStatus(messageElement, 'success');
        hideThinkingIndicator();
        addMessageToScreen(aiResponse, false, null, false, 'success', duration);

        const userDuration = timestampUtils.getMessageDuration(messageId);
        if (userDuration) {
            updateMessageDuration(messageId, userDuration);
        }

    } catch (error) {
        console.error('发送消息失败:', error);

        const userDuration = timestampUtils.getMessageDuration(messageId);
        if (userDuration) {
            updateMessageDuration(messageId, userDuration);
        }

        updateMessageStatus(messageElement, 'failed');
        hideThinkingIndicator();
        showNotification(`发送失败: ${error.message}`, 'error');
        userInput.value = message;

    } finally {
        isSendingMessage = false;
        if (sendButton) {
            sendButton.disabled = false;
            sendButton.innerHTML = '<i class="fas fa-paper-plane"></i>';
        }
        userInput.focus();
    }
}

async function callDeepSeekAPI(userMessage) {
    try {
        const systemPrompt = localStorage.getItem('systemPrompt') || '';

        console.log('正在调用DeepSeek API...');

        const aiResponse = await deepSeekApi.sendMessage(userMessage, systemPrompt);

        console.log('API调用成功');
        return aiResponse;

    } catch (error) {
        console.error('API调用错误:', error);

        let errorMessage = '未知错误';
        if (error.message.includes('API Key 未设置')) {
            errorMessage = '请先在侧边栏设置 API Key';
        } else if (error.message.includes('网络连接失败')) {
            errorMessage = '网络连接失败，请检查网络设置';
        } else if (error.message.includes('401')) {
            errorMessage = 'API密钥无效或已过期，请重新设置';
        } else if (error.message.includes('429')) {
            errorMessage = '请求频率过高，请稍后重试';
        } else if (error.message.includes('timeout')) {
            errorMessage = '请求超时，请检查网络连接';
        } else {
            errorMessage = `请求失败: ${error.message}`;
        }
        throw new Error(errorMessage);
    }
}

function showThinkingIndicator() {
    hideThinkingIndicator();

    const thinkingDiv = document.createElement('div');
    thinkingDiv.id = 'thinking-indicator';
    thinkingDiv.className = 'message ai-message thinking';
    thinkingDiv.innerHTML = `  
        <div class="message-header">
            <div>
                <span class="sender">AI助手</span>
                <div class="timestamp-container">
                    <span class="time-timestamp" data-timestamp="${Date.now()}">${getCurrentTime()}</span>
                </div>
            </div>
        </div>
        <div class="message-content">
            <div class="thinking-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
            <span class="thinking-text">正在思考中...</span>  
        </div>
    `;

    chatMessages.appendChild(thinkingDiv);

    setTimeout(() => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 100);
}

function hideThinkingIndicator() {
    const indicator = document.getElementById('thinking-indicator');
    if (indicator) {
        indicator.remove();
    }
}

function showNotification(message, type = 'info') {
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(n => {
        if (n.parentNode) {
            n.parentNode.removeChild(n);
        }
    });

    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    notification.style.cssText = `  
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        color: white;
        z-index: 10000;
        font-weight: 500;
        font-size: 14px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: notificationSlideIn 0.3s ease;
        max-width: 400px;
        word-wrap: break-word;
    `;

    if (type === 'success') {
        notification.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
    } else if (type === 'error') {
        notification.style.background = 'linear-gradient(135deg, #dc3545, #fd7e14)';
    } else if (type === 'warning') {
        notification.style.background = 'linear-gradient(135deg, #ffc107, #fd7e14)';
        notification.style.color = '#212529';
    } else {
        notification.style.background = 'linear-gradient(135deg, #6c63ff, #8a84ff)';
    }

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'notificationSlideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

function initSidebarFunctions() {
    console.log('初始化侧边栏功能...');

    const clearChatBtn = document.getElementById('clearChat');
    if (clearChatBtn) {
        clearChatBtn.addEventListener('click', function () {
            if (confirm('确定要清除当前对话吗？所有消息将无法恢复。')) {
                chatMessages.innerHTML = '';
                const emptyState = document.createElement('div');
                emptyState.className = 'empty-state';
                emptyState.innerHTML = `  
                    <p>对话将在这里显示</p>  
                    <p class="hint">试试发送一条消息开始对话吧！</p>  
                `;
                chatMessages.appendChild(emptyState);

                if (chatDataManager) {
                    chatDataManager.clearCurrentChat();
                    loadChatHistory();
                }

                showNotification('对话已清除', 'success');
            }
        });
        console.log('清除对话按钮事件已绑定');
    }

    const testApiBtn = document.getElementById('testApi');
    if (testApiBtn) {
        testApiBtn.addEventListener('click', async function () {
            const testBtn = this;
            const indicator = document.getElementById('statusIndicator');
            const statusText = document.getElementById('statusText');

            testBtn.disabled = true;
            if (indicator) indicator.className = 'status-indicator connecting';
            if (statusText) statusText.textContent = '测试中...';

            try {
                const testResponse = await deepSeekApi.testConnection();
                if (testResponse.success) {
                    if (indicator) indicator.className = 'status-indicator';
                    if (statusText) statusText.textContent = '连接正常';
                    showNotification('✅ API连接测试成功', 'success');
                } else {
                    throw new Error(testResponse.error);
                }
            } catch (error) {
                if (indicator) indicator.className = 'status-indicator error';
                if (statusText) statusText.textContent = '连接失败';
                showNotification(`❌ API连接失败: ${error.message}`, 'error');
            } finally {
                testBtn.disabled = false;
            }
        });
        console.log('测试API按钮事件已绑定');
    }
}

class ChatDataManager {
    constructor() {
        this.currentChatId = this.getCurrentChatId();
        console.log('聊天数据管理器初始化，当前聊天ID:', this.currentChatId);
    }

    generateChatId() {
        return 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    getCurrentChatId() {
        const savedId = localStorage.getItem(STORAGE_KEYS.CURRENT_CHAT_ID);
        if (savedId) {
            return savedId;
        }
        const newId = this.generateChatId();
        localStorage.setItem(STORAGE_KEYS.CURRENT_CHAT_ID, newId);
        return newId;
    }

    setCurrentChatId(chatId) {
        this.currentChatId = chatId;
        localStorage.setItem(STORAGE_KEYS.CURRENT_CHAT_ID, chatId);
        console.log('切换聊天ID:', chatId);
    }

    getChatSessions() {
        try {
            const sessions = localStorage.getItem(STORAGE_KEYS.CHAT_SESSIONS);
            return sessions ? JSON.parse(sessions) : [];
        } catch (error) {
            console.error('获取会话列表失败:', error);
            return [];
        }
    }

    saveChatSessions(sessions) {
        try {
            sessions.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
            localStorage.setItem(STORAGE_KEYS.CHAT_SESSIONS, JSON.stringify(sessions));
            return true;
        } catch (error) {
            console.error('保存会话列表失败:', error);
            return false;
        }
    }

    getChatById(chatId) {
        const sessions = this.getChatSessions();
        return sessions.find(session => session.id === chatId);
    }

    createNewChat(title = '新对话') {
        const newChat = {
            id: this.generateChatId(),
            title: title,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            messages: []
        };

        const sessions = this.getChatSessions();
        sessions.unshift(newChat);
        this.saveChatSessions(sessions);
        this.setCurrentChatId(newChat.id);
        return newChat;
    }

    saveMessage(content, isUser, timestamp) {
        try {
            const sessions = this.getChatSessions();
            let currentChat = sessions.find(s => s.id === this.currentChatId);

            if (!currentChat) {
                currentChat = {
                    id: this.currentChatId,
                    title: content.length > 30 ? content.substring(0, 30) + '...' : content,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    messages: []
                };
                sessions.unshift(currentChat);
            }

            currentChat.messages.push({
                id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
                content: content,
                isUser: isUser,
                timestamp: timestamp,
                createdAt: new Date().toISOString()
            });

            if (currentChat.messages.length === 1 && isUser) {
                currentChat.title = content.length > 30 ? content.substring(0, 30) + '...' : content;
            }

            currentChat.updatedAt = new Date().toISOString();

            const index = sessions.findIndex(s => s.id === currentChat.id);
            if (index !== -1) {
                sessions[index] = currentChat;
            }

            this.saveChatSessions(sessions);
            return true;

        } catch (error) {
            console.error('保存消息失败:', error);
            return false;
        }
    }

    deleteMessage(messageId) {
        try {
            const sessions = this.getChatSessions();
            const currentChat = sessions.find(s => s.id === this.currentChatId);

            if (currentChat && currentChat.messages) {
                const initialLength = currentChat.messages.length;
                currentChat.messages = currentChat.messages.filter(msg => msg.id !== messageId);

                if (currentChat.messages.length < initialLength) {
                    currentChat.updatedAt = new Date().toISOString();
                    this.saveChatSessions(sessions);
                    return true;
                }
            }
            return false;
        } catch (error) {
            console.error('删除消息失败:', error);
            return false;
        }
    }

    updateChatTitle(chatId, newTitle) {
        try {
            const sessions = this.getChatSessions();
            const chat = sessions.find(s => s.id === chatId);

            if (chat) {
                chat.title = newTitle;
                chat.updatedAt = new Date().toISOString();
                this.saveChatSessions(sessions);
                return true;
            }
            return false;
        } catch (error) {
            console.error('更新聊天标题失败:', error);
            return false;
        }
    }

    deleteChat(chatId) {
        try {
            const sessions = this.getChatSessions();
            const initialLength = sessions.length;
            const updatedSessions = sessions.filter(s => s.id !== chatId);

            if (updatedSessions.length < initialLength) {
                this.saveChatSessions(updatedSessions);

                if (chatId === this.currentChatId && updatedSessions.length > 0) {
                    this.setCurrentChatId(updatedSessions[0].id);
                }
                return true;
            }
            return false;
        } catch (error) {
            console.error('删除聊天失败:', error);
            return false;
        }
    }

    clearCurrentChat() {
        try {
            const sessions = this.getChatSessions();
            const currentChat = sessions.find(s => s.id === this.currentChatId);

            if (currentChat) {
                currentChat.messages = [];
                currentChat.updatedAt = new Date().toISOString();
                this.saveChatSessions(sessions);
                return true;
            }
            return false;
        } catch (error) {
            console.error('清除当前聊天失败:', error);
            return false;
        }
    }

    clearAllChats() {
        try {
            localStorage.removeItem(STORAGE_KEYS.CHAT_SESSIONS);
            const newId = this.generateChatId();
            this.setCurrentChatId(newId);
            return true;
        } catch (error) {
            console.error('清除所有聊天失败:', error);
            return false;
        }
    }

    exportChats() {
        try {
            const sessions = this.getChatSessions();
            const exportData = {
                version: '1.0',
                exportDate: new Date().toISOString(),
                chatCount: sessions.length,
                totalMessages: sessions.reduce((total, chat) => total + (chat.messages ? chat.messages.length : 0), 0),
                chats: sessions
            };
            return JSON.stringify(exportData, null, 2);
        } catch (error) {
            console.error('导出聊天记录失败:', error);
            return null;
        }
    }

    importChats(jsonData) {
        try {
            const importData = JSON.parse(jsonData);

            if (!importData.chats || !Array.isArray(importData.chats)) {
                throw new Error('无效的聊天记录格式');
            }

            const validChats = importData.chats.filter(chat =>
                chat.id && chat.title && Array.isArray(chat.messages)
            );

            this.saveChatSessions(validChats);

            if (validChats.length > 0) {
                this.setCurrentChatId(validChats[0].id);
            }

            return {
                success: true,
                importedCount: validChats.length,
                totalMessages: validChats.reduce((total, chat) => total + chat.messages.length, 0)
            };
        } catch (error) {
            console.error('导入聊天记录失败:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    getStats() {
        const sessions = this.getChatSessions();
        const totalMessages = sessions.reduce((total, chat) => total + (chat.messages ? chat.messages.length : 0), 0);

        return {
            chatCount: sessions.length,
            totalMessages: totalMessages,
            lastUpdated: sessions.length > 0 ? new Date(sessions[0].updatedAt) : null
        };
    }
}

function loadChatHistory() {
    if (!chatHistoryList) return;

    const sessions = chatDataManager.getChatSessions();

    if (sessions.length === 0) {
        chatHistoryList.innerHTML = '<div class="no-chats">暂无聊天记录</div>';
        return;
    }

    let html = '';

    sessions.forEach((session, index) => {
        const isActive = session.id === currentChatId;
        const messageCount = session.messages ? session.messages.length : 0;
        const formattedDate = formatDate(session.updatedAt);

        html += `
            <div class="chat-history-item ${isActive ? 'active' : ''}" data-chat-id="${session.id}">
                <div class="chat-history-item-content">
                    <div class="chat-history-item-title">${session.title || '未命名对话'}</div>
                    <div class="chat-history-item-meta">
                        <span class="chat-history-item-time">${formattedDate}</span>
                        <span class="chat-history-item-count">${messageCount} 条</span>
                    </div>
                </div>
                <div class="chat-history-item-actions">
                    <button class="chat-history-item-action delete" title="删除" data-chat-id="${session.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="chat-history-item-action export" title="导出" data-chat-id="${session.id}">
                        <i class="fas fa-download"></i>
                    </button>
                </div>
            </div>
        `;
    });

    chatHistoryList.innerHTML = html;

    document.querySelectorAll('.chat-history-item').forEach(item => {
        item.addEventListener('click', function (e) {
            if (!e.target.closest('.chat-history-item-action')) {
                const chatId = this.dataset.chatId;
                switchToChat(chatId);
            }
        });
    });

    document.querySelectorAll('.chat-history-item-action.delete').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            const chatId = this.dataset.chatId;
            deleteChat(chatId);
        });
    });

    document.querySelectorAll('.chat-history-item-action.export').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            const chatId = this.dataset.chatId;
            exportSingleChat(chatId);
        });
    });

    updateCurrentChatTitle();
}

function updateCurrentChatTitle() {
    if (!currentChatTitle) return;

    const currentChat = chatDataManager.getChatById(currentChatId);
    if (currentChat) {
        currentChatTitle.textContent = currentChat.title || 'AI智能助手';
    } else {
        currentChatTitle.textContent = 'AI智能助手';
    }
}

function switchToChat(chatId) {
    if (chatId === currentChatId) return;

    currentChatId = chatId;
    chatDataManager.setCurrentChatId(chatId);

    chatMessages.innerHTML = '';

    const chat = chatDataManager.getChatById(chatId);
    if (chat && chat.messages && chat.messages.length > 0) {
        loadMessages(chat.messages);
    } else {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `  
            <p>对话将在这里显示</p>  
            <p class="hint">试试发送一条消息开始对话吧！</p>  
        `;
        chatMessages.appendChild(emptyState);
    }

    loadChatHistory();
    showNotification('已切换到对话', 'success');
}

function loadMessages(messages) {
    if (!messages || messages.length === 0) return;

    messages.forEach((message, index) => {
        let duration = null;
        if (index < messages.length - 1) {
            const nextMsg = messages[index + 1];
            if (nextMsg && !nextMsg.isUser && message.isUser) {
                duration = 1000;
            }
        }

        addMessageToScreen(message.content, message.isUser, message.timestamp, true, 'success', duration);
    });
}

function createNewChat() {
    if (confirm('创建新的对话？当前对话将被保存。')) {
        const newChat = chatDataManager.createNewChat('新对话');
        currentChatId = newChat.id;

        chatMessages.innerHTML = '';
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `  
            <p>对话将在这里显示</p>  
            <p class="hint">试试发送一条消息开始对话吧！</p>  
        `;
        chatMessages.appendChild(emptyState);

        loadChatHistory();
        showNotification('🆕 新对话已创建', 'success');
    }
}

function openRenameModal() {
    const renameModal = document.getElementById('renameModal');
    const newChatTitleInput = document.getElementById('newChatTitle');

    const currentChat = chatDataManager.getChatById(currentChatId);
    if (currentChat) {
        newChatTitleInput.value = currentChat.title || '';
        renameModal.style.display = 'block';
        newChatTitleInput.focus();
        newChatTitleInput.select();
    }
}

function saveChatTitle() {
    const newChatTitleInput = document.getElementById('newChatTitle');
    const newTitle = newChatTitleInput.value.trim();

    if (!newTitle) {
        showNotification('请输入对话标题', 'error');
        return;
    }

    if (chatDataManager.updateChatTitle(currentChatId, newTitle)) {
        loadChatHistory();
        showNotification('对话标题已更新', 'success');

        const renameModal = document.getElementById('renameModal');
        renameModal.style.display = 'none';
        newChatTitleInput.value = '';
    } else {
        showNotification('更新失败', 'error');
    }
}

function deleteChat(chatId) {
    const chat = chatDataManager.getChatById(chatId);
    if (!chat) return;

    if (confirm(`确定要删除对话 "${chat.title}" 吗？这将删除所有相关消息。`)) {
        if (chatDataManager.deleteChat(chatId)) {
            if (chatId === currentChatId) {
                const sessions = chatDataManager.getChatSessions();
                if (sessions.length > 0) {
                    switchToChat(sessions[0].id);
                } else {
                    const newChat = chatDataManager.createNewChat('新对话');
                    currentChatId = newChat.id;
                    chatMessages.innerHTML = '';
                    const emptyState = document.createElement('div');
                    emptyState.className = 'empty-state';
                    emptyState.innerHTML = `  
                        <p>对话将在这里显示</p>  
                        <p class="hint">试试发送一条消息开始对话吧！</p>  
                    `;
                    chatMessages.appendChild(emptyState);
                }
            }

            loadChatHistory();
            showNotification('对话已删除', 'success');
        } else {
            showNotification('删除失败', 'error');
        }
    }
}

function exportChat() {
    const exportData = chatDataManager.exportChats();
    if (!exportData) {
        showNotification('导出失败', 'error');
        return;
    }

    const blob = new Blob([exportData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-assistant-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showNotification('聊天记录已导出', 'success');
}

function exportSingleChat(chatId) {
    const chat = chatDataManager.getChatById(chatId);
    if (!chat) {
        showNotification('对话不存在', 'error');
        return;
    }

    const exportData = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        chat: chat
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-assistant-chat-${chat.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showNotification('对话已导出', 'success');
}

function importChat() {
    const fileInput = document.getElementById('fileInput');
    fileInput.click();

    fileInput.onchange = function (e) {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.name.endsWith('.json')) {
            showNotification('请选择JSON文件', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = function (event) {
            try {
                const importData = JSON.parse(event.target.result);

                const importConfirmModal = document.getElementById('importConfirmModal');
                importConfirmModal.style.display = 'block';

                sessionStorage.setItem('tempImportData', event.target.result);
            } catch (error) {
                showNotification('文件格式错误', 'error');
                console.error('解析导入文件失败:', error);
            }
        };
        reader.readAsText(file);

        fileInput.value = '';
    };
}

function confirmImport() {
    const importData = sessionStorage.getItem('tempImportData');
    if (!importData) {
        showNotification('导入数据不存在', 'error');
        return;
    }

    const result = chatDataManager.importChats(importData);

    if (result.success) {
        sessionStorage.removeItem('tempImportData');

        const importConfirmModal = document.getElementById('importConfirmModal');
        importConfirmModal.style.display = 'none';

        loadChatHistory();

        showNotification(`成功导入 ${result.importedCount} 个对话，共 ${result.totalMessages} 条消息`, 'success');
    } else {
        showNotification(`导入失败: ${result.error}`, 'error');
    }
}

function clearAllChats() {
    const stats = chatDataManager.getStats();

    if (stats.chatCount === 0) {
        showNotification('没有可清除的聊天记录', 'warning');
        return;
    }

    if (confirm(`确定要清空所有聊天记录吗？\n这将删除 ${stats.chatCount} 个对话，共 ${stats.totalMessages} 条消息。此操作不可恢复！`)) {
        if (chatDataManager.clearAllChats()) {
            chatMessages.innerHTML = '';
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            emptyState.innerHTML = `  
                <p>对话将在这里显示</p>  
                <p class="hint">试试发送一条消息开始对话吧！</p>  
            `;
            chatMessages.appendChild(emptyState);

            loadChatHistory();

            showNotification('所有聊天记录已清空', 'success');
        } else {
            showNotification('清空失败', 'error');
        }
    }
}

function initSettings() {
    console.log('初始化设置功能...');

    const settingsButton = document.getElementById('settingsButton');
    const settingsModal = document.getElementById('settingsModal');
    const closeModal = document.getElementById('closeModal');
    const saveSettings = document.getElementById('saveSettings');
    const resetSettings = document.getElementById('resetSettings');
    const systemPrompt = document.getElementById('systemPrompt');
    const apiModel = document.getElementById('apiModel');
    const temperature = document.getElementById('temperature');
    const temperatureValue = document.getElementById('temperatureValue');
    const testMarkdown = document.getElementById('testMarkdown');

    if (!settingsModal) {
        console.warn('设置模态框未找到');
        return;
    }

    const DEFAULT_SETTINGS = {
        systemPrompt: '',
        apiModel: 'deepseek-chat',
        temperature: 0.7
    };

    function loadSettings() {
        const settings = {
            systemPrompt: localStorage.getItem('systemPrompt') || DEFAULT_SETTINGS.systemPrompt,
            apiModel: localStorage.getItem('apiModel') || DEFAULT_SETTINGS.apiModel,
            temperature: parseFloat(localStorage.getItem('temperature')) || DEFAULT_SETTINGS.temperature
        };

        if (window.deepSeekApi) {
            window.deepSeekApi.model = settings.apiModel;
            window.deepSeekApi.updateTemperature(settings.temperature);
        }

        return settings;
    }

    function openSettingsModal() {
        settingsModal.style.display = 'block';
        document.body.style.overflow = 'hidden';

        const settings = loadSettings();
        if (systemPrompt) systemPrompt.value = settings.systemPrompt;
        if (apiModel) apiModel.value = settings.apiModel;
        if (temperature) {
            temperature.value = settings.temperature;
            updateTemperatureDisplay();
        }

        console.log('设置模态框已打开');
    }

    function closeSettingsModal() {
        settingsModal.style.display = 'none';
        document.body.style.overflow = '';
        console.log('设置模态框已关闭');
    }

    function updateTemperatureDisplay() {
        if (temperature && temperatureValue) {
            temperatureValue.textContent = temperature.value;
        }
    }

    function saveCurrentSettings() {
        const settings = {
            systemPrompt: systemPrompt ? systemPrompt.value : '',
            apiModel: apiModel ? apiModel.value : 'deepseek-chat',
            temperature: temperature ? parseFloat(temperature.value) : 0.7
        };

        if (settings.temperature < 0 || settings.temperature > 1) {
            showNotification('温度值必须在0到1之间', 'error');
            return;
        }

        localStorage.setItem('systemPrompt', settings.systemPrompt);
        localStorage.setItem('apiModel', settings.apiModel);
        localStorage.setItem('temperature', settings.temperature.toString());

        if (window.deepSeekApi) {
            window.deepSeekApi.updateModel(settings.apiModel);
            window.deepSeekApi.updateTemperature(settings.temperature);
        }

        const originalText = saveSettings.textContent;
        saveSettings.textContent = '✓ 保存成功';
        saveSettings.disabled = true;
        saveSettings.style.background = '#28a745';

        setTimeout(() => {
            saveSettings.textContent = originalText;
            saveSettings.disabled = false;
            saveSettings.style.background = '';
        }, 1500);

        showNotification('设置已保存', 'success');

        setTimeout(() => {
            closeSettingsModal();
        }, 1000);
    }

    function resetToDefaultSettings() {
        if (confirm('确定要恢复默认设置吗？')) {
            localStorage.removeItem('systemPrompt');
            localStorage.removeItem('apiModel');
            localStorage.removeItem('temperature');

            if (systemPrompt) systemPrompt.value = DEFAULT_SETTINGS.systemPrompt;
            if (apiModel) apiModel.value = DEFAULT_SETTINGS.apiModel;
            if (temperature) {
                temperature.value = DEFAULT_SETTINGS.temperature;
                updateTemperatureDisplay();
            }

            if (window.deepSeekApi) {
                window.deepSeekApi.updateModel(DEFAULT_SETTINGS.apiModel);
                window.deepSeekApi.updateTemperature(DEFAULT_SETTINGS.temperature);
            }

            const originalText = resetSettings.textContent;
            resetSettings.textContent = '✓ 重置成功';
            resetSettings.disabled = true;

            setTimeout(() => {
                resetSettings.textContent = originalText;
                resetSettings.disabled = false;
            }, 1500);

            showNotification('设置已重置为默认值', 'success');
        }
    }

    if (testMarkdown) {
        testMarkdown.addEventListener('click', function () {
            const markdownTest = document.getElementById('markdownTest');
            const markdownPreview = document.getElementById('markdownPreview');

            if (!markdownTest || !markdownPreview) return;

            const testText = markdownTest.value.trim();
            if (!testText) {
                showNotification('请输入要测试的Markdown文本', 'warning');
                return;
            }

            try {
                const renderedHtml = markdownUtils.render(testText);
                markdownPreview.innerHTML = renderedHtml;
                markdownPreview.style.display = 'block';

                showNotification('Markdown渲染测试完成', 'success');
            } catch (error) {
                markdownPreview.innerHTML = `<div style="color: red;">渲染失败: ${error.message}</div>`;
                markdownPreview.style.display = 'block';
                showNotification('Markdown渲染失败', 'error');
            }
        });
    }

    if (settingsButton) {
        settingsButton.addEventListener('click', openSettingsModal);
    }

    if (closeModal) {
        closeModal.addEventListener('click', closeSettingsModal);
    }

    if (temperature) {
        temperature.addEventListener('input', updateTemperatureDisplay);
    }

    if (saveSettings) {
        saveSettings.addEventListener('click', saveCurrentSettings);
    }

    if (resetSettings) {
        resetSettings.addEventListener('click', resetToDefaultSettings);
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && settingsModal.style.display === 'block') {
            closeSettingsModal();
        }
    });

    settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
            closeSettingsModal();
        }
    });

    console.log('设置功能初始化完成');
}

document.addEventListener('DOMContentLoaded', function () {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes notificationSlideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes notificationSlideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
        
        @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
        }
        
        .regenerating {
            display: flex;
            align-items: center;
            gap: 10px;
            color: #666;
            font-style: italic;
        }
        
        .regenerating i {
            color: #6c63ff;
        }
        
        .thinking-dots span {
            animation: pulse 1.4s ease-in-out infinite both;
        }
        
        .thinking-dots span:nth-child(1) { animation-delay: -0.32s; }
        .thinking-dots span:nth-child(2) { animation-delay: -0.16s; }
    `;
    document.head.appendChild(style);
});

window.copyMessage = copyMessage;
window.deleteMessage = deleteMessage;
window.editMessage = editMessage;
window.cancelEdit = cancelEdit;
window.saveEdit = saveEdit;
window.regenerateMessage = regenerateMessage;
window.resendMessage = resendMessage;