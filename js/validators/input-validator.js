// Input Validation
class InputValidator {
    static validateMaterial(data) {
        const errors = [];

        if (!data.name || data.name.trim().length < 2) {
            errors.push('Material name must be at least 2 characters');
        }

        if (data.totalStock < 0) {
            errors.push('Total stock cannot be negative');
        }

        if (data.used < 0) {
            errors.push('Used amount cannot be negative');
        }

        if (data.used > data.totalStock) {
            errors.push('Used amount cannot exceed total stock');
        }

        if (data.density && (data.density <= 0 || data.density > 2)) {
            errors.push('Density must be between 0 and 2 g/ml');
        }

        return { valid: errors.length === 0, errors };
    }

    static validateFormula(formula) {
        const errors = [];

        if (!formula.name || formula.name.trim().length < 2) {
            errors.push('Formula name is required');
        }

        if (!formula.ingredients || formula.ingredients.length < 2) {
            errors.push('Formula must have at least 2 ingredients');
        }

        if (formula.ingredients) {
            const materialIds = formula.ingredients.map(i => i.materialId);
            const duplicates = materialIds.filter((id, index) => materialIds.indexOf(id) !== index);
            if (duplicates.length > 0) {
                errors.push('Cannot add the same material twice');
            }

            formula.ingredients.forEach((ing, i) => {
                if (ing.amount <= 0) {
                    errors.push(`Ingredient ${i + 1}: Amount must be positive`);
                }
            });
        }

        return { valid: errors.length === 0, errors };
    }
}
