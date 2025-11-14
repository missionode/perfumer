// Helper Utilities
const Utils = {
    // Generate unique ID
    generateID() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    },

    // Format date
    formatDate(date) {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    },

    // Format number with decimals
    formatNumber(num, decimals = 2) {
        return parseFloat(num).toFixed(decimals);
    },

    // Debounce function
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Show notification
    showNotification(message, type = 'info') {
        const container = document.getElementById('notifications-container');
        const id = this.generateID();

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.id = id;

        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };

        notification.innerHTML = `
            <span class="notification-icon">${icons[type]}</span>
            <div class="notification-content">
                <p class="notification-message">${message}</p>
            </div>
            <button class="notification-close" onclick="this.parentElement.remove()">×</button>
        `;

        container.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            const el = document.getElementById(id);
            if (el) {
                el.style.opacity = '0';
                setTimeout(() => el.remove(), 300);
            }
        }, 5000);
    },

    // Create modal
    createModal(title, content, actions = []) {
        const modalId = this.generateID();
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.id = modalId;

        const actionsHTML = actions.map(action =>
            `<button class="btn ${action.class || 'btn-primary'}" onclick="${action.onclick}">${action.label}</button>`
        ).join('');

        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">${title}</h3>
                    <button class="modal-close" onclick="document.getElementById('${modalId}').remove()">×</button>
                </div>
                <div class="modal-body">${content}</div>
                ${actions.length ? `<div class="modal-footer">${actionsHTML}</div>` : ''}
            </div>
        `;

        document.getElementById('modals-container').appendChild(modal);
        return modalId;
    },

    // Close modal
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.remove();
    }
};
