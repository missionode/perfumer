// Fragrance Wheel Visualization
class FragranceWheel {
    init() {
        this.createWheel();
        this.createLegend();
    }

    createWheel() {
        const families = dataManager.cache.fragrance_families?.families || {};
        const container = document.getElementById('wheel-svg-container');

        const familyNames = Object.keys(families);
        const segmentAngle = 360 / familyNames.length;

        const svgSize = 500;
        const centerX = svgSize / 2;
        const centerY = svgSize / 2;
        const radius = 200;

        let svgContent = `<svg width="${svgSize}" height="${svgSize}" viewBox="0 0 ${svgSize} ${svgSize}">`;

        familyNames.forEach((family, index) => {
            const startAngle = index * segmentAngle;
            const endAngle = (index + 1) * segmentAngle;
            const color = families[family].color;

            const path = this.createSegmentPath(centerX, centerY, radius, startAngle, endAngle);

            svgContent += `
                <path d="${path}"
                      fill="${color}"
                      stroke="white"
                      stroke-width="2"
                      opacity="0.8"
                      class="wheel-segment"
                      data-family="${family}"
                      style="cursor:pointer; transition: opacity 0.2s;"
                      onmouseover="this.style.opacity='1'"
                      onmouseout="this.style.opacity='0.8'"
                      onclick="fragranceWheel.showFamilyDetails('${family}')">
                </path>
            `;

            // Add label
            const labelAngle = startAngle + segmentAngle / 2;
            const labelRadius = radius * 0.7;
            const labelX = centerX + labelRadius * Math.cos((labelAngle - 90) * Math.PI / 180);
            const labelY = centerY + labelRadius * Math.sin((labelAngle - 90) * Math.PI / 180);

            svgContent += `
                <text x="${labelX}"
                      y="${labelY}"
                      text-anchor="middle"
                      dominant-baseline="middle"
                      fill="white"
                      font-size="14"
                      font-weight="bold"
                      pointer-events="none"
                      style="text-shadow: 1px 1px 2px rgba(0,0,0,0.5);">
                    ${family}
                </text>
            `;
        });

        svgContent += '</svg>';
        container.innerHTML = svgContent;
    }

    createSegmentPath(cx, cy, r, startAngle, endAngle) {
        const start = this.polarToCartesian(cx, cy, r, endAngle);
        const end = this.polarToCartesian(cx, cy, r, startAngle);
        const largeArc = endAngle - startAngle <= 180 ? 0 : 1;

        return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
    }

    polarToCartesian(cx, cy, r, angleDeg) {
        const angleRad = (angleDeg - 90) * Math.PI / 180;
        return {
            x: cx + r * Math.cos(angleRad),
            y: cy + r * Math.sin(angleRad)
        };
    }

    createLegend() {
        const families = dataManager.cache.fragrance_families?.families || {};
        const container = document.getElementById('wheel-legend-items');

        container.innerHTML = Object.entries(families).map(([name, data]) => `
            <div class="legend-item" onclick="fragranceWheel.showFamilyDetails('${name}')">
                <div class="legend-color" style="background:${data.color};"></div>
                <span class="legend-label">${name}</span>
            </div>
        `).join('');
    }

    showFamilyDetails(familyName) {
        const families = dataManager.cache.fragrance_families?.families || {};
        const family = families[familyName];

        if (!family) return;

        const materials = dataManager.cache.materials.filter(m => m.category === familyName);

        const detailsEl = document.getElementById('wheel-details');
        detailsEl.innerHTML = `
            <h4>${familyName} Family</h4>
            <p><strong>Your Materials:</strong></p>
            ${materials.length > 0 ? `
                <ul style="margin-left: 1.5rem; margin-top: 0.5rem;">
                    ${materials.map(m => `
                        <li>${m.name} (${m.inStock.toFixed(1)}ml)</li>
                    `).join('')}
                </ul>
            ` : '<p style="color: #999;">No materials in this family yet</p>'}
        `;
    }
}

const fragranceWheel = new FragranceWheel();
