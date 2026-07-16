// apiService.js - 专门处理与DeepSeek API的通信（独立配置，不依赖config.js）
class DeepSeekApiService {
    constructor() {
        // 硬编码固定配置（API地址、模型参数等）
        this.apiUrl = 'https://api.deepseek.com/v1/chat/completions';
        this.model = 'deepseek-chat';
        this.temperature = 0.7;
        this.maxTokens = 4096;
        this.topP = 0.9;
        this.stream = false;
        this.isRequestInProgress = false;
    }

    // 获取当前有效的API Key（优先从window读取，其次从localStorage读取）
    getApiKey() {
        if (window.API_KEY) {
            return window.API_KEY;
        }
        const saved = localStorage.getItem('openai_api_key');
        if (saved) {
            window.API_KEY = saved;
            return saved;
        }
        return null;
    }

    // 构建请求数据
    buildRequestData(userMessage, systemPrompt = '') {
        const messages = [];
        if (systemPrompt && systemPrompt.trim() !== '') {
            messages.push({ role: 'system', content: systemPrompt });
        }
        messages.push({ role: 'user', content: userMessage });
        return {
            model: this.model,
            messages: messages,
            max_tokens: this.maxTokens,
            temperature: this.temperature,
            top_p: this.topP,
            stream: this.stream
        };
    }

    // 构建请求头
    buildHeaders() {
        const apiKey = this.getApiKey();
        if (!apiKey) {
            throw new Error('API Key 未设置，请在侧边栏输入并保存');
        }
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        };
    }

    // 验证是否有密钥
    validateConfig() {
        return !!this.getApiKey();
    }

    /**
     * 发送消息（支持系统提示词）
     */
    async sendMessage(userMessage, systemPrompt = '') {
        if (this.isRequestInProgress) {
            throw new Error('已有请求在进行中，请稍后重试');
        }
        if (!this.validateConfig()) {
            throw new Error('API Key 未设置，请先在侧边栏配置');
        }

        this.isRequestInProgress = true;
        try {
            console.log('发送API请求:', {
                message: userMessage.substring(0, 50) + '...',
                systemPrompt: systemPrompt || '无',
                model: this.model
            });

            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: this.buildHeaders(),
                body: JSON.stringify(this.buildRequestData(userMessage, systemPrompt))
            });

            if (!response.ok) {
                let errorDetail = `HTTP ${response.status}: ${response.statusText}`;
                try {
                    const errorData = await response.json();
                    if (errorData.error && errorData.error.message) {
                        errorDetail = errorData.error.message;
                    }
                } catch (e) { /* ignore */ }
                throw new Error(errorDetail);
            }

            const data = await response.json();
            if (data.choices && data.choices.length > 0 && data.choices[0].message) {
                return data.choices[0].message.content;
            } else {
                throw new Error('API返回数据格式异常');
            }
        } catch (error) {
            console.error('API调用错误:', error);
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                throw new Error('网络连接失败，请检查网络或API地址');
            }
            throw error;
        } finally {
            this.isRequestInProgress = false;
        }
    }

    // 更新模型
    updateModel(model) {
        this.model = model;
    }

    // 更新温度
    updateTemperature(temperature) {
        this.temperature = temperature;
    }

    // 测试连接
    async testConnection() {
        try {
            const testResponse = await this.sendMessage('你好', '请用简短的话回复');
            return { success: true, message: 'API连接测试成功', response: testResponse };
        } catch (error) {
            return { success: false, message: 'API连接测试失败', error: error.message };
        }
    }
}

// 创建全局实例
const deepSeekApi = new DeepSeekApiService();