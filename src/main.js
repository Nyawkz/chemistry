import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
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

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.target.set(0, 1.55, 0);
controls.minDistance = 5;
controls.maxDistance = 12;
controls.maxPolarAngle = Math.PI * 0.48;
controls.minPolarAngle = Math.PI * 0.18;

scene.add(new THREE.HemisphereLight(0xffffff, 0xdce3e7, 2.0));
const key = new THREE.DirectionalLight(0xffffff, 3.0); key.position.set(4, 7, 5); scene.add(key);
const rimLight = new THREE.PointLight(0x54bfff, 26, 10); rimLight.position.set(-3, 3.2, -2); scene.add(rimLight);
const warmLight = new THREE.PointLight(0xffa45f, 10, 5); warmLight.position.set(0, 1.05, 0); scene.add(warmLight);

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

// Burner foot and stem
const burnerGroup = new THREE.Group();
lab.add(burnerGroup);
burnerGroup.scale.setScalar(.84);
const foot = new THREE.Mesh(new THREE.CylinderGeometry(.72,.82,.22,48), darkMetal); foot.position.y=.34; burnerGroup.add(foot);
const footRing = new THREE.Mesh(new THREE.TorusGeometry(.68,.025,10,48), mat('#718392',.8,.22)); footRing.rotation.x=Math.PI/2; footRing.position.y=.46; burnerGroup.add(footRing);
const stem = new THREE.Mesh(new THREE.CylinderGeometry(.13,.2,.72,32), metal); stem.position.y=.82; burnerGroup.add(stem);
const collar = new THREE.Mesh(new THREE.CylinderGeometry(.27,.27,.12,32), darkMetal); collar.position.y=1.16; burnerGroup.add(collar);
const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(.12,.17,.12,32), metal); nozzle.position.y=1.26; burnerGroup.add(nozzle);
const burnerTop = new THREE.Mesh(new THREE.TorusGeometry(.13,.025,10,32), mat('#a6b8c5',.8,.2)); burnerTop.rotation.x=Math.PI/2; burnerTop.position.y=1.32; burnerGroup.add(burnerTop);

// Burner gas hose
const hoseCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(.13,.43,.12),new THREE.Vector3(.85,.42,.3),new THREE.Vector3(1.05,.25,.8),new THREE.Vector3(.8,.19,1.05)]);
const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve,40,.045,10,false), mat('#263b4b',.25,.42)); burnerGroup.add(hose);

// Glass beaker: lathed wall profile
const profile = [new THREE.Vector2(.03,0),new THREE.Vector2(.72,0),new THREE.Vector2(.76,.08),new THREE.Vector2(.76,1.55),new THREE.Vector2(.73,1.62),new THREE.Vector2(.72,1.68),new THREE.Vector2(.69,1.68),new THREE.Vector2(.68,1.58),new THREE.Vector2(.68,.13),new THREE.Vector2(.04,.13)];
const vessel = new THREE.Mesh(new THREE.LatheGeometry(profile,96), glass); vessel.position.y=1.35; lab.add(vessel);
const rim = new THREE.Mesh(new THREE.TorusGeometry(.73,.035,12,96), glassEdge); rim.rotation.x=Math.PI/2; rim.position.y=3.03; lab.add(rim);
const baseGlass = new THREE.Mesh(new THREE.CylinderGeometry(.72,.72,.045,64), glassEdge); baseGlass.position.y=1.39; lab.add(baseGlass);
// Measurement marks on front
for(let i=1;i<=5;i++){
  const y=1.35+i*.25;
  const tick = new THREE.Mesh(new THREE.BoxGeometry(i%2? .18:.11,.012,.018), glassEdge);
  tick.position.set(-.56,y,.49); lab.add(tick);
}

// Liquid volume
const liquidMat = new THREE.MeshPhysicalMaterial({color:'#3c9cba',roughness:.13,metalness:.02,transmission:.22,transparent:true,opacity:.78,clearcoat:.8});
const liquid = new THREE.Mesh(new THREE.CylinderGeometry(.665,.665,.56,64,1,false), liquidMat);
liquid.position.set(0,1.69,0); lab.add(liquid);
const liquidTop = new THREE.Mesh(new THREE.CircleGeometry(.663,64), new THREE.MeshPhysicalMaterial({color:'#6bc5d9',transparent:true,opacity:.56,roughness:.12}));
liquidTop.rotation.x=-Math.PI/2; liquidTop.position.y=1.975; lab.add(liquidTop);

// Flame
const flameMat = new THREE.MeshBasicMaterial({color:'#ff9b42',transparent:true,opacity:.82,blending:THREE.AdditiveBlending,depthWrite:false});
const flame = new THREE.Mesh(new THREE.ConeGeometry(.22,.62,32,1,true), flameMat); flame.position.y=1.48; burnerGroup.add(flame);
const flameCore = new THREE.Mesh(new THREE.ConeGeometry(.105,.4,24,1,true), new THREE.MeshBasicMaterial({color:'#fff1bd',transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false})); flameCore.position.y=1.48; burnerGroup.add(flameCore);

// Electric leads and electrodes (hidden until enabled)
const electricGroup = new THREE.Group(); lab.add(electricGroup);
const cableMat = mat('#263c4b',.25,.35);
function tube(points,r,material){return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),48,r,10,false),material);}
const cable1=tube([new THREE.Vector3(-2,.28,1.1),new THREE.Vector3(-1.5,.4,1.2),new THREE.Vector3(-1.1,1.1,.85),new THREE.Vector3(-.48,2.1,.35)],.045,cableMat);
const cable2=tube([new THREE.Vector3(2,.28,1.1),new THREE.Vector3(1.5,.4,1.2),new THREE.Vector3(1.1,1.15,.85),new THREE.Vector3(.48,2.1,.35)],.045,cableMat);
electricGroup.add(cable1,cable2);
const electrodeMat=mat('#aebdca',.9,.18);
for(const x of [-.48,.48]){
  const rod=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.9,16),electrodeMat);
  rod.position.set(x,2.25,.35); electricGroup.add(rod);
  const tip=new THREE.Mesh(new THREE.SphereGeometry(.055,16,12),mat('#d7efff',.75,.15,{emissive:'#27516b',emissiveIntensity:.35}));
  tip.position.set(x,1.8,.35); electricGroup.add(tip);
}
const arcMat=new THREE.MeshBasicMaterial({color:'#8ce8ff',transparent:true,opacity:0,blending:THREE.AdditiveBlending});
const arc = new THREE.Mesh(new THREE.TorusGeometry(.25,.012,8,48),arcMat); arc.position.set(0,2.05,.35); arc.rotation.x=Math.PI/2; electricGroup.add(arc);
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
// Water stays visually clear: temperature changes its physical state, not its colour.
const bubbleMaterial = new THREE.MeshPhysicalMaterial({
  color: '#eafaff',
  roughness: .08,
  metalness: 0,
  transmission: .72,
  transparent: true,
  opacity: .72
});
const bubbles = [];
for (let i = 0; i < 28; i++) {
  const radius = .018 + Math.random() * .025;
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 10), bubbleMaterial);
  bubble.userData = {
    radius,
    phase: Math.random(),
    speed: .35 + Math.random() * .8,
    x: (Math.random() - .5) * .9,
    z: (Math.random() - .5) * .9
  };
  bubble.visible = false;
  lab.add(bubble);
  bubbles.push(bubble);
}
function updateTemperature(){
  temperature=Number(tempInput.value);
  const heat=clamp((temperature+100)/1300,0,1);
  flame.scale.setScalar(.45+heat*1.35);
  flame.material.opacity=.18+heat*.78;
  flameCore.material.opacity=.12+heat*.82;
  // Heating changes the flame and boiling activity, never the colour of pure water.
  warmLight.intensity=2+heat*10;
  const boiling = clamp((temperature - 96) / 8, 0, 1);
  bubbles.forEach((bubble, i) => {
    bubble.visible = boiling > 0 && i < Math.round(boiling * bubbles.length);
  });
  liquidMat.color.set('#b9e5f1');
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
  controls.update();
  flame.rotation.y=Math.sin(t*7)*.12;flame.scale.x=1+Math.sin(t*11)*.08;flame.scale.z=1+Math.cos(t*9)*.07;
  flameCore.scale.y=.9+Math.sin(t*13)*.12;
  liquidTop.position.y=1.975+Math.sin(t*1.8)*.008;
  liquid.rotation.y=Math.sin(t*.5)*.018;
  const boiling = clamp((temperature - 96) / 8, 0, 1);
  bubbles.forEach((bubble) => {
    if (!bubble.visible) return;
    const data = bubble.userData;
    const travel = (t * data.speed + data.phase) % 1;
    bubble.position.set(
      data.x * (1 - travel * .25),
      1.43 + travel * .5,
      data.z * (1 - travel * .25)
    );
  });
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
