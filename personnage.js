// Personnages : corps au repos posé sur un squelette (squelette.js) et mis en mouvement par vie.js. Les maillages viennent de christelle.bin, lorinda.bin et doni.bin (voir maillage.js) ; ici : matières, yeux, coiffure, bijoux, vie.
const double={side:THREE.DoubleSide};
const TRESSES={racine:[.075,.05,.042],clair:[1,.62,.39],sombre:[.62,.35,.22],rayon:.0037,torsade:false};
// Ce qui distingue chaque personne : [pièce, couleur, reflet, brillance, options]
const STYLES={
  christelle:{mains:0x8c5b41,habits:[['chemisier',0xb4cbee,0x10141c,12,double],['pantalon',0x1d1e23,0x101012,8,double],['chaussures',0xf1f1ef,0x222222,20]],
    boutons:()=>0xe9f0fc,tresses:TRESSES,montre:true,lunettes:true,perles:[.0062,0xf3eee6]},
  lorinda:{mains:0x96654a,habits:[['veste',0x1b1c22,0x1c1c22,14,double],['revers',0x212229,0x26262e,18,double],['chemise',0xf4f4f2,0x111111,10,double],['col',0xfafaf8,0x111111,10,double],['noeud',0xffffff,0x3a3026,26,{side:THREE.DoubleSide,leopard:true}],['pantalon',0x1b1c22,0x101012,8,double],['chaussures',0x17171a,0x555555,40]],
    boutons:i=>i<3?0xf2f2ee:0x0e0e11,tresses:{...TRESSES,clair:[.66,.12,.19],sombre:[.13,.075,.085]},bracelet:true,perles:[.0034,0xffffff]},
  // silhouette stylisée : pas de visage, un rond noir avec un point d'interrogation
  doni:{masque:true,mains:0x7d4c35,habits:[['veste',0x5f6069,0x1c1c20,10,double],['revers',0x666770,0x1c1c20,10,double],['poche',0x666770,0x1c1c20,10,double],['chemise',0xf4f4f2,0x111111,10,double],['col',0xfafaf8,0x111111,10,double],['pantalon',0x5f6069,0x141416,8,double],['chaussures',0x26262a,0x555555,40],
      ['gorge',0x7d4c35,0x2b1d16,16,double],['tete',0x7d4c35,0x2b1d16,16,double],['oreilles',0x7d4c35,0x2b1d16,16,double],['cheveux',0x2b211d,0x141010,8,double],['barbe',0x2b211d,0x141010,8,double],['disque',0xffffff,0x333338,40,{side:THREE.DoubleSide,question:true}]],
    boutons:i=>i<3?0xf2f2ee:0x3b3c43}
};
// rond noir et gros point d'interrogation blanc
function question(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#0b0b0d';g.fillRect(0,0,512,512);
  g.strokeStyle=g.fillStyle='#ffffff';g.lineWidth=58;g.lineCap='butt';g.lineJoin='round';g.beginPath();g.arc(256,186,84,Math.PI*1.02,Math.PI*2.22);g.quadraticCurveTo(256,276,256,346);g.stroke();g.beginPath();g.arc(256,410,37,0,7);g.fill();
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t}
// foulard léopard : taches brunes cernées de noir sur fond beige
function leopard(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');let k=7;const h=()=>(k=(k*16807)%2147483647)/2147483647;g.fillStyle='#c9a57c';g.fillRect(0,0,256,256);
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){const X=x*32+(y%2)*16+h()*10,Y=y*32+h()*10,r=9+h()*4,a0=h()*6;for(const dx of[-256,0,256])for(const dy of[-256,0,256]){g.fillStyle='#8a5a34';g.beginPath();g.ellipse(X+dx,Y+dy,r*.8,r*.62,a0,0,7);g.fill();g.strokeStyle='#1c120c';g.lineWidth=5.5;g.lineCap='round';for(let i=0;i<3;i++){g.beginPath();g.ellipse(X+dx,Y+dy,r,r*.8,a0,i*2.1,i*2.1+1.35);g.stroke()}}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1.5,1.5);t.anisotropy=8;return t}
window.creerPersonnage=function(D,S){
  const M=D.meta,root=new THREE.Group(),C=new Squelette(D.rig,root),peau={skinning:true};root.userData.corps=C;
  const v=(a,s=1)=>new THREE.Vector3(a[0]*s,a[1]*s,a[2]*s);
  const geo=n=>{const d=D[n],q=d.p,p=new Float32Array(q.length),g=new THREE.BufferGeometry();
    for(let i=0;i<q.length;i++)p[i]=q[i]/D.sc+D.o[i%3];
    g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(new THREE.BufferAttribute(d.i,1));
    if(d.t)g.setAttribute('uv',new THREE.BufferAttribute(d.t,2,true));
    g.setAttribute('skinIndex',new THREE.BufferAttribute(d.os,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(d.poids,4,true));g.computeVertexNormals();return g};
  const put=(g,m,p=root,shadow=true)=>{const s=m.skinning,o=s?new THREE.SkinnedMesh(g,m):new THREE.Mesh(g,m);if(s){o.bind(C.squelette,new THREE.Matrix4());o.frustumCulled=false}o.castShadow=o.receiveShadow=shadow;p.add(o);return o};
  const sur=(os,o)=>{o.position.sub(C.h[os]);C.os[os].add(o);return o}; // objet rigide porté par une articulation, placé au repos
  const phong=(color,specular,shininess,extra)=>new THREE.MeshPhongMaterial(Object.assign({color,specular,shininess},extra));

  put(geo('mains'),phong(S.mains,0x2b1d16,20,{emissive:0x100b09,...peau}));
  // vêtements
  for(const[n,c,sp,b,{leopard:l,question:q,...o}={}]of S.habits)put(geo(n),phong(c,sp,b,{...peau,...(l?{...o,map:leopard()}:q?{...o,map:question(),emissive:0xffffff,emissiveMap:question(),emissiveIntensity:.35}:o)}));
  const bt=new THREE.SphereGeometry(.0052,12,8);
  M.buttons.forEach((b,i)=>{const o=put(bt,phong(S.boutons(i),0x666666,60));if(i>2&&!S.montre)o.scale.setScalar(1.7);o.position.copy(v(b));o.scale.z*=.5;o.lookAt(o.position.clone().add(new THREE.Vector3(b[3],b[4],b[5])));sur(b[1]>C.h.torse.y-.02?'torse':b[1]>C.h.ventre.y-.05?'ventre':'bassin',o)});
  // silhouette : boucles de cheveux en volume, et rien d'autre à animer
  if(S.masque){const g=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),phong(0x2f2420,0x1a1512,10),M.boucles.length),m=new THREE.Matrix4();
    M.boucles.forEach(([x,y,z,r],i)=>g.setMatrixAt(i,m.makeScale(r,r,r).setPosition(x,y,z)));g.castShadow=true;g.frustumCulled=false;sur('tete',g);root.userData.vivre=()=>{};return root}
  // peau
  const face=new THREE.Texture(D.visage);face.needsUpdate=true;face.anisotropy=8;
  const head=put(geo('tete'),phong(0xffffff,0x2b1d16,22,{map:face,emissive:0x140e0b,...peau}));
  // montre
  if(S.montre){const[p,d]=M.watch,g=new THREE.Group(),w=v(p),dir=v(d,1).normalize();g.position.copy(w).addScaledVector(dir,.004);g.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),dir);sur('tors.R',g);
    const s=put(new THREE.TorusGeometry(.0275,.0045,10,36),phong(0x17181b,0x333333,30),g);s.scale.set(1.02,.86,2.2);
    const c=put(new THREE.CylinderGeometry(.0145,.0145,.007,28),phong(0xc9ccd1,0xffffff,80),g);c.position.y=.0285;const f=put(new THREE.CylinderGeometry(.0122,.0122,.0074,28),phong(0x14213d,0x8899bb,90),g);f.position.y=.0287}

  // jonc doré au poignet, anneau à l'annulaire
  if(S.bracelet){const anneau=(p,d,r,e,c,sx,sy)=>{const o=put(new THREE.TorusGeometry(r,e,10,44),phong(c,0xffffff,80));o.position.copy(v(p));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),v(d,1).normalize());o.scale.set(sx,sy,1);return o};
    const[p,h]=M.wm;sur('tors.R',anneau(p.map((x,i)=>x+h[i]*.10),h,.0315,.0016,0xd9a066,1.05,.80));sur('doigts.L',anneau(M.bague[0],M.bague[1],.0088,.0012,0xd8dade,1,1))}

  // tête : yeux, cils, cheveux
  const irisT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#dcd0c7';g.fillRect(0,0,256,256);
    const r=g.createRadialGradient(128,128,20,128,128,84);r.addColorStop(0,'#2a130b');r.addColorStop(.75,'#3c2012');r.addColorStop(1,'#140a07');g.fillStyle=r;g.beginPath();g.arc(128,128,82,0,7);g.fill();
    g.strokeStyle='#6b3d2255';for(let i=0;i<70;i++){const a=i*.0898;g.beginPath();g.moveTo(128+38*Math.cos(a),128+38*Math.sin(a));g.lineTo(128+74*Math.cos(a),128+74*Math.sin(a));g.stroke()}
    g.fillStyle='#060303';g.beginPath();g.arc(128,128,34,0,7);g.fill();g.fillStyle='#ffffffe6';g.beginPath();g.arc(104,98,11,0,7);g.fill();return new THREE.CanvasTexture(c)})();
  const eyes=M.eyes.map(([p,r])=>{const g=new THREE.Group();g.position.copy(v(p));sur('tete',g);
    put(new THREE.SphereGeometry(r,32,24),phong(0xdcd0c7,0x555555,60),g,false);
    const cap=new THREE.SphereGeometry(r*1.008,32,16,0,Math.PI*2,0,.7);const P=cap.attributes.position,U=cap.attributes.uv,k=r*1.008*Math.sin(.7)*2;for(let i=0;i<P.count;i++)U.setXY(i,.5+P.getX(i)/k,.5-P.getZ(i)/k);cap.rotateX(Math.PI/2);
    put(cap,phong(0xffffff,0x777777,90,{map:irisT}),g,false);return g});
  const lash=put(geo('cils'),new THREE.MeshBasicMaterial({color:0x120b09,skinning:true}),root,false);

  // tresses : chaque mèche suit une ligne simulée (tombé, appui sur la tête et les épaules)
  {const tube=formes=>{const RAD=5,pos=[],uv=[],col=[],idx=[],sj=[],sw=[],lisse=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},iT=D.rig.os.indexOf('tete'),iB=D.rig.os.indexOf('torse'),iM=D.rig.os.indexOf('meche'),A=new THREE.Vector3(),B=new THREE.Vector3(),T=new THREE.Vector3(),U=new THREE.Vector3(),W=new THREE.Vector3(),{racine:root0,clair:c1,sombre:c2,rayon,torsade}=S.tresses;
    formes.forEach((f,b)=>{const pts=[];for(let i=0;i<f.length;i+=3)pts.push(new THREE.Vector3(f[i]/D.sc+D.o[0],f[i+1]/D.sc+D.o[1],f[i+2]/D.sc+D.o[2]));
      const curve=new THREE.CatmullRomCurve3(pts),n=46,L=pts.length*.0135,ton=(b*.618)%1,r0=rayon+.0007*((b*.37)%1),base=pos.length/3;U.set(.3,.2,1).normalize();
      for(let i=0;i<=n;i++){const t=i/n;curve.getPoint(t,A);curve.getPoint(Math.min(1,t+.01),B);T.copy(B).sub(A);if(T.lengthSq()<1e-12)curve.getTangent(1,T);T.normalize();U.addScaledVector(T,-U.dot(T)).normalize();W.crossVectors(T,U);
        const r=r0*(t<.07?(torsade?.12+t*12.5:.35+t*9.3):t>.93?1-(t-.93)*8:1),k=Math.max(0,Math.min(1,(t*L-.05-.03*ton)/.09));
        const wt=1-lisse(.09,.25,t*L),wm=(1-wt)*lisse(.2,.5,t*L);
        for(let j=0;j<=RAD;j++){sj.push(iT,iB,iM,0);sw.push(wt,1-wt-wm,wm,0);const a=j/RAD*Math.PI*2;pos.push(A.x+(U.x*Math.cos(a)+W.x*Math.sin(a))*r,A.y+(U.y*Math.cos(a)+W.y*Math.sin(a))*r,A.z+(U.z*Math.cos(a)+W.z*Math.sin(a))*r);uv.push(j/RAD*2,t*L/.0105);for(let c=0;c<3;c++)col.push(root0[c]*(1-k)+(c1[c]*ton+c2[c]*(1-ton))*k)}
        if(i<n)for(let j=0;j<RAD;j++){const q=base+i*(RAD+1)+j;idx.push(q,q+1,q+RAD+1,q+1,q+RAD+2,q+RAD+1)}}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(sj,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));g.computeVertexNormals();return g};
    const g=tube(D.tresses),g2=tube(D.tressesDebout);g.morphAttributes.position=[g2.attributes.position];g.morphAttributes.normal=[g2.attributes.normal];
    // motif de tressage : deux rangs de brins qui se croisent, avec des fils plus sombres
    const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#2a2320';x.fillRect(0,0,128,128);
    if(S.tresses.torsade)for(let k=-2;k<5;k++){x.save();x.translate(64,k*64);x.rotate(-.62);const h=x.createLinearGradient(0,-26,0,26);h.addColorStop(0,'#3a3230');h.addColorStop(.45,'#ffffff');h.addColorStop(1,'#443a37');x.fillStyle=h;x.fillRect(-110,-24,220,48);x.strokeStyle='#00000038';x.lineWidth=1.5;for(let q=-18;q<=18;q+=6){x.beginPath();x.moveTo(-110,q);x.lineTo(110,q);x.stroke()}x.restore()}
    else for(const s of[0,1])for(let k=-1;k<3;k++){x.save();x.translate(32+s*64,k*64+(s?32:0)+16);x.rotate(s?-.62:.62);const h=x.createLinearGradient(0,-22,0,22);h.addColorStop(0,'#4a4038');h.addColorStop(.45,'#ffffff');h.addColorStop(1,'#5a4c42');x.fillStyle=h;x.beginPath();x.ellipse(0,0,42,21,0,0,7);x.fill();x.strokeStyle='#00000040';x.lineWidth=1.5;for(let q=-12;q<=12;q+=6){x.beginPath();x.moveTo(-36,q);x.lineTo(36,q*.7);x.stroke()}x.restore()}
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;const o=put(g,phong(0xffffff,0x2a211c,24,{map:t,vertexColors:true,side:THREE.DoubleSide,morphTargets:true,morphNormals:true,...peau}));o.updateMorphTargets();C.surDebout=k=>o.morphTargetInfluences[0]=k}
  // boucles d'oreilles
  for(const p of M.lobes){const o=put(new THREE.SphereGeometry(S.perles[0],16,12),phong(S.perles[1],0xffffff,70));o.position.copy(v(p));sur('tete',o)}
  // lunettes noires rectangulaires, dans le repère de la tête
  if(S.lunettes){const G=new THREE.Group();G.position.copy(v(M.head.c));sur('tete',G);const noir=phong(0x121214,0x8a8a92,70),Y=-.0125,Z=.1085;
    const rr=(s,w,h,r)=>{s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);return s};
    for(const s of[-1,1]){const g=new THREE.Group();g.position.set(s*.0302,Y,Z);g.rotation.y=s*.09;G.add(g);const sh=rr(new THREE.Shape(),.0262,.0168,.006);sh.holes.push(rr(new THREE.Path(),.0238,.0142,.005));
      put(new THREE.ExtrudeGeometry(sh,{depth:.0028,bevelEnabled:true,bevelSize:.0006,bevelThickness:.0006,bevelSegments:2,curveSegments:8}),noir,g);
      const l=put(new THREE.ShapeGeometry(rr(new THREE.Shape(),.0240,.0144,.005)),new THREE.MeshPhongMaterial({color:0xb9c8ff,specular:0xffffff,shininess:120,transparent:true,opacity:.1,depthWrite:false}),g,false);l.position.z=.002;
      const a=new THREE.Vector3(s*.0562,Y+.009,Z-.002),b=new THREE.Vector3(s*.0775,Y+.004,.006),m=put(new THREE.BoxGeometry(.0028,.0062,a.distanceTo(b)),noir,G);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),b.clone().sub(a).normalize())}
    const pont=put(new THREE.TorusGeometry(.0056,.0016,8,16,Math.PI),noir,G);pont.position.set(0,Y+.0035,Z+.002);pont.scale.y=.7}

  // vie : respiration, clignement, regard qui suit le visiteur
  const morph=(m,n)=>{const d=D[n],P=m.geometry.attributes.position,b=P.array.slice();let last=-1;return k=>{if(Math.abs(k-last)<.01)return;last=k;d.mi.forEach((i,j)=>{for(let c=0;c<3;c++)P.array[i*3+c]=b[i*3+c]+d.mp[j*3+c]/D.sc*k});P.needsUpdate=true}};
  const lids=[morph(head,'tete'),morph(lash,'cils')];let next=1.5;const q=new THREE.Quaternion(),t=new THREE.Vector3(),e=new THREE.Euler();
  root.userData.vivre=(time,camera)=>{
    if(time>next+.18)next=time+2+Math.random()*3.5;const b=time>next?Math.sin((time-next)/.18*Math.PI):0;lids.forEach(f=>f(.17+.83*b));
    for(const g of eyes){t.copy(root.userData.regard||camera.position);C.os.tete.worldToLocal(t).sub(g.position);let yaw=Math.atan2(t.x,t.z),pit=Math.atan2(-t.y,Math.hypot(t.x,t.z));if(Math.abs(yaw)>.9){yaw=.42;pit=.2}yaw=Math.max(-.42,Math.min(.42,yaw));pit=Math.max(-.2,Math.min(.24,pit));q.setFromEuler(e.set(pit+.07,yaw,0,'YXZ'));g.quaternion.slerp(q,.12)}
  };
  return root};

window.STYLES=STYLES;
