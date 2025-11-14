// Main Application Initialization
class PerfumerStudio {
    constructor() {
        this.initialized = false;
    }

    async init() {
        try {
            this.showLoadingProgress(20, 'Initializing storage...');

            // Initialize compatibility checker
            CompatibilityManager.init();

            this.showLoadingProgress(40, 'Loading data...');

            // Initialize data manager
            const success = await dataManager.init();
            if (!success) {
                throw new Error('Failed to initialize data manager');
            }

            this.showLoadingProgress(60, 'Setting up interface...');

            // Initialize UI controllers
            await stockManager.init();
            composer.init();
            fragranceWheel.init();

            this.showLoadingProgress(80, 'Finalizing...');

            // Bind global events
            this.bindGlobalEvents();

            this.showLoadingProgress(100, 'Ready!');

            // Hide loading screen
            setTimeout(() => {
                document.getElementById('loading-screen').classList.add('hidden');
                document.getElementById('app').style.display = 'flex';
                this.initialized = true;

                Utils.showNotification('Welcome to Perfumer Studio!', 'success');
            }, 500);

        } catch (error) {
            ErrorHandler.handle(error, 'Failed to initialize app', 'Main');
            this.showError();
        }
    }

    bindGlobalEvents() {
        // Navigation
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchView(tab.dataset.view);
            });
        });

        // Settings button
        document.getElementById('settings-btn')?.addEventListener('click', () => {
            this.showSettings();
        });

        // Backup button
        document.getElementById('backup-btn')?.addEventListener('click', () => {
            this.showBackupMenu();
        });

        // Help button
        document.getElementById('help-btn')?.addEventListener('click', () => {
            this.showHelp();
        });

        // Storage quota check
        setInterval(() => {
            CompatibilityManager.checkStorageQuota();
        }, 60000); // Check every minute
    }

    switchView(viewName) {
        // Update tabs
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.view === viewName);
        });

        // Update views
        document.querySelectorAll('.view-section').forEach(section => {
            section.classList.toggle('active', section.id === `view-${viewName}`);
        });

        appState.setState('currentView', viewName);

        // Trigger view-specific initialization
        if (viewName === 'library') {
            this.loadFormulaLibrary();
        }
    }

    loadFormulaLibrary() {
        const container = document.getElementById('library-grid');
        const formulas = dataManager.cache.formulas;

        if (formulas.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <span class="empty-icon">📚</span>
                    <p>No saved formulas yet</p>
                    <p class="empty-hint">Create a composition in the Compose tab</p>
                </div>
            `;
            return;
        }

        container.innerHTML = formulas.map(f => `
            <div class="formula-card" onclick="app.loadFormula('${f.id}')">
                <div class="formula-card-header">
                    <div>
                        <div class="formula-name">${f.name}</div>
                        <div class="formula-date">${Utils.formatDate(f.created)}</div>
                    </div>
                </div>
                <div class="formula-ingredients">
                    ${f.ingredients.length} ingredients • ${f.totalDrops || 0} drops total
                </div>
                <div class="formula-score">
                    <span>Harmony: ⭐ ${f.harmonyScore ? f.harmonyScore.toFixed(1) : 'N/A'}/10</span>
                </div>
                ${f.notes ? `<p style="margin-top: 0.5rem; font-size: 0.875rem; color: #666;">${f.notes}</p>` : ''}
                <button class="btn btn-small btn-danger" style="margin-top: 0.75rem;"
                        onclick="event.stopPropagation(); app.deleteFormula('${f.id}')">
                    Delete
                </button>
            </div>
        `).join('');
    }

    loadFormula(formulaId) {
        const formula = dataManager.getFormula(formulaId);
        if (!formula) return;

        composer.currentFormula = {
            name: formula.name,
            notes: formula.notes || '',
            ingredients: [...formula.ingredients]
        };

        document.getElementById('formula-name').value = formula.name;
        document.getElementById('formula-notes').value = formula.notes || '';

        this.switchView('compose');
        composer.render();

        Utils.showNotification('Formula loaded', 'success');
    }

    async deleteFormula(formulaId) {
        if (!confirm('Delete this formula? This cannot be undone.')) return;

        try {
            await dataManager.deleteFormula(formulaId);
            this.loadFormulaLibrary();
            Utils.showNotification('Formula deleted', 'success');
        } catch (error) {
            ErrorHandler.handle(error, 'Failed to delete formula', 'Main');
        }
    }

    showSettings() {
        const content = `
            <div style="display: grid; gap: 1.5rem;">
                <div>
                    <h4 style="margin-bottom: 0.5rem;">Reference Data</h4>
                    <p style="font-size: 0.875rem; color: #666; margin-bottom: 1rem;">
                        Manage perfumery reference data and material database
                    </p>
                    <button class="btn btn-secondary" onclick="materialLibrary.showLibrary()">
                        📚 Browse Material Database
                    </button>
                </div>

                <div>
                    <h4 style="margin-bottom: 0.5rem;">Data Management</h4>
                    <p style="font-size: 0.875rem; color: #666; margin-bottom: 1rem;">
                        Export and import your materials and formulas
                    </p>
                    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                        <button class="btn btn-secondary" onclick="stockManager.exportCSV()">
                            💾 Export Stock CSV
                        </button>
                        <button class="btn btn-secondary" onclick="stockManager.importCSV()">
                            📁 Import Stock CSV
                        </button>
                    </div>
                </div>

                <div>
                    <h4 style="margin-bottom: 0.5rem;">Application Info</h4>
                    <p style="font-size: 0.875rem; color: #666;">
                        Version: 1.0.0<br>
                        Materials: ${dataManager.cache.materials.length}<br>
                        Formulas: ${dataManager.cache.formulas.length}<br>
                        Storage: ${CompatibilityManager.getStorageStrategy()}
                    </p>
                </div>
            </div>
        `;

        Utils.createModal('Settings', content, [
            { label: 'Close', class: 'btn-secondary', onclick: 'document.querySelectorAll(\'.modal-overlay\').forEach(m => m.remove())' }
        ]);
    }

    showBackupMenu() {
        const content = `
            <div style="display: grid; gap: 1rem;">
                <p style="color: #666;">
                    Create a backup of all your materials and formulas, or restore from a previous backup.
                </p>
                <button class="btn btn-primary" onclick="backupManager.createBackup(); document.querySelectorAll('.modal-overlay').forEach(m => m.remove())">
                    💾 Create Backup
                </button>
                <button class="btn btn-secondary" onclick="backupManager.restoreBackup(); document.querySelectorAll('.modal-overlay').forEach(m => m.remove())">
                    📁 Restore from Backup
                </button>
            </div>
        `;

        Utils.createModal('Backup & Restore', content, [
            { label: 'Cancel', class: 'btn-secondary', onclick: 'document.querySelectorAll(\'.modal-overlay\').forEach(m => m.remove())' }
        ]);
    }

    showHelp() {
        const content = `
            <div style="max-height: 60vh; overflow-y: auto;">
                <h4>Getting Started</h4>
                <ol style="margin-left: 1.5rem; line-height: 1.8;">
                    <li><strong>Stock Management:</strong> Add your essential oils and materials. Specify quantities in ML, Grams, or Drops.</li>
                    <li><strong>Create Formulas:</strong> Use the Compose tab to build perfume compositions. Add ingredients and see real-time harmony scores.</li>
                    <li><strong>Safety Check:</strong> The IFRA safety checker ensures your formulas are skin-safe based on intended use.</li>
                    <li><strong>Save & Track:</strong> Save formulas to your library. Optionally deduct ingredients from stock.</li>
                </ol>

                <h4 style="margin-top: 1.5rem;">Tips for Best Results</h4>
                <ul style="margin-left: 1.5rem; line-height: 1.8;">
                    <li>Aim for 30% top notes, 50% middle notes, 20% base notes</li>
                    <li>Start simple with 3-5 ingredients, then add complexity</li>
                    <li>Use strong materials (Jasmine, Peppermint) sparingly</li>
                    <li>Back up your data regularly</li>
                </ul>

                <h4 style="margin-top: 1.5rem;">Keyboard Shortcuts</h4>
                <ul style="margin-left: 1.5rem; line-height: 1.8;">
                    <li>Export CSV: Available in Stock tab</li>
                    <li>Quick search: Click search box in Stock tab</li>
                </ul>
            </div>
        `;

        Utils.createModal('Help & Guide', content, [
            { label: 'Close', class: 'btn-secondary', onclick: 'document.querySelectorAll(\'.modal-overlay\').forEach(m => m.remove())' }
        ]);
    }

    showLoadingProgress(percent, message) {
        const progressEl = document.getElementById('loading-progress');
        const messageEl = document.querySelector('.loading-screen p');

        if (progressEl) {
            progressEl.style.width = `${percent}%`;
        }

        if (messageEl) {
            messageEl.textContent = message;
        }
    }

    showError() {
        document.getElementById('loading-screen').innerHTML = `
            <div class="loading-content">
                <div class="loading-icon" style="font-size: 4rem;">❌</div>
                <h2>Initialization Failed</h2>
                <p style="color: rgba(255,255,255,0.9); margin-bottom: 2rem;">
                    The application failed to start. Please refresh the page.
                </p>
                <button class="btn btn-primary" onclick="window.location.reload()" style="background: white; color: #8B7AB8;">
                    Refresh Page
                </button>
            </div>
        `;
    }
}

// Initialize application
const app = new PerfumerStudio();

// Start when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => app.init());
} else {
    app.init();
}
