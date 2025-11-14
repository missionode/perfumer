// Browser Compatibility Checker
class CompatibilityManager {
    static checkSupport() {
        return {
            indexedDB: !!window.indexedDB,
            localStorage: !!window.localStorage,
            fileSystemAccess: 'showOpenFilePicker' in window
        };
    }

    static getStorageStrategy() {
        const support = this.checkSupport();

        if (support.indexedDB && support.fileSystemAccess) {
            return 'optimal';
        }
        if (support.indexedDB) {
            return 'good';
        }
        if (support.localStorage) {
            return 'minimal';
        }

        return 'none';
    }

    static async checkStorageQuota() {
        if ('storage' in navigator && 'estimate' in navigator.storage) {
            const estimate = await navigator.storage.estimate();
            const usedMB = (estimate.usage / (1024 * 1024)).toFixed(2);
            const quotaMB = (estimate.quota / (1024 * 1024)).toFixed(2);
            const percentUsed = ((estimate.usage / estimate.quota) * 100).toFixed(1);

            const el = document.getElementById('storage-info');
            if (el) el.textContent = `Storage: ${usedMB}MB / ${quotaMB}MB (${percentUsed}%)`;

            if (percentUsed > 80) {
                Utils.showNotification('Storage almost full - consider clearing old data', 'warning');
            }

            return { used: estimate.usage, quota: estimate.quota };
        }

        return null;
    }

    static init() {
        const strategy = this.getStorageStrategy();
        console.log(`Storage strategy: ${strategy}`);

        if (strategy === 'none') {
            Utils.showNotification('Your browser does not support local storage. The app may not work correctly.', 'error');
        } else if (strategy === 'minimal') {
            Utils.showNotification('Limited storage available. Some features may be restricted.', 'warning');
        }

        this.checkStorageQuota();
    }
}
