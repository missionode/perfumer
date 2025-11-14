// Dilution Calculator (used by safety-checker, available for standalone use)
class DilutionCalculator {
    calculate(formulaML, productType) {
        const guide = safetyChecker.getDilutionGuide(productType, formulaML);
        if (!guide) return null;

        return {
            ...guide,
            instructions: this.getInstructions(productType, guide)
        };
    }

    getInstructions(productType, guide) {
        const carriers = {
            'perfume-extract': 'perfumer\'s alcohol',
            'eau-de-parfum': 'perfumer\'s alcohol',
            'eau-de-toilette': 'perfumer\'s alcohol',
            'eau-de-cologne': 'perfumer\'s alcohol',
            'body-spray': 'perfumer\'s alcohol',
            'candle': 'melted wax'
        };

        const carrier = carriers[productType] || 'carrier';

        return `Mix ${guide.formulaVolume}ml of your fragrance concentrate with ${guide.carrierVolume}ml of ${carrier} to create ${guide.totalVolume}ml of ${guide.name}.`;
    }
}

const dilutionCalculator = new DilutionCalculator();
