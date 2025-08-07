// OZON数据分析助手 - 弹窗逻辑
class OzonDataAnalyzer {
    constructor() {
        this.init();
    }

    init() {
        this.loadConfig();
        this.bindEvents();
        this.showStatus('欢迎使用OZON数据分析助手', 'info');
    }

    bindEvents() {
        // 保存配置
        document.getElementById('saveConfig').addEventListener('click', () => {
            this.saveConfig();
        });

        // 数据分析功能
        document.getElementById('salesAnalysis').addEventListener('click', () => {
            this.analyzeSales();
        });

        document.getElementById('productAnalysis').addEventListener('click', () => {
            this.analyzeProducts();
        });

        document.getElementById('orderAnalysis').addEventListener('click', () => {
            this.analyzeOrders();
        });

        document.getElementById('revenueAnalysis').addEventListener('click', () => {
            this.analyzeRevenue();
        });

        // 快速操作
        document.getElementById('openDashboard').addEventListener('click', () => {
            this.openDashboard();
        });

        document.getElementById('exportData').addEventListener('click', () => {
            this.exportData();
        });
    }

    async loadConfig() {
        try {
            const result = await chrome.storage.sync.get(['ozonClientId', 'ozonApiKey']);
            if (result.ozonClientId) {
                document.getElementById('clientId').value = result.ozonClientId;
            }
            if (result.ozonApiKey) {
                document.getElementById('apiKey').value = result.ozonApiKey;
            }
        } catch (error) {
            console.error('加载配置失败:', error);
        }
    }

    async saveConfig() {
        const clientId = document.getElementById('clientId').value.trim();
        const apiKey = document.getElementById('apiKey').value.trim();

        if (!clientId || !apiKey) {
            this.showStatus('请填写完整的API配置信息', 'error');
            return;
        }

        try {
            await chrome.storage.sync.set({
                ozonClientId: clientId,
                ozonApiKey: apiKey
            });
            this.showStatus('配置保存成功！', 'success');
        } catch (error) {
            console.error('保存配置失败:', error);
            this.showStatus('配置保存失败，请重试', 'error');
        }
    }

    async analyzeSales() {
        this.showStatus('正在分析销售数据...', 'info');
        
        try {
            const config = await this.getConfig();
            if (!config) return;

            // 发送消息给background script处理API调用
            const response = await chrome.runtime.sendMessage({
                action: 'analyzeSales',
                config: config
            });

            if (response.success) {
                this.showStatus('销售数据分析完成！', 'success');
                this.openDashboard();
            } else {
                this.showStatus(response.error || '销售数据分析失败', 'error');
            }
        } catch (error) {
            console.error('销售分析错误:', error);
            this.showStatus('销售数据分析失败，请检查API配置', 'error');
        }
    }

    async analyzeProducts() {
        this.showStatus('正在分析商品数据...', 'info');
        
        try {
            const config = await this.getConfig();
            if (!config) return;

            const response = await chrome.runtime.sendMessage({
                action: 'analyzeProducts',
                config: config
            });

            if (response.success) {
                this.showStatus('商品数据分析完成！', 'success');
                this.openDashboard();
            } else {
                this.showStatus(response.error || '商品数据分析失败', 'error');
            }
        } catch (error) {
            console.error('商品分析错误:', error);
            this.showStatus('商品数据分析失败，请检查API配置', 'error');
        }
    }

    async analyzeOrders() {
        this.showStatus('正在分析订单数据...', 'info');
        
        try {
            const config = await this.getConfig();
            if (!config) return;

            const response = await chrome.runtime.sendMessage({
                action: 'analyzeOrders',
                config: config
            });

            if (response.success) {
                this.showStatus('订单数据分析完成！', 'success');
                this.openDashboard();
            } else {
                this.showStatus(response.error || '订单数据分析失败', 'error');
            }
        } catch (error) {
            console.error('订单分析错误:', error);
            this.showStatus('订单数据分析失败，请检查API配置', 'error');
        }
    }

    async analyzeRevenue() {
        this.showStatus('正在分析收入数据...', 'info');
        
        try {
            const config = await this.getConfig();
            if (!config) return;

            const response = await chrome.runtime.sendMessage({
                action: 'analyzeRevenue',
                config: config
            });

            if (response.success) {
                this.showStatus('收入数据分析完成！', 'success');
                this.openDashboard();
            } else {
                this.showStatus(response.error || '收入数据分析失败', 'error');
            }
        } catch (error) {
            console.error('收入分析错误:', error);
            this.showStatus('收入数据分析失败，请检查API配置', 'error');
        }
    }

    async openDashboard() {
        try {
            // 创建新标签页打开数据面板
            await chrome.tabs.create({
                url: chrome.runtime.getURL('dashboard.html')
            });
        } catch (error) {
            console.error('打开数据面板失败:', error);
            this.showStatus('打开数据面板失败', 'error');
        }
    }

    async exportData() {
        this.showStatus('正在导出数据...', 'info');
        
        try {
            const response = await chrome.runtime.sendMessage({
                action: 'exportData'
            });

            if (response.success) {
                this.showStatus('数据导出成功！', 'success');
            } else {
                this.showStatus(response.error || '数据导出失败', 'error');
            }
        } catch (error) {
            console.error('数据导出错误:', error);
            this.showStatus('数据导出失败', 'error');
        }
    }

    async getConfig() {
        const result = await chrome.storage.sync.get(['ozonClientId', 'ozonApiKey']);
        if (!result.ozonClientId || !result.ozonApiKey) {
            this.showStatus('请先配置API信息', 'error');
            return null;
        }
        return {
            clientId: result.ozonClientId,
            apiKey: result.ozonApiKey
        };
    }

    showStatus(message, type = 'info') {
        const statusElement = document.getElementById('statusMessage');
        statusElement.textContent = message;
        statusElement.className = `status-message ${type}`;
        
        // 3秒后自动清除状态消息
        setTimeout(() => {
            statusElement.textContent = '';
            statusElement.className = 'status-message';
        }, 3000);
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new OzonDataAnalyzer();
}); 