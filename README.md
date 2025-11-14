# 🌸 Perfumer Studio

Professional perfume composition application with IFRA safety checking, harmony scoring, and intelligent insights.

## Features

### ✅ Stock Management
- Add, edit, delete essential oils and materials
- Track total stock, used amount, and available quantity
- Unit conversion: Drops ↔ ML ↔ Grams
- Search and filter by category and stock level
- Export/Import CSV (syncs with your existing Stock.csv)

### ✅ Composition Creator
- Build perfume formulas with drag-and-drop interface
- Real-time harmony score calculation (0-10 scale)
- Live note balance visualization (Top/Middle/Base)
- Category distribution chart
- Save formulas to library
- Optional stock deduction when creating formulas

### ✅ IFRA Safety Checker
- Automatic safety validation for all ingredients
- Warnings for materials exceeding safe limits
- Dilution calculator for different product types
- Support for 6 product types (Perfume Extract, EdP, EdT, EdC, Body Spray, Candles)

### ✅ Intelligent Insights
- Real-time tips based on composition
- Balance recommendations (ideal: 30% top, 50% middle, 20% base)
- Material-specific warnings (e.g., "Peppermint too strong")
- Harmony improvement suggestions
- Scent profile predictions

### ✅ Fragrance Wheel
- Interactive 10-family fragrance wheel visualization
- Color-coded categories
- Click to view materials in each family

### ✅ Formula Library
- Browse all saved compositions
- View harmony scores and ingredients
- Load formulas back into composer
- Delete unwanted formulas

### ✅ Data Management
- IndexedDB for fast local storage
- Auto-save every 30 seconds
- Backup & restore functionality
- CSV export/import
- Material database with 15 pre-loaded materials

## Quick Start

### 1. Open the Application
Simply open `index.html` in a modern web browser:
- **Recommended:** Chrome, Edge, or Brave (best File System API support)
- **Also works:** Firefox, Safari (limited features)

### 2. Import Your Materials
Your existing materials from `Raw material stock - Stock.csv` will be automatically imported on first launch.

**Your Materials:**
- Lavender (14ml)
- Lemongrass (21ml)
- Jasmine (13ml)
- Sweet Orange (5ml)
- Rose (11ml)
- Ylang-Ylang (5ml)
- Peppermint (8ml)
- Tea Tree (10ml)
- Citronella (25ml)
- Rosemary (10ml)
- Eucalyptus (21ml)
- Lemon (8ml)
- Mogra (10ml)
- Sandalwood (0ml - OUT OF STOCK!)
- Cedarwood (3ml)

### 3. Create Your First Formula

**Example: Fresh Citrus Blend**
1. Go to "Compose" tab
2. Enter formula name: "Morning Breeze"
3. Click "+ Add Ingredient"
4. Add:
   - Lemon: 5 drops (top note)
   - Lavender: 7 drops (middle note)
   - Cedarwood: 3 drops (base note)
5. Check harmony score (should be ~8/10)
6. Review safety check (all safe ✅)
7. Click "Save Formula"

## Understanding the Interface

### Stock View
- **Green rows:** Good stock (≥5ml)
- **Yellow rows:** Low stock (<5ml)
- **Red rows:** Out of stock (0ml)

### Composer View
- **Left panel:** Build your formula
- **Right panel:** Live insights and scores

### Harmony Score
- **9-10:** Exceptional harmony ⭐⭐⭐
- **7-8:** Very good blend ⭐⭐
- **5-6:** Acceptable
- **<5:** Needs adjustment

### Note Balance
- **Top Notes (30%):** First impression, 5-30 min
- **Middle Notes (50%):** Heart, 30 min - 2 hours
- **Base Notes (20%):** Foundation, 2-8+ hours

## Data Storage

### Where is Data Stored?
- **Materials & Formulas:** Browser IndexedDB (local, private)
- **Reference Data:** JSON files in `data/reference-data/`
- **CSV Sync:** `Raw material stock - Stock.csv` (optional)

### Backup Your Data
1. Click the 💾 icon in header
2. Choose "Create Backup"
3. Save the JSON file somewhere safe
4. To restore: Click 💾 → "Restore from Backup"

## Upgrading Reference Data

All reference data is stored in JSON files that can be upgraded:

```
data/reference-data/
├── densities.json             # Material densities for conversions
├── note-classifications.json  # Top/Middle/Base classifications
├── fragrance-families.json    # 10 fragrance categories
├── harmony-matrix.json        # Compatibility scores
├── ifra-standards.json        # Safety limits (upgradeable)
├── dilution-guides.json       # Product type concentrations
└── material-database.json     # 15+ material library
```

To upgrade:
1. Download updated JSON from perfumery resources
2. Replace file in `data/reference-data/`
3. Refresh application

## Tips for Perfumers

### Creating Balanced Formulas
1. Start with 3-5 ingredients
2. Follow 30/50/20 rule (top/middle/base)
3. Use strong materials sparingly (<10%)
4. Test harmony score before finalizing

### Material Usage Tips
- **Jasmine/Rose:** Very potent, use 5-10% max
- **Peppermint/Eucalyptus:** Medicinal, limit to 10-15%
- **Citrus:** Bright but volatile, use 20-40%
- **Woods:** Grounding, 15-30% for depth

### Common Accords
- **Fougère:** Lavender + Citrus + Woody
- **Oriental:** Vanilla + Spices + Woods
- **Fresh Floral:** Citrus + Floral + Green
- **Chypre:** Bergamot + Rose + Patchouli

## Troubleshooting

### App Won't Load
- Clear browser cache and refresh
- Check console for errors (F12)
- Try different browser

### CSV Not Syncing
- Browser may not support File System API
- Use "Export CSV" and "Import CSV" buttons instead
- Save downloaded files manually

### Data Lost
- Restore from backup (💾 icon)
- Check IndexedDB in browser DevTools
- Re-import from CSV

### Harmony Score Seems Wrong
- Ensure materials have correct categories
- Check if materials are in harmony matrix
- Verify note types (Top/Middle/Base)

## Browser Compatibility

| Feature | Chrome/Edge | Firefox | Safari |
|---------|------------|---------|---------|
| Stock Management | ✅ | ✅ | ✅ |
| Composition Creator | ✅ | ✅ | ✅ |
| Harmony Scores | ✅ | ✅ | ✅ |
| IFRA Checker | ✅ | ✅ | ✅ |
| File System API | ✅ | ❌ | ⚠️ |
| IndexedDB | ✅ | ✅ | ✅ |

## Technical Specs

- **Storage:** IndexedDB (primary), LocalStorage (fallback)
- **CSV Handling:** File System API + fallback download/upload
- **Data Format:** JSON for all reference data
- **Conversion:** 1 drop = 0.05ml (20 drops = 1ml)
- **No Dependencies:** Pure HTML/CSS/JavaScript

## Credits

Built for perfumers, by perfumers. Based on traditional perfumery principles and IFRA safety standards.

**Version:** 1.0.0
**Date:** November 2025

## Support

For issues or questions:
1. Check the Help menu (❓ icon)
2. Review this README
3. Check browser console for errors

---

**Happy Perfuming! 🌸**
