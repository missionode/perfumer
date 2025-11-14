// Application State Manager
class StateManager {
    constructor() {
        this.state = {
            currentView: 'stock',
            currentFormula: {
                name: '',
                notes: '',
                ingredients: []
            },
            filters: {
                category: 'all',
                stockLevel: 'all',
                search: ''
            }
        };
        this.listeners = {};
    }

    subscribe(key, callback) {
        if (!this.listeners[key]) {
            this.listeners[key] = [];
        }
        this.listeners[key].push(callback);
    }

    notify(key) {
        if (this.listeners[key]) {
            this.listeners[key].forEach(callback => callback(this.state[key]));
        }
    }

    setState(key, value) {
        this.state[key] = value;
        this.notify(key);
    }

    getState(key) {
        return this.state[key];
    }
}

const appState = new StateManager();
