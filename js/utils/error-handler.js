// Global Error Handler
class ErrorHandler {
    static log(error, context = '') {
        console.error(`[Error${context ? ' - ' + context : ''}]:`, error);

        // Store in localStorage for debugging
        try {
            const errors = JSON.parse(localStorage.getItem('app_errors') || '[]');
            errors.push({
                message: error.message || error,
                context: context,
                timestamp: new Date().toISOString(),
                stack: error.stack
            });
            // Keep only last 50 errors
            if (errors.length > 50) errors.shift();
            localStorage.setItem('app_errors', JSON.stringify(errors));
        } catch (e) {
            console.warn('Could not store error log');
        }
    }

    static handle(error, userMessage = 'An error occurred', context = '') {
        this.log(error, context);
        Utils.showNotification(userMessage, 'error');
    }

    static async wrap(fn, errorMessage = 'Operation failed', context = '') {
        try {
            return await fn();
        } catch (error) {
            this.handle(error, errorMessage, context);
            return null;
        }
    }
}

// Global error listener
window.addEventListener('error', (event) => {
    ErrorHandler.log(event.error, 'Global');
});

window.addEventListener('unhandledrejection', (event) => {
    ErrorHandler.log(event.reason, 'Unhandled Promise');
});
