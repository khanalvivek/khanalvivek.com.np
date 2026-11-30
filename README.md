# Vivek Khanal — BIM Portfolio & Nepal 3D Geology Digital Twin

## Quick Start
1. Extract this ZIP folder.
2. Open a terminal inside `vivek-khanal-portfolio/` and run:
   ```bash
   node server.js
   ```
   (Or run `python3 -m http.server 8000` if using Python instead of Node.js.)
3. Open `http://localhost:3000` in your browser.

## How to Replace Media, 3D Models & GeoTIFFs Later
- **Images (`assets/images/`)**: Replace any `.png` file with your own renders/drawings (keeping the filename or updating `js/config.js`).
- **Video Animations (`assets/videos/`)**: Replace `hero_bim_flythrough.mp4` or assign `video: "assets/videos/your_file.mp4"` to any project in `js/config.js`.
- **3D Models (`assets/models/`)**: Export Revit/Navisworks models as `.glb` (glTF 2.0 Binary) and place them in `assets/models/`.
- **Nepal GeoTIFF (`assets/geotiff/nepal_dem_preview.tif`)**: Replace `nepal_dem_preview.tif` with your high-resolution Nepal DEM `.tif` file, or drag & drop any `.tif` file directly onto the Geology page.
