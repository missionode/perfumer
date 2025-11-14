// Composition Creator UI Controller
class Composer {
    constructor() {
        this.currentFormula = {
            name: '',
            notes: '',
            ingredients: []
        };
    }

    init() {
        this.bindEvents();
        this.render();
    }

    bindEvents() {
        document.getElementById('add-ingredient-btn')?.addEventListener('click', () => this.showAddIngredientModal());
        document.getElementById('save-formula-btn')?.addEventListener('click', () => this.saveFormula());
        document.getElementById('clear-formula-btn')?.addEventListener('click', () => this.clearFormula());

        document.getElementById('formula-name')?.addEventListener('input', (e) => {
            this.currentFormula.name = e.target.value;
            this.updateSaveButton();
        });

        document.getElementById('formula-notes')?.addEventListener('input', (e) => {
            this.currentFormula.notes = e.target.value;
        });

        document.getElementById('intended-use')?.addEventListener('change', () => {
            this.updateSafetyCheck();
        });
    }

    render() {
        this.updateIngredientsList();
        this.updateTotals();
        this.updateInsights();
        this.updateSafetyCheck();
        this.updateSaveButton();
    }

    updateIngredientsList() {
        const container = document.getElementById('ingredients-list');

        if (this.currentFormula.ingredients.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <span class="empty-icon">🎨</span>
                    <p>Start adding ingredients to create your formula</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.currentFormula.ingredients.map((ing, index) => {
            const material = dataManager.getMaterial(ing.materialId);
            if (!material) return '';

            const ml = conversionUtils.dropsToML(ing.amount);

            return `
                <div class="ingredient-item">
                    <div class="ingredient-number">${index + 1}</div>
                    <div class="ingredient-info">
                        <div class="ingredient-name">${material.name}</div>
                        <div class="ingredient-details">
                            <span class="category-badge ${material.category.toLowerCase()}">${material.category}</span>
                            <span>${material.noteType} Note</span>
                        </div>
                    </div>
                    <div class="ingredient-amount">
                        <input type="number"
                               class="amount-input"
                               value="${ing.amount}"
                               min="1"
                               onchange="composer.updateIngredientAmount(${index}, this.value)">
                        <span class="amount-unit">drops (≈${ml.toFixed(2)}ml)</span>
                    </div>
                    <button class="ingredient-remove" onclick="composer.removeIngredient(${index})">
                        ×
                    </button>
                </div>
            `;
        }).join('');
    }

    updateTotals() {
        const totalDrops = this.currentFormula.ingredients.reduce((sum, ing) => sum + ing.amount, 0);
        const totalML = conversionUtils.dropsToML(totalDrops);

        document.getElementById('total-drops').textContent = totalDrops;
        document.getElementById('total-volume-ml').textContent = totalML.toFixed(2);
    }

    updateInsights() {
        // Update harmony score
        const harmonyResult = harmonyEngine.calculate(this.currentFormula.ingredients);

        const scoreEl = document.getElementById('harmony-score');
        const fillEl = document.getElementById('harmony-score-fill');
        const labelEl = document.getElementById('harmony-label');

        if (harmonyResult.score === 0) {
            scoreEl.textContent = '--';
            fillEl.style.width = '0%';
            labelEl.textContent = 'Add ingredients to calculate';
        } else {
            scoreEl.textContent = harmonyResult.score.toFixed(1);
            fillEl.style.width = `${harmonyResult.score * 10}%`;

            if (harmonyResult.score >= 8) {
                labelEl.textContent = 'Excellent harmony!';
            } else if (harmonyResult.score >= 6) {
                labelEl.textContent = 'Good balance';
            } else {
                labelEl.textContent = 'Needs adjustment';
            }
        }

        // Update note breakdown
        this.updateNoteChart();

        // Update category distribution
        this.updateCategoryBars();

        // Update tips
        this.updateTips(harmonyResult);
    }

    updateNoteChart() {
        const noteBreakdown = harmonyEngine.getNoteBreakdown(this.currentFormula.ingredients);
        const chartEl = document.getElementById('note-chart');
        const breakdownEl = document.getElementById('note-breakdown');

        if (Object.keys(noteBreakdown).length === 0) {
            chartEl.innerHTML = '<div class="chart-empty">Add ingredients</div>';
            breakdownEl.innerHTML = '';
            return;
        }

        // Create bar chart
        chartEl.innerHTML = `
            <div class="note-bar">
                ${noteBreakdown.Top ? `<div class="note-segment top" style="width:${noteBreakdown.Top}%">${noteBreakdown.Top.toFixed(0)}%</div>` : ''}
                ${noteBreakdown.Middle ? `<div class="note-segment middle" style="width:${noteBreakdown.Middle}%">${noteBreakdown.Middle.toFixed(0)}%</div>` : ''}
                ${noteBreakdown.Base ? `<div class="note-segment base" style="width:${noteBreakdown.Base}%">${noteBreakdown.Base.toFixed(0)}%</div>` : ''}
            </div>
        `;

        // Create breakdown list
        breakdownEl.innerHTML = Object.entries(noteBreakdown).map(([note, percent]) => `
            <div class="note-row">
                <div class="note-label">
                    <div class="note-color ${note.toLowerCase()}"></div>
                    <span>${note} Notes</span>
                </div>
                <span class="note-percent">${percent.toFixed(1)}%</span>
            </div>
        `).join('');
    }

    updateCategoryBars() {
        const categoryBreakdown = harmonyEngine.getCategoryBreakdown(this.currentFormula.ingredients);
        const container = document.getElementById('category-bars');

        if (Object.keys(categoryBreakdown).length === 0) {
            container.innerHTML = '<div class="chart-empty">Add ingredients</div>';
            return;
        }

        const families = dataManager.cache.fragrance_families?.families || {};

        container.innerHTML = Object.entries(categoryBreakdown)
            .sort((a, b) => b[1] - a[1])
            .map(([category, percent]) => {
                const color = families[category]?.color || '#999';
                return `
                    <div class="category-bar-item">
                        <div class="category-label">${category}</div>
                        <div class="category-bar-track">
                            <div class="category-bar-fill" style="width:${percent}%; background:${color};">
                                ${percent > 10 ? `${percent.toFixed(0)}%` : ''}
                            </div>
                        </div>
                        <div class="category-percent">${percent.toFixed(1)}%</div>
                    </div>
                `;
            }).join('');
    }

    updateTips(harmonyResult) {
        const tips = insightsGenerator.generateTips(this.currentFormula.ingredients, harmonyResult);
        const container = document.getElementById('tips-list');

        container.innerHTML = tips.map(tip => `
            <div class="tip-item tip-${tip.type}">
                <span class="tip-icon">${tip.type === 'success' ? '✅' : tip.type === 'warning' ? '⚠️' : 'ℹ️'}</span>
                <p>${tip.message}</p>
            </div>
        `).join('');
    }

    updateSafetyCheck() {
        const intendedUse = document.getElementById('intended-use')?.value || 'eau-de-parfum';
        const container = document.getElementById('safety-results');

        if (this.currentFormula.ingredients.length === 0) {
            container.innerHTML = '<div class="chart-empty">Select ingredients and intended use</div>';
            return;
        }

        const safetyResult = safetyChecker.checkFormula(this.currentFormula.ingredients, intendedUse);

        container.innerHTML = safetyResult.results.map(result => {
            const type = result.safe ? 'safe' : 'danger';
            const icon = result.safe ? '✅' : '❌';

            return `
                <div class="safety-item ${type}">
                    <span class="safety-icon">${icon}</span>
                    <div class="safety-text">
                        <strong class="safety-material">${result.material}</strong>:
                        ${result.percentage}%
                        ${result.safe ? '(Safe)' : `(Exceeds ${result.maxSafe}% limit)`}
                        ${result.warnings.length > 0 ? `<br><small>${result.warnings.join(', ')}</small>` : ''}
                    </div>
                </div>
            `;
        }).join('');
    }

    updateSaveButton() {
        const btn = document.getElementById('save-formula-btn');
        const canSave = this.currentFormula.name.trim().length > 0 &&
                        this.currentFormula.ingredients.length >= 2;
        btn.disabled = !canSave;
    }

    showAddIngredientModal() {
        const materials = dataManager.cache.materials
            .filter(m => m.inStock > 0)
            .sort((a, b) => a.name.localeCompare(b.name));

        const modalContent = `
            <form id="add-ingredient-form">
                <div class="form-group">
                    <label for="ingredient-material">Select Material</label>
                    <select id="ingredient-material" class="form-select" required>
                        <option value="">Choose a material...</option>
                        ${materials.map(m => `
                            <option value="${m.id}">${m.name} (${m.inStock.toFixed(1)}ml available)</option>
                        `).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label for="ingredient-drops">Amount (drops)</label>
                    <input type="number" id="ingredient-drops" class="form-input" min="1" value="5" required>
                    <p class="conversion-hint">≈0.25ml per 5 drops</p>
                </div>
            </form>
        `;

        Utils.createModal('Add Ingredient', modalContent, [
            { label: 'Cancel', class: 'btn-secondary', onclick: 'document.querySelectorAll(\'.modal-overlay\').forEach(m => m.remove())' },
            { label: 'Add', class: 'btn-primary', onclick: 'composer.addIngredient()' }
        ]);
    }

    addIngredient() {
        const materialId = document.getElementById('ingredient-material')?.value;
        const drops = parseInt(document.getElementById('ingredient-drops')?.value);

        if (!materialId || !drops) {
            Utils.showNotification('Please select a material and amount', 'error');
            return;
        }

        // Check if already added
        if (this.currentFormula.ingredients.some(i => i.materialId === materialId)) {
            Utils.showNotification('Material already in formula', 'warning');
            return;
        }

        const material = dataManager.getMaterial(materialId);
        this.currentFormula.ingredients.push({
            materialId: materialId,
            materialName: material.name,
            amount: drops
        });

        this.render();

        // Close modal
        document.querySelectorAll('.modal-overlay').forEach(m => m.remove());
    }

    updateIngredientAmount(index, newAmount) {
        this.currentFormula.ingredients[index].amount = parseInt(newAmount) || 1;
        this.render();
    }

    removeIngredient(index) {
        this.currentFormula.ingredients.splice(index, 1);
        this.render();
    }

    async saveFormula() {
        const validation = InputValidator.validateFormula(this.currentFormula);
        if (!validation.valid) {
            Utils.showNotification(validation.errors[0], 'error');
            return;
        }

        try {
            const formula = {
                ...this.currentFormula,
                harmonyScore: harmonyEngine.calculate(this.currentFormula.ingredients).score,
                totalDrops: this.currentFormula.ingredients.reduce((sum, ing) => sum + ing.amount, 0)
            };

            await dataManager.addFormula(formula);
            Utils.showNotification('Formula saved successfully!', 'success');

            // Ask if user wants to deduct from stock
            if (confirm('Deduct ingredients from stock?')) {
                await this.deductFromStock();
            }

            this.clearFormula();
        } catch (error) {
            ErrorHandler.handle(error, 'Failed to save formula', 'Composer');
        }
    }

    async deductFromStock() {
        for (const ing of this.currentFormula.ingredients) {
            const material = dataManager.getMaterial(ing.materialId);
            if (!material) continue;

            const ml = conversionUtils.dropsToML(ing.amount);
            const newUsed = material.used + ml;

            await dataManager.updateMaterial(material.id, { used: newUsed });
        }

        Utils.showNotification('Stock updated', 'success');
        stockManager.render();
    }

    clearFormula() {
        this.currentFormula = {
            name: '',
            notes: '',
            ingredients: []
        };

        document.getElementById('formula-name').value = '';
        document.getElementById('formula-notes').value = '';

        this.render();
    }
}

const composer = new Composer();
