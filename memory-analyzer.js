/**
 * Web页面内存分析工具
 * 用于监控和分析页面内存使用情况
 */
class MemoryAnalyzer {
    constructor() {
        this.observers = [];
        this.memoryData = [];
        this.isMonitoring = false;
    }

    /**
     * 开始内存监控
     */
    startMonitoring(interval = 5000) {
        if (this.isMonitoring) return;
        
        this.isMonitoring = true;
        this.monitorInterval = setInterval(() => {
            this.collectMemoryData();
        }, interval);
        
        console.log('内存监控已启动');
    }

    /**
     * 停止内存监控
     */
    stopMonitoring() {
        if (!this.isMonitoring) return;
        
        this.isMonitoring = false;
        clearInterval(this.monitorInterval);
        console.log('内存监控已停止');
    }

    /**
     * 收集内存数据
     */
    collectMemoryData() {
        if (!performance.memory) {
            console.warn('浏览器不支持 performance.memory API');
            return;
        }

        const memoryInfo = {
            timestamp: Date.now(),
            usedJSHeapSize: performance.memory.usedJSHeapSize,
            totalJSHeapSize: performance.memory.totalJSHeapSize,
            jsHeapSizeLimit: performance.memory.jsHeapSizeLimit,
            // 计算内存使用率
            usagePercentage: (performance.memory.usedJSHeapSize / performance.memory.jsHeapSizeLimit * 100).toFixed(2)
        };

        this.memoryData.push(memoryInfo);
        
        // 通知观察者
        this.notifyObservers(memoryInfo);
        
        // 检查内存泄漏
        this.checkMemoryLeak();
    }

    /**
     * 检查内存泄漏
     */
    checkMemoryLeak() {
        if (this.memoryData.length < 10) return;

        const recent = this.memoryData.slice(-10);
        const trend = this.calculateTrend(recent.map(d => d.usedJSHeapSize));
        
        if (trend > 0.1) { // 如果内存持续增长超过10%
            console.warn('检测到可能的内存泄漏！', {
                trend: (trend * 100).toFixed(2) + '%',
                currentMemory: this.formatBytes(recent[recent.length - 1].usedJSHeapSize)
            });
        }
    }

    /**
     * 计算趋势
     */
    calculateTrend(data) {
        const n = data.length;
        const sumX = n * (n - 1) / 2;
        const sumY = data.reduce((a, b) => a + b, 0);
        const sumXY = data.reduce((sum, y, x) => sum + x * y, 0);
        const sumXX = n * (n - 1) * (2 * n - 1) / 6;
        
        return (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    }

    /**
     * 获取内存快照
     */
    getMemorySnapshot() {
        if (!performance.memory) return null;

        return {
            used: this.formatBytes(performance.memory.usedJSHeapSize),
            total: this.formatBytes(performance.memory.totalJSHeapSize),
            limit: this.formatBytes(performance.memory.jsHeapSizeLimit),
            usage: (performance.memory.usedJSHeapSize / performance.memory.jsHeapSizeLimit * 100).toFixed(2) + '%'
        };
    }

    /**
     * 强制垃圾回收（仅在开发模式下有效）
     */
    forceGarbageCollection() {
        if (window.gc) {
            window.gc();
            console.log('已执行垃圾回收');
        } else {
            console.warn('垃圾回收不可用，请使用 --js-flags="--expose-gc" 启动Chrome');
        }
    }

    /**
     * 分析DOM节点数量
     */
    analyzeDOMNodes() {
        const totalNodes = document.querySelectorAll('*').length;
        const elementNodes = document.querySelectorAll('*').length;
        const textNodes = document.querySelectorAll('*').length; // 简化计算
        
        return {
            totalNodes,
            elementNodes,
            textNodes,
            memoryEstimate: this.formatBytes(totalNodes * 100) // 粗略估算
        };
    }

    /**
     * 检测事件监听器泄漏
     */
    detectEventListenerLeaks() {
        const leaks = [];
        
        // 检查常见的事件监听器
        const commonEvents = ['click', 'scroll', 'resize', 'mousemove'];
        
        commonEvents.forEach(eventType => {
            const elements = document.querySelectorAll('*');
            let listenerCount = 0;
            
            elements.forEach(el => {
                // 这里只能检测到通过addEventListener添加的监听器
                // 实际检测需要更复杂的逻辑
                if (el.onclick || el[`on${eventType}`]) {
                    listenerCount++;
                }
            });
            
            if (listenerCount > 100) { // 阈值可调整
                leaks.push({
                    eventType,
                    count: listenerCount,
                    severity: listenerCount > 500 ? 'high' : 'medium'
                });
            }
        });
        
        return leaks;
    }

    /**
     * 格式化字节数
     */
    formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    /**
     * 添加观察者
     */
    addObserver(callback) {
        this.observers.push(callback);
    }

    /**
     * 移除观察者
     */
    removeObserver(callback) {
        const index = this.observers.indexOf(callback);
        if (index > -1) {
            this.observers.splice(index, 1);
        }
    }

    /**
     * 通知观察者
     */
    notifyObservers(data) {
        this.observers.forEach(callback => callback(data));
    }

    /**
     * 生成内存报告
     */
    generateReport() {
        const snapshot = this.getMemorySnapshot();
        const domAnalysis = this.analyzeDOMNodes();
        const eventLeaks = this.detectEventListenerLeaks();
        
        return {
            timestamp: new Date().toISOString(),
            memory: snapshot,
            dom: domAnalysis,
            eventLeaks,
            dataPoints: this.memoryData.length,
            monitoring: this.isMonitoring
        };
    }

    /**
     * 清理数据
     */
    cleanup() {
        this.stopMonitoring();
        this.memoryData = [];
        this.observers = [];
    }
}

// 使用示例
const analyzer = new MemoryAnalyzer();

// 添加内存监控观察者
analyzer.addObserver((data) => {
    console.log('内存使用情况:', {
        时间: new Date(data.timestamp).toLocaleTimeString(),
        已使用: analyzer.formatBytes(data.usedJSHeapSize),
        使用率: data.usagePercentage + '%'
    });
});

// 启动监控
analyzer.startMonitoring(3000); // 每3秒监控一次

// 导出到全局
window.MemoryAnalyzer = MemoryAnalyzer;
window.memoryAnalyzer = analyzer;

console.log('内存分析器已加载，使用 memoryAnalyzer 访问功能');