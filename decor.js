// Mobilier, moniteurs, objets et plantes de la salle. Utilise les outils définis dans index.html et les écrans d'ecrans.js.
{
const bleu=mat(0x1f3a5f),cuivre=mat(0xd98c5f),laiton=mat(0xc49a4a),alu=mat(0xd5d8dd),creme=mat(0xf3eee4),terreau=mat(0x3a2c22),vert=mat(0x3d7a4c),graphite=mat(0x34363c),sauge=mat(0x7f9c86),chene=mat(0xffffff,{map:grain('#c9a578','#8f6b42')}),lueur=new THREE.MeshBasicMaterial({color:0xfff0cf});
const pose=(p,x,y,z,ry=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);return g};
const image=(p,w,h,t,x,y,z,extra)=>{const m=add(p,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial(Object.assign({map:t},extra)),x,y,z);m.castShadow=false;return m};
function arrondi(w,h,r,e){const s=new THREE.Shape(),a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);return new THREE.ExtrudeGeometry(s,{depth:e,bevelEnabled:false,curveSegments:5})}

// ---------- moniteurs : dalle fine, pied aluminium, logo au dos ----------
const net=renderer.capabilities.getMaxAnisotropy(),toiles=ECRANS.map(f=>{const t=tex(1600,900,(g,w,h)=>f(g,w,h));t.anisotropy=net;return t});
let tour=0;setInterval(()=>{const i=tour++%4,t=toiles[i],c=t.image;ECRANS[i](c.getContext('2d'),c.width,c.height);t.needsUpdate=true},15000); // heures réelles : un écran à la fois, pour ne jamais bloquer l'image
const dos=tex(512,288,(g,w,h)=>{g.fillStyle='#d9dce1';g.fillRect(0,0,w,h);const d=g.createLinearGradient(0,0,w,h);d.addColorStop(0,'#ffffff66');d.addColorStop(.5,'#ffffff00');d.addColorStop(1,'#00000014');g.fillStyle=d;g.fillRect(0,0,w,h);g.font='800 84px system-ui,sans-serif';g.textAlign='center';g.fillStyle='#1f3a5f';g.fillText('itech',w/2,152)});
const dosM=mat(0xffffff,{map:dos}),touches=mat(0xffffff,{map:tex(512,176,(g,w,h)=>{g.fillStyle='#e4e6ea';g.fillRect(0,0,w,h);for(let y=0;y<5;y++){let x=10;const n=y===4?[1.3,1.3,1.3,6,1.3,1.3,1.3]:Array(14).fill(1);const u=(w-20-(n.length-1)*5)/n.reduce((a,b)=>a+b);for(const k of n){g.fillStyle=y===0&&x<20?'#e2935f':'#ffffff';g.fillRect(x,9+y*33,u*k,28);g.fillStyle='#b9bec8';g.fillRect(x,35+y*33,u*k,3);x+=u*k+5}}})}),tapis=mat(0x2b3a4f);
function moniteur(d,n){
  const m=pose(d,.45,.76,.47,Math.PI+.22);
  add(m,arrondi(.26,.17,.03,.008),alu,0,.008,0).rotation.x=-Math.PI/2;
  const cou=box(m,.055,.24,.012,alu,0,.125,-.045);cou.rotation.x=.12;
  const e=pose(m,0,.31,0);e.rotation.x=-.04;
  add(e,arrondi(.65,.374,.012,.014),black,0,0,-.012);add(e,arrondi(.63,.354,.02,.008),alu,0,0,-.0195);
  add(e,new THREE.PlaneGeometry(.62,.345),dosM,0,0,-.0201,Math.PI).castShadow=false;
  image(e,.632,.3555,toiles[n-1],0,.001,.0028);
  const z=box(e,.66,.38,.06,dark,0,0,0);z.visible=false;
  tableaux.push({mur:'ecrans',x:n,zone:z,bureau:n,ecran:true,titre:n<4?'Écran de '+plaques[n-1][0]:'Écran du poste vacant',grand:()=>toiles[n-1].image.toDataURL('image/jpeg',.93)});
  const k=add(d,new THREE.PlaneGeometry(.37,.122),touches,.2,.7762,.2,Math.PI);k.rotation.set(-Math.PI/2,0,Math.PI);k.castShadow=false;
  const s=add(d,arrondi(.78,.32,.02,.003),tapis,.10,.7605,.2);s.rotation.x=-Math.PI/2;s.castShadow=false;
}

// ---------- petits objets ----------
function lampe(p,x,z,ry,c){const l=pose(p,x,.76,z,ry);cyl(l,.065,.07,.016,c,0,.008,0);const a=cyl(l,.007,.007,.36,laiton,-.035,.19,0);a.rotation.z=.2;const b=cyl(l,.007,.007,.26,laiton,.045,.42,0);b.rotation.z=-1.05;cyl(l,.022,.062,.085,c,.165,.455,0).rotation.z=.2;const o=add(l,new THREE.CircleGeometry(.055,20),lueur,.156,.4125,0);o.rotation.set(Math.PI/2,.2,0);o.castShadow=false}
function tasse(p,x,y,z,c){const t=pose(p,x,y,z,.7);cyl(t,.036,.029,.085,c,0,.0425,0);cyl(t,.031,.031,.002,terreau,0,.0855,0);add(t,new THREE.TorusGeometry(.021,.0055,8,16),c,.043,.045,0);return t}
function pot(p,x,y,z,s,c){const t=pose(p,x,y,z);t.scale.setScalar(s);cyl(t,.05,.038,.07,c,0,.035,0);cyl(t,.045,.045,.004,terreau,0,.07,0);for(let i=0;i<14;i++){const f=add(t,new THREE.ConeGeometry(.013,.085,5),i%3?vert:sauge,0,.1,0),a=i*2.4,b=.25+.75*(i/14);f.position.set(Math.cos(a)*b*.034,.105-b*.018,Math.sin(a)*b*.034);f.rotation.set(Math.sin(a)*b*.95,0,-Math.cos(a)*b*.95)}}
function livres(p,x,y,z,n,k=0){let q=x;const C=[bleu,cuivre,creme,sauge,graphite,laiton];for(let i=0;i<n;i++){const e=.024+((i*7+k)%4)*.008,h=.2+((i*5+k)%4)*.022;const b=box(p,e,h,.16,C[(i*5+k)%6],q+e/2,y+h/2,z);if(i===n-1){b.rotation.z=-.16;b.position.x+=.018}q+=e+.003}return q}
function classeurs(p,x,y,z,n,C){for(let i=0;i<n;i++){box(p,.062,.28,.24,C[i%C.length],x+i*.066,y+.14,z);box(p,.04,.08,.002,white,x+i*.066,y+.19,z+.1212)}}
function cahier(p,x,z,ry,c){const g=pose(p,x,.7605,z,ry);box(g,.15,.014,.21,c,0,.007,0);box(g,.144,.003,.204,white,0,.0155,0);const s=cyl(g,.004,.004,.15,laiton,.02,.021,0);s.rotation.set(Math.PI/2,0,.5)}
const monde=tex(1440,720,(g,w,h)=>{g.fillStyle='#2d6684';g.fillRect(0,0,w,h);g.fillStyle='#e6d3a3';for(let l=0;l<56;l++)for(let c=0;c<144;c++)if(terre(c,l))g.fillRect(c*10,(10+l*2.5)*4,10.5,10.5);g.fillRect(0,(90+70)*4,w,80)});
function globe(p,x,y,z,r){const g=pose(p,x,y,z,.6);cyl(g,r*.55,r*.62,.014,chene,0,.007,0);cyl(g,.006,.006,r*.5,laiton,0,r*.25,0);const s=add(g,new THREE.SphereGeometry(r,36,24),mat(0xffffff,{map:monde}),0,r*1.42,0);s.rotation.set(0,2.2,.41);const a=add(g,new THREE.TorusGeometry(r*1.1,.0055,8,40),laiton,0,r*1.42,0);a.rotation.z=.41}

// ---------- postes ----------
desks.forEach((d,i)=>{const n=i+1;moniteur(d,n);
  lampe(d,.78,-.05,n===4?1.6:2.5,[graphite,cuivre,bleu,sauge][i]);cahier(d,.62,-.38,.25,[cuivre,sauge,bleu,graphite][i]);
  const c=cyl(d,.13,.1,.3,graphite,-1.12,.15,.35);c.material=[graphite,sauge,bleu,creme][i];cyl(d,.12,.12,.006,black,-1.12,.301,.35);
  {const t=tasse(d,...(n<4?[-.44,.76,.19]:[-.52,.76,.22]),[bleu,creme,cuivre,creme][i]);if(n<4){t.userData.mobile=true;t.userData.ici=t.position.clone();d.userData.tasse=t}} /* la tasse des bureaux occupés part au café */
  pot(d,-.76,.76,.2,1.15,[creme,cuivre,creme,bleu][i])});
// Mr Doni : casque audio
{const g=pose(desks[0],.72,.76,.62,.5);const a=add(g,new THREE.TorusGeometry(.075,.009,8,24,Math.PI),graphite,0,.045,0);a.rotation.x=-.25;for(const s of[-1,1]){const o=cyl(g,.036,.036,.03,black,s*.075,.036,0);o.rotation.z=Math.PI/2;const u=cyl(g,.02,.02,.034,cuivre,s*.077,.036,0);u.rotation.z=Math.PI/2}}
// Christelle : nuancier en éventail
{const g=pose(desks[1],.72,.762,.66,0);[0x1f3a5f,0x2f8f77,0xe2b857,0xe2935f,0xc94f5d,0x7a4be0].forEach((c,i)=>{const l=pose(g,0,i*.0022,0,-.9+i*.3);box(l,.034,.002,.15,mat(c),0,0,-.08);box(l,.034,.0022,.03,white,0,0,-.02)})}
// Lorinda : petit globe
globe(desks[2],.76,.76,.62,.075);
// Poste 4 : calculatrice
{const g=pose(desks[3],.7,.76,.66,Math.PI-.2);box(g,.1,.014,.15,graphite,0,.007,0).rotation.x=0;box(g,.08,.002,.03,sauge,0,.015,-.048);for(let k=0;k<16;k++)box(g,.015,.005,.014,k%4===3?cuivre:white,-.03+(k%4)*.02,.016,-.015+(k>>2)*.021)}

// ---------- le long des murs ----------
const M=i=>walls[i],Z=-4.28;
function buffet(g,x,portes=3){const b=pose(g,x,0,Z);box(b,1.5,.5,.4,creme,0,.4,0);box(b,1.54,.03,.43,chene,0,.665,0);for(let k=0;k<portes;k++){const w=1.46/portes;box(b,w-.012,.46,.012,white,-.73+w*(k+.5),.4,.204);box(b,.1,.012,.014,laiton,-.73+w*(k+.5),.58,.216)}for(const s of[-.66,.66])for(const t of[-.14,.14])cyl(b,.016,.011,.15,chene,s,.075,t);return pose(b,0,.68,0)}
function etagere(g,x){const b=pose(g,x,0,Z);for(const y of[.06,.44,.82])box(b,1.5,.028,.36,chene,0,y,0);for(const s of[-.74,0,.74])box(b,.024,.8,.36,chene,s,.44,0);box(b,1.46,.76,.012,creme,0,.44,-.17);return b}
// mur 1, direction technique : armoire informatique, trophées
{const g=M(0),b=buffet(g,-2.35);livres(b,-.66,0,0,7,1);const t=pose(b,.1,0,.02);[[0,.2],[.17,.14]].forEach(([x,h])=>{box(t,.09,.03,.09,graphite,x,.015,0);cyl(t,.008,.012,h*.5,laiton,x,.03+h*.25,0);add(t,new THREE.OctahedronGeometry(.045),laiton,x,.05+h*.5+.03,0).scale.y=1.3});pot(b,.58,0,0,2.1,bleu);
 const r=pose(g,2.3,0,-4.16);box(r,.66,1.22,.6,graphite,0,.63,0);box(r,.58,1.12,.006,black,0,.64,.3);for(let k=0;k<9;k++){box(r,.54,.092,.012,k%4===3?alu:dark,0,.17+k*.115,.305);for(let q=0;q<5;q++)box(r,.012,.012,.004,new THREE.MeshBasicMaterial({color:q<3?0x4fd38a:q<4?0x5aa9ff:0xffb45a}),-.23+q*.026,.17+k*.115,.313)}for(const s of[-.28,.28])cyl(r,.03,.03,.04,black,s,.02,.22);pot(r,.12,1.24,0,1.7,creme)}
// mur 2, produit et design : livres, vase
{const g=M(1),e=etagere(g,-2.35);livres(e,-.68,.075,0,9,2);livres(e,-.66,.455,0,6,0);classeurs(e,.1,.455,0,5,[bleu,cuivre,sauge]);box(e,.3,.2,.26,cuivre,.22,.175,0);box(e,.26,.2,.26,sauge,.55,.175,0);pot(e,-.5,.834,0,2,creme);livres(e,.18,.834,0,5,3);
 const b=buffet(g,2.35),v=pose(b,-.42,0,0);const p=[[.03,0],[.075,.03],[.085,.11],[.05,.2],[.03,.25],[.038,.28]].map(a=>new THREE.Vector2(...a));add(v,new THREE.LatheGeometry(p,24),mat(0xd98c5f,{side:THREE.DoubleSide}),0,0,0);for(let i=0;i<9;i++){const a=i*2.4,k=cyl(v,.0025,.0025,.34,sauge,Math.cos(a)*.04,.42,Math.sin(a)*.04);k.rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25);add(v,new THREE.SphereGeometry(.024,8,6),i%2?creme:laiton,Math.cos(a)*.083,.585,Math.sin(a)*.083).scale.y=1.6}
 livres(b,.05,0,0,6,4);const o=pose(b,.52,0,0);add(o,new THREE.TorusGeometry(.09,.022,12,36),creme,0,.112,0);box(o,.12,.012,.08,chene,0,.006,0)}
// mur 3, international : café et bibliothèque
{const g=M(2),b=buffet(g,-2.35);const c=pose(b,-.42,.146,0);box(c,.26,.146,.36,chene,0,-.073,.02);box(c,.1,.012,.014,laiton,0,-.05,.206);box(c,.24,.34,.28,graphite,0,.17,-.02);box(c,.2,.07,.12,alu,0,.29,.14);box(c,.2,.012,.13,alu,0,.02,.15);cyl(c,.012,.012,.05,black,0,.235,.15);box(c,.05,.02,.004,lueur,0,.3,.201);
 for(let k=0;k<3;k++)tasse(b,-.12+k*.11,0,.06*(k%2),[creme,cuivre,bleu][k]);const j=cyl(b,.055,.055,.17,mat(0x6b4630),.3,.085,0);cyl(b,.058,.058,.02,chene,.3,.18,0);pot(b,.58,0,0,2.1,cuivre);
 const e=etagere(g,2.35);livres(e,-.68,.075,0,9,5);classeurs(e,.1,.075,0,8,[bleu,bleu,creme]);livres(e,.06,.455,0,8,1);box(e,.3,.22,.26,cuivre,-.4,.565,0);globe(e,-.4,.834,0,.14);livres(e,.2,.834,0,6,2)}
// mur 4, administration et finances : dossiers, imprimante
{const g=M(3);for(const x of[-2.72,-2.2]){const c=pose(g,x,0,Z);box(c,.48,.78,.42,alu,0,.39,0);for(let k=0;k<3;k++){box(c,.45,.235,.012,white,0,.14+k*.25,.211);box(c,.14,.014,.018,graphite,0,.2+k*.25,.222);box(c,.08,.035,.003,creme,0,.16+k*.25,.2185)}}const h=pose(g,-2.46,.78,Z);classeurs(h,-.42,0,0,6,[bleu,creme,cuivre]);pot(h,.3,0,0,2,sauge);
 const b=buffet(g,2.35),p=pose(b,-.28,0,0);box(p,.5,.2,.36,white,0,.1,0);box(p,.46,.05,.32,graphite,0,.225,0);box(p,.34,.012,.2,white,0,.06,.24);box(p,.3,.006,.18,creme,0,.069,.24);box(p,.12,.05,.01,black,.15,.16,.182);box(p,.05,.02,.004,lueur,.15,.165,.188);classeurs(b,.28,0,0,5,[graphite,sauge,creme])}

// ---------- aux murs : enseigne, tableaux de travail, horloges ----------
const enseigne=tex(1024,256,(g,w,h)=>{g.font='800 210px system-ui,sans-serif';g.textAlign='center';g.shadowColor='#ffcf9a';g.shadowBlur=34;g.fillStyle='#1f3a5f';g.fillText('itech',w/2,190)});
walls.forEach(g=>{image(g,.84,.21,enseigne,0,2.74,-4.47,{transparent:true});add(g,new THREE.PlaneGeometry(9,.045),chene,0,2.978,-4.485).castShadow=false});
const cadreMural=(g,x,y,w,h,t,infos)=>{add(g,new THREE.PlaneGeometry(w+.05,h+.05),alu,x,y,-4.48).castShadow=false;image(g,w,h,t,x,y,-4.47);cliquable(g,x,y,w+.05,h+.05,Object.assign({grand:()=>t.image.toDataURL('image/jpeg',.93)},infos))};
const T=(g,s,x,y,px,c='#2b2f38',p=500,al='left')=>{g.font=`${p} ${px}px system-ui,sans-serif`;g.fillStyle=c;g.textAlign=al;g.fillText(s,x,y)};
cadreMural(M(0),-3.6,1.95,1.05,.8,tex(1050,800,(g,w,h)=>{g.fillStyle='#fdfdfc';g.fillRect(0,0,w,h);T(g,'Feuille de route',50,86,54,'#1f3a5f',800);[['À faire','#ffe08a',['Paiement','Notifications','Mode hors ligne']],['En cours','#a9d8ff',['Refonte itech','Tests']],['Fait','#b7e6c0',['Maquettes','Connexion','Accueil']]].forEach(([t,c,l],i)=>{const x=50+i*330;T(g,t,x,166,38,'#2b2f38',700);g.fillStyle='#2b2f38';g.fillRect(x,184,290,5);l.forEach((s,k)=>{g.save();g.translate(x+140,284+k*166);g.rotate(((k*7+i*5)%5-2)*.014);g.fillStyle='#0000001c';g.fillRect(-134,-66,276,144);g.fillStyle=c;g.fillRect(-140,-72,276,144);T(g,s,-2,12,34,'#2b2f38',600,'center');g.restore()})})}),{titre:'Feuille de route'});
cadreMural(M(2),-3.6,1.95,1.05,.8,tex(1050,800,(g,w,h)=>{g.fillStyle='#c79a67';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=i%2?'#a97a4a55':'#e3bd8c55';g.fillRect((i*379)%w,(i*617)%h,5,4)}const f=(x,y,L,H,r,c,d)=>{g.save();g.translate(x,y);g.rotate(r);g.fillStyle='#0000002e';g.fillRect(6,8,L,H);g.fillStyle=c;g.fillRect(0,0,L,H);d();g.fillStyle='#c94f3d';g.beginPath();g.arc(L/2,18,11,0,7);g.fill();g.restore()};
 f(50,60,560,330,-.02,'#fbf7ee',()=>{g.fillStyle='#4f8f93';for(let l=0;l<56;l++)for(let c=0;c<144;c++)if(terre(c,l))g.fillRect(18+c*3.65,44+l*4.5,3,3.6)});f(670,50,320,230,.03,'#ffe08a',()=>{T(g,'Bonjour',160,84,44,'#2b2f38',700,'center');T(g,'Hello · Hola',160,142,38,'#2b2f38',500,'center');T(g,'Olá · Ciao',160,194,38,'#2b2f38',500,'center')});f(680,330,310,400,-.025,'#fbf7ee',()=>{const d=g.createLinearGradient(0,40,0,300);d.addColorStop(0,'#f4a261');d.addColorStop(1,'#ffe3b8');g.fillStyle=d;g.fillRect(24,42,262,258);g.fillStyle='#8a5a5a';g.beginPath();g.moveTo(24,300);g.lineTo(110,170);g.lineTo(170,240);g.lineTo(220,190);g.lineTo(286,300);g.fill();T(g,'Prochain départ',155,358,34,'#2b2f38',600,'center')});f(70,460,250,250,.03,'#a9d8ff',()=>{T(g,'Partenaires',125,110,38,'#2b2f38',700,'center');T(g,'à rappeler',125,162,38,'#2b2f38',500,'center')});f(360,440,260,280,-.03,'#b7e6c0',()=>{T(g,'Une équipe,',130,130,38,'#2b2f38',700,'center');T(g,'un seul cap',130,182,38,'#2b2f38',700,'center')})}),{titre:'Tableau de liège'});
// horloges à l'heure réelle
const horloges=[];function horloge(g,x,y,r,nom,zone){const t=tex(256,nom?320:256,()=>{}),m=image(g,r*2,nom?r*2.5:r*2,t,x,y,-4.47,{transparent:true});horloges.push(()=>{const c=t.image,q=c.getContext('2d');q.clearRect(0,0,256,320);q.fillStyle='#1f3a5f';q.beginPath();q.arc(128,128,126,0,7);q.fill();q.fillStyle='#fbf9f4';q.beginPath();q.arc(128,128,112,0,7);q.fill();
  const[h,mi]=new Intl.DateTimeFormat('fr-FR',{hour:'numeric',minute:'numeric',hourCycle:'h23',timeZone:zone}).formatToParts(new Date()).filter(p=>p.type!=='literal').map(p=>+p.value);q.lineCap='round';const l=(a,d,f,e,c)=>{q.strokeStyle=c;q.lineWidth=e;q.beginPath();q.moveTo(128+Math.sin(a)*d,128-Math.cos(a)*d);q.lineTo(128+Math.sin(a)*f,128-Math.cos(a)*f);q.stroke()};
  for(let i=0;i<12;i++)l(i*Math.PI/6,i%3?96:88,102,i%3?4:8,'#1f3a5f');l((h%12+mi/60)*Math.PI/6,-10,56,12,'#1f3a5f');l(mi*Math.PI/30,-14,86,8,'#1f3a5f');q.fillStyle='#d98c5f';q.beginPath();q.arc(128,128,11,0,7);q.fill();
  if(nom)T(q,nom,128,304,42,'#1f3a5f',700,'center');t.needsUpdate=true})}
horloge(M(0),3.45,2.02,.24);[['Montréal','America/Toronto'],['Paris','Europe/Paris'],['Dubaï','Asia/Dubai']].forEach(([n,z],i)=>horloge(M(2),3.02+i*.44,2.02,.175,n,z));
const heures=()=>horloges.forEach(f=>f());heures();setInterval(heures,20000);

// ---------- plantes d'angle : pot en céramique sur pieds, grandes feuilles ----------
{const f=new THREE.PlaneGeometry(.17,.5,4,8),p=f.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)+.25,t=y/.5,l=Math.pow(Math.sin(Math.PI*Math.min(1,.04+t*.96)),.8);const x=p.getX(i)*l;p.setXYZ(i,x,y,-t*t*.17+Math.abs(x)*.45)}f.computeVertexNormals();
 const N=46,feuilles=new THREE.InstancedMesh(f,mat(0xffffff,{side:THREE.DoubleSide}),N*4),o=new THREE.Object3D(),c=new THREE.Color();o.rotation.order='YXZ';let k=0;
 [[-3.85,-3.85],[3.85,-3.85],[-3.85,3.85],[3.85,3.85]].forEach(([x,z],q)=>{const g=pose(scene,x,0,z);cyl(g,.25,.19,.4,q%2?bleu:creme,0,.32,0);cyl(g,.235,.235,.01,terreau,0,.52,0);for(let i=0;i<4;i++){const a=i*Math.PI/2+.78,e=cyl(g,.017,.012,.2,chene,Math.cos(a)*.17,.09,Math.sin(a)*.17);e.rotation.set(Math.sin(a)*.12,0,-Math.cos(a)*.12)}
  for(let i=0;i<5;i++){const a=i*1.26,t=cyl(g,.009,.013,.75,vert,Math.cos(a)*.06,.86,Math.sin(a)*.06);t.rotation.set(Math.sin(a)*.12,0,-Math.cos(a)*.12)}
  for(let i=0;i<N;i++){const t=i/N,a=i*2.4+q,r=.05+.08*t;o.position.set(x+Math.sin(a)*r,.62+t*.72,z+Math.cos(a)*r);o.rotation.set(1.35-t*1.05+(i%3)*.08,a,0);o.scale.setScalar(.78+.3*((i*7)%5)/5);o.updateMatrix();feuilles.setMatrixAt(k,o.matrix);feuilles.setColorAt(k++,c.set([0x2f6b3c,0x3f8250,0x4f9660,0x2a5c3a][i%4]))}});
 feuilles.castShadow=feuilles.receiveShadow=true;feuilles.frustumCulled=false;scene.add(feuilles)}

// ---------- fusion : une seule géométrie par matière, pour rester fluide ----------
function fusionner(racine){racine.updateMatrixWorld(true);const inv=racine.matrixWorld.clone().invert(),lots=new Map(),m4=new THREE.Matrix4();
  (function lire(o){if(o.userData.mobile)return;if(o.isMesh&&o.visible&&!o.isInstancedMesh&&!o.material.transparent){const k=o.material.uuid+o.castShadow;lots.has(k)||lots.set(k,[]);lots.get(k).push(o)}o.children.forEach(lire)})(racine);
  for(const l of lots.values()){if(l.length<2)continue;const parts=l.map(o=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();return g.applyMatrix4(m4.multiplyMatrices(inv,o.matrixWorld))}),g=new THREE.BufferGeometry();
    for(const[n,t]of[['position',3],['normal',3],['uv',2]]){const a=new Float32Array(parts.reduce((s,p)=>s+p.attributes[n].array.length,0));let i=0;for(const p of parts){a.set(p.attributes[n].array,i);i+=p.attributes[n].array.length}g.setAttribute(n,new THREE.BufferAttribute(a,t))}
    const u=new THREE.Mesh(g,l[0].material);u.castShadow=l[0].castShadow;u.receiveShadow=true;l.forEach(o=>{[...o.children].forEach(e=>racine.attach(e));o.parent.remove(o)});racine.add(u)}}
[...desks,...walls].forEach(fusionner);
renderer.shadowMap.needsUpdate=true;
}
