// IFRA Safety Checker
class SafetyChecker {
    checkFormula(ingredients, intendedUse = 'eau-de-parfum') {
        const results = [];
        const totalDrops = ingredients.reduce((sum, ing) => sum + ing.amount, 0);

        if (totalDrops === 0) {
            return { safe: true, results: [], warnings: [] };
        }

        const ifraData = dataManager.cache.ifra_standards?.standards || [];

        ingredients.forEach(ing => {
            const material = dataManager.getMaterial(ing.materialId);
            if (!material) return;

            const percentage = (ing.amount / totalDrops) * 100;
            const ifraStandard = ifraData.find(s => s.materialID === material.id);

            if (ifraStandard) {
                const maxSafe = ifraStandard.maxSafe;
                const isSafe = percentage <= maxSafe;

                results.push({
                    material: material.name,
                    materialId: material.id,
                    percentage: percentage.toFixed(1),
                    maxSafe: maxSafe,
                    safe: isSafe,
                    warnings: ifraStandard.warnings || []
                });
            } else {
                results.push({
                    material: material.name,
                    materialId: material.id,
                    percentage: percentage.toFixed(1),
                    maxSafe: 100,
                    safe: true,
                    warnings: []
                });
            }
        });

        const overallSafe = results.every(r => r.safe);

        return {
            safe: overallSafe,
            results: results,
            warnings: results.filter(r => !r.safe)
        };
    }

    getDilutionGuide(intendedUse, formulaVolume) {
        const guides = dataManager.cache.dilution_guides?.productTypes;
        if (!guides || !guides[intendedUse]) {
            return null;
        }

        const guide = guides[intendedUse];
        const concentration = guide.concentration;

        // Calculate carrier needed
        const carrierVolume = (formulaVolume * (100 - concentration)) / concentration;

        return {
            name: guide.name,
            concentration: concentration,
            formulaVolume: formulaVolume.toFixed(2),
            carrierVolume: carrierVolume.toFixed(2),
            totalVolume: (formulaVolume + carrierVolume).toFixed(2),
            longevity: guide.longevity
        };
    }
}

const safetyChecker = new SafetyChecker();
