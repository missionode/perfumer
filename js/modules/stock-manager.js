// Stock Management UI Controller
class StockManager {
    constructor() {
        this.sortColumn = 'name';
        this.sortDirection = 'asc';
    }

    async init() {
        this.bindEvents();
        await this.render();
    }

    bindEvents() {
        // Add material
        document.getElementById('add-material-btn')?.addEventListener('click', () => this.showAddMaterialModal());

        // Export/Import CSV
        document.getElementById('export-csv-btn')?.addEventListener('click', () => this.exportCSV());
        document.getElementById('import-csv-btn')?.addEventListener('click', () => this.importCSV());

        // Search and filters
        document.getElementById('stock-search')?.addEventListener('input', Utils.debounce((e) => {
            appState.setState('filters', { ...appState.getState('filters'), search: e.target.value });
            this.render();
        }, 300));

        document.getElementById('category-filter')?.addEventListener('change', (e) => {
            appState.setState('filters', { ...appState.getState('filters'), category: e.target.value });
            this.render();
        });

        document.getElementById('stock-filter')?.addEventListener('change', (e) => {
            appState.setState('filters', { ...appState.getState('filters'), stockLevel: e.target.value });
            this.render();
        });

        // Table sorting
        document.querySelectorAll('.stock-table th[data-sort]').forEach(th => {
            th.addEventListener('click', () => {
                const column = th.dataset.sort;
                if (this.sortColumn === column) {
                    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
                } else {
                    this.sortColumn = column;
                    this.sortDirection = 'asc';
                }
                this.render();
            });
        });
    }

    async render() {
        const materials = this.getFilteredMaterials();
        const tbody = document.getElementById('stock-table-body');

        if (materials.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:2rem;">No materials found</td></tr>';
            this.updateSummary([]);
            return;
        }

        tbody.innerHTML = materials.map(m => `
            <tr class="${m.inStock === 0 ? 'out-of-stock' : m.inStock < 5 ? 'low-stock' : ''}">
                <td>
                    <div class="material-name">
                        ${m.name}
                    </div>
                </td>
                <td>
                    <span class="category-badge ${m.category.toLowerCase()}">${m.category}</span>
                </td>
                <td><span class="note-type">${m.noteType}</span></td>
                <td><span class="stock-amount">${m.totalStock.toFixed(2)} ml</span></td>
                <td><span class="stock-amount">${m.used.toFixed(2)} ml</span></td>
                <td>
                    <span class="stock-amount ${m.inStock < 5 ? (m.inStock === 0 ? 'danger' : 'warning') : ''}">
                        ${m.inStock.toFixed(2)} ml
                    </span>
                </td>
                <td>
                    <div class="table-actions">
                        <button class="action-btn" onclick="stockManager.editMaterial('${m.id}')" title="Edit">
                            ✏️
                        </button>
                        <button class="action-btn danger" onclick="stockManager.deleteMaterial('${m.id}')" title="Delete">
                            🗑️
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        this.updateSummary(materials);
    }

    getFilteredMaterials() {
        let materials = [...dataManager.cache.materials];
        const filters = appState.getState('filters');

        // Apply search filter
        if (filters.search) {
            const search = filters.search.toLowerCase();
            materials = materials.filter(m =>
                m.name.toLowerCase().includes(search) ||
                m.category.toLowerCase().includes(search)
            );
        }

        // Apply category filter
        if (filters.category && filters.category !== 'all') {
            materials = materials.filter(m => m.category === filters.category);
        }

        // Apply stock level filter
        if (filters.stockLevel && filters.stockLevel !== 'all') {
            switch (filters.stockLevel) {
                case 'in-stock':
                    materials = materials.filter(m => m.inStock > 0);
                    break;
                case 'low':
                    materials = materials.filter(m => m.inStock > 0 && m.inStock < 5);
                    break;
                case 'out':
                    materials = materials.filter(m => m.inStock === 0);
                    break;
            }
        }

        // Apply sorting
        materials.sort((a, b) => {
            let aVal = a[this.sortColumn];
            let bVal = b[this.sortColumn];

            if (typeof aVal === 'string') {
                aVal = aVal.toLowerCase();
                bVal = bVal.toLowerCase();
            }

            if (this.sortDirection === 'asc') {
                return aVal > bVal ? 1 : -1;
            } else {
                return aVal < bVal ? 1 : -1;
            }
        });

        return materials;
    }

    updateSummary(materials) {
        const totalVolume = materials.reduce((sum, m) => sum + m.inStock, 0);
        const lowStock = materials.filter(m => m.inStock > 0 && m.inStock < 5).length;
        const outOfStock = materials.filter(m => m.inStock === 0).length;

        document.getElementById('total-materials').textContent = materials.length;
        document.getElementById('total-volume').textContent = `${totalVolume.toFixed(2)} ml`;
        document.getElementById('low-stock-count').textContent = lowStock;
        document.getElementById('out-stock-count').textContent = outOfStock;
    }

    showAddMaterialModal() {
        const modalContent = `
            <form id="material-form" class="material-form">
                <div class="form-group">
                    <label for="material-name">Material Name *</label>
                    <input type="text" id="material-name" class="form-input" required>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="material-category">Category</label>
                        <select id="material-category" class="form-select">
                            <option value="Citrus">Citrus</option>
                            <option value="Floral">Floral</option>
                            <option value="Woody">Woody</option>
                            <option value="Herbal">Herbal</option>
                            <option value="Fresh">Fresh</option>
                            <option value="Oriental">Oriental</option>
                            <option value="Spicy">Spicy</option>
                            <option value="Aquatic">Aquatic</option>
                            <option value="Resinous">Resinous</option>
                            <option value="Gourmand">Gourmand</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="material-note-type">Note Type</label>
                        <select id="material-note-type" class="form-select">
                            <option value="Top">Top</option>
                            <option value="Middle">Middle</option>
                            <option value="Base">Base</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="material-total">Total Stock *</label>
                        <input type="number" id="material-total" class="form-input" min="0" step="0.1" required>
                        <p class="conversion-hint" id="total-hint"></p>
                    </div>
                    <div class="form-group">
                        <label for="material-used">Used</label>
                        <input type="number" id="material-used" class="form-input" min="0" step="0.1" value="0">
                    </div>
                </div>
            </form>
        `;

        const modalId = Utils.createModal('Add Material', modalContent, [
            {
                label: 'Cancel',
                class: 'btn-secondary',
                onclick: `Utils.closeModal('${Utils.generateID()}')`
            },
            {
                label: 'Add Material',
                class: 'btn-primary',
                onclick: 'stockManager.submitMaterial()'
            }
        ]);
    }

    async submitMaterial() {
        const name = document.getElementById('material-name').value;
        const category = document.getElementById('material-category').value;
        const noteType = document.getElementById('material-note-type').value;
        const totalStock = parseFloat(document.getElementById('material-total').value);
        const used = parseFloat(document.getElementById('material-used').value) || 0;

        const material = {
            name,
            category,
            noteType,
            totalStock,
            used,
            strength: 5,
            density: 0.900
        };

        const validation = InputValidator.validateMaterial(material);
        if (!validation.valid) {
            Utils.showNotification(validation.errors[0], 'error');
            return;
        }

        try {
            await dataManager.addMaterial(material);
            await this.render();
            Utils.showNotification('Material added successfully', 'success');

            // Close modal
            document.querySelectorAll('.modal-overlay').forEach(m => m.remove());
        } catch (error) {
            ErrorHandler.handle(error, 'Failed to add material', 'StockManager');
        }
    }

    async editMaterial(id) {
        const material = dataManager.getMaterial(id);
        if (!material) return;

        // Similar to showAddMaterialModal but pre-filled
        Utils.showNotification('Edit feature coming soon!', 'info');
    }

    async deleteMaterial(id) {
        const material = dataManager.getMaterial(id);
        if (!material) return;

        if (confirm(`Delete ${material.name}? This cannot be undone.`)) {
            try {
                await dataManager.deleteMaterial(id);
                await this.render();
                Utils.showNotification('Material deleted', 'success');
            } catch (error) {
                ErrorHandler.handle(error, 'Failed to delete material', 'StockManager');
            }
        }
    }

    async exportCSV() {
        await dataManager.syncToCSV();
    }

    async importCSV() {
        const data = await fileHandler.uploadCSV();
        if (data) {
            Utils.showNotification('CSV imported - refreshing...', 'info');
            await dataManager.importFromCSV();
            await this.render();
        }
    }
}

const stockManager = new StockManager();
