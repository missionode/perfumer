// JSON Schema Validator
class JSONValidator {
    static validate(data, schema) {
        const errors = [];

        // Check required fields
        if (schema.required) {
            schema.required.forEach(field => {
                if (!(field in data)) {
                    errors.push(`Missing required field: ${field}`);
                }
            });
        }

        return { valid: errors.length === 0, errors };
    }

    static validateReferenceData(data, type) {
        if (!data.version) {
            return { valid: false, errors: ['Missing version field'] };
        }

        return { valid: true, errors: [] };
    }
}
