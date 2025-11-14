// Data Integrity Checker
class DataIntegrityChecker {
    static checkOrphans(materials, formulas) {
        const materialIds = new Set(materials.map(m => m.id));
        const orphanedFormulas = [];

        formulas.forEach(formula => {
            const orphanedIngredients = formula.ingredients.filter(
                ing => !materialIds.has(ing.materialId)
            );

            if (orphanedIngredients.length > 0) {
                orphanedFormulas.push({
                    formula: formula.name,
                    orphaned: orphanedIngredients.map(i => i.materialName)
                });
            }
        });

        if (orphanedFormulas.length > 0) {
            console.warn('Found orphaned formula ingredients:', orphanedFormulas);
        }

        return orphanedFormulas;
    }

    static checkDuplicates(materials) {
        const names = materials.map(m => m.name.toLowerCase());
        const duplicates = names.filter((name, index) => names.indexOf(name) !== index);

        if (duplicates.length > 0) {
            console.warn('Found duplicate material names:', [...new Set(duplicates)]);
        }

        return [...new Set(duplicates)];
    }
}
