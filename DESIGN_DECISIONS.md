# LAST BEACON — The First Spark
The first mission is a browser game. Three.js supplies a perspective scene, camera and animated figures.
The preferred renderer uses WebGL 2. A lower resolution CPU renderer projects the same geometry and uses its own depth buffer, fog and shading when WebGL is unavailable. This fallback has reduced effects and can run slowly.
The character geometry and animations are generated at runtime. The four earlier Meshy tasks still supplied no export formats. This build uses none of their meshes. The menu uses the supplied Old City artwork from the production bible. Fonts and icon licenses are in dist.
The original inventory, recipe and save schema remain. Auto-save runs on scavenging, crafting, companion commands and beacon completion. No network save. The first mission uses the lamp and relay recipes. New navigation uses a grid with diagonal corner rejection. Rook can scout and retrieve. Enemy perception and combat remain simplified.
The 187 design IDs in the register describe the broader game scope. This browser release covers one mission. No native mobile ports, full campaign or Meshy.land deployment.
Run npm install then npm test and npm run build. Serve dist/ over HTTP.
