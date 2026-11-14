# Kamel Alrashedy — Engineering Portfolio

A self-contained English / Arabic portfolio for GitHub Pages. Includes real SolidWorks previews, interactive 3D models, technical drawings, flow simulation media, a downloadable CV, and contact links.

## Preview on Windows

Double-click **START-PREVIEW.cmd**, then open **http://127.0.0.1:4173**. Keep its terminal window open while previewing. Node.js is the only preview requirement; no package installation or build is needed. You can also run `node tools/serve.cjs` from this folder.

Use HTTP preview for the 3D models: browsers restrict model loading when opening `index.html` as a `file://` URL.

## Publish on GitHub Pages

1. Create a GitHub repository, for example `portfolio` (or `YOUR-USERNAME.github.io` for a root website).
2. Upload this folder’s contents to the repository root, including `.github/workflows/pages.yml`. Keep all paths and folder names unchanged.
3. In the repository, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
4. Push to the `main` branch or run **Actions → Deploy portfolio → Run workflow**.
5. GitHub will show the live URL on the deployment and in Settings → Pages. For a repository called `portfolio`, it is normally `https://YOUR-USERNAME.github.io/portfolio/`.

The deployment uses relative asset paths, so it works at a domain root or under a repository subpath. It stages the public website and downloadable project files, excluding local preview tools.

## Update content

- **Profile and translations:** `app.js` contains both language dictionaries. Update both languages together. `index.html` holds the initial English content and SEO metadata.
- **Projects:** `projects.js` holds titles, descriptions, categories, tags, media, model filenames, and download links. Add projects to its array and give each a unique ID.
- **3D models:** Place `.glb` or `.stl` files in `assets/models/` and set the project’s `model` field. GLB preserves materials and assembly appearance. Models are loaded only when a visitor opens a project.
- **Images:** `assets/images/`. Put the preview filename in the project’s `image` and `media` fields.
- **Drawings and résumé:** `assets/documents/`. Replace the existing CV with the same filename to keep its links working.
- **Videos:** `assets/media/`.
- **Original CAD:** `source-models/` contains portable ZIP packages of the showcased projects’ native part/assembly files. The current agitator Parasolid is kept in `assets/models/agitator.x_t`.
- **Visual design:** `styles.css` defines colours, typography, layouts, and responsive/RTL behaviour.

## 3D controls and mobile display

All nine projects have component colours, an exploded-view toggle and an assembly-separation slider. Drag to orbit, pinch or scroll to zoom, and use two fingers or right-drag to pan. Zoom buttons, edges, automatic rotation and reset are available. Keyboard controls: arrows to orbit, + / - to zoom and R to reset. The impeller is shown within its parent pump assembly, so explosion separates actual pump components. The simulation-only rotating-volume body is excluded from the displayed pump.

The blue design includes English and Arabic RTL layouts, large phone controls, horizontally scrolling media tabs and a full-screen mobile project dialog with a sticky close button. The large tank assembly starts with a smaller model on phones; High detail switches to the full-detail export. Models load on demand and stop rendering when idle.

## Sources and images

The agitator model uses the supplied `assets/models/agitator.x_t`. Its cover uses the owner's latest supplied CAD screenshot with the background and cursor removed. Every primary CAD cover is a transparent PNG; other covers are rendered from actual project geometry. Drawings, historical simulation results and workshop photographs retain their original information and backgrounds. The existing CFD result image is rotated upright; no replacement CFD result was calculated or invented for the updated agitator geometry.

All four WhatsApp photographs are associated in `assets/images/photo-project-map.json`: the welded support frame, pulley/mixing shaft and drive shaft belong to the agitator; the manufactured impeller belongs to the impeller and parent pump. Original photographs are retained.

Project 9, Stacking-machine modification, comes from `D:\Solidworks projects\New folder\first`. Its original assemblies, parts and manufacturing drawings are included in `source-models/stacker/Assem3.zip`, and the exported main assembly has separate components for the interactive view.

Portfolio content is based on the supplied CV and project files. No analytics, CDN, remote fonts, accounts or backend are required. Three.js 0.180.0 and meshoptimizer 1.3.0 are vendored with their MIT licenses in `assets/vendor/`. GLB exports were prepared using Onshape and compressed with meshopt without triangle simplification for the detail models. Tanks and battery rack have corrected default orientations. The original files on D: were read without modification.

## العربية

معرض أعمال هندسي باللغتين العربية والإنجليزية، مع دعم اتجاه الكتابة من اليمين إلى اليسار ونماذج ثلاثية الأبعاد قابلة للتدوير والتقريب.

للمعاينة، شغّل `START-PREVIEW.cmd` ثم افتح `http://127.0.0.1:4173`. للنشر، ارفع محتويات المجلد إلى مستودع GitHub واختر **GitHub Actions** من إعدادات Pages. يمكنك تعديل بيانات المشروعات في `projects.js` والترجمات في `app.js`.

## Verify before publishing

Run `node tools/check.cjs` to check model integrity, project assets and translation coverage. The optional `tools/stl-to-glb.py` converts STL exports without extra dependencies. `tools/optimise-glb.py` is an optional mesh preparation utility requiring `numpy` and `vtk`; the published website needs neither.

GitHub Pages workflow reference: [GitHub’s official deployment guide](https://docs.github.com/en/get-started/start-your-journey/deploying-your-website-automatically).

## Published website

Repository: https://github.com/K-AlRashedy/KamelALRashedy

Website: https://k-alrashedy.github.io/KamelALRashedy/

Only current portfolio files are tracked. Local originals and obsolete exports are retained on the computer and ignored by Git.
