import * as THREE from 'three';
import './style.css';

const mount = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#ffffff');
scene.fog = new THREE.Fog('#ffffff', 11, 24);

const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
camera.position.set(5.2, 4.0, 7.6);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
mount.appendChild(renderer.domElement);

camera.lookAt(0,1.25,0);

scene.add(new THREE.HemisphereLight(0xffffff, 0xdce3e7, 2.0));
const key = new THREE.DirectionalLight(0xffffff, 3.0); key.position.set(4, 7, 5); scene.add(key);
const rimLight = new THREE.PointLight(0x54bfff, 26, 10); rimLight.position.set(-3, 3.2, -2); scene.add(rimLight);
const warmLight = new THREE.PointLight(0xffffff, 3, 5); warmLight.position.set(0, .72, 0); scene.add(warmLight);

const mat = (color, metalness=0, roughness=.5, extra={}) => new THREE.MeshStandardMaterial({color, metalness, roughness, ...extra});
const glass = new THREE.MeshPhysicalMaterial({color:0xc9e7f7, metalness:0, roughness:.08, transmission:.94, thickness:.16, ior:1.47, transparent:true, opacity:.28, side:THREE.DoubleSide});
const glassEdge = new THREE.MeshStandardMaterial({color:0xb8e6ff, metalness:.18, roughness:.16, transparent:true, opacity:.56});
const metal = mat('#596775', .82, .28);
const darkMetal = mat('#17232d', .78, .34);
const ceramic = mat('#202c37', .42, .3);
const groundMat = mat('#ffffff', .08, .86);

const floor = new THREE.Mesh(new THREE.CircleGeometry(12, 80), groundMat);
floor.rotation.x = -Math.PI/2; floor.position.y = -.045; scene.add(floor);
const grid = new THREE.GridHelper(18, 36, 0xe7ecef, 0xf2f4f5); grid.position.y = -.035; scene.add(grid);

const lab = new THREE.Group(); scene.add(lab);
// Work surface
const table = new THREE.Mesh(new THREE.CylinderGeometry(3.35,3.35,.18,96), mat('#f4f6f7',.18,.48));
table.position.y=.12; lab.add(table);
const tableEdge = new THREE.Mesh(new THREE.TorusGeometry(3.31,.035,10,96), mat('#cbd4d9',.72,.24));
tableEdge.rotation.x=Math.PI/2; tableEdge.position.y=.22; lab.add(tableEdge);

// Compact laboratory hotplate: low housing, ceramic top and heating ring.
const burnerGroup = new THREE.Group();
lab.add(burnerGroup);
const hotplateBody = new THREE.Mesh(
  new THREE.CylinderGeometry(.76,.72,.34,64),
  mat('#26313b',.62,.3)
);
hotplateBody.position.y=.47;
burnerGroup.add(hotplateBody);
const hotplateLowerSeam = new THREE.Mesh(
  new THREE.TorusGeometry(.715,.018,8,64),
  mat('#667582',.72,.24)
);
hotplateLowerSeam.rotation.x=Math.PI/2;
hotplateLowerSeam.position.y=.34;
burnerGroup.add(hotplateLowerSeam);
const ceramicTop = new THREE.Mesh(
  new THREE.CylinderGeometry(.68,.68,.055,64),
  mat('#202a32',.18,.24)
);
ceramicTop.position.y=.667;
burnerGroup.add(ceramicTop);
const heatingRingMat = new THREE.MeshStandardMaterial({
  color:'#65717a', metalness:.35, roughness:.3,
  emissive:'#ff8a36', emissiveIntensity:0
});
const heatingRing = new THREE.Mesh(
  new THREE.TorusGeometry(.43,.035,12,64),
  heatingRingMat
);
heatingRing.rotation.x=Math.PI/2;
heatingRing.position.y=.702;
burnerGroup.add(heatingRing);
const hotplateStatus = new THREE.Mesh(
  new THREE.CircleGeometry(.035,24),
  new THREE.MeshBasicMaterial({color:'#aab5bc'})
);
hotplateStatus.position.set(.56,.66,.28);
hotplateStatus.rotation.x=-Math.PI/2;
burnerGroup.add(hotplateStatus);

// Glass beaker: lathed wall profile
const profile = [new THREE.Vector2(.03,0),new THREE.Vector2(.72,0),new THREE.Vector2(.76,.08),new THREE.Vector2(.76,1.55),new THREE.Vector2(.73,1.62),new THREE.Vector2(.72,1.68),new THREE.Vector2(.69,1.68),new THREE.Vector2(.68,1.58),new THREE.Vector2(.68,.13),new THREE.Vector2(.04,.13)];
const vessel = new THREE.Mesh(new THREE.LatheGeometry(profile,96), glass); vessel.position.y=.80; lab.add(vessel);
const rim = new THREE.Mesh(new THREE.TorusGeometry(.73,.035,12,96), glassEdge); rim.rotation.x=Math.PI/2; rim.position.y=2.48; lab.add(rim);
const baseGlass = new THREE.Mesh(new THREE.CylinderGeometry(.72,.72,.045,64), glassEdge); baseGlass.position.y=.84; lab.add(baseGlass);
// Measurement marks on front
for(let i=1;i<=5;i++){
  const y=.80+i*.25;
  const tick = new THREE.Mesh(new THREE.BoxGeometry(i%2? .18:.11,.012,.018), glassEdge);
  tick.position.set(-.56,y,.49); lab.add(tick);
}

// Liquid volume
const liquidMat = new THREE.MeshStandardMaterial({color:'#9bdcf0',roughness:.16,metalness:.02,transparent:true,opacity:.72,depthWrite:false});
const liquid = new THREE.Mesh(new THREE.CylinderGeometry(.50,.50,1,64,12,false), liquidMat);
liquid.position.set(0,.93,0); liquid.scale.y=.001; lab.add(liquid);
const liquidTopGeometry = new THREE.CircleGeometry(.50,64);
const liquidTop = new THREE.Mesh(liquidTopGeometry,new THREE.MeshStandardMaterial({color:'#a9e3f1',roughness:.19,metalness:.02,transparent:true,opacity:.78,side:THREE.DoubleSide}));
liquidTop.rotation.x=-Math.PI/2; liquidTop.position.y=.94; liquidTop.scale.setScalar(.001); lab.add(liquidTop);


// Electric leads and electrodes (hidden until enabled)
const electricGroup = new THREE.Group(); lab.add(electricGroup);
const cableMat = mat('#263c4b',.25,.35);
function tube(points,r,material){return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),48,r,10,false),material);}
const cable1=tube([new THREE.Vector3(-2,.28,1.1),new THREE.Vector3(-1.5,.4,1.2),new THREE.Vector3(-1.1,.85,.85),new THREE.Vector3(-.48,1.55,.35)],.045,cableMat);
const cable2=tube([new THREE.Vector3(2,.28,1.1),new THREE.Vector3(1.5,.4,1.2),new THREE.Vector3(1.1,.9,.85),new THREE.Vector3(.48,1.55,.35)],.045,cableMat);
electricGroup.add(cable1,cable2);
const electrodeMat=mat('#aebdca',.9,.18);
for(const x of [-.48,.48]){
  const rod=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.9,16),electrodeMat);
  rod.position.set(x,1.70,.35); electricGroup.add(rod);
  const tip=new THREE.Mesh(new THREE.SphereGeometry(.055,16,12),mat('#d7efff',.75,.15,{emissive:'#27516b',emissiveIntensity:.35}));
  tip.position.set(x,1.25,.35); electricGroup.add(tip);
}
const arcMat=new THREE.MeshBasicMaterial({color:'#8ce8ff',transparent:true,opacity:0,blending:THREE.AdditiveBlending});
const arc = new THREE.Mesh(new THREE.TorusGeometry(.25,.012,8,48),arcMat); arc.position.set(0,1.50,.35); arc.rotation.x=Math.PI/2; electricGroup.add(arc);
electricGroup.visible=false;

// Subtle floating dust
const dustGeo=new THREE.BufferGeometry(); const dustCount=90; const dustPos=new Float32Array(dustCount*3);
for(let i=0;i<dustCount;i++){dustPos[i*3]=(Math.random()-.5)*7;dustPos[i*3+1]=Math.random()*4;dustPos[i*3+2]=(Math.random()-.5)*5;}
dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));
const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0x7ca9c8,size:.018,transparent:true,opacity:.38})); scene.add(dust);

let temperature=20, voltage=0, electricity=false;
const tempInput=document.querySelector('#temperature');
const voltageInput=document.querySelector('#voltage');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Particle-based material layer: fluid particles use pressure, viscosity, gravity and thermal buoyancy.
const materialCatalog = [
 {id:'H2O',number:1,name:'Вода',kind:'liquid',color:'#9bdcf0',density:1,boil:100,freeze:0},
 {id:'Hg',number:80,name:'Ртуть',kind:'liquid',color:'#aab5bf',density:13.5,boil:357,freeze:-39},
 {id:'S',number:16,name:'Сера',kind:'loose',color:'#e6c52d',density:2.07,melt:115},
 {id:'Fe',number:26,name:'Железо',kind:'solid',color:'#687681',density:7.87,melt:1538}
];
let selectedMaterial=null, fillAmount=0, simParticles=[], particleMesh=null, rock=null, granularMesh=null, pourClock=0, rockVelocity=0, rockLanded=false, surfacePositions=null;
const particleGeometry=new THREE.SphereGeometry(1,12,10);
const fillInput=document.querySelector('#fillAmount');
const materialDrawer=document.querySelector('#materialDrawer');
const materialGrid=document.querySelector('#materialGrid');
const searchInput=document.querySelector('#materialSearch');
const kindFilter=document.querySelector('#kindFilter');
const orderFilter=document.querySelector('#orderFilter');
const fillControl=document.querySelector('#fillControl');
const materialName=document.querySelector('#materialName');
const resetButton=document.querySelector('#clearVessel');
const chooseButton=document.querySelector('#openMaterials');
const pitcher=new THREE.Group(); lab.add(pitcher); pitcher.position.set(1.48,.78,.05); pitcher.visible=false;
const pitcherBody=new THREE.Mesh(new THREE.CylinderGeometry(.25,.29,.72,40,1,true),new THREE.MeshPhysicalMaterial({color:0xb8dce8,transparent:true,opacity:.36,roughness:.12,transmission:.65,side:THREE.DoubleSide}));
pitcherBody.position.y=.43; pitcher.add(pitcherBody);
const pitcherBottom=new THREE.Mesh(new THREE.CircleGeometry(.27,40),mat('#a9c8d3',.15,.22,{transparent:true,opacity:.65}));pitcherBottom.rotation.x=-Math.PI/2;pitcherBottom.position.y=.08;pitcher.add(pitcherBottom);
const spout=new THREE.Mesh(new THREE.CylinderGeometry(.07,.12,.34,24),new THREE.MeshPhysicalMaterial({color:0xb8dce8,transparent:true,opacity:.42,transmission:.5}));spout.rotation.z=-Math.PI/2;spout.position.set(-.27,.68,0);pitcher.add(spout);
const pitcherHandle=new THREE.Mesh(new THREE.TorusGeometry(.24,.035,10,36,Math.PI*1.35),mat('#a9c8d3',.3,.25));pitcherHandle.position.set(.27,.46,0);pitcherHandle.rotation.z=Math.PI/2;pitcher.add(pitcherHandle);
let pitcherContent=null;
function disposeMaterialObjects(){
 if(particleMesh){lab.remove(particleMesh);particleMesh=null;}
 if(granularMesh){lab.remove(granularMesh);granularMesh=null;}
 if(rock){lab.remove(rock);rock=null;}
 simParticles=[];
}
function particleMaterial(m){return new THREE.MeshStandardMaterial({color:m.color,roughness:m.id==='Hg'?.16:.38,metalness:m.id==='Hg'?.92:m.id==='Fe'?.82:.02});}
function effectiveKind(m){if((m.id==='S'||m.id==='Fe')&&temperature>=m.melt)return 'liquid';return m.kind;}
let lastPhase='';
function rebuildParticles(){
 disposeMaterialObjects();
 if(!selectedMaterial)return;
 const m=selectedMaterial,kind=effectiveKind(m);
 const max=Math.round(fillAmount*(m.kind==='liquid'?3.2:2.4));
 if(kind==='solid')return;
 if(kind==='loose'){
   const geo=new THREE.DodecahedronGeometry(.035,0);
   granularMesh=new THREE.InstancedMesh(geo,particleMaterial(m),Math.max(1,max));
   granularMesh.count=max; granularMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);lab.add(granularMesh);
   for(let i=0;i<max;i++){const x=.58+Math.random()*.08,z=(Math.random()-.5)*.28,y=1.55+Math.random()*.18;simParticles.push({p:new THREE.Vector3(x,y,z),v:new THREE.Vector3(-.38-Math.random()*.25,-.2-Math.random()*.25,(Math.random()-.5)*.08),r:.035});}
 }else{
   const radius=m.id==='Hg'?.026:.025;
   particleMesh=new THREE.InstancedMesh(particleGeometry,particleMaterial(m),Math.max(1,max));
   particleMesh.count=max;particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);lab.add(particleMesh);
   for(let i=0;i<max;i++){const x=.57+Math.random()*.08,z=(Math.random()-.5)*.24,y=1.55+Math.random()*.18;simParticles.push({p:new THREE.Vector3(x,y,z),v:new THREE.Vector3(-.42-Math.random()*.24,-.25-Math.random()*.25,(Math.random()-.5)*.08),r:radius});}
 }
}
function selectMaterial(m){
 selectedMaterial=m;fillAmount=0;fillInput.value='0';materialName.textContent=m.name+' · '+m.id;
 materialDrawer.classList.remove('open');materialDrawer.setAttribute('aria-hidden','true');
 fillControl.classList.add('visible');pitcher.visible=m.kind!=='solid';
 if(pitcherContent){pitcher.remove(pitcherContent);pitcherContent=null;}
 if(m.kind!=='solid'){
  pitcherContent=new THREE.Mesh(new THREE.CylinderGeometry(.2,.22,.28,32),particleMaterial(m));pitcherContent.position.y=.32;pitcher.add(pitcherContent);
 }
 rebuildParticles();lastPhase=effectiveKind(m)+':normal';if(m.kind==='solid')createRock();updateTemperature();
}
function renderMaterialList(){
 const q=searchInput.value.trim().toLowerCase();
 let items=materialCatalog.filter(m=>(!q||(m.name+' '+m.id+' '+m.number).toLowerCase().includes(q))&&
 (kindFilter.value==='all'||(kindFilter.value==='loose'&&m.kind==='loose')||(kindFilter.value==='liquid'&&m.kind==='liquid')||(kindFilter.value==='solid'&&m.kind==='solid')));
 if(orderFilter.value==='za')items.sort((a,b)=>b.name.localeCompare(a.name,'ru'));else items.sort((a,b)=>a.name.localeCompare(b.name,'ru'));
 materialGrid.innerHTML=items.map(m=>'<button class="element-card '+m.kind+'" data-id="'+m.id+'" type="button"><span class="element-number">'+m.number+'</span><strong>'+m.id+'</strong><span class="element-name">'+m.name+'</span></button>').join('');
 materialGrid.querySelectorAll('.element-card').forEach(el=>el.addEventListener('click',()=>selectMaterial(materialCatalog.find(m=>m.id===el.dataset.id))));
}
chooseButton.addEventListener('click',()=>{materialDrawer.classList.add('open');materialDrawer.setAttribute('aria-hidden','false');searchInput.focus();});
document.querySelector('#closeMaterials').addEventListener('click',()=>{materialDrawer.classList.remove('open');materialDrawer.setAttribute('aria-hidden','true');});
searchInput.addEventListener('input',renderMaterialList);kindFilter.addEventListener('change',renderMaterialList);orderFilter.addEventListener('change',renderMaterialList);
fillInput.addEventListener('input',()=>{fillAmount=Number(fillInput.value);rebuildParticles();});
resetButton.addEventListener('click',()=>{selectedMaterial=null;fillAmount=0;fillInput.value='0';fillControl.classList.remove('visible');pitcher.visible=false;disposeMaterialObjects();liquid.scale.y=.001;liquidTop.scale.setScalar(.001);liquid.position.y=.92;});
renderMaterialList();
function updateParticleInstances(){
 if(!selectedMaterial)return;
 const m=selectedMaterial,kind=effectiveKind(m),phase=kind+':'+(m.id==='Hg'&&temperature<=m.freeze?'frozen':'normal');
 if(phase!==lastPhase){lastPhase=phase;rebuildParticles();if(kind==='solid'){createRock();return;}}
 if(kind==='solid'||!simParticles.length)return;
 const boil=kind==='liquid'&&m.boil?clamp((temperature-m.boil+18)/18,0,1):0;
 const cold=(m.id==='Hg'&&temperature<=m.freeze)||(m.id==='H2O'&&temperature<=0);
 const dummy=new THREE.Object3D();
 const dt=Math.min(clock.getDelta?0.016:0.016,.025);
 // Pairwise pressure/viscosity solve. Short-range repulsion approximates incompressibility.
 for(let i=0;i<simParticles.length;i++){
  const a=simParticles[i],p=a.p,v=a.v;
  if(kind==='liquid'&&!cold){
   v.y+=(-1.6+boil*7.5)*dt;
   if(boil>0){v.x+=(Math.sin(p.y*8+performance.now()*.004)*boil)*dt*1.8;v.z+=(Math.cos(p.x*7+performance.now()*.003)*boil)*dt*1.8;}
   for(let j=i+1;j<simParticles.length;j++){
    const b=simParticles[j],dx=b.p.x-p.x,dy=b.p.y-p.y,dz=b.p.z-p.z,d2=dx*dx+dy*dy+dz*dz;
    const min=a.r+b.r,limit=min*1.12;
    if(d2>0.00001&&d2<limit*limit){const d=Math.sqrt(d2),force=(limit-d)*13*dt, nx=dx/d,ny=dy/d,nz=dz/d;v.x-=nx*force;v.y-=ny*force;v.z-=nz*force;b.v.x+=nx*force;b.v.y+=ny*force;b.v.z+=nz*force;const visc=.018*dt;v.x+=(b.v.x-v.x)*visc;v.y+=(b.v.y-v.y)*visc;v.z+=(b.v.z-v.z)*visc;}
   }
  }else if(m.kind==='loose'){v.y-=5.5*dt;}
  else if(cold){v.y-=1.5*dt;v.x*=.88;v.z*=.88;}
  p.addScaledVector(v,dt);
  const radial=Math.hypot(p.x,p.z),wall=.61-a.r;
  if(radial>wall){const k=wall/radial;p.x*=k;p.z*=k;v.x*=-.28;v.z*=-.28;}
  if(p.y<.92+a.r){p.y=.92+a.r;v.y=Math.max(0,v.y)*.1;v.x*=.97;v.z*=.97;}
  if(p.y>2.31-a.r){p.y=2.31-a.r;v.y=Math.min(0,v.y)*.25;}
  if(kind==='loose'){v.x*=.985;v.z*=.985;}else{v.x*=.994;v.y*=.994;v.z*=.994;}
  dummy.position.copy(p);dummy.scale.setScalar(1);dummy.updateMatrix();
  (kind==='loose'?granularMesh:particleMesh).setMatrixAt(i,dummy.matrix);
 }
 if(particleMesh)particleMesh.instanceMatrix.needsUpdate=true;
 if(granularMesh)granularMesh.instanceMatrix.needsUpdate=true;
 const fillHeight=.94+Math.min(1.05,fillAmount/100*1.05);
 liquid.visible=kind==='liquid';liquidTop.visible=kind==='liquid';
 if(kind==='liquid'){liquid.scale.y=Math.max(.001,fillAmount/100*1.05);liquid.position.y=.94+liquid.scale.y*.5;liquidTop.scale.setScalar(Math.max(.001,fillAmount/100));liquidTop.position.y=fillHeight;}
 else{liquid.scale.y=.001;liquidTop.scale.setScalar(.001);}
}
function createRock(drop=true){
 if(!selectedMaterial||effectiveKind(selectedMaterial)!=='solid')return;
 if(rock){lab.remove(rock);rock.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});rock=null;}
 rock=new THREE.Group();const m=selectedMaterial;
 const stoneMat=new THREE.MeshStandardMaterial({color:m.color,metalness:.72,roughness:.32,flatShading:true});
 const size=.12+fillAmount/100*.34;
 const blocks=[[-.34,0,0,.72,.48,.62],[.25,.04,.03,.48,.58,.52],[0,.30,-.02,.52,.34,.55],[-.12,-.27,.04,.48,.34,.48],[.30,-.23,-.08,.32,.38,.42]];
 blocks.forEach(([x,y,z,w,h,d],i)=>{const g=new THREE.BoxGeometry(w*size*2.2,h*size*2.2,d*size*2.2,1,1,1);const mesh=new THREE.Mesh(g,stoneMat.clone());mesh.material.color.offsetHSL(0,0,(i-2)*.018);mesh.rotation.set(i*.19,i*.31,i*.13);mesh.position.set(x*size*2,y*size*2,z*size*2);rock.add(mesh);});
 rock.scale.setScalar(1);rock.position.set(0,drop?2.72:2.72,0);rockVelocity=0;rockLanded=!drop;lab.add(rock);
}
fillInput.addEventListener('input',()=>{if(selectedMaterial&&effectiveKind(selectedMaterial)==='solid')createRock(false);else if(selectedMaterial)rebuildParticles();});
fillInput.addEventListener('change',()=>{if(selectedMaterial&&effectiveKind(selectedMaterial)==='solid')createRock(true);});
function updateTemperature(){
  temperature=Number(tempInput.value);
  const heat=clamp((temperature+100)/1800,0,1);
  // The hotplate ring warms up; the water itself remains clear.
  heatingRingMat.emissiveIntensity=.015+heat*.42;
  hotplateStatus.material.color.set(temperature>40?'#ff9b48':'#aab5bc');
  warmLight.intensity=2+heat*2;
  if(selectedMaterial?.kind==='liquid'&&selectedMaterial.id==='H2O'&&temperature>=100){liquidMat.color.set('#b9e5f1');}
  liquidMat.color.set(selectedMaterial?.color||'#b9e5f1');
  liquidMat.emissive.set('#000000');
  liquidMat.emissiveIntensity = 0;
  liquidTop.material.color.set('#d9f5fb');
}
function updateVoltage(){
  voltage=Number(voltageInput.value);
  arc.material.opacity=electricity?clamp(voltage/240,0,1)*.92:0;
  arc.scale.setScalar(.5+voltage/240*1.8);
  rimLight.intensity= voltage>0? 26+voltage*.12:26;
}
tempInput.addEventListener('input',updateTemperature);
voltageInput.addEventListener('input',updateVoltage);
const toggle=document.querySelector('#toggleElectricity');
toggle.addEventListener('click',()=>{
  electricity=!electricity;
  electricGroup.visible=electricity;
  document.querySelector('.controls').classList.toggle('electricity-on',electricity);
  toggle.classList.toggle('enabled',electricity);
  toggle.title=electricity?'Отключить электричество':'Добавить электричество';
  toggle.setAttribute('aria-label',toggle.title);
  voltageInput.value=electricity?0:voltageInput.value;
  updateVoltage();
});

function resize(){
  const w=mount.clientWidth,h=mount.clientHeight;
  camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
}
new ResizeObserver(resize).observe(mount);resize();updateTemperature();
const clock=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);const t=clock.getElapsedTime();
  if(selectedMaterial&&effectiveKind(selectedMaterial)==='liquid'&&fillAmount>0){const heat=selectedMaterial.boil?clamp((temperature-selectedMaterial.boil+18)/18,0,1):0;liquidTop.position.y=.94+Math.min(1.05,fillAmount/100*1.05)+Math.sin(t*(2+heat*13))*(.002+heat*.025);liquidTop.rotation.z=Math.sin(t*2.2)*(.002+heat*.018);}
  if(selectedMaterial&&effectiveKind(selectedMaterial)==='solid'&&rock){if(!rockLanded){rockVelocity-=9.8*.016;rock.position.y+=rockVelocity*.016;if(rock.position.y<=1.28){rock.position.y=1.28;rockVelocity=0;rockLanded=true;}}rock.rotation.set(.3,.2,.1);}
  if(selectedMaterial)updateParticleInstances();
  if(selectedMaterial&&effectiveKind(selectedMaterial)!=='solid'){const tilt=Number(fillInput.value)/100;pitcher.rotation.z=-tilt*.85;}
  dust.rotation.y=t*.012;
  if(electricity && voltage>0){arc.rotation.z=t*2.5;arc.scale.y=.8+Math.sin(t*18)*.12;}
  renderer.render(scene,camera);
}
animate();

// PWA: activate updated worker immediately and reload once it takes control.
if ('serviceWorker' in navigator) {
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return;
    reloading = true;
    window.location.reload();
  });
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' });
      await registration.update();
    } catch (error) {
      console.error('Service worker registration failed:', error);
    }
  });
}
