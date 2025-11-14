// File System Handler - CSV Operations
class FileHandler {
    constructor() {
        this.fileHandle = null;
        this.hasFileAccess = 'showOpenFilePicker' in window;
    }

    // Parse CSV to array of objects
    parseCSV(csvText) {
        const lines = csvText.trim().split('\n');
        const headers = lines[0].split(',').map(h => h.trim());
        const data = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim());
            const obj = {};

            headers.forEach((header, index) => {
                obj[header] = values[index] || '';
            });

            data.push(obj);
        }

        return data;
    }

    // Convert array of objects to CSV
    toCSV(data, headers) {
        if (data.length === 0) return '';

        const csvRows = [];
        csvRows.push(headers.join(','));

        data.forEach(row => {
            const values = headers.map(header => {
                const value = row[header] !== undefined ? row[header] : '';
                return `${value}`;
            });
            csvRows.push(values.join(','));
        });

        return csvRows.join('\n');
    }

    // Request file access (File System API)
    async requestFileAccess() {
        if (!this.hasFileAccess) {
            Utils.showNotification('File System API not supported. Use Import/Export buttons.', 'warning');
            return false;
        }

        try {
            [this.fileHandle] = await window.showOpenFilePicker({
                types: [{
                    description: 'CSV Files',
                    accept: { 'text/csv': ['.csv'] }
                }],
                multiple: false
            });

            Utils.showNotification('File access granted', 'success');
            return true;
        } catch (error) {
            if (error.name !== 'AbortError') {
                ErrorHandler.handle(error, 'Failed to access file', 'FileHandler');
            }
            return false;
        }
    }

    // Read CSV file
    async readCSV() {
        if (!this.fileHandle) {
            const success = await this.requestFileAccess();
            if (!success) return null;
        }

        try {
            const file = await this.fileHandle.getFile();
            const text = await file.text();
            return this.parseCSV(text);
        } catch (error) {
            ErrorHandler.handle(error, 'Failed to read CSV file', 'FileHandler');
            return null;
        }
    }

    // Write CSV file
    async writeCSV(data, headers) {
        if (!this.fileHandle) {
            // Fallback: download file
            this.downloadCSV(data, headers);
            return;
        }

        try {
            const writable = await this.fileHandle.createWritable();
            const csvContent = this.toCSV(data, headers);
            await writable.write(csvContent);
            await writable.close();

            Utils.showNotification('CSV file updated', 'success');
        } catch (error) {
            ErrorHandler.handle(error, 'Failed to write CSV file', 'FileHandler');
            // Fallback to download
            this.downloadCSV(data, headers);
        }
    }

    // Download CSV file (fallback)
    downloadCSV(data, headers, filename = 'materials.csv') {
        const csvContent = this.toCSV(data, headers);
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);

        Utils.showNotification('CSV file downloaded', 'success');
    }

    // Upload CSV file (fallback)
    async uploadCSV() {
        return new Promise((resolve) => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.csv';

            input.onchange = async (e) => {
                const file = e.target.files[0];
                if (!file) {
                    resolve(null);
                    return;
                }

                const text = await file.text();
                const data = this.parseCSV(text);
                resolve(data);
            };

            input.click();
        });
    }
}

const fileHandler = new FileHandler();
