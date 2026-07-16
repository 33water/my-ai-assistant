// markdownUtils.js - Markdown解析和渲染工具
class MarkdownUtils {
    constructor() {
        // 配置marked选项
        marked.setOptions({
            breaks: true,        // 启用换行符转换
            gfm: true,           // 启用GitHub风格的Markdown
            tables: true,        // 启用表格支持
            sanitize: false,     // 不清理HTML（因为我们信任AI返回的内容）
        });
    }

    /**
     * 将Markdown文本转换为HTML
     * @param {string} markdownText - Markdown格式的文本
     * @returns {string} 渲染后的HTML
     */
    render(markdownText) {
        if (!markdownText || typeof markdownText !== 'string') {
            return '';
        }
        try {
            return marked.parse(markdownText);
        } catch (error) {
            console.error('Markdown解析错误:', error);
            // 如果解析失败，返回原始文本（进行HTML转义）
            return this.escapeHtml(markdownText);
        }
    }

    /**
     * HTML转义，防止XSS攻击
     * @param {string} text - 需要转义的文本
     * @returns {string} 转义后的文本
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * 简化Markdown文本（移除过多的格式）
     * @param {string} markdownText - 原始Markdown文本
     * @returns {string} 简化后的文本
     */
    simplify(markdownText) {
        if (!markdownText) return '';

        // 移除过多的星号（保留基本的粗体和斜体）
        let simplified = markdownText
            .replace(/\*\*\*(.*?)\*\*\*/g, '**$1**')  // 将 ***文本*** 转换为 **文本**
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // 将 **文本** 转换为<strong>文本</strong>
            .replace(/\*(.*?)\*/g, '<em>$1</em>');    // 将 *文本* 转换为 <em>文本</em>

        return simplified;
    }

    /**
     * 简单格式化文本（将换行转换为<br>，转义HTML）
     * @param {string} text - 原始文本
     * @returns {string} 格式化后的文本
     */
    simpleFormat(text) {
        if (!text) return '';

        // 先转义HTML
        let formatted = this.escapeHtml(text);

        // 将换行符转换为<br>
        formatted = formatted.replace(/\n/g, '<br>');

        // 简单的Markdown格式转换
        formatted = formatted
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // 粗体
            .replace(/\*(.*?)\*/g, '<em>$1</em>')            // 斜体
            .replace(/`(.*?)`/g, '<code>$1</code>');         // 行内代码

        return formatted;
    }

    /**
     * 检查文本是否包含Markdown语法
     * @param {string} text - 待检查的文本
     * @returns {boolean} 是否包含Markdown语法
     */
    containsMarkdown(text) {
        if (!text) return false;

        const markdownPatterns = [
            /\*\*(.*?)\*\*/g,    // 粗体
            /\*(.*?)\*/g,        // 斜体
            /`(.*?)`/g,          // 行内代码
            /```([\s\S]*?)```/g, // 代码块
            /#+\s/g,             // 标题
            /^- /gm,             // 列表
            /\[.*?\]\(.*?\)/g    // 链接
        ];

        return markdownPatterns.some(pattern => pattern.test(text));
    }
}

// 创建全局实例
const markdownUtils = new MarkdownUtils();