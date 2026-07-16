// apiService.js - 专门处理与DeepSeek API的通信
class DeepSeekApiService {
    constructor() {
        this.apiUrl = DEEPSEEK_CONFIG.API_URL;
        this.apiKey = DEEPSEEK_CONFIG.API_KEY;
        this.model = DEEPSEEK_CONFIG.DEFAULT_MODEL;
        this.temperature = DEEPSEEK_CONFIG.REQUEST_CONFIG.temperature;
        this.isRequestInProgress = false;
    }

    // 构建符合DeepSeek API要求的请求参数
    buildRequestData(userMessage, systemPrompt = '') {
        const messages = [];
        //添加系统提示词
        if (systemPrompt && systemPrompt.trim() !== '') {
            messages.push({ role: 'system', content: systemPrompt });
        }
        //添加用户消息
        messages.push({ role: 'user', content: userMessage });
        return {
            model: this.model,
            messages: messages,
            max_tokens: DEEPSEEK_CONFIG.REQUEST_CONFIG.max_tokens,
            temperature: DEEPSEEK_CONFIG.REQUEST_CONFIG.temperature,
            top_p: DEEPSEEK_CONFIG.REQUEST_CONFIG.top_p,
            stream: DEEPSEEK_CONFIG.REQUEST_CONFIG.stream
        };
    }

    // 构建请求头
    buildHeaders() {
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiKey}`
        };
    }

    // 验证配置是否完整
    validateConfig() {
        if (!this.apiKey || this.apiKey === '你的_API_Key_放在这里') {
            console.error('❌API Key未配置！请检查config.js文件');
            return false;
        }
        return true;
    }

    /**
     * 发送消息（更新版，支持系统提示词）
     */
    async sendMessage(userMessage, systemPrompt = '') {
        // 检查是否有请求正在进行
        if (this.isRequestInProgress) {
            throw new Error('已有请求在进行中，请稍后重试');
        }
        // 验证配置
        if (!this.validateConfig()) {
            throw new Error('API配置无效，请检查config.js文件');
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
                // 尝试解析错误详情
                try {
                    const errorData = await response.json();
                    if (errorData.error && errorData.error.message) {
                        errorDetail = errorData.error.message;
                    }
                } catch (e) {
                    // 忽略JSON解析错误
                }
                throw new Error(errorDetail);
            }
            const data = await response.json();
            // 提取AI回复内容
            if (data.choices && data.choices.length > 0 && data.choices[0].message) {
                return data.choices[0].message.content;
            } else {
                throw new Error('API返回数据格式异常，未找到回复内容');
            }
        } catch (error) {
            console.error('API调用错误:', error);
            // 根据错误类型提供更友好的错误信息
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                throw new Error('网络连接失败，请检查网络设置或API端点配置');
            }
            throw error;
        } finally {
            this.isRequestInProgress = false;
        }
    }

    /**
     * 更新模型设置
     * @param {string} model - 模型名称
     */
    updateModel(model) {
        this.model = model;
        console.log('API模型已更新:', model);
    }

    /**
     * 更新温度设置
     * @param {number} temperature - 温度值
     */
    updateTemperature(temperature) {
        this.temperature = temperature;
        // 同时更新请求配置中的temperature
        DEEPSEEK_CONFIG.REQUEST_CONFIG.temperature = temperature;
        console.log('温度设置已更新:', temperature);
    }

    /**
     * 更新API配置
     * @param {Object} config - 配置对象
     */
    updateConfig(config) {
        if (config.apiKey) this.apiKey = config.apiKey;
        if (config.model) this.model = config.model;
        if (config.temperature) this.temperature = config.temperature;
        console.log('API配置已更新:', config);
    }

    // 测试API连接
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