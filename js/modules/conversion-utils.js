// Unit Conversion Utilities
class ConversionUtils {
    constructor() {
        this.DROPS_TO_ML = 0.05; // 1 drop = 0.05ml (20 drops = 1ml)
    }

    dropsToML(drops) {
        return parseFloat((drops * this.DROPS_TO_ML).toFixed(2));
    }

    mlToDrops(ml) {
        return Math.round(ml / this.DROPS_TO_ML);
    }

    gramsToML(grams, materialId) {
        const density = this.getDensity(materialId);
        return parseFloat((grams / density).toFixed(2));
    }

    mlToGrams(ml, materialId) {
        const density = this.getDensity(materialId);
        return parseFloat((ml * density).toFixed(2));
    }

    getDensity(materialId) {
        const densities = dataManager.cache.densities;
        if (!densities) return 0.900;

        const material = densities.materials[materialId];
        return material ? material.density : densities.materials.default.density;
    }

    formatAmount(amount, unit = 'ml') {
        if (unit === 'drops') {
            return `${Math.round(amount)} drops`;
        }
        return `${parseFloat(amount).toFixed(2)} ${unit}`;
    }

    convertToML(amount, unit, materialId) {
        switch (unit) {
            case 'drops':
                return this.dropsToML(amount);
            case 'g':
            case 'grams':
                return this.gramsToML(amount, materialId);
            case 'ml':
            default:
                return parseFloat(amount);
        }
    }
}

const conversionUtils = new ConversionUtils();
