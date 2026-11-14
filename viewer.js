// Local, dependency-vendored STL viewer. No remote requests or Onshape account required.
window.createCadViewer=async function(container,path,options){
 const [THREE,{OrbitControls},{STLLoader}]=await Promise.all([import('./assets/vendor/three.module.js'),import('./assets/vendor/OrbitControls.js'),import('./assets/vendor/STLLoader.js')]);
 if(path.endsWith('.glb'))return createGlbViewer(THREE,OrbitControls,container,path,options);
 const response=await fetch(path,{signal:options.signal});if(!response.ok)throw new Error(`Model HTTP ${response.status}`);
 const geometry=new STLLoader().parse(await response.arrayBuffer());
 if(!geometry.attributes.position||geometry.attributes.position.count===0){geometry.dispose();throw new Error('Empty model');}
 geometry.computeBoundingBox();geometry.center();geometry.computeBoundingBox();
 const size=geometry.boundingBox.getSize(new THREE.Vector3());const extent=Math.max(size.x,size.y,size.z);if(!Number.isFinite(extent)||extent===0){geometry.dispose();throw new Error('Invalid model extent');}
 geometry.scale(3/extent,3/extent,3/extent);geometry.computeBoundingSphere();
 let renderer;
 try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}catch(error){geometry.dispose();throw error;}
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,matchMedia('(max-width:760px)').matches?1.5:2));renderer.setClearColor(0xe3ecfa,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
 const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(36,1,.01,100);
 const material=new THREE.MeshStandardMaterial({color:0x9cb2d1,metalness:.36,roughness:.4,side:THREE.DoubleSide});
 const mesh=new THREE.Mesh(geometry,material);scene.add(mesh);
 const edgeGeometry=new THREE.EdgesGeometry(geometry,25);const edgeMaterial=new THREE.LineBasicMaterial({color:0x24456b,transparent:true,opacity:.42});const edges=new THREE.LineSegments(edgeGeometry,edgeMaterial);edges.visible=false;scene.add(edges);
 scene.add(new THREE.HemisphereLight(0xf7fbff,0x52657f,2.7));
 [[4,6,5,3.5],[-5,2,-3,2.4],[1,-4,3,.9]].forEach(([x,y,z,intensity])=>{const light=new THREE.DirectionalLight(0xffffff,intensity);light.position.set(x,y,z);scene.add(light);});
 const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',options.label);canvas.addEventListener('contextmenu',e=>e.preventDefault());
 container.replaceChildren(canvas);
 const controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.dampingFactor=.08;controls.minDistance=2;controls.maxDistance=18;controls.autoRotateSpeed=1.2;controls.target.set(0,0,0);
 let disposed=false,raf=0,width=0,height=0;
 const reset=()=>{const aspect=Math.max(container.clientWidth,1)/Math.max(container.clientHeight,1);const radius=geometry.boundingSphere.radius;const fov=Math.min(camera.fov*Math.PI/180,2*Math.atan(Math.tan(camera.fov*Math.PI/360)*aspect));const distance=radius/Math.sin(fov/2)*1.12;camera.position.set(distance*.65,distance*.38,distance*.68);controls.target.set(0,0,0);controls.update();};
 const resize=()=>{if(disposed)return;const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;const first=width===0;width=w;height=h;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(first)reset();};
 const observer=new ResizeObserver(resize);observer.observe(container);resize();
 const animate=()=>{if(disposed)return;raf=requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);};animate();
 const keyHandler=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','r','R'].includes(e.key))e.preventDefault();const offset=camera.position.clone().sub(controls.target);const spherical=new THREE.Spherical().setFromVector3(offset);if(e.key==='ArrowLeft')spherical.theta-=.12;if(e.key==='ArrowRight')spherical.theta+=.12;if(e.key==='ArrowUp')spherical.phi=Math.max(.05,spherical.phi-.12);if(e.key==='ArrowDown')spherical.phi=Math.min(Math.PI-.05,spherical.phi+.12);if(e.key==='+'||e.key==='=')spherical.radius=Math.max(2,spherical.radius*.9);if(e.key==='-')spherical.radius=Math.min(18,spherical.radius*1.1);if(e.key.toLowerCase()==='r'){reset();return;}camera.position.copy(new THREE.Vector3().setFromSpherical(spherical).add(controls.target));controls.update();};canvas.addEventListener('keydown',keyHandler);
 return{capture(){renderer.render(scene,camera);return canvas.toDataURL('image/png');},zoom(factor){camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target);controls.update();},reset,toggle(action){if(action==='wireframe'){edges.visible=!edges.visible;return edges.visible;}if(action==='spin'){controls.autoRotate=!controls.autoRotate;return controls.autoRotate;}return false;},dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);observer.disconnect();canvas.removeEventListener('keydown',keyHandler);controls.dispose();geometry.dispose();material.dispose();edgeGeometry.dispose();edgeMaterial.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();}};
};

async function createGlbViewer(THREE,OrbitControls,container,path,options){
 const {GLTFLoader}=await import('./assets/vendor/GLTFLoader.js');
 const response=await fetch(path,{signal:options.signal});
 if(!response.ok)throw new Error(`Model HTTP ${response.status}`);
 const data=await response.arrayBuffer();options.signal?.throwIfAborted();
 const jsonLength=new DataView(data).getUint32(12,true);
 const metadata=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,jsonLength)));
 const loader=new GLTFLoader();
 if(metadata.extensionsUsed?.includes('EXT_meshopt_compression')){
  const {MeshoptDecoder}=await import('./assets/vendor/meshopt_decoder.mjs');loader.setMeshoptDecoder(MeshoptDecoder);
 }
 const asset=await loader.parseAsync(data,new URL('.',new URL(path,location.href)).href);
 const model=asset.scene;
 if(options.signal?.aborted){disposeTree(model);options.signal.throwIfAborted();}
 const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
 const extent=Math.max(size.x,size.y,size.z);
 if(!Number.isFinite(extent)||extent<=0){disposeTree(model);throw new Error('Empty model');}
 const palette=[0x4386d4,0x2da698,0xd6a35b,0x9b86c9,0xdb866b,0x91a9c8,0x5da9be,0xb0b8c5];
 const parts=model.children.filter(object=>{let found=false;object.traverse(child=>{if(child.isMesh)found=true;});return found;}).map((object,index)=>{
  const partCenter=new THREE.Box3().setFromObject(object).getCenter(new THREE.Vector3());
  let direction=partCenter.clone().sub(center),offset;
  if(options.pumpView){
   let weight=0;if(/case.bottom/i.test(object.name))weight=.8;else if(/impeller/i.test(object.name))weight=.27;else if(/case.top/i.test(object.name))weight=-.27;else if(/copper/i.test(object.name))weight=-.8;
   offset=new THREE.Vector3(0,0,weight*extent);
  }else{
   const radius=direction.length();
   if(radius<extent*.07){const angle=index*2.399963;direction.set(Math.cos(angle),.6+index*.06,Math.sin(angle));}
   offset=direction.normalize().multiplyScalar(extent*(.23+Math.min(radius/extent,.7)*.16));
  }
  let color=palette[index%palette.length];const name=object.name.toLowerCase();
  if(/impeller|paddle|rotor/.test(name))color=0x3a9a8c;
  else if(/copper|bush|nut|bolt/.test(name))color=0xcd9b69;
  else if(/case.bottom|tank|vessel/.test(name))color=0x438fd0;
  else if(/case.top|pipe|elbow/.test(name))color=0xa7b8ce;
  else if(/gasket|belt/.test(name))color=0x394c69;
  else if(/flange/.test(name))color=0x9b86c9;
  return{object,name:object.name,base:object.position.clone(),offset,color,meshes:[]};
 });
 const originalMaterials=new Set(),meshes=[],edges=[];
 for(const part of parts){
  part.object.traverse(object=>{
   if(!object.isMesh)return;
   if(!object.geometry.attributes.normal)object.geometry.computeVertexNormals();
   if(!object.geometry.boundingBox)object.geometry.computeBoundingBox();
   const incoming=Array.isArray(object.material)?object.material:[object.material];
   const materials=incoming.map(original=>{
    originalMaterials.add(original);const material=original.clone();
    material.side=THREE.DoubleSide;
    if('metalness'in material){material.metalness=Math.min(material.metalness,.3);material.roughness=Math.max(material.roughness,.38);}
    return{material,color:material.color?.clone(),opacity:material.opacity,transparent:material.transparent,depthWrite:material.depthWrite};
   });
   object.material=Array.isArray(object.material)?materials.map(m=>m.material):materials[0].material;
   part.meshes.push({object,materials});meshes.push(object);
  });
 }
 originalMaterials.forEach(material=>material.dispose());
 model.position.sub(center);
 const group=new THREE.Group();group.add(model);group.scale.setScalar(3/extent);
 const scene=new THREE.Scene();scene.add(group);
 scene.add(new THREE.HemisphereLight(0xf5f9ff,0x526886,1.65));
 [[4,6,5,2.3],[-5,2,-3,1.3],[1,-4,3,.45]].forEach(([x,y,z,intensity])=>{const light=new THREE.DirectionalLight(0xffffff,intensity);light.position.set(x,y,z);scene.add(light);});
 let renderer;
 try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}catch(error){disposeTree(model);throw error;}
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,matchMedia('(max-width:760px)').matches?1.5:2));
 renderer.setClearColor(0xe3ecfa,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=options.cover?.78:1.05;
 const camera=new THREE.PerspectiveCamera(36,1,.01,100);
 const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',options.label);
 container.replaceChildren(canvas);
 const controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.dampingFactor=.09;
 controls.minDistance=.65;controls.maxDistance=30;controls.autoRotateSpeed=1.05;
 let disposed=false,raf=0,dirty=true,explosionCurrent=0,explosionTarget=0,showEdges=false,colours=!options.cover;
 function applyAppearance(){
  for(const part of parts){
   const ghost=options.focusPart&&!new RegExp(options.focusPart,'i').test(part.name)&&explosionTarget===0;
   for(const item of part.meshes)for(const original of item.materials){
    const material=original.material;
    if(material.color){if(colours)material.color.set(part.color);else if(original.color)material.color.copy(original.color);}
    material.opacity=ghost?Math.min(original.opacity,.18):original.opacity;
    material.transparent=ghost||original.transparent;material.depthWrite=ghost?false:original.depthWrite;
    material.needsUpdate=true;
   }
  }
  dirty=true;
 }
 function setEdges(active){
  showEdges=active;
  if(active&&!edges.length)for(const mesh of meshes){
   const count=mesh.geometry.index?mesh.geometry.index.count:mesh.geometry.attributes.position.count;
   if(count<180000){const edge=new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry,28),new THREE.LineBasicMaterial({color:options.cover?0x1e2838:0x24446c,transparent:true,opacity:options.cover?.9:.65}));mesh.add(edge);edges.push(edge);}
   const outline=new THREE.Mesh(mesh.geometry,new THREE.MeshBasicMaterial({color:options.cover?0x17202c:0x24446c,side:THREE.BackSide}));
   const origin=mesh.geometry.boundingBox.getCenter(new THREE.Vector3());outline.scale.setScalar(1.002);outline.position.copy(origin).multiplyScalar(-.002);mesh.add(outline);edges.push(outline);
  }
  edges.forEach(edge=>edge.visible=active);dirty=true;
 }
 const applyExplosion=value=>{parts.forEach(part=>part.object.position.copy(part.base).addScaledVector(part.offset,value));dirty=true;};
 function reset(){
  group.updateMatrixWorld(true);
  const boxes=meshes.map(mesh=>mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld));
  const worldBounds=new THREE.Box3();boxes.forEach(box=>worldBounds.union(box));
  const target=worldBounds.getCenter(new THREE.Vector3()),aspect=Math.max(container.clientWidth,1)/Math.max(container.clientHeight,1);
  const direction=(options.pumpView&&explosionTarget>0?new THREE.Vector3(1.8,.8,.7):new THREE.Vector3(.9,.6,1.3)).normalize();
  const right=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),direction).normalize(),up=new THREE.Vector3().crossVectors(direction,right).normalize();
  const tanV=Math.tan(camera.fov*Math.PI/360),tanH=tanV*aspect;
  let distance=0;
  for(const box of boxes)for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
   const point=new THREE.Vector3(x,y,z).sub(target),depth=point.dot(direction);
   distance=Math.max(distance,Math.abs(point.dot(right))/tanH+depth,Math.abs(point.dot(up))/tanV+depth);
  }
  camera.position.copy(direction.multiplyScalar(Math.max(1.2,distance*1.09))).add(target);controls.target.copy(target);controls.update();dirty=true;
 }
 function setExplosion(value){
  explosionTarget=Math.min(1,Math.max(0,value));applyAppearance();applyExplosion(explosionTarget);reset();applyExplosion(explosionCurrent);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){explosionCurrent=explosionTarget;applyExplosion(explosionCurrent);}
 }
 const resize=()=>{if(disposed||!container.clientWidth||!container.clientHeight)return;renderer.setSize(container.clientWidth,container.clientHeight,false);camera.aspect=container.clientWidth/container.clientHeight;camera.updateProjectionMatrix();reset();};
 const observer=new ResizeObserver(resize);observer.observe(container);
 applyAppearance();if(options.cover)setEdges(true);resize();
 function animate(){
  if(disposed)return;raf=requestAnimationFrame(animate);
  const moving=Math.abs(explosionTarget-explosionCurrent)>.0001;
  if(moving){explosionCurrent+=(explosionTarget-explosionCurrent)*.16;applyExplosion(explosionCurrent);}
  else if(explosionCurrent!==explosionTarget){explosionCurrent=explosionTarget;applyExplosion(explosionCurrent);}
  const changed=controls.update();if(dirty||moving||changed||controls.autoRotate){renderer.render(scene,camera);dirty=false;}
 }
 animate();
 const keyHandler=event=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','r','R'].includes(event.key))return;
  event.preventDefault();if(event.key.toLowerCase()==='r'){reset();return;}
  const spherical=new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
  if(event.key==='ArrowLeft')spherical.theta-=.12;if(event.key==='ArrowRight')spherical.theta+=.12;
  if(event.key==='ArrowUp')spherical.phi=Math.max(.05,spherical.phi-.12);if(event.key==='ArrowDown')spherical.phi=Math.min(Math.PI-.05,spherical.phi+.12);
  if(event.key==='+'||event.key==='=')spherical.radius=Math.max(.65,spherical.radius*.85);if(event.key==='-')spherical.radius=Math.min(30,spherical.radius*1.18);
  camera.position.copy(new THREE.Vector3().setFromSpherical(spherical).add(controls.target));controls.update();dirty=true;
 };
 canvas.addEventListener('keydown',keyHandler);
 return{
  componentCount:parts.length,componentNames:parts.map(part=>part.name),
  capture(){renderer.render(scene,camera);return canvas.toDataURL('image/png');},
  zoom(factor){camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target);controls.update();dirty=true;},
  reset,setExplosion,
  toggle(action){
   if(action==='explode'&&parts.length>1){setExplosion(explosionTarget>0?0:1);return explosionTarget>0;}
   if(action==='colours'){colours=!colours;applyAppearance();return colours;}
   if(action==='wireframe'){setEdges(!showEdges);return showEdges;}
   if(action==='spin'){controls.autoRotate=!controls.autoRotate;dirty=true;return controls.autoRotate;}
   return false;
  },
  dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);observer.disconnect();canvas.removeEventListener('keydown',keyHandler);controls.dispose();disposeTree(model);renderer.dispose();renderer.forceContextLoss();canvas.remove();}
 };
 function disposeTree(root){const geometries=new Set(),materials=new Set(),textures=new Set();root.traverse(object=>{if(object.geometry)geometries.add(object.geometry);if(object.material)(Array.isArray(object.material)?object.material:[object.material]).forEach(material=>{materials.add(material);Object.values(material).forEach(value=>{if(value?.isTexture)textures.add(value);});});});geometries.forEach(geometry=>geometry.dispose());materials.forEach(material=>material.dispose());textures.forEach(texture=>texture.dispose());}
}
