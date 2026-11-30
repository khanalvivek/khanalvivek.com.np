/**
 * VIVEK KHANAL — CENTRAL PORTFOLIO & NEPAL DIGITAL TWIN CONFIGURATION
 * Replace images in `assets/images/`, videos in `assets/videos/`,
 * `.glb` 3D models in `assets/models/`, and `.tif` DEMs in `assets/geotiff/`.
 */
window.SITE_CONFIG = {
  profile: {
    name: "Vivek Khanal",
    role: "BIM Modeler • Civil & Structural Specialist",
    certification: "ISO 19650 Level 3 Information Manager (Plannerly)",
    location: "Kathmandu, Bagmati Province, Nepal",
    coordinates: "27.7172° N, 85.3240° E",
    email: "khanalvivek91@gmail.com",
    phone: "+977 9840766633",
    linkedin: "https://linkedin.com/in/khanalvivek",
    cvPdfPath: "assets/docs/Vivek_Khanal_CV_Portfolio.pdf",
    avatarImage: "assets/images/vivek_profile.png"
  },
  hero: {
    videoSrc: "assets/videos/hero_bim_flythrough.mp4",
    videoFallbackGif: "assets/videos/bim_scan_preview.gif",
    posterImage: "assets/images/hero_poster.png"
  },
  models3d: [
    {
      id: "bim-tower",
      name: "Multi-Storey Residential BIM Frame",
      lod: "LOD 350",
      file: "assets/models/bim_tower.glb",
      elements: "10 Floors • Podium • Shear Core • Curtain Fins"
    },
    {
      id: "steel-joint",
      name: "Bolted Beam-to-Column Steel Connection",
      lod: "LOD 400",
      file: "assets/models/steel_connection.glb",
      elements: "End Plate • Stiffeners • Gusset • Anchor Bolts"
    },
    {
      id: "truss-frame",
      name: "Long-Span Industrial Roof Truss",
      lod: "LOD 350",
      file: "assets/models/truss_structure.glb",
      elements: "Pitched Rafters • Web Struts • Purlins • Footings"
    }
  ],
  projects: [
    {
      id: "siddhi-homes",
      code: "01",
      title: "Siddhi Homes Apartment",
      location: "Jaipur, India",
      category: "residential",
      categoryLabel: "Residential Complex",
      lod: "LOD 200–450",
      tools: ["Autodesk Revit", "AutoCAD", "Navisworks"],
      thumbnail: "assets/images/project_siddhi_3d.png",
      gallery: [
        { src: "assets/images/project_siddhi_3d.png", caption: "3D Coordinated Revit Massing & Podium Model" },
        { src: "assets/images/project_siddhi_plan.png", caption: "Master Plan & Typical Floor GA Plan" },
        { src: "assets/images/project_siddhi_elevation.png", caption: "South Elevation — Towers B & C Level Markers" },
        { src: "assets/images/project_siddhi_staircase.png", caption: "Multi-Flight RCC Staircase Section (-7400 mm STP to Terrace)" }
      ],
      video: "",
      modelId: "bim-tower",
      summary: "Multi-storey residential apartment development with a podium, stilt level, and two basement parking levels. Built complete Architectural, Structural, and Interior Revit models and delivered the full GFC drawing set.",
      highlights: [
        "Detailed multi-flight RCC staircase from -7,400 mm STP bottom through two basements, stilt, and upper floors (147.83–156 mm risers, 300 mm treads).",
        "Produced 1:25 kitchen layouts and 1:15 toilet set-out sheets specifying 19 mm granite tops, Karoli sandstone bases, 600×1200 wall tiles, and custom Revit families.",
        "Delivered coordinated GA plans, elevations, sections, door/window details, and GFC sheets."
      ]
    },
    {
      id: "origami-apartments",
      code: "02",
      title: "Origami Residential Towers",
      location: "Multi-Block Development (Blocks A–D)",
      category: "residential",
      categoryLabel: "Facade & Residential BIM",
      lod: "LOD 350–400",
      tools: ["Autodesk Revit", "Navisworks"],
      thumbnail: "assets/images/project_origami_3d.png",
      gallery: [
        { src: "assets/images/project_origami_3d.png", caption: "3D Isometric View — Blocks A to D" },
        { src: "assets/images/project_origami_facade.png", caption: "GRC Cladding, Precast Wall & Fluted Panel 3D Build-Up" }
      ],
      video: "",
      modelId: "bim-tower",
      summary: "Four-block residential apartment building (Blocks A–D) with 2- and 3-bedroom apartments, duplex units, and lower-level retail/storage. Led layer-by-layer exterior facade modeling and cross-team Revit troubleshooting.",
      highlights: [
        "Modeled external wall build-ups: GRC cladding panels with fixings, 150 mm precast backing walls, 50 mm insulation, and 24 mm double gypsum linings.",
        "Detailed vertical fluted panels, horizontal/vertical plane panels, and slab-edge glazing connections.",
        "Configured masonry blockwork wall types (100, 150, 200 mm) and 150 mm precast walls with acoustic and fire ratings."
      ]
    },
    {
      id: "coral-factory-sez",
      code: "03",
      title: "Coral Factory — SEZ Unit",
      location: "Coimbatore, Tamil Nadu, India",
      category: "industrial",
      categoryLabel: "Industrial & Structural Steel",
      lod: "LOD 400",
      tools: ["Autodesk Revit", "AutoCAD", "Structural Detailing"],
      thumbnail: "assets/images/project_coral_3d.png",
      gallery: [
        { src: "assets/images/project_coral_3d.png", caption: "3D Warehouse, Office Block & Site BIM Model" },
        { src: "assets/images/project_coral_connections.png", caption: "Custom Bolted Steel Connection Families & Roof Framing Plan" }
      ],
      video: "",
      modelId: "steel-joint",
      summary: "Industrial warehouse, multi-storey office block, and ancillary structures on a landscaped SEZ site combining precast concrete substructure with a steel truss roof system.",
      highlights: [
        "Modeled precast foundations, columns, and beams paired with a long-span steel roof truss, purlins, and X-bracing.",
        "Created custom parametric steel connection families: base plates with anchor bolts/stiffeners and bolted beam-to-column end-plate/gusset joints.",
        "Produced roof framing plans, structural frame sections, and complete site landscape layouts."
      ]
    },
    {
      id: "lamatar-farmhouse",
      code: "04",
      title: "Lamatar Farmhouse",
      location: "Lamatar, Lalitpur, Nepal",
      category: "residential",
      categoryLabel: "Hybrid Steel-RCC Residence",
      lod: "LOD 350",
      tools: ["Autodesk Revit", "AutoCAD"],
      thumbnail: "assets/images/project_lamatar_plan.png",
      gallery: [
        { src: "assets/images/project_lamatar_plan.png", caption: "Sloping Site Master Plan (7,058.97 sq. ft.)" },
        { src: "assets/images/project_lamatar_elevation.png", caption: "North & West Architectural Elevations" }
      ],
      video: "",
      modelId: "truss-frame",
      summary: "Single-storey farmhouse on a sloping 7,058.97 sq. ft. site featuring 3 bedrooms, central living room, kitchen/dining, puja room, home office, covered back porch, and kitchen garden.",
      highlights: [
        "Built full Architectural and Structural Revit models and sheet sets from designer AutoCAD drawings.",
        "Coordinated steel post/column superstructure and iron roof truss with RCC footings and plinth beams."
      ]
    },
    {
      id: "nike-showrooms",
      code: "05",
      title: "Nike Showrooms — Scan-to-BIM",
      location: "Multiple Locations, USA",
      category: "scantobim",
      categoryLabel: "Scan-to-BIM / Point Cloud",
      lod: "LOD 300–350",
      tools: ["Autodesk Revit", "Point Cloud", "AutoCAD"],
      thumbnail: "assets/images/project_nike_scantobim.png",
      gallery: [{ src: "assets/images/project_nike_scantobim.png", caption: "Point Cloud to As-Built Revit Model" }],
      video: "",
      modelId: "bim-tower",
      summary: "Converted point cloud data from multiple US showroom locations into accurate as-built Revit models while resolving real-world site data inconsistencies.",
      highlights: ["Delivered LOD-accurate as-built Revit deliverables across multiple retail locations."]
    },
    {
      id: "caesars-superdome",
      code: "06",
      title: "Caesars Superdome",
      location: "New Orleans, USA",
      category: "scantobim",
      categoryLabel: "Iconic Venue / Promotional BIM",
      lod: "LOD 350",
      tools: ["Autodesk Revit", "3D Visualization"],
      thumbnail: "assets/images/project_superdome.png",
      gallery: [{ src: "assets/images/project_superdome.png", caption: "High-Fidelity 3D Revit Venue Model" }],
      video: "",
      modelId: "truss-frame",
      summary: "High-fidelity 3D Revit model of the iconic stadium for client advertising and promotional media, accurately capturing structural form and scale.",
      highlights: ["Engineered clean architectural and structural dome geometry for promotional media production."]
    },
    {
      id: "al-keturah-resort",
      code: "07",
      title: "Al-Keturah Resort",
      location: "Dubai, UAE",
      category: "commercial",
      categoryLabel: "Hospitality BIM",
      lod: "LOD 350",
      tools: ["Autodesk Revit", "AutoCAD", "IFC"],
      thumbnail: "assets/images/project_alketurah.png",
      gallery: [{ src: "assets/images/project_alketurah.png", caption: "Hospitality Architectural BIM & Sheet Set" }],
      video: "",
      modelId: "bim-tower",
      summary: "Architectural model correction and complete construction sheet set production (floor plans, elevations, sections) for a luxury hospitality development in Dubai.",
      highlights: ["Resolved model geometry discrepancies and produced coordinated GFC documentation."]
    },
    {
      id: "al-kharj-city",
      code: "08",
      title: "Al-Kharj City Urban Development",
      location: "Saudi Arabia",
      category: "urban",
      categoryLabel: "Urban Development BIM",
      lod: "LOD 300",
      tools: ["Autodesk Revit", "Navisworks", "Open BIM / IFC"],
      thumbnail: "assets/images/project_alkharj.png",
      gallery: [{ src: "assets/images/project_alkharj.png", caption: "Large-Scale Urban Architectural & Structural BIM" }],
      video: "",
      modelId: "bim-tower",
      summary: "Architectural and structural BIM modeling for a large-scale urban development, ensuring model accuracy and seamless federated integration.",
      highlights: ["Maintained multi-building coordinate accuracy and Open BIM coordination standards."]
    }
  ],
  experience: [
    {
      period: "Jun 2024 – Present",
      role: "BIM Modeler",
      company: "Enginagar Group",
      location: "Kathmandu, Nepal",
      bullets: [
        "Developed LOD 200–450 Revit architectural and structural models for residential and commercial projects.",
        "Performed Navisworks clash detection across architectural, structural, and MEPF disciplines.",
        "Authored custom Revit families, IFC Open BIM exports, and model-based Quantity Take-Off (QTO) schedules."
      ]
    },
    {
      period: "May 2022 – May 2024",
      role: "Engineering Consultant",
      company: "The Baardali",
      location: "Kapilvastu, Rupandehi, Nepal",
      bullets: [
        "Led preparation of two Detailed Project Reports (DPRs), managing structural engineers, an architect, and civil engineers from initial survey through final submission.",
        "Prepared 2D AutoCAD plans, 3D SketchUp models, and regulatory compliance permit packages."
      ]
    },
    {
      period: "Sep 2022 – Mar 2023",
      role: "Technical Supervisor",
      company: "Department of Roads",
      location: "Kapilvastu, Lumbini, Nepal",
      bullets: ["Supervised road construction quality standards, level surveys, and on-site contractor coordination."]
    },
    {
      period: "Jan 2022 – Sep 2022",
      role: "Site Engineer & Junior Civil Engineer",
      company: "Pradeep Constructions / Korean Homes Constructions",
      location: "Butwal & Nepal",
      bullets: ["Executed leveling surveys, residential 2D/3D CAD designs, and on-site construction supervision."]
    }
  ],
  skills: [
    { name: "Autodesk Revit (Arch / Struct / Families)", level: 95, tag: "Advanced" },
    { name: "AutoCAD 2D Drafting & Detailing", level: 94, tag: "Advanced" },
    { name: "ISO 19650 Information Management", level: 92, tag: "Level 3 Certified" },
    { name: "Navisworks Clash Detection", level: 86, tag: "Intermediate+" },
    { name: "Scan-to-BIM & Point Cloud Modeling", level: 88, tag: "Production" },
    { name: "GIS / GeoTIFF Terrain & Digital Twins", level: 85, tag: "Spatial 3D" },
    { name: "SketchUp Pro Schematic Modeling", level: 84, tag: "Intermediate" }
  ],
  geology: {
    tifPath: "assets/geotiff/nepal_dem_preview.tif",
    bounds: { west: 80.05, east: 88.20, south: 26.35, north: 30.45 },
    defaultExaggeration: 3.5,
    landmarks: [
      { name: "Sagarmatha (Mt. Everest)", lon: 86.925, lat: 27.988, elev: "8,848.86 m", zone: "Higher Himalayan Crystalline" },
      { name: "Kathmandu Valley Basin", lon: 85.324, lat: 27.700, elev: "1,340 m", zone: "Lesser Himalayan Lacustrine Basin" },
      { name: "Annapurna I Massif", lon: 83.820, lat: 28.596, elev: "8,091 m", zone: "Higher Himalayan / Tethys" },
      { name: "Pokhara Valley", lon: 83.985, lat: 28.209, elev: "822 m", zone: "Lesser Himalaya / MBT Zone" },
      { name: "Dhaulagiri I", lon: 83.487, lat: 28.698, elev: "8,167 m", zone: "Tibetan-Tethys Sediments" },
      { name: "Kanchenjunga", lon: 88.148, lat: 27.703, elev: "8,586 m", zone: "Higher Himalayan Gneiss" },
      { name: "Kapilvastu / Lumbini Plains", lon: 83.050, lat: 27.550, elev: "105 m", zone: "Indo-Gangetic Terai Alluvium" }
    ]
  }
};
