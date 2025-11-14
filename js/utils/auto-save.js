// Auto-save Queue Manager
class AutoSaveManager {
    constructor() {
        this.queue = [];
        this.saving = false;
        this.lastSave = Date.now();
        this.saveInterval = 30000; // 30 seconds
        this.updateStatus('Saved');
    }

    queueSave(operation, description = 'Saving...') {
        this.queue.push({ operation, description, retries: 0 });
        this.updateStatus('Unsaved changes');

        // Auto-save if enough time passed
        if (Date.now() - this.lastSave > this.saveInterval) {
            this.processSaveQueue();
        }
    }

    async processSaveQueue() {
        if (this.saving || this.queue.length === 0) return;

        this.saving = true;
        this.updateStatus('Saving...');

        while (this.queue.length > 0) {
            const item = this.queue.shift();

            try {
                await item.operation();
                this.lastSave = Date.now();
            } catch (error) {
                ErrorHandler.log(error, 'AutoSave');

                if (item.retries < 3) {
                    item.retries++;
                    this.queue.unshift(item);
                    await new Promise(resolve => setTimeout(resolve, 1000 * item.retries));
                } else {
                    Utils.showNotification('Failed to save changes. Please try manually.', 'error');
                }
            }
        }

        this.saving = false;
        this.updateStatus('Saved');
    }

    async forceSave() {
        await this.processSaveQueue();
    }

    updateStatus(text) {
        const el = document.getElementById('save-status');
        if (el) el.textContent = text;
    }
}

const autoSave = new AutoSaveManager();

// Save before page unload
window.addEventListener('beforeunload', async (e) => {
    if (autoSave.queue.length > 0) {
        e.preventDefault();
        await autoSave.forceSave();
    }
});
