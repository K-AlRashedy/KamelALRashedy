// Validate local assets and exported model integrity before publishing.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');let failures=0;const context={window:{}};
for(const name of ['projects.js','app.js','viewer.js','tools/serve.cjs']){try{new vm.Script(fs.readFileSync(path.join(root,name),'utf8'),{filename:name});}catch(e){console.error(e.message);failures++;}}
vm.runInNewContext(fs.readFileSync(path.join(root,'projects.js'),'utf8'),context);
const projects=context.window.PORTFOLIO_PROJECTS,ids=new Set();
function requireFile(relative){const filename=path.join(root,relative);if(!fs.existsSync(filename)||!fs.statSync(filename).isFile()){console.error('Missing asset:',relative);failures++;return false;}if(!fs.statSync(filename).size){console.error('Empty asset:',relative);failures++;return false;}return true;}
for(const p of projects){if(ids.has(p.id)){console.error('Duplicate project:',p.id);failures++;}ids.add(p.id);for(const key of ['title','subtitle','description'])if(!p[key].en||!p[key].ar){console.error('Missing translation:',p.id,key);failures++;}
 requireFile('assets/images/'+p.image);if(p.coverFile)requireFile('assets/images/'+p.coverFile);for(const filename of [p.coverModel,p.mobileModel].filter(Boolean))requireFile('assets/models/'+filename);for(const m of p.media)requireFile('assets/images/'+m[0]);if(p.video)requireFile('assets/media/'+p.video);for(const d of p.downloads)requireFile(d[0]);
 const rel='assets/models/'+p.model;if(!requireFile(rel))continue;const b=fs.readFileSync(path.join(root,rel));
 if(p.model.endsWith('.glb')){if(b.readUInt32LE(0)!==0x46546c67||b.readUInt32LE(4)!==2||b.readUInt32LE(8)!==b.length){console.error('Invalid GLB:',rel);failures++;continue;}const json=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());if(!json.meshes?.length){console.error('Empty GLB:',rel);failures++;}if((json.buffers||[]).some(v=>v.uri)||(json.images||[]).some(v=>v.uri&&!v.uri.startsWith('data:'))){console.error('External GLB dependency:',rel);failures++;}console.log(p.id+': '+json.meshes.length+' meshes, '+(b.length/1048576).toFixed(2)+' MB');}
 else if(p.model.endsWith('.stl')){const binary=b.length>=84&&84+b.readUInt32LE(80)*50===b.length;if(!binary&&!b.toString('utf8',0,100).trim().startsWith('solid')){console.error('Invalid STL:',rel);failures++;}console.log(p.id+': STL, '+(b.length/1048576).toFixed(2)+' MB');}
}
requireFile('assets/documents/kamel-alrashedy-cv.pdf');
const app=fs.readFileSync(path.join(root,'app.js'),'utf8'),translations={};vm.runInNewContext(app.slice(0,app.indexOf("let language="))+'; result.translations=translations;',{result:translations});
const en=Object.keys(translations.translations.en),ar=Object.keys(translations.translations.ar);if(en.length!==ar.length||en.some(k=>!ar.includes(k))){console.error('Translation keys differ');failures++;}
console.log(`${projects.length} projects; ${en.length} translation keys per language; ${failures} errors.`);process.exitCode=failures?1:0;
