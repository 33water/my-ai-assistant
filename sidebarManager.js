// sidebarManager.js - 侧边栏管理

class SidebarManager {
    constructor() {
        this.sidebar = document.getElementById('sidebar');
        this.toggleBtn = document.getElementById('toggleSidebar');
        this.menuToggle = document.getElementById('menuToggle');
        this.mainContent = document.querySelector('.main-content');
        this.isCollapsed = false;
        this.isMobile = window.innerWidth <= 1024;

        this.init();
    }
    init() {
        this.bindEvents();
        this.checkMobileMode();
        this.loadSidebarState();
    }
    bindEvents() {
        // 侧边栏切换按钮
        if (this.toggleBtn) {
            this.toggleBtn.addEventListener('click', () => this.toggle());
        }
        // 移动端菜单切换
        if (this.menuToggle) {
            this.menuToggle.addEventListener('click', () => this.toggleMobile());
        }
        // 窗口大小变化检测
        window.addEventListener('resize', () => this.handleResize());
    }
    toggle() {
        this.isCollapsed = !this.isCollapsed;
        this.updateSidebarState();
        this.saveSidebarState();
    }
    toggleMobile() {
        this.sidebar.classList.toggle('active');

        // 添加遮罩层
        if (this.sidebar.classList.contains('active')) {
            this.createOverlay();
        } else {
            this.removeOverlay();
        }
    }
    createOverlay() {
        const overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        overlay.addEventListener('click', () => this.toggleMobile());
        document.body.appendChild(overlay);
    }
    removeOverlay() {
        const overlay = document.querySelector('.sidebar-overlay');

        if (overlay) {
            overlay.remove();
        }
    }
    updateSidebarState() {
        if (this.isCollapsed) {
            this.sidebar.classList.add('collapsed');
            this.mainContent.classList.add('expanded');
        } else {
            this.sidebar.classList.remove('collapsed');
            this.mainContent.classList.remove('expanded');
        }
    }
    checkMobileMode() {
        this.isMobile = window.innerWidth <= 1024;

        if (this.isMobile) {
            this.sidebar.classList.remove('collapsed');
            this.mainContent.classList.remove('expanded');
        }
    }
    handleResize() {
        const wasMobile = this.isMobile;
        this.checkMobileMode();

        if (wasMobile !== this.isMobile) {
            if (!this.isMobile) {
                this.removeOverlay();
                this.sidebar.classList.remove('active');
                this.updateSidebarState();
            }
        }
    }
    saveSidebarState() {
        if (!this.isMobile) {
            localStorage.setItem('sidebarCollapsed', this.isCollapsed);
        }
    }
    loadSidebarState() {
        if (this.isMobile) return;

        const savedState = localStorage.getItem('sidebarCollapsed');
        if (savedState !== null) {
            this.isCollapsed = savedState === 'true';
            this.updateSidebarState();
        }
    }
}

// 遮罩层样式
const overlayStyle = `  
.sidebar-overlay {  
    position: fixed;    
    top: 0;    
    left: 0;    
    width: 100%;    
    height: 100%;    
    background: rgba(0, 0, 0, 0.5);    
    z-index: 999;    
    backdrop-filter: blur(2px);
}  
`;

// 添加遮罩层样式
const styleSheet = document.createElement('style');
styleSheet.textContent = overlayStyle;
document.head.appendChild(styleSheet);

// 初始化侧边栏管理器
document.addEventListener('DOMContentLoaded', function() {
    window.sidebarManager = new SidebarManager();
});