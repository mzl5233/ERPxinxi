// OZON数据分析助手 - 内容脚本
class OzonContentScript {
    constructor() {
        this.init();
    }

    init() {
        this.injectAnalysisButton();
        this.bindEvents();
        this.observePageChanges();
    }

    injectAnalysisButton() {
        // 检查是否已经在OZON卖家页面
        if (!window.location.hostname.includes('seller.ozon.ru')) {
            return;
        }

        // 创建分析按钮
        const analysisButton = document.createElement('div');
        analysisButton.id = 'ozon-analysis-button';
        analysisButton.innerHTML = `
            <div class="ozon-analysis-btn">
                <span class="icon">📊</span>
                <span class="text">数据分析</span>
            </div>
        `;
        analysisButton.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            z-index: 10000;
            cursor: pointer;
        `;

        // 添加样式
        const style = document.createElement('style');
        style.textContent = `
            .ozon-analysis-btn {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 12px 16px;
                border-radius: 25px;
                box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
                display: flex;
                align-items: center;
                gap: 8px;
                font-size: 14px;
                font-weight: 500;
                transition: all 0.3s ease;
                user-select: none;
            }
            
            .ozon-analysis-btn:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
            }
            
            .ozon-analysis-btn .icon {
                font-size: 16px;
            }
            
            .ozon-analysis-btn .text {
                white-space: nowrap;
            }
            
            .ozon-analysis-panel {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: white;
                border-radius: 12px;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
                z-index: 10001;
                max-width: 90vw;
                max-height: 90vh;
                overflow: hidden;
                display: none;
            }
            
            .ozon-analysis-panel.active {
                display: block;
            }
            
            .ozon-analysis-header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 20px;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .ozon-analysis-header h3 {
                margin: 0;
                font-size: 18px;
                font-weight: 600;
            }
            
            .ozon-analysis-close {
                background: none;
                border: none;
                color: white;
                font-size: 20px;
                cursor: pointer;
                padding: 0;
                width: 30px;
                height: 30px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                transition: background-color 0.3s ease;
            }
            
            .ozon-analysis-close:hover {
                background: rgba(255, 255, 255, 0.2);
            }
            
            .ozon-analysis-content {
                padding: 20px;
                max-height: 60vh;
                overflow-y: auto;
            }
            
            .ozon-analysis-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                z-index: 10000;
                display: none;
            }
            
            .ozon-analysis-overlay.active {
                display: block;
            }
            
            .ozon-quick-stats {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 15px;
                margin-bottom: 20px;
            }
            
            .ozon-stat-card {
                background: #f8f9fa;
                border-radius: 8px;
                padding: 15px;
                text-align: center;
                border-left: 4px solid #667eea;
            }
            
            .ozon-stat-value {
                font-size: 24px;
                font-weight: 700;
                color: #333;
                margin-bottom: 5px;
            }
            
            .ozon-stat-label {
                font-size: 12px;
                color: #666;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }
            
            .ozon-analysis-actions {
                display: flex;
                gap: 10px;
                flex-wrap: wrap;
            }
            
            .ozon-action-btn {
                padding: 10px 16px;
                border: none;
                border-radius: 6px;
                font-size: 14px;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.3s ease;
                flex: 1;
                min-width: 120px;
            }
            
            .ozon-action-btn.primary {
                background: #667eea;
                color: white;
            }
            
            .ozon-action-btn.primary:hover {
                background: #5a6fd8;
            }
            
            .ozon-action-btn.secondary {
                background: #6c757d;
                color: white;
            }
            
            .ozon-action-btn.secondary:hover {
                background: #5a6268;
            }
        `;

        document.head.appendChild(style);
        document.body.appendChild(analysisButton);

        // 创建分析面板
        this.createAnalysisPanel();
    }

    createAnalysisPanel() {
        // 创建遮罩层
        const overlay = document.createElement('div');
        overlay.className = 'ozon-analysis-overlay';
        overlay.id = 'ozon-analysis-overlay';

        // 创建面板
        const panel = document.createElement('div');
        panel.className = 'ozon-analysis-panel';
        panel.id = 'ozon-analysis-panel';
        panel.innerHTML = `
            <div class="ozon-analysis-header">
                <h3>OZON数据分析</h3>
                <button class="ozon-analysis-close" id="ozon-analysis-close">×</button>
            </div>
            <div class="ozon-analysis-content">
                <div class="ozon-quick-stats" id="ozon-quick-stats">
                    <div class="ozon-stat-card">
                        <div class="ozon-stat-value" id="quick-sales">--</div>
                        <div class="ozon-stat-label">今日销售额</div>
                    </div>
                    <div class="ozon-stat-card">
                        <div class="ozon-stat-value" id="quick-orders">--</div>
                        <div class="ozon-stat-label">今日订单</div>
                    </div>
                    <div class="ozon-stat-card">
                        <div class="ozon-stat-value" id="quick-products">--</div>
                        <div class="ozon-stat-label">活跃商品</div>
                    </div>
                    <div class="ozon-stat-card">
                        <div class="ozon-stat-value" id="quick-revenue">--</div>
                        <div class="ozon-stat-label">总收入</div>
                    </div>
                </div>
                
                <div class="ozon-analysis-actions">
                    <button class="ozon-action-btn primary" id="ozon-full-analysis">
                        📊 完整分析
                    </button>
                    <button class="ozon-action-btn secondary" id="ozon-export-data">
                        📥 导出数据
                    </button>
                    <button class="ozon-action-btn secondary" id="ozon-refresh-data">
                        🔄 刷新数据
                    </button>
                </div>
                
                <div id="ozon-analysis-status" style="margin-top: 15px; padding: 10px; border-radius: 6px; display: none;"></div>
            </div>
        `;

        document.body.appendChild(overlay);
        document.body.appendChild(panel);
    }

    bindEvents() {
        // 分析按钮点击事件
        document.addEventListener('click', (e) => {
            if (e.target.closest('#ozon-analysis-button')) {
                this.showAnalysisPanel();
            }
        });

        // 关闭按钮事件
        document.addEventListener('click', (e) => {
            if (e.target.id === 'ozon-analysis-close' || e.target.id === 'ozon-analysis-overlay') {
                this.hideAnalysisPanel();
            }
        });

        // 面板内按钮事件
        document.addEventListener('click', (e) => {
            if (e.target.id === 'ozon-full-analysis') {
                this.openFullAnalysis();
            } else if (e.target.id === 'ozon-export-data') {
                this.exportData();
            } else if (e.target.id === 'ozon-refresh-data') {
                this.refreshData();
            }
        });

        // ESC键关闭面板
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideAnalysisPanel();
            }
        });
    }

    showAnalysisPanel() {
        const overlay = document.getElementById('ozon-analysis-overlay');
        const panel = document.getElementById('ozon-analysis-panel');
        
        if (overlay && panel) {
            overlay.classList.add('active');
            panel.classList.add('active');
            this.loadQuickStats();
        }
    }

    hideAnalysisPanel() {
        const overlay = document.getElementById('ozon-analysis-overlay');
        const panel = document.getElementById('ozon-analysis-panel');
        
        if (overlay && panel) {
            overlay.classList.remove('active');
            panel.classList.remove('active');
        }
    }

    async loadQuickStats() {
        try {
            // 从storage获取快速统计数据
            const result = await chrome.storage.local.get([
                'salesAnalysis', 'productAnalysis', 'orderAnalysis', 'revenueAnalysis'
            ]);

            this.updateQuickStats(result);
        } catch (error) {
            console.error('加载快速统计失败:', error);
            this.showStatus('数据加载失败', 'error');
        }
    }

    updateQuickStats(data) {
        // 更新今日销售额
        if (data.salesAnalysis && data.salesAnalysis.dailySales) {
            const today = new Date().toISOString().split('T')[0];
            const todaySales = data.salesAnalysis.dailySales[today] || 0;
            document.getElementById('quick-sales').textContent = 
                this.formatCurrency(todaySales);
        }

        // 更新今日订单
        if (data.orderAnalysis && data.orderAnalysis.dailyOrders) {
            const today = new Date().toISOString().split('T')[0];
            const todayOrders = data.orderAnalysis.dailyOrders[today] || 0;
            document.getElementById('quick-orders').textContent = 
                this.formatNumber(todayOrders);
        }

        // 更新活跃商品
        if (data.productAnalysis) {
            document.getElementById('quick-products').textContent = 
                this.formatNumber(data.productAnalysis.activeProducts || 0);
        }

        // 更新总收入
        if (data.salesAnalysis) {
            document.getElementById('quick-revenue').textContent = 
                this.formatCurrency(data.salesAnalysis.totalRevenue || 0);
        }
    }

    async openFullAnalysis() {
        try {
            // 打开完整的数据分析面板
            await chrome.runtime.sendMessage({
                action: 'openDashboard'
            });
            this.hideAnalysisPanel();
        } catch (error) {
            console.error('打开完整分析失败:', error);
            this.showStatus('打开分析面板失败', 'error');
        }
    }

    async exportData() {
        try {
            this.showStatus('正在导出数据...', 'info');
            
            const response = await chrome.runtime.sendMessage({
                action: 'exportData'
            });

            if (response.success) {
                this.showStatus('数据导出成功！', 'success');
            } else {
                this.showStatus(response.error || '数据导出失败', 'error');
            }
        } catch (error) {
            console.error('导出数据失败:', error);
            this.showStatus('数据导出失败', 'error');
        }
    }

    async refreshData() {
        try {
            this.showStatus('正在刷新数据...', 'info');
            
            const response = await chrome.runtime.sendMessage({
                action: 'refreshAllData'
            });

            if (response.success) {
                await this.loadQuickStats();
                this.showStatus('数据刷新成功！', 'success');
            } else {
                this.showStatus(response.error || '数据刷新失败', 'error');
            }
        } catch (error) {
            console.error('刷新数据失败:', error);
            this.showStatus('数据刷新失败，请检查API配置', 'error');
        }
    }

    showStatus(message, type = 'info') {
        const statusElement = document.getElementById('ozon-analysis-status');
        if (statusElement) {
            statusElement.textContent = message;
            statusElement.style.display = 'block';
            
            // 设置样式
            statusElement.style.background = type === 'success' ? '#d4edda' : 
                                           type === 'error' ? '#f8d7da' : '#d1ecf1';
            statusElement.style.color = type === 'success' ? '#155724' : 
                                      type === 'error' ? '#721c24' : '#0c5460';
            statusElement.style.border = type === 'success' ? '1px solid #c3e6cb' : 
                                       type === 'error' ? '1px solid #f5c6cb' : '1px solid #bee5eb';
            
            // 3秒后自动隐藏
            setTimeout(() => {
                statusElement.style.display = 'none';
            }, 3000);
        }
    }

    observePageChanges() {
        // 监听页面变化，确保按钮始终可见
        const observer = new MutationObserver(() => {
            if (!document.getElementById('ozon-analysis-button')) {
                this.injectAnalysisButton();
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    formatCurrency(value) {
        return new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: 'RUB',
            minimumFractionDigits: 0
        }).format(value);
    }

    formatNumber(value) {
        return new Intl.NumberFormat('ru-RU').format(value);
    }
}

// 初始化内容脚本
new OzonContentScript(); 