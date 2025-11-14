// Central Data Manager
class DataManager {
    constructor() {
        this.cache = {
            materials: [],
            formulas: [],
            densities: null,
            noteClassifications: null,
            fragranceFamilies: null,
            harmonyMatrix: null,
            ifraStandards: null,
            dilutionGuides: null,
            materialDatabase: null
        };
    }

    async init() {
        try {
            // Initialize storage
            await storage.init();

            // Load reference data
            await this.loadReferenceData();

            // Load user data
            await this.loadMaterials();
            await this.loadFormulas();

            return true;
        } catch (error) {
            ErrorHandler.handle(error, 'Failed to initialize data', 'DataManager');
            return false;
        }
    }

    async loadReferenceData() {
        const files = [
            'densities',
            'note-classifications',
            'fragrance-families',
            'harmony-matrix',
            'ifra-standards',
            'dilution-guides',
            'material-database'
        ];

        for (const file of files) {
            try {
                const response = await fetch(`data/reference-data/${file}.json`);
                if (!response.ok) throw new Error(`HTTP ${response.status}`);

                const data = await response.json();
                const key = file.replace(/-/g, '_');
                this.cache[key] = data;

                // Cache in IndexedDB
                await storage.save('referenceData', {
                    type: file,
                    version: data.version,
                    data: data
                });
            } catch (error) {
                ErrorHandler.log(error, `Load ${file}`);

                // Try to load from IndexedDB cache
                const cached = await storage.get('referenceData', file);
                if (cached && cached.data) {
                    const key = file.replace(/-/g, '_');
                    this.cache[key] = cached.data;
                } else {
                    throw new Error(`Failed to load ${file}`);
                }
            }
        }
    }

    async loadMaterials() {
        try {
            // Try IndexedDB first
            const materials = await storage.getAll('materials');

            if (materials.length > 0) {
                this.cache.materials = materials;
            } else {
                // Load from CSV if IndexedDB is empty
                await this.importFromCSV();
            }
        } catch (error) {
            ErrorHandler.log(error, 'Load Materials');
            this.cache.materials = [];
        }
    }

    async loadFormulas() {
        try {
            this.cache.formulas = await storage.getAll('formulas');
        } catch (error) {
            ErrorHandler.log(error, 'Load Formulas');
            this.cache.formulas = [];
        }
    }

    async importFromCSV() {
        try {
            // Try to read existing CSV file
            const response = await fetch('Raw material stock - Stock.csv');
            if (response.ok) {
                const text = await response.text();
                const csvData = fileHandler.parseCSV(text);

                // Convert CSV format to app format
                const materials = csvData.map((row, index) => {
                    const name = row.Item || row.IItem || '';
                    const id = name.toLowerCase().replace(/\s+/g, '-');

                    // Get material info from database
                    const dbMaterial = this.cache.material_database?.materials.find(
                        m => m.name.toLowerCase() === name.toLowerCase()
                    );

                    return {
                        id: id || `material-${index}`,
                        name: name,
                        totalStock: parseFloat(row['Total stock'] || 0),
                        used: parseFloat(row.Used || 0),
                        inStock: parseFloat(row['In stock'] || 0),
                        category: dbMaterial?.category || 'Herbal',
                        noteType: dbMaterial?.noteType || 'Middle',
                        strength: dbMaterial?.strength || 5,
                        density: this.cache.densities?.materials[id]?.density || 0.900
                    };
                });

                // Save to IndexedDB
                for (const material of materials) {
                    await storage.save('materials', material);
                }

                this.cache.materials = materials;
                Utils.showNotification('Materials imported from CSV', 'success');
            }
        } catch (error) {
            ErrorHandler.log(error, 'Import CSV');
        }
    }

    async syncToCSV() {
        const headers = ['IItem', 'Stock', 'Total stock', 'Used', 'In stock'];
        const data = this.cache.materials.map(m => ({
            'IItem': m.name,
            'Stock': 'yes',
            'Total stock': m.totalStock,
            'Used': m.used,
            'In stock': m.inStock
        }));

        await fileHandler.writeCSV(data, headers);
    }

    // Material CRUD
    async addMaterial(material) {
        material.id = material.id || Utils.generateID();
        material.inStock = material.totalStock - (material.used || 0);

        await storage.save('materials', material);
        this.cache.materials.push(material);

        autoSave.queueSave(() => this.syncToCSV());
        return material;
    }

    async updateMaterial(id, updates) {
        const index = this.cache.materials.findIndex(m => m.id === id);
        if (index === -1) throw new Error('Material not found');

        const material = { ...this.cache.materials[index], ...updates };
        material.inStock = material.totalStock - (material.used || 0);

        await storage.save('materials', material);
        this.cache.materials[index] = material;

        autoSave.queueSave(() => this.syncToCSV());
        return material;
    }

    async deleteMaterial(id) {
        await storage.delete('materials', id);
        this.cache.materials = this.cache.materials.filter(m => m.id !== id);

        autoSave.queueSave(() => this.syncToCSV());
    }

    getMaterial(id) {
        return this.cache.materials.find(m => m.id === id);
    }

    // Formula CRUD
    async addFormula(formula) {
        formula.id = formula.id || Utils.generateID();
        formula.created = formula.created || new Date().toISOString();

        await storage.save('formulas', formula);
        this.cache.formulas.push(formula);

        return formula;
    }

    async deleteFormula(id) {
        await storage.delete('formulas', id);
        this.cache.formulas = this.cache.formulas.filter(f => f.id !== id);
    }

    getFormula(id) {
        return this.cache.formulas.find(f => f.id === id);
    }
}

const dataManager = new DataManager();
