// Backup and Restore Manager
class BackupManager {
    async createBackup() {
        try {
            const backup = {
                version: '1.0.0',
                timestamp: new Date().toISOString(),
                data: {
                    materials: dataManager.cache.materials,
                    formulas: dataManager.cache.formulas
                }
            };

            const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `perfumer-backup-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);

            Utils.showNotification('Backup created successfully', 'success');
        } catch (error) {
            ErrorHandler.handle(error, 'Failed to create backup', 'BackupManager');
        }
    }

    async restoreBackup() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';

        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            try {
                const text = await file.text();
                const backup = JSON.parse(text);

                if (!backup.version || !backup.data) {
                    throw new Error('Invalid backup format');
                }

                // Restore materials
                if (backup.data.materials) {
                    await storage.clear('materials');
                    for (const material of backup.data.materials) {
                        await storage.save('materials', material);
                    }
                }

                // Restore formulas
                if (backup.data.formulas) {
                    await storage.clear('formulas');
                    for (const formula of backup.data.formulas) {
                        await storage.save('formulas', formula);
                    }
                }

                Utils.showNotification('Backup restored successfully - reloading...', 'success');
                setTimeout(() => window.location.reload(), 1500);
            } catch (error) {
                ErrorHandler.handle(error, 'Failed to restore backup', 'BackupManager');
            }
        };

        input.click();
    }
}

const backupManager = new BackupManager();
