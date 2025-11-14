// Insights and Tips Generator
class InsightsGenerator {
    generateTips(ingredients, harmonyResult) {
        const tips = [];

        if (ingredients.length === 0) {
            tips.push({
                type: 'info',
                message: 'Start with a clear vision: fresh, floral, woody, or oriental?'
            });
            tips.push({
                type: 'info',
                message: 'Ideal ratio: 30% top notes, 50% middle, 20% base'
            });
            return tips;
        }

        // Check note balance
        const noteBreakdown = harmonyEngine.getNoteBreakdown(ingredients);

        if (noteBreakdown.Top > 50) {
            tips.push({
                type: 'warning',
                message: 'Top-heavy formula may fade too quickly. Add middle or base notes for longevity.'
            });
        }

        if (noteBreakdown.Base < 15 && ingredients.length >= 3) {
            tips.push({
                type: 'warning',
                message: 'Needs anchoring. Add base notes like Sandalwood or Cedarwood for staying power.'
            });
        }

        if (noteBreakdown.Top < 20 && noteBreakdown.Base > 35) {
            tips.push({
                type: 'warning',
                message: 'Too heavy. Add bright top notes (Citrus, Mint) for lift and freshness.'
            });
        }

        // Check harmony score
        if (harmonyResult && harmonyResult.score >= 8) {
            tips.push({
                type: 'success',
                message: `Excellent harmony (${harmonyResult.score}/10)! This blend has great potential.`
            });
        } else if (harmonyResult && harmonyResult.score < 5) {
            tips.push({
                type: 'warning',
                message: `Low harmony (${harmonyResult.score}/10). Some ingredients may clash. Review combinations.`
            });
        }

        // Material-specific tips
        ingredients.forEach(ing => {
            const material = dataManager.getMaterial(ing.materialId);
            if (!material) return;

            const totalDrops = ingredients.reduce((sum, i) => sum + i.amount, 0);
            const percentage = (ing.amount / totalDrops) * 100;

            if (material.id === 'peppermint' && percentage > 15) {
                tips.push({
                    type: 'warning',
                    message: 'Peppermint is overpowering. Reduce to 10% or less.'
                });
            }

            if (material.id === 'eucalyptus' && percentage > 20) {
                tips.push({
                    type: 'warning',
                    message: 'Eucalyptus is too medicinal at this level. Consider reducing.'
                });
            }

            if (material.id === 'jasmine' && percentage > 15) {
                tips.push({
                    type: 'info',
                    message: 'Jasmine is very potent - a little goes a long way (5-10% ideal).'
                });
            }
        });

        // Complexity tips
        if (ingredients.length < 3) {
            tips.push({
                type: 'info',
                message: 'Simple accord. Consider adding 1-2 more notes for complexity.'
            });
        } else if (ingredients.length > 10) {
            tips.push({
                type: 'warning',
                message: 'Complex formula. May be muddled - try simplifying to hero notes.'
            });
        }

        return tips.slice(0, 5); // Limit to 5 tips
    }

    getScentProfile(ingredients) {
        const categoryBreakdown = harmonyEngine.getCategoryBreakdown(ingredients);
        const categories = Object.entries(categoryBreakdown)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 2);

        if (categories.length === 0) return 'Add ingredients to see scent profile';

        const profiles = {
            'Citrus-Floral': 'Fresh Floral: Bright and uplifting with citrus sparkle',
            'Woody-Oriental': 'Warm Oriental: Deep, sensual, and long-lasting',
            'Herbal-Citrus': 'Aromatic Fresh: Clean, herbaceous, and invigorating',
            'Floral-Woody': 'Elegant Floral: Sophisticated and grounding',
            'Aquatic-Citrus': 'Aquatic Fresh: Clean, modern, and ozonic'
        };

        const key = categories.map(c => c[0]).join('-');
        return profiles[key] || `${categories[0][0]}-focused blend`;
    }
}

const insightsGenerator = new InsightsGenerator();
