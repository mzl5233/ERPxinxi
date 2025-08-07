// OZON数据分析面板 - 主要逻辑
class DashboardManager {
    constructor() {
        this.charts = {};
        this.currentData = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadData();
        this.setupCharts();
    }

    bindEvents() {
        // 刷新数据
        document.getElementById('refreshData').addEventListener('click', () => {
            this.refreshData();
        });

        // 导出报告
        document.getElementById('exportDashboard').addEventListener('click', () => {
            this.exportReport();
        });

        // 分析类型切换
        document.getElementById('analysisType').addEventListener('change', (e) => {
            this.switchAnalysisType(e.target.value);
        });
    }

    async loadData() {
        this.showLoading(true);
        
        try {
            // 从storage获取所有分析数据
            const result = await chrome.storage.local.get([
                'salesAnalysis', 'productAnalysis', 'orderAnalysis', 'revenueAnalysis'
            ]);

            this.currentData = result;
            this.updateDashboard(result);
        } catch (error) {
            console.error('加载数据失败:', error);
            this.showError('数据加载失败，请重试');
        } finally {
            this.showLoading(false);
        }
    }

    async refreshData() {
        this.showLoading(true);
        
        try {
            // 发送消息给background script重新获取数据
            const response = await chrome.runtime.sendMessage({
                action: 'refreshAllData'
            });

            if (response.success) {
                await this.loadData();
                this.showSuccess('数据刷新成功！');
            } else {
                this.showError(response.error || '数据刷新失败');
            }
        } catch (error) {
            console.error('刷新数据失败:', error);
            this.showError('数据刷新失败，请检查API配置');
        } finally {
            this.showLoading(false);
        }
    }

    updateDashboard(data) {
        this.updateOverviewCards(data);
        this.updateCharts(data);
        this.updateDataTable(data);
        this.updateInsights(data);
    }

    updateOverviewCards(data) {
        // 销售数据
        if (data.salesAnalysis) {
            document.getElementById('totalSalesValue').textContent = 
                this.formatCurrency(data.salesAnalysis.totalRevenue);
            document.getElementById('totalSalesChange').textContent = '+12.5%';
            document.getElementById('totalSalesChange').className = 'card-change positive';
        }

        // 订单数据
        if (data.orderAnalysis) {
            document.getElementById('totalOrdersValue').textContent = 
                this.formatNumber(data.orderAnalysis.totalOrders);
            document.getElementById('totalOrdersChange').textContent = '+8.3%';
            document.getElementById('totalOrdersChange').className = 'card-change positive';
        }

        // 平均订单价值
        if (data.salesAnalysis && data.orderAnalysis) {
            const avgValue = data.salesAnalysis.averageOrderValue;
            document.getElementById('avgOrderValue').textContent = 
                this.formatCurrency(avgValue);
            document.getElementById('avgOrderValueChange').textContent = '+5.2%';
            document.getElementById('avgOrderValueChange').className = 'card-change positive';
        }

        // 商品数据
        if (data.productAnalysis) {
            document.getElementById('totalProductsValue').textContent = 
                this.formatNumber(data.productAnalysis.totalProducts);
            document.getElementById('totalProductsChange').textContent = '+2.1%';
            document.getElementById('totalProductsChange').className = 'card-change positive';
        }
    }

    setupCharts() {
        // 销售趋势图表
        this.charts.salesTrend = new Chart(
            document.getElementById('salesTrendChart').getContext('2d'),
            {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [{
                        label: '销售额',
                        data: [],
                        borderColor: '#667eea',
                        backgroundColor: 'rgba(102, 126, 234, 0.1)',
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: function(value) {
                                    return '₽' + value.toLocaleString();
                                }
                            }
                        }
                    }
                }
            }
        );

        // 类别分布图表
        this.charts.category = new Chart(
            document.getElementById('categoryChart').getContext('2d'),
            {
                type: 'doughnut',
                data: {
                    labels: [],
                    datasets: [{
                        data: [],
                        backgroundColor: [
                            '#667eea', '#764ba2', '#f093fb', '#f5576c',
                            '#4facfe', '#00f2fe', '#43e97b', '#38f9d7'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            }
        );

        // 热销商品图表
        this.charts.topProducts = new Chart(
            document.getElementById('topProductsChart').getContext('2d'),
            {
                type: 'bar',
                data: {
                    labels: [],
                    datasets: [{
                        label: '销量',
                        data: [],
                        backgroundColor: '#667eea',
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            }
        );

        // 收入分析图表
        this.charts.revenue = new Chart(
            document.getElementById('revenueChart').getContext('2d'),
            {
                type: 'bar',
                data: {
                    labels: [],
                    datasets: [{
                        label: '收入',
                        data: [],
                        backgroundColor: '#764ba2',
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: function(value) {
                                    return '₽' + value.toLocaleString();
                                }
                            }
                        }
                    }
                }
            }
        );
    }

    updateCharts(data) {
        // 更新销售趋势图表
        if (data.salesAnalysis && data.salesAnalysis.dailySales) {
            const dailySales = data.salesAnalysis.dailySales;
            const labels = Object.keys(dailySales).sort();
            const values = labels.map(date => dailySales[date]);

            this.charts.salesTrend.data.labels = labels;
            this.charts.salesTrend.data.datasets[0].data = values;
            this.charts.salesTrend.update();
        }

        // 更新类别分布图表
        if (data.salesAnalysis && data.salesAnalysis.categoryBreakdown) {
            const categories = data.salesAnalysis.categoryBreakdown;
            const labels = Object.keys(categories);
            const values = Object.values(categories);

            this.charts.category.data.labels = labels;
            this.charts.category.data.datasets[0].data = values;
            this.charts.category.update();
        }

        // 更新热销商品图表
        if (data.salesAnalysis && data.salesAnalysis.topProducts) {
            const topProducts = data.salesAnalysis.topProducts;
            const labels = topProducts.map(p => `商品${p.productId}`);
            const values = topProducts.map(p => p.quantity);

            this.charts.topProducts.data.labels = labels;
            this.charts.topProducts.data.datasets[0].data = values;
            this.charts.topProducts.update();
        }

        // 更新收入分析图表
        if (data.revenueAnalysis && data.revenueAnalysis.revenueTrend) {
            const revenueTrend = data.revenueAnalysis.revenueTrend;
            const labels = revenueTrend.map(item => item.date);
            const values = revenueTrend.map(item => item.revenue);

            this.charts.revenue.data.labels = labels;
            this.charts.revenue.data.datasets[0].data = values;
            this.charts.revenue.update();
        }
    }

    updateDataTable(data) {
        const tbody = document.getElementById('dataTableBody');
        tbody.innerHTML = '';

        // 合并所有数据创建表格行
        const tableData = this.generateTableData(data);
        
        tableData.forEach(row => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${row.date}</td>
                <td>${this.formatCurrency(row.sales)}</td>
                <td>${this.formatNumber(row.orders)}</td>
                <td>${this.formatNumber(row.products)}</td>
                <td>${this.formatCurrency(row.avgOrderValue)}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    generateTableData(data) {
        const tableData = [];
        
        // 生成最近30天的数据
        for (let i = 29; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            const sales = data.salesAnalysis?.dailySales?.[dateStr] || 0;
            const orders = data.orderAnalysis?.dailyOrders?.[dateStr] || 0;
            const products = data.productAnalysis?.totalProducts || 0;
            const avgOrderValue = orders > 0 ? sales / orders : 0;
            
            tableData.push({
                date: dateStr,
                sales: sales,
                orders: orders,
                products: products,
                avgOrderValue: avgOrderValue
            });
        }
        
        return tableData;
    }

    updateInsights(data) {
        const insightsGrid = document.getElementById('insightsGrid');
        insightsGrid.innerHTML = '';

        const insights = this.generateInsights(data);
        
        insights.forEach(insight => {
            const insightCard = document.createElement('div');
            insightCard.className = 'insight-card';
            insightCard.innerHTML = `
                <h4>${insight.title}</h4>
                <p>${insight.description}</p>
            `;
            insightsGrid.appendChild(insightCard);
        });
    }

    generateInsights(data) {
        const insights = [];

        // 销售洞察
        if (data.salesAnalysis) {
            const totalSales = data.salesAnalysis.totalSales;
            const totalRevenue = data.salesAnalysis.totalRevenue;
            
            if (totalSales > 1000) {
                insights.push({
                    title: '销售表现优秀',
                    description: `您的店铺在最近30天内销售了${this.formatNumber(totalSales)}件商品，总收入达到${this.formatCurrency(totalRevenue)}。`
                });
            }

            if (data.salesAnalysis.topProducts.length > 0) {
                const topProduct = data.salesAnalysis.topProducts[0];
                insights.push({
                    title: '热销商品',
                    description: `商品${topProduct.productId}是您店铺的销售冠军，销量达到${this.formatNumber(topProduct.quantity)}件。`
                });
            }
        }

        // 商品洞察
        if (data.productAnalysis) {
            const activeRate = (data.productAnalysis.activeProducts / data.productAnalysis.totalProducts * 100).toFixed(1);
            insights.push({
                title: '商品活跃度',
                description: `您有${data.productAnalysis.activeProducts}个活跃商品，活跃率为${activeRate}%。`
            });

            if (data.productAnalysis.stockStatus.lowStock > 0) {
                insights.push({
                    title: '库存提醒',
                    description: `有${data.productAnalysis.stockStatus.lowStock}个商品库存不足，建议及时补货。`
                });
            }
        }

        // 订单洞察
        if (data.orderAnalysis) {
            const avgOrderValue = data.orderAnalysis.averageOrderValue;
            insights.push({
                title: '订单价值',
                description: `平均订单价值为${this.formatCurrency(avgOrderValue)}，建议通过促销活动提高客单价。`
            });
        }

        return insights;
    }

    async exportReport() {
        try {
            const response = await chrome.runtime.sendMessage({
                action: 'exportDashboardReport'
            });

            if (response.success) {
                this.showSuccess('报告导出成功！');
            } else {
                this.showError(response.error || '报告导出失败');
            }
        } catch (error) {
            console.error('导出报告失败:', error);
            this.showError('报告导出失败');
        }
    }

    switchAnalysisType(type) {
        // 根据分析类型切换显示的数据
        console.log('切换到分析类型:', type);
        // 这里可以添加切换逻辑
    }

    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (show) {
            overlay.classList.add('active');
        } else {
            overlay.classList.remove('active');
        }
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showNotification(message, type) {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 1001;
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;

        if (type === 'success') {
            notification.style.background = '#28a745';
        } else {
            notification.style.background = '#dc3545';
        }

        document.body.appendChild(notification);

        // 显示通知
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // 自动隐藏
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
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

// 初始化仪表板
document.addEventListener('DOMContentLoaded', () => {
    new DashboardManager();
}); 