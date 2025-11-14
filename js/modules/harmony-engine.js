// Harmony Score Calculator
class HarmonyEngine {
    calculate(ingredients) {
        if (!ingredients || ingredients.length < 2) {
            return { score: 0, breakdown: null };
        }

        const categoryScore = this.calculateCategoryHarmony(ingredients);
        const materialScore = this.calculateMaterialHarmony(ingredients);
        const balanceScore = this.calculateBalance(ingredients);
        const complexityScore = this.calculateComplexity(ingredients);

        const totalScore = (
            categoryScore * 0.3 +
            materialScore * 0.3 +
            balanceScore * 0.25 +
            complexityScore * 0.15
        );

        return {
            score: parseFloat(totalScore.toFixed(1)),
            breakdown: {
                category: categoryScore,
                material: materialScore,
                balance: balanceScore,
                complexity: complexityScore
            }
        };
    }

    calculateCategoryHarmony(ingredients) {
        const matrix = dataManager.cache.harmony_matrix?.categoryHarmony;
        if (!matrix) return 5;

        let totalHarmony = 0;
        let pairs = 0;

        for (let i = 0; i < ingredients.length; i++) {
            for (let j = i + 1; j < ingredients.length; j++) {
                const mat1 = dataManager.getMaterial(ingredients[i].materialId);
                const mat2 = dataManager.getMaterial(ingredients[j].materialId);

                if (mat1 && mat2 && mat1.category && mat2.category) {
                    const harmony = matrix[mat1.category]?.[mat2.category] || 5;
                    totalHarmony += harmony;
                    pairs++;
                }
            }
        }

        return pairs > 0 ? totalHarmony / pairs : 5;
    }

    calculateMaterialHarmony(ingredients) {
        const harmonies = dataManager.cache.harmony_matrix?.materialHarmony;
        if (!harmonies) return 5;

        let totalHarmony = 0;
        let pairs = 0;

        for (let i = 0; i < ingredients.length; i++) {
            for (let j = i + 1; j < ingredients.length; j++) {
                const id1 = ingredients[i].materialId;
                const id2 = ingredients[j].materialId;

                const harmony = harmonies[id1]?.[id2] || harmonies[id2]?.[id1] || 5;
                totalHarmony += harmony;
                pairs++;
            }
        }

        return pairs > 0 ? totalHarmony / pairs : 5;
    }

    calculateBalance(ingredients) {
        const noteBreakdown = this.getNoteBreakdown(ingredients);

        // Ideal: 30% top, 50% middle, 20% base
        const ideal = { Top: 30, Middle: 50, Base: 20 };
        let deviation = 0;

        Object.keys(ideal).forEach(note => {
            const actual = noteBreakdown[note] || 0;
            deviation += Math.abs(actual - ideal[note]);
        });

        // Convert deviation to score (0-10)
        // Perfect balance = 0 deviation = 10 score
        // Max deviation = 100 = 0 score
        return Math.max(0, 10 - (deviation / 10));
    }

    calculateComplexity(ingredients) {
        const count = ingredients.length;

        // Optimal: 3-7 ingredients
        if (count >= 3 && count <= 7) return 10;
        if (count < 3) return count * 3.33; // Linear scale up to 3
        if (count > 7) return Math.max(0, 10 - (count - 7) * 0.5); // Gentle penalty after 7

        return 5;
    }

    getNoteBreakdown(ingredients) {
        const totalDrops = ingredients.reduce((sum, ing) => sum + ing.amount, 0);
        if (totalDrops === 0) return {};

        const breakdown = {};

        ingredients.forEach(ing => {
            const material = dataManager.getMaterial(ing.materialId);
            if (!material) return;

            const noteType = material.noteType;
            const percentage = (ing.amount / totalDrops) * 100;

            breakdown[noteType] = (breakdown[noteType] || 0) + percentage;
        });

        return breakdown;
    }

    getCategoryBreakdown(ingredients) {
        const totalDrops = ingredients.reduce((sum, ing) => sum + ing.amount, 0);
        if (totalDrops === 0) return {};

        const breakdown = {};

        ingredients.forEach(ing => {
            const material = dataManager.getMaterial(ing.materialId);
            if (!material) return;

            const category = material.category;
            const percentage = (ing.amount / totalDrops) * 100;

            breakdown[category] = (breakdown[category] || 0) + percentage;
        });

        return breakdown;
    }
}

const harmonyEngine = new HarmonyEngine();
