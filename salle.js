// La pièce, les bureaux, la caméra et les clics. Mobilier : decor.js ; personnages : personnage.js ; chargement : demarrage.js
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xdfe3e6);
const camera=new THREE.PerspectiveCamera(50,1,.1,100);
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
scene.add(new THREE.HemisphereLight(0xffffff,0xb59f86,.66));
const sun=new THREE.DirectionalLight(0xfff1dc,.45);sun.position.set(3,9,4);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7});sun.shadow.bias=-.0005;scene.add(sun);

const mat=(color,extra)=>new THREE.MeshLambertMaterial(Object.assign({color},extra));
const black=mat(0x1b1b1d),dark=mat(0x2b2b2e),silver=mat(0xc9ccd1),white=mat(0xf4f4f4);
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t}
const grain=(base,line)=>{const t=tex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);g.strokeStyle=line;for(let i=0;i<90;i++){const y=(i*53)%256;g.globalAlpha=.12+(i%5)*.05;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(80,y+3,170,y-3,256,y);g.stroke()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const wood=mat(0xffffff,{map:grain('#dccdb6','#a88f6e')}),woodPanel=mat(0xffffff,{map:grain('#cdbda5','#9c8466')});

function add(parent,geo,m,x,y,z,ry){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry||0;o.castShadow=o.receiveShadow=true;parent.add(o);return o}
const box=(p,w,h,d,m,x,y,z,ry)=>add(p,new THREE.BoxGeometry(w,h,d),m,x,y,z,ry);
const cyl=(p,r1,r2,h,m,x,y,z)=>add(p,new THREE.CylinderGeometry(r1,r2,h,20),m,x,y,z);

// Salle
const floorTex=tex(512,512,(g)=>{g.fillStyle='#cbb294';g.fillRect(0,0,512,512);const cols=['#d5bd9e','#c7ac8a','#dcc6a8','#cfb493'];for(let col=0;col<8;col++)for(let i=-3;i<20;i++){g.save();g.translate(col*64,i*32);g.transform(1,col%2?-1:1,0,1,0,col%2?64:0);g.fillStyle=cols[(i*3+col+40)%4];g.fillRect(0,0,63,31);g.restore()}});
floorTex.wrapS=floorTex.wrapT=THREE.RepeatWrapping;floorTex.repeat.set(3,3);
const floor=add(scene,new THREE.PlaneGeometry(9,9),mat(0xffffff,{map:floorTex}),0,0,0);floor.rotation.x=-Math.PI/2;floor.castShadow=false;
function wall(i){const g=new THREE.Group();g.rotation.y=i*Math.PI/2;scene.add(g);
  const w=add(g,new THREE.PlaneGeometry(9,3),mat(0xf2eee8,{emissive:0x464a4e}),0,1.5,-4.5);w.castShadow=false;
  const s=add(g,new THREE.PlaneGeometry(9,.1),mat(0x8a7a68),0,.05,-4.49);s.castShadow=false;
  return g}
const walls=[0,1,2,3].map(wall);
// Tableaux cliquables : une zone invisible, un peu plus large que le cadre, et de quoi afficher l'image en grand
const tableaux=[];
function cliquable(g,x,y,w,h,infos){const z=add(g,new THREE.PlaneGeometry(w,h),black,x,y,-4.45);z.visible=z.castShadow=false;tableaux.push(Object.assign({mur:walls.indexOf(g),x,zone:z},infos))}
function art(g,x,a,b){const peindre=e=>tex(256*e,320*e,c=>{c.scale(e,e);c.fillStyle='#f7f3ec';c.fillRect(0,0,256,320);c.fillStyle=a;c.beginPath();c.moveTo(20,300);c.lineTo(20,90);c.lineTo(200,300);c.fill();c.fillStyle=b;c.beginPath();c.arc(160,110,70,0,7);c.fill()}),t=peindre(1);cliquable(g,x,1.9,1,1.2,{titre:'Composition',grand:()=>peindre(4).image.toDataURL()});
  add(g,new THREE.PlaneGeometry(.86,1.06),black,x,1.9,-4.48).castShadow=false;add(g,new THREE.PlaneGeometry(.8,1),new THREE.MeshBasicMaterial({map:t}),x,1.9,-4.47).castShadow=false}
// Cadres photos : cadre noir, passe-partout blanc et paysage. Pour mettre une vraie photo, remplacez la texture de paysage(n).
const lieux=[ // ciel haut, ciel bas, astre, plans du lointain au proche, [motif]
  ['#f08a5d','#ffd9a0','#fff3cf',['#c9826b','#7d5a72','#3a3a55'],'mer'],['#6fb3e0','#dff0f7','#ffffff',['#9fb8c9','#6f8f8a','#3f6b4f'],'neige'],['#58b6d8','#d8f3f2','#fff8dc',['#5fb0a0','#3a8f86','#e8d2a0'],'palmier'],
  ['#1b2a4a','#5a5f8c','#f5efdc',['#4a4f7a','#2c3560','#141c36'],'etoiles'],['#9ed0ee','#f3f7ee','#fffbe6',['#a9c98c','#6fa35a','#3f7440'],'arbre'],['#f7c78b','#fdebd0','#fff7e0',['#e2a566','#c9803f','#9a5a2b'],'dunes'],
  ['#7fc4ea','#e9f6fb','#ffffff',['#7ea9c4','#4c7f9c','#2d5d74'],'voile'],['#e58fa0','#ffe0c9','#fff2dc',['#b87a94','#7b557f','#43375c'],'neige'],['#8bd0c8','#eef8ee','#fffbe6',['#8fbf9a','#4f8f6a','#2b5f4a'],'arbre'],
  ['#f4a261','#ffe3b8','#fff6dc',['#d98c5f','#8a5a5a','#2f2f45'],'palmier'],['#4a7fb5','#cfe3f2','#ffffff',['#8aa9c4','#5a7f9f','#2f4f6f'],'neige'],['#2a1f45','#c96a6a','#ffe9c9',['#7a4a68','#4a315a','#1f1a35'],'mer']];
function paysage(n,e=1){const[a,b,astre,plans,motif]=lieux[n];return tex(320*e,416*e,(c,w,h)=>{c.scale(e,e);w=320;h=416;
  const s=c.createLinearGradient(0,0,0,h*.7);s.addColorStop(0,a);s.addColorStop(1,b);c.fillStyle=s;c.fillRect(0,0,w,h);
  if(motif==='etoiles'){c.fillStyle='#fff';for(let i=0;i<90;i++)c.fillRect((i*73)%w,(i*i*31)%(h*.55),1+i%2,1+i%2)}
  const ax=90+(n*67)%150,ay=motif==='etoiles'?80:130+(n*29)%60,r=c.createRadialGradient(ax,ay,8,ax,ay,90);r.addColorStop(0,astre);r.addColorStop(.25,astre+'aa');r.addColorStop(1,astre+'00');c.fillStyle=r;c.fillRect(0,0,w,h);c.fillStyle=astre;c.beginPath();c.arc(ax,ay,20,0,7);c.fill();
  const eau=motif==='mer'||motif==='voile'||motif==='palmier';
  plans.forEach((p,k)=>{const y0=h*(.52+k*.15);c.fillStyle=p;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=4){const q=eau&&k?Math.sin(x*.03+k+n)*3:Math.sin(x*.012*(k+1)+n*1.7+k*2)*(34-k*8)+(motif==='neige'&&!k?-Math.abs(((x+n*31)%110)-55)*1.5+30:Math.sin(x*.04+n)*8);c.lineTo(x,y0+q)}c.lineTo(w,h);c.fill()});
  if(eau){c.fillStyle=astre+'66';for(let i=0;i<26;i++)c.fillRect(ax-26+(i*17)%46-i*.6,h*.69+i*4.4,16+(i*11)%22,1.8)}
  c.fillStyle=c.strokeStyle='#1d2a2a';
  if(motif==='palmier'){c.lineWidth=7;c.beginPath();c.moveTo(250,h);c.quadraticCurveTo(262,270,226,190);c.stroke();c.lineWidth=5;for(let i=0;i<9;i++){const t=-3.4+i*.46;c.beginPath();c.moveTo(226,190);c.quadraticCurveTo(226+44*Math.cos(t),176+40*Math.sin(t),226+82*Math.cos(t),206+58*Math.sin(t));c.stroke()}}
  if(motif==='arbre'){c.fillRect(216,250,9,90);c.fillStyle='#24523a';for(let i=0;i<14;i++){c.beginPath();c.arc(220+Math.cos(i*2.4)*34,232+Math.sin(i*2.4)*30,24,0,7);c.fill()}}
  if(motif==='voile'){c.fillStyle='#fff';c.beginPath();c.moveTo(186,318);c.lineTo(186,212);c.lineTo(238,318);c.fill();c.beginPath();c.moveTo(180,318);c.lineTo(180,236);c.lineTo(146,318);c.fill();c.fillStyle='#a8452f';c.beginPath();c.moveTo(140,324);c.lineTo(244,324);c.lineTo(226,342);c.lineTo(158,342);c.fill()}
})}
const images={},toilesCadres={}; // matière et plan de l'image de chaque cadre
function photoFrame(g,x,n){
  images[n]=new THREE.MeshBasicMaterial({map:paysage(n)});
  cliquable(g,x,2.02,.92,1.12,{n,titre:'Paysage',grand:()=>paysage(n,3).image.toDataURL('image/jpeg',.9)});
  for(const[w,h,m,z]of[[.72,.92,black,-4.48],[.66,.86,new THREE.MeshBasicMaterial({color:0xfaf7f1}),-4.47],[.5,.65,images[n],-4.46]]){const o=add(g,new THREE.PlaneGeometry(w,h),m,x,2.02,z);o.castShadow=false;if(m===images[n])toilesCadres[n]=o}}
const cityTex=tex(512,256,c=>{const s=c.createLinearGradient(0,0,0,256);s.addColorStop(0,'#9ec9ee');s.addColorStop(1,'#f6dcc0');c.fillStyle=s;c.fillRect(0,0,512,256);for(let i=0;i<26;i++){const h=60+(i*47)%130;c.fillStyle=i%2?'#6b7a90':'#8593a8';c.fillRect(i*20,256-h,18,h)}c.fillStyle='#2b2b2e';for(let x=0;x<=512;x+=128)c.fillRect(x-3,0,6,256)});
walls.forEach((g,i)=>{
  // les fenêtres et les tableaux s'écartent pour laisser la place aux trois cadres photos
  if(i%2)for(const s of[-1,1]){const w=new THREE.PlaneGeometry(1.7,1.5),u=w.attributes.uv;for(let k=0;k<4;k++)u.setX(k,u.getX(k)/2+(s>0?.5:0));add(g,w,new THREE.MeshBasicMaterial({map:cityTex}),s*2.35,1.8,-4.48).castShadow=false}
  else{art(g,-2.3,'#1f3a5f','#d98c5f');art(g,2.3,'#2f5d50','#e2b857')}
  for(let k=0;k<3;k++)photoFrame(g,(k-1)*.95,i*3+k);
});

// Logo itech au sol : quatre arcs, un par bureau, autour du nom
const logoTex=tex(2048,2048,g=>{
  const C=1024,arc=(R,w,c,a,b)=>{g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.arc(C,C,R,a,b);g.stroke()};
  g.fillStyle='#1f3a5f';g.beginPath();g.arc(C,C,1000,0,7);g.fill();
  g.lineCap='round';
  for(let i=0;i<4;i++){const m=i*Math.PI/2;arc(905,26,'#f7f3ec',m-.62,m+.62);g.fillStyle='#d98c5f';g.beginPath();g.arc(C+905*Math.cos(m+Math.PI/4),C+905*Math.sin(m+Math.PI/4),30,0,7);g.fill()}
  // lettres dessinées au trait : i t e c h
  g.save();g.translate(C-590,C+50);g.lineWidth=82;g.lineJoin='round';g.strokeStyle='#f7f3ec';
  const r=145,p=f=>{g.beginPath();f();g.stroke()};
  p(()=>{g.moveTo(0,-r);g.lineTo(0,r)});
  p(()=>{g.moveTo(190,-r-125);g.lineTo(190,r-70);g.quadraticCurveTo(190,r,262,r)});
  p(()=>{g.moveTo(122,-r);g.lineTo(272,-r)});
  p(()=>{g.moveTo(502-r,8);g.lineTo(502+r,8);g.arc(502,0,r,0,Math.PI*.27,true)});
  p(()=>g.arc(835,0,r,-Math.PI*.27,Math.PI*.27,true));
  p(()=>{g.moveTo(1050,-r-165);g.lineTo(1050,r)});
  p(()=>{g.moveTo(1050,-r+118);g.arc(1168,-r+118,118,Math.PI,0);g.lineTo(1286,r)});
  g.fillStyle='#d98c5f';g.beginPath();g.arc(0,-r-130,56,0,7);g.fill();g.restore();
});
logoTex.anisotropy=renderer.capabilities.getMaxAnisotropy();
const logo=add(scene,new THREE.PlaneGeometry(2.9,2.9),mat(0xffffff,{map:logoTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),0,.004,0);
logo.rotation.x=-Math.PI/2;logo.castShadow=false;

function chair(p,x,z,b=0){ // b : de combien l'assise est abaissée
  const c=new THREE.Group();c.position.set(x,0,z);p.add(c);c.userData.z0=z;p.userData.fauteuil=c;
  for(let i=0;i<5;i++){const a=i*Math.PI*.4;box(c,.06,.04,.32,black,Math.sin(a)*.16,.09,Math.cos(a)*.16,a);add(c,new THREE.SphereGeometry(.045,10,8),black,Math.sin(a)*.31,.045,Math.cos(a)*.31)}
  cyl(c,.035,.035,.36-b,dark,0,.28-b/2,0);box(c,.5,.09,.48,black,0,.49-b,0);
  const net=tex(64,64,g=>{g.fillStyle='#26262a';g.fillRect(0,0,64,64);g.fillStyle='#4a4a50';for(let y=0;y<64;y+=6)g.fillRect(0,y,64,2)});
  const back=box(c,.46,.6,.04,mat(0xffffff,{map:net}),0,.94-b,-.25);back.rotation.x=-.08;
  box(c,.08,.3,.03,black,0,.6-b,-.25);
  for(const s of[-.29,.29]){box(c,.04,.18,.04,black,s,.6-b,-.05);box(c,.07,.035,.3,black,s,.7-b,0)}
}

// Plaques dorées posées sur les bureaux, lisibles des deux côtés : nom, fonction
const plaques=[['Mr Doni','CEO & CTO'],['Christelle','Cheffe de projet\net lead UI/UX'],['Lorinda','Directrice stratégique\net relais international'],['Poste vacant','Responsable admin,\nfinances & juridique']];
const or=mat(0xb8923f);
function plaque(d,[nom,fonction]){
  const face=tex(1024,300,(g,w,h)=>{const o=g.createLinearGradient(0,0,w,h);o.addColorStop(0,'#e9cf8b');o.addColorStop(.45,'#d9b765');o.addColorStop(.6,'#efd898');o.addColorStop(1,'#cba44f');g.fillStyle=o;g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=2){g.fillStyle=y*37%5<2?'#ffffff14':'#7a5a1a10';g.fillRect(0,y,w,1)}
    g.strokeStyle='#1a1712';g.lineWidth=6;g.strokeRect(26,24,w-52,h-48);g.fillStyle='#1a1712';g.textAlign='center';g.textBaseline='middle';
    const ligne=(t,y,poids,max)=>{let s=max;do g.font=poids+' '+s+'px Arial,Helvetica,sans-serif';while(g.measureText(t).width>w-110&&--s>20);g.fillText(t,w/2,y)};
    const l=fonction.split('\n');if(l[1]){ligne(nom.toUpperCase(),86,'bold',88);ligne(l[0],166,'normal',68);ligne(l[1],236,'normal',68)}else{ligne(nom.toUpperCase(),108,'bold',104);ligne(fonction,212,'normal',80)}});
  const p=new THREE.Group();p.position.set(-.08,.761,.62);d.add(p);
  for(const s of[1,-1]){const f=new THREE.Group();f.rotation.y=s>0?0:Math.PI;p.add(f);
    const m=box(f,.44,.129,.003,or,0,.061,.0205);m.rotation.x=-.32;
    const t=add(m,new THREE.PlaneGeometry(.44,.129),mat(0xffffff,{map:face,emissive:0x2e2614}),0,0,.0017);t.castShadow=false}
}

// Bureau en L : l'agent est assis côté -z, face au centre de la salle
function desk(n){
  const d=new THREE.Group();
  const s=new THREE.Shape();           // coordonnées (x, z)
  s.moveTo(-.9,.8);s.lineTo(.9,.8);s.lineTo(.9,-.6);s.lineTo(.38,-.6);s.lineTo(.38,-.3);
  s.quadraticCurveTo(.38,.08,-.05,.08);s.lineTo(-.9,.08);s.closePath();
  const top=new THREE.ExtrudeGeometry(s,{depth:.035,bevelEnabled:false,curveSegments:20});top.rotateX(Math.PI/2);
  add(d,top,wood,0,.76,0);
  for(const x of[-.76,.76]){
    const col=cyl(d,.06,.06,.7,black,x,.375,.45);col.scale.set(.75,1,1.5);
    const f=new THREE.Shape();f.moveTo(-.37,0);f.quadraticCurveTo(-.15,.03,-.08,.09);f.lineTo(.08,.09);f.quadraticCurveTo(.15,.03,.37,0);f.closePath();
    const g=new THREE.ExtrudeGeometry(f,{depth:.08,bevelEnabled:false});g.rotateY(Math.PI/2);
    add(d,g,black,x-.04,0,.43);
  }
  box(d,1.44,.42,.025,woodPanel,0,.5,.52);
  box(d,.42,.6,.5,dark,.66,.3,-.31);   // caisson 3 tiroirs
  for(let i=0;i<3;i++){box(d,.01,.17,.46,black,.445,.12+i*.19,-.31);box(d,.012,.015,.16,silver,.435,.18+i*.19,-.31)}
  // clavier, souris (le moniteur est posé par decor.js)
  box(d,.38,.015,.13,white,.2,.768,.2);box(d,.06,.025,.1,white,-.08,.773,.2);
  // bac de rangement noir
  box(d,.34,.02,.24,black,-.55,.77,.55);box(d,.34,.07,.015,black,-.55,.8,.665);box(d,.34,.04,.015,black,-.55,.785,.435);
  for(const x of[-.72,-.38])box(d,.015,.06,.24,black,x,.795,.55);
  box(d,.15,.02,.11,white,-.48,.79,.54);box(d,.08,.1,.08,black,-.65,.82,.6);
  for(let i=0;i<3;i++){const p=cyl(d,.005,.005,.14,[silver,black,mat(0xc0392b)][i],-.67+i*.022,.89,.6);p.rotation.z=(i-1)*.18}
  if(n<4)d.userData.assis=true;
  if(n===1)chair(d,-.1,-.2);else if(n<4)chair(d,-.1,-.16,.07);else chair(d,-.1,-.32); // aux bureaux 1 à 3, le fauteuil est occupé
  if(n<4)d.userData.fauteuil.userData.mobile=true; // il recule quand la personne se lève
  plaque(d,plaques[n-1]);
  const zone=box(d,1.9,1.25,1.7,dark,0,.625,.05);zone.visible=false;d.userData.zone=zone; // zone de clic, invisible
  return d;
}
const desks=[0,1,2,3].map(i=>{const d=desk(i+1),a=i*Math.PI/2;d.position.set(-Math.sin(a)*2.9,0,-Math.cos(a)*2.9);d.rotation.y=a;scene.add(d);return d});

// Le soleil vient de derrière le bureau 3 : une lumière douce éclaire le visage
const appoint=new THREE.PointLight(0xfff0e0,.42,3.1,1);appoint.position.set(.15,1.75,1.25);desks[2].add(appoint);

const persos=[],occupe=v=>v>0&&v<4;
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true; // rien ne bouge assez pour recalculer les ombres à chaque image

// Caméra
let view=0,theta=.6,phi=.85,zoom=1;
const cur=new THREE.Vector3(),look=new THREE.Vector3();
// Distance à laquelle toute la salle tient entre la consigne du haut et les boutons du bas
const bar=document.getElementById('bar'),overviewY=-.35;
function fitRoom(){
  const tan=Math.tan(camera.fov*Math.PI/360),top=1-80/innerHeight,bottom=1-2*(bar.offsetHeight+8)/innerHeight,sp=Math.sin(phi),cp=Math.cos(phi);let r=0;
  for(let i=0;i<24;i++){const a=i*Math.PI/48,ca=Math.cos(a),sa=Math.sin(a);
    for(const[x,z]of[[-4.5,-4.5],[4.5,-4.5],[-4.5,4.5],[4.5,4.5]]){const side=x*ca-z*sa,front=x*sa+z*ca;
      for(const h of front>3?[0]:[0,3]){const y=h-overviewY,depth=front*sp+y*cp,up=y*sp-front*cp;
        r=Math.max(r,depth+Math.abs(side)/(tan*camera.aspect*.97),depth+Math.abs(up)/(tan*(up>0?top:bottom)))}}}
  return r}
function goal(){
  if(!view){const r=fitRoom()*zoom;return[new THREE.Vector3(Math.sin(theta)*Math.sin(phi)*r,Math.cos(phi)*r,Math.cos(theta)*Math.sin(phi)*r).add(new THREE.Vector3(0,overviewY,0)),new THREE.Vector3(0,overviewY,0)]}
  const d=desks[view-1],t=d.position.clone();t.y=occupe(view)?1.42:.7;
  const a=d.rotation.y+theta,r=3.7*Math.max(1,(occupe(view)?.9:.65)/camera.aspect)*zoom;
  return[new THREE.Vector3(t.x+Math.sin(a)*Math.sin(phi)*r,t.y+Math.cos(phi)*r,t.z+Math.cos(a)*Math.sin(phi)*r),t];
}
function show(v){view=v;theta=occupe(v)?-.18:v?Math.PI-.5:.6;phi=occupe(v)?1.34:v?1:.85;zoom=occupe(v)?.74:v?.72:1;document.querySelectorAll('#bar button').forEach(o=>o.classList.toggle('on',+o.dataset.v===v))}
document.querySelectorAll('#bar button').forEach(b=>b.onclick=()=>show(+b.dataset.v));
const ray=new THREE.Raycaster();
function viser(e){ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);const H=ray.intersectObjects([...desks.map(d=>d.userData.zone),...tableaux.filter(t=>!t.ecran||t.bureau===view).map(t=>t.zone)]);let h=H[0];if(!h)return null;
  // devant un bureau, toucher son écran l'ouvre, même si la zone du bureau est devant
  if(view&&h.object===desks[view-1].userData.zone)h=H.find(k=>tableaux.some(t=>t.ecran&&t.zone===k.object))||h;
  const t=tableaux.find(t=>t.zone===h.object);return t?{tableau:t}:{bureau:desks.indexOf(h.object.parent)+1}}
// Tableau en grand : flèches ou balayage pour passer au voisin du même mur ; Échap, « Fermer » ou un clic à côté pour revenir à la salle
const vue=document.getElementById('tableau'),grande=vue.querySelector('img');let ouvert=null;
function agrandir(t){ouvert=t;const mur=tableaux.filter(o=>o.mur===t.mur).sort((a,b)=>a.x-b.x),i=mur.indexOf(t);
  grande.src=t.grand();grande.alt=`${t.titre}, ${i+1} sur ${mur.length}`;vue.classList.toggle('ecran',!!t.ecran);vue.querySelector('p').textContent=`${t.titre} · ${i+1} / ${mur.length}`;
  if(t.net){const im=new Image();im.onload=()=>{if(ouvert===t)grande.src=im.src};im.src=t.net} // l'image nette remplace l'aperçu dès qu'elle est chargée
  if(!vue.open)vue.showModal()}
function voisin(pas){const mur=tableaux.filter(o=>o.mur===ouvert.mur).sort((a,b)=>a.x-b.x);agrandir(mur[(mur.indexOf(ouvert)+pas+mur.length)%mur.length])}
vue.onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.pas)voisin(+b.dataset.pas);else if(b||e.target===vue)vue.close()};
vue.onclose=()=>{if(vue.open)return;ouvert=null;grande.removeAttribute('src')};
vue.onkeydown=e=>{if(e.key==='ArrowLeft')voisin(-1);if(e.key==='ArrowRight')voisin(1)};
let glisse=null;grande.onpointerdown=e=>glisse=e.clientX;grande.onpointerup=e=>{const d=e.clientX-glisse;if(glisse!==null&&Math.abs(d)>40)voisin(d>0?-1:1);glisse=null};
const cv=renderer.domElement,pts=new Map();let pinch=0,tap=null;
const clampZoom=z=>Math.max(view?.3:.55,Math.min(1.5,z));
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);pinch=0;tap=pts.size===1?[e.clientX,e.clientY]:null};
cv.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p){cv.style.cursor=viser(e)?'pointer':'grab';return}if(tap&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])>8)tap=null;const dx=e.clientX-p[0],dy=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom=clampZoom(zoom*pinch/d);pinch=d}
  else{theta-=dx*.006;phi=Math.max(.15,Math.min(1.35,phi-dy*.005))}};
cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);pinch=0;if(tap&&e.type==='pointerup'){const c=viser(e);if(c&&c.tableau)agrandir(c.tableau);else if(c&&c.bureau===view&&window.Vie)Vie.saluer(view);else if(c)show(c.bureau)}tap=null};
cv.onwheel=e=>{zoom=clampZoom(zoom*(e.deltaY>0?1.08:.93))};
