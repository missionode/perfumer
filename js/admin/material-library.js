// Material Library Browser
class MaterialLibrary {
    showLibrary() {
        const materials = dataManager.cache.material_database?.materials || [];

        const content = `
            <div style="max-height: 60vh; overflow-y: auto;">
                <p style="margin-bottom: 1rem; color: #666;">
                    Browse ${materials.length} materials from the reference database.
                    Materials in green are already in your stock.
                </p>
                <div style="display: grid; gap: 0.5rem;">
                    ${materials.map(m => {
                        const inStock = dataManager.cache.materials.some(sm => sm.id === m.id);
                        return `
                            <div style="padding: 0.75rem; border: 1px solid #e0e0e0; border-radius: 8px; ${inStock ? 'background: #e8f5e0;' : ''}">
                                <strong>${m.name}</strong>
                                <span style="margin-left: 0.5rem; font-size: 0.875rem; color: #666;">
                                    ${m.category} • ${m.noteType} Note
                                </span>
                                <p style="margin: 0.25rem 0 0 0; font-size: 0.875rem; color: #666;">
                                    ${m.description}
                                </p>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;

        Utils.createModal('Material Database', content, [
            { label: 'Close', class: 'btn-secondary', onclick: 'document.querySelectorAll(\'.modal-overlay\').forEach(m => m.remove())' }
        ]);
    }
}

const materialLibrary = new MaterialLibrary();
