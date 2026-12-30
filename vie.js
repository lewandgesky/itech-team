// La vie du bureau : se lever, marcher, prendre un café, chercher un livre ou un papier, regarder dehors, discuter… puis se rasseoir.
{
const V3=THREE.Vector3,rad=Math.PI/180,borne=(x,a,b)=>Math.max(a,Math.min(b,x)),doux=k=>k*k*(3-2*k),hasard=(a,b)=>a+Math.random()*(b-a),angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const mobiles=[];let dt=0,temps=0;

// ---------- où peut-on marcher ? une grille de 10 cm, avec le mobilier et une marge ----------
const N=86,PAS=.1,COIN=-4.25,MARGE=.25,plein=new Uint8Array(N*N);
const versSol=(i,x,z)=>new V3(x,0,z).applyAxisAngle(new V3(0,1,0),i*Math.PI/2); // repère du mur i -> salle
function occuper(i,x0,x1,z0,z1){const a=versSol(i,x0,z0),b=versSol(i,x1,z1),X0=Math.min(a.x,b.x)-MARGE,X1=Math.max(a.x,b.x)+MARGE,Z0=Math.min(a.z,b.z)-MARGE,Z1=Math.max(a.z,b.z)+MARGE;
  for(let k=0;k<N*N;k++){const x=COIN+(k%N)*PAS,z=COIN+(k/N|0)*PAS;if(x>X0&&x<X1&&z>Z0&&z<Z1)plein[k]=1}}
for(let i=0;i<4;i++){const z=-2.9;occuper(i,-.9,.9,z+.08,z+.8);occuper(i,.38,.9,z-.6,z+.1);occuper(i,-.38,.18,z-.86,z+.1);occuper(i,-1.25,-1,z+.22,z+.48); // bureau, retour, fauteuil, corbeille
  for(const x of[-2.35,2.35])occuper(i,x-.78,x+.78,-4.5,-4.05);occuper(i,-4.4,-3.6,-4.4,-3.6)}
const caseDe=p=>borne(Math.round((p.x-COIN)/PAS),0,N-1)+N*borne(Math.round((p.z-COIN)/PAS),0,N-1),lieu=k=>new V3(COIN+(k%N)*PAS,0,COIN+(k/N|0)*PAS);
function libre(k,occ){if(!occ[k])return k;let m=-1,d=1e9;const x=k%N,z=k/N|0;for(let j=0;j<N*N;j++)if(!occ[j]){const e=(j%N-x)**2+((j/N|0)-z)**2;if(e<d){d=e;m=j}}return m}
function chemin(a,b,gens){
  const occ=plein.slice();for(const g of gens)for(let k=0;k<N*N;k++)if(lieu(k).distanceToSquared(g)<.2)occ[k]=1;
  const s=libre(caseDe(a),occ),t=libre(caseDe(b),occ),cout=new Float32Array(N*N).fill(1e9),d=new Int32Array(N*N).fill(-1),tas=[[0,s]];cout[s]=0;const tx=t%N,tz=t/N|0;
  while(tas.length){let m=0;for(let i=1;i<tas.length;i++)if(tas[i][0]<tas[m][0])m=i;const[,k]=tas.splice(m,1)[0];if(k===t)break;const x=k%N,z=k/N|0;
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const X=x+i,Z=z+j,q=X+N*Z;if(!i&&!j||X<0||Z<0||X>=N||Z>=N||occ[q])continue;const c=cout[k]+Math.hypot(i,j);if(c<cout[q]-1e-6){cout[q]=c;d[q]=k;tas.push([c+Math.hypot(X-tx,Z-tz),q])}}}
  let r=[t];while(d[r[0]]>=0)r.unshift(d[r[0]]);const pts=r.map(lieu),voit=(p,q)=>{const n=Math.ceil(p.distanceTo(q)/.05);for(let i=0;i<=n;i++)if(occ[caseDe(p.clone().lerp(q,i/n))])return false;return true};
  let c=[pts[0]];for(let i=0;i<pts.length-1;){let j=pts.length-1;while(j>i+1&&!voit(pts[i],pts[j]))j--;c.push(pts[j]);i=j}
  c=[a.clone(),...c,b.clone()].filter((p,i,l)=>!i||p.distanceTo(l[i-1])>.04);
  for(let n=0;n<3;n++){const e=[c[0]];for(let i=0;i<c.length-1;i++){const p=c[i],q=c[i+1],L=p.distanceTo(q),k=Math.min(.25,.35/L);if(i)e.push(p.clone().lerp(q,k));if(i<c.length-2)e.push(q.clone().lerp(p,k))}e.push(c[c.length-1]);c=e}
  return c}

// ---------- objets tenus ----------
const objet=(...m)=>{const g=new THREE.Group();for(const[geo,mat,x=0,y=0,z=0,rx=0,rz=0]of m){const o=add(g,geo,mat,x,y,z);o.rotation.x=rx;o.rotation.z=rz}g.visible=false;scene.add(g);return g};
const faireLivre=c=>objet([new THREE.BoxGeometry(.15,.006,.21),mat(c),-.072,0,0,0,-.2],[new THREE.BoxGeometry(.15,.006,.21),mat(c),.072,0,0,0,.2],[new THREE.BoxGeometry(.14,.012,.198),white,-.07,.008,0,0,-.2],[new THREE.BoxGeometry(.14,.012,.198),white,.07,.008,0,0,.2]);
const faireFeuille=()=>objet([new THREE.BoxGeometry(.21,.002,.297),white],[new THREE.BoxGeometry(.15,.0012,.012),mat(0x1f3a5f),-.01,.0015,-.11],...[0,1,2,3,4].map(i=>[new THREE.BoxGeometry(i===4?.09:.15,.0012,.005),mat(0x9aa1ad),i===4?-.04:-.01,.0015,-.07+i*.035]));
const filet=objet([new THREE.CylinderGeometry(.004,.004,.075,8),mat(0x3a2216)]);
const ombreT=tex(128,128,g=>{const d=g.createRadialGradient(64,64,6,64,64,62);d.addColorStop(0,'#0009');d.addColorStop(.5,'#0004');d.addColorStop(1,'#0000');g.fillStyle=d;g.fillRect(0,0,128,128)});

// ---------- un personnage ----------
class Personne{
  constructor(root,n,mains,style){
    this.n=n;this.root=root;this.C=root.userData.corps;this.bureau=desks[n-1];this.style=style;const A=this.C.rig.assis.bassin[1],C=this.C,h=C.h;
    this.siege=new V3(A[0],0,A[2]);this.K=C.rig.k;scene.add(root);this.P=new Float64Array(PO.taille);this.de=new Float64Array(PO.taille);this.vers_=new Float64Array(PO.taille);
    this.debout=0;this.ph=0;this.amp=0;this.v=0;this.t0=Math.random()*9;this.tete=[0,0];this.libre=true;this.tient=null;this.bras=0;this.meche=[0,0];this.vit=[0,0];this.sens=0;
    // pose assise : les mains sur le clavier, la souris, ou les bras croisés
    this.assise=t=>{const p=new Float64Array(PO.taille),s=Math.sin(t*1.5);p[0]=0;p[1]=A[1];p[2]=0;
      p[PO.ven]=style.dos+s*.008;p[PO.tor+1]=style.tourne;p[PO.tet]=style.nuque+Math.sin(t*.37)*.02;p[PO.tet+1]=style.regard+Math.sin(t*.23)*.05;p[PO.tet+2]=style.penche||0;
      for(const[c,x]of[['.L',1],['.R',-1]]){const i=PO.pied[c],j=PO.main[c],m=mains[c],hx=h['cuisse'+c].x-h.bassin.x;p.set([hx+x*.055,C.hauteurCheville,h['cuisse'+c].z-h.bassin.z+.39*this.K,0,x*4*rad,0,1,.6],i);
        const f=this.frappe(t,x),W=C.rig.assis['main'+c][1],q=m.map((v,a)=>a<3?W[a]-(a===0?A[0]:a===2?A[2]:0):v);q[1]+=f*.006;if(style.souris===c){q[0]+=Math.sin(t*.7)*.012;q[2]+=Math.sin(t*.9+1)*.008}p.set(q,j);p[j+12]=f*.16}
      return p};
    // pose debout, bras le long du corps, avec un léger balancement
    this.droite=t=>{const p=new Float64Array(PO.taille),s=Math.sin(t*1.4),u=Math.sin(t*.45);p[0]=u*.012;p[1]=C.hauteurBassin-.004;p[PO.bas+2]=u*.012;p[PO.ven]=.01+s*.008;p[PO.tor+2]=-u*.012;p[PO.tet]=.02;p[PO.tet+1]=Math.sin(t*.31)*.12;
      for(const[c,x]of[['.L',1],['.R',-1]]){p.set([(h['pied'+c].x-h.bassin.x)*.60,C.hauteurCheville,h['pied'+c].z-h.bassin.z+.012,0,x*.12,x*.08,0,1],PO.pied[c]);this.main(p,c,this.epaule(c).add(new V3(x*.085,-this.bras_(c)*.975,.045)),[x*.25,0,-1],[-x*.02,-1,.16],[-x,0,.25],.15)}return p};
    this.but=this.assise;this.k=1;this.duree=1;
    this.ombre=add(root,new THREE.PlaneGeometry(.75,.75),new THREE.MeshBasicMaterial({map:ombreT,transparent:true,depthWrite:false}),0,.006,0);this.ombre.rotation.x=-Math.PI/2;this.ombre.castShadow=this.ombre.receiveShadow=false;this.ombre.visible=false;
    this.ombres=[];root.traverse(o=>{if(o.castShadow)this.ombres.push(o)});this.placer(this.chezSoi(0,0),this.bureau.rotation.y)}
  frappe(t,x){if(this.style.souris===(x>0?'.L':'.R')||this.style.croises)return 0;const r=Math.sin(t*.6+x)+Math.sin(t*.23+x*2);return r>-.5?Math.max(0,Math.sin(t*11+x*1.7))*Math.max(0,Math.sin(t*4.3+x)):0}
  bras_(c){return this.C.bras[c].a+this.C.bras[c].b}
  epaule(c){const h=this.C.h;return h['bras'+c].clone().sub(h.bassin).setY(h['bras'+c].y-h.bassin.y+this.C.hauteurBassin)}
  main(p,c,w,coude,doigts,paume,courbe=.1){p.set([w.x,w.y,w.z,...coude,...doigts,...paume,courbe],PO.main[c])}
  chezSoi(x,z){return this.bureau.localToWorld(new V3(this.siege.x+x,0,this.siege.z+z))}
  placer(p,y){this.root.position.set(p.x,0,p.z);this.root.rotation.y=y;this.cap=y}
  local(m){return this.root.worldToLocal(m.clone())}
  pose(f,d=.6){this.de.set(this.P);this.but=f;this.k=0;this.duree=d}
  // marche : appui, poussée sur la pointe, passage du pied ; bras en opposition
  marche(t){const p=this.droite(t),a=this.amp,f=this.ph,C=this.C,h=C.h,E=.32*this.K*a;p[1]+=(-.030-.027*Math.cos(2*f-.6))*this.K*a;p[0]+=Math.sin(f)*.014*a;p[PO.bas]=.03*a;p[PO.bas+1]=-Math.cos(f)*.09*a;p[PO.bas+2]=Math.sin(f)*.025*a;p[PO.tor+1]=Math.cos(f)*.15*a;p[PO.tet+1]=p[PO.tet+1]*(1-a)-Math.cos(f)*.05*a;p[PO.ven]=.045*a;
    for(const[c,x]of[['.L',1],['.R',-1]]){const u=(((f+(x>0?0:Math.PI))/(2*Math.PI))%1+1)%1,i=PO.pied[c];let z,y=0,r=0;
      if(u<.6){const k=u/.6;z=E*(1-2*k);r=k<.15?-.28*(1-k/.15):k>.6?.62*doux((k-.6)/.4):0;y=k>.6?.075*doux((k-.6)/.4):k<.15?.012*(1-k/.15):0}else{const k=(u-.6)/.4;z=-E+2*E*doux(k);y=.075*(1-doux(k))+.075*Math.sin(Math.PI*k)+.012*k;r=.62*(1-doux(Math.min(1,k*1.5)))-.28*doux(Math.max(0,k*2-1))}
      p[i]=(h['pied'+c].x-h.bassin.x)*(.60-.22*a);p[i+1]+=y*a;p[i+2]+=z;p[i+3]=r*a;p[i+4]*=1-.5*a;
      const j=PO.main[c],b=Math.cos(2*Math.PI*(u+.02))*-a;p[j+2]+=b*.17+.02*a;p[j+1]+=(.035+Math.max(0,b)*.05)*a;p[j+7]=-1;p[j+8]=.16+b*.28;p[j+12]+=.22*a}
    return p}
  maj(){
    {const t=temps+this.t0;this.k=Math.min(1,this.k+dt/this.duree);const b=this.but(t);mixer(this.de,b,doux(this.k),this.P)}
    // main qui porte : prend le pas sur la pose
    this.bras=borne(this.bras+(this.porte?dt:-dt)*3,0,1);if(this.porte)this.dernier=this.porte;if(this.bras>0&&this.dernier){const q=this.P.slice();this.dernier(q,temps+this.t0);const k=doux(this.bras);for(const c of this.dernier.mains)for(let i=0;i<13;i++){const j=PO.main[c]+i;this.P[j]+=(q[j]-this.P[j])*k}}
    // tête tournée vers ce qu'on regarde
    let y=0,x=0;const r=this.root.userData.regard;if(r){const l=this.local(r).sub(this.C.os.tete.position);y=borne(Math.atan2(l.x,l.z)-this.P[PO.bas+1]-this.P[PO.tor+1],-1.1,1.1);x=borne(-Math.atan2(l.y,Math.hypot(l.x,l.z)),-.35,.5);if(Math.abs(Math.atan2(l.x,l.z))>2.2)y=x=0}
    const e=1-Math.exp(-dt*4.5);this.tete[0]+=((r?y:0)-this.tete[0])*e;this.tete[1]+=((r?x:0)-this.tete[1])*e;const w=r?1:0;this.ww=(this.ww||0)+(w-(this.ww||0))*e;this.P[PO.tet+1]=this.P[PO.tet+1]*(1-this.ww)+this.tete[0];this.P[PO.tet]=this.P[PO.tet]*(1-this.ww*.5)+this.tete[1];
    // tresses : ressort amorti entraîné par la marche
    const vs=[this.v*.10+Math.sin(this.ph*2)*.05*this.amp,this.sens*.10+Math.sin(this.ph)*.05*this.amp];for(let i=0;i<2;i++){this.vit[i]+=((vs[i]-this.meche[i])*38-this.vit[i]*5)*Math.min(dt,.04);this.meche[i]+=this.vit[i]*Math.min(dt,.04)}
    this.C.balance.setFromEuler(new THREE.Euler(borne(this.meche[0],-.1,.2),0,borne(this.meche[1],-.15,.15)));if(this.C.surDebout)this.C.surDebout(doux(this.debout));
    this.C.poser(this.P);
    if(this.tient){const{o,f}=this.tient;f(o)}
  }
  // l'objet suit la main, reste droit
  *saisir(o,c,depuis){const a=depuis||this.local(o.position);o.visible=true;this.root.add(o);const q0=o.quaternion.clone();let k=0;this.tient={o,f:o=>{k=Math.min(1,k+dt*5);const p=this.C.prise(c);o.position.copy(a).lerp(p,doux(k));o.quaternion.setFromEuler(new THREE.Euler(this.bascule||0,0,0))}};yield*attendre(.2)}
  lacher(o,parent,p){this.tient=null;parent.add(o);o.position.copy(p);o.rotation.set(0,0,0)}
  // la main c va placer l'objet qu'elle tient (ou va prendre) au point m du monde
  tendre(c,m,d=.7,penche=.12,base=this.droite){const x=c==='.L'?1:-1;this.pose(t=>{const p=base(t),l=this.local(m),X=new V3(-x*.15,0,1).normalize(),Nn=new V3(-x,0,-.15).normalize();p[PO.ven]+=penche;p[PO.tor]+=penche*.5;p[PO.tet]+=.12;this.main(p,c,l.sub(X.clone().multiplyScalar(.088)).sub(Nn.clone().multiplyScalar(.045)),[x*.7,-.9,-.3],X.toArray(),Nn.toArray(),.3);return p},d);return attendre(d)}
}
function*attendre(s){let t=0;while(t<s){yield;t+=dt}}

// ---------- déplacements ----------
function*pivoter(p,cap){let d=angle(cap-p.cap);if(Math.abs(d)<.05)return;p.pose(t=>p.marche(t),.25);while(Math.abs(d=angle(cap-p.cap))>.02){const v=borne(d*4,-2.6,2.6);p.amp+=(.28*Math.min(1,Math.abs(d)*2)-p.amp)*Math.min(1,dt*8);p.ph+=dt*6.5;p.cap+=v*dt;p.root.rotation.y=p.cap;p.sens=v*.3;yield}p.sens=0}
function*aller(p,but,cap,direct){
  let pts,L,tot,s=0;const tracer=()=>{const autres=mobiles.filter(q=>q!==p&&q.debout>.3&&(!q.enMarche||q.v<.15)).map(q=>q.root.position);pts=chemin(p.root.position,but,autres);mesurer()},
    mesurer=()=>{L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+pts[i].distanceTo(pts[i-1]));tot=L[L.length-1];s=0};
  if(direct){pts=[p.root.position.clone(),...direct];mesurer()}else tracer();
  const en=s=>{s=borne(s,0,tot);let i=1;while(i<L.length-1&&L[i]<s)i++;return pts[i-1].clone().lerp(pts[i],(s-L[i-1])/Math.max(1e-6,L[i]-L[i-1]))};
  if(tot>.05){const d=en(.3).sub(p.root.position);if(Math.abs(angle(Math.atan2(d.x,d.z)-p.cap))>.7)yield*pivoter(p,Math.atan2(d.x,d.z));
    p.enMarche=true;p.pose(t=>p.marche(t),.3);let att=0,revu=0;
    while(tot-s>.012){let vm=Math.min(1.0*p.K,Math.sqrt(2*1.5*Math.max(.004,tot-s)));
      // quelqu'un devant : on contourne s'il est arrêté, sinon la personne de rang supérieur laisse passer
      revu-=dt;for(const q of mobiles)if(q!==p&&q.debout>.3){const e=q.root.position.clone().sub(p.root.position),d=e.length(),devant=e.dot(new V3(Math.sin(p.cap),0,Math.cos(p.cap)))/Math.max(d,.01);if(d>1.15||devant<(d<.6?-.1:.35))continue;
        const arret=!q.enMarche||q.v<.15;if(arret&&!direct){if(revu<0&&d<1){tracer();revu=.6}}else if((q.n<p.n||arret)&&att<6){vm=0;att+=dt}}
      p.v+=borne(vm-p.v,-3.5*dt,1.8*dt);s+=p.v*dt;const pos=en(s),d=en(s+.22).sub(pos);if(d.lengthSq()>1e-5&&tot-s>.1){const e=angle(Math.atan2(d.x,d.z)-p.cap),r=borne(e*7,-3.2,3.2);p.cap+=r*dt;p.sens=r*.3}
      p.root.position.copy(pos);p.root.rotation.y=p.cap;p.amp+=(borne(p.v/(1.0*p.K),0,1)-p.amp)*Math.min(1,dt*7);p.ph+=p.v*dt/(1.067*p.K)*2*Math.PI;yield}
    p.v=0;p.enMarche=false;p.sens=0}
  if(cap!==undefined)yield*pivoter(p,cap);p.pose(p.droite,.35);p.amp=0;yield*attendre(.3)}

// se lever : on ramène les pieds, on se penche, on pousse ; le fauteuil recule. S'asseoir : l'inverse.
const RECUL=.40;
function*lever(p,sens=1){
  const a=p.assise,b=p.droite,D=1.7,f=p.bureau.userData.fauteuil,z0=f.userData.z0,dz=-.07;let k=sens>0?0:1;const mi=new Float64Array(PO.taille);
  if(sens>0){p.debout_=true;ombresFixes(p,false);renderer.shadowMap.needsUpdate=true}
  const courbe=(t,k)=>{const A=a(t),B=b(t),u=doux(borne((k-.22)/.68,0,1)),pieds=doux(borne(k/.38,0,1)),m=doux(borne(k/.55,0,1)),r=mixer(A,B,u,new Float64Array(PO.taille));
    r[1]=A[1]+(B[1]-A[1])*u;const pli=Math.sin(Math.PI*borne(k/.85,0,1));r[2]+=pli*.07;r[PO.ven]+=pli*.38;r[PO.tor]+=pli*.16;r[PO.tet]-=pli*.22;
    for(const c of['.L','.R']){const i=PO.pied[c];for(let j=0;j<5;j++)r[i+j]=A[i+j]+(B[i+j]-A[i+j])*pieds;r[i+1]+=Math.sin(Math.PI*pieds)*.025;for(let j=5;j<8;j++)r[i+j]=A[i+j]+(B[i+j]-A[i+j])*u;
      const w=PO.main[c];for(let j=0;j<13;j++)r[w+j]=A[w+j]+(B[w+j]-A[w+j])*m;r[w+2]+=Math.sin(Math.PI*m)*.10;r[w+1]+=Math.sin(Math.PI*m)*.03}return r};
  p.pose(t=>courbe(t,k),.25);
  while(sens>0?k<1:k>0){k=borne(k+sens*dt/D,0,1);p.debout=doux(borne((k-.3)/.6,0,1));const c=doux(borne((k-.28)/.6,0,1));f.position.z=z0-RECUL*c;const q=p.chezSoi(0,dz*c);p.root.position.set(q.x,0,q.z);p.ombre.material.opacity=c;yield}
  if(sens>0)p.pose(p.droite,.1);else{p.pose(p.assise,.15);p.debout_=false;ombresFixes(p,true);renderer.shadowMap.needsUpdate=true}yield*attendre(.12)}
function ombresFixes(p,v){for(const o of p.ombres)o.castShadow=v;p.ombre.visible=!v}
const PORTE=-1.12; // passage à gauche du bureau
function*sortir(p){yield*lever(p,1);yield*aller(p,null,undefined,[p.bureau.localToWorld(new V3(p.siege.x-.35,0,p.siege.z-.09)),p.bureau.localToWorld(new V3(PORTE,0,p.siege.z-.16))])}
function*rentrer(p){yield*aller(p,p.bureau.localToWorld(new V3(PORTE-.12,0,p.siege.z-.16)));yield*aller(p,null,p.bureau.rotation.y,[p.bureau.localToWorld(new V3(PORTE+.25,0,p.siege.z-.12)),p.chezSoi(0,-.07)]);p.placer(p.chezSoi(0,-.07),p.bureau.rotation.y)}

// ---------- ce qu'on tient en marchant ----------
const porterTasse=p=>{const f=(P,t)=>{const x=-1,s=p.epaule('.R'),X=new V3(.25,.05,1).normalize(),Nn=new V3(1,0,-.25).normalize(),b=Math.sin(p.ph*2)*.006*p.amp,c=new V3(s.x+.03,s.y-.27+b,.27);p.main(P,'.R',c.sub(X.clone().multiplyScalar(.088)).sub(Nn.clone().multiplyScalar(.045)),[-.6,-1,-.5],X.toArray(),Nn.toArray(),.32)};f.mains=['.R'];return f};
const boire=p=>t=>{const P=p.droite(t),h=p.C.h,b=new V3(h.tete.x-h.bassin.x,h.tete.y-h.bassin.y+p.C.hauteurBassin+(p.style.bouche||-.062),.185*p.K+(p.style.devant||.045)),X=new V3(.55,.12,.8).normalize(),Nn=new V3(.8,0,-.55).normalize();P[PO.tet]=-.10;P[PO.tet+1]=0;p.main(P,'.R',b.sub(X.clone().multiplyScalar(.088)).sub(Nn.clone().multiplyScalar(.045)),[-1,-.7,-.1],X.toArray(),Nn.toArray(),.32);return P};
function*gorgee(p){const f=p.porte;p.porte=null;p.pose(boire(p),.8);yield*attendre(.75);for(let k=0;k<1;k+=dt/1.3){p.bascule=-.42*Math.sin(Math.PI*Math.min(1,k));yield}p.bascule=0;p.porte=f;p.pose(p.droite,.7);yield*attendre(.7)}
const lire=(p,haut=0)=>{const f=(P,t)=>{const s=(p.epaule('.L').y+p.epaule('.R').y)/2;for(const[c,x]of[['.L',1],['.R',-1]])p.main(P,c,new V3(x*.135,s-.30+haut,.20),[x*.8,-1,-.3],[-x*.2,.52,.85],[-x*.25,.85,-.52],.12)};f.mains=['.L','.R'];return f};
const tenirOuvert=(p,o)=>{o.visible=true;p.root.add(o);p.tient={o,f:o=>{const a=p.C.prise('.L',.085,.04),b=p.C.prise('.R',.085,.04);o.position.copy(a).lerp(b,.5);o.rotation.set(.55,Math.PI,0,'YXZ')}}};

// ---------- activités ----------
const auMur=(i,x,z)=>[versSol(i,x,z),i*Math.PI/2+Math.PI],point=(i,x,y,z)=>versSol(i,x,z).setY(y);
function*cafe(p){
  const tasse=p.bureau.userData.tasse,ici=tasse.userData.ici,surTable=p.bureau.localToWorld(ici.clone().setY(ici.y+.045));
  const h=tasse.position.clone();
  yield*lever(p,1);yield*p.tendre('.R',surTable,.75,.34);scene.attach(tasse);yield*p.saisir(tasse,'.R');p.porte=porterTasse(p);p.pose(p.droite,.6);yield*attendre(.55);
  yield*aller(p,null,undefined,[p.bureau.localToWorld(new V3(p.siege.x-.35,0,p.siege.z-.09)),p.bureau.localToWorld(new V3(PORTE,0,p.siege.z-.16))]);
  const[q,c]=auMur(2,-2.93,-3.78),m=point(2,-2.77,.852,-4.12);yield*aller(p,q,c);
  p.root.userData.regard=m;p.porte=null;yield*p.tendre('.R',m.clone().setY(.895),.8,.16);p.lacher(tasse,scene,m);tasse.rotation.y=2;p.pose(p.droite,.7);yield*attendre(.8);
  filet.position.copy(m).setY(.94);filet.visible=true;yield*attendre(2.6);filet.visible=false;yield*attendre(.3);
  yield*p.tendre('.R',m.clone().setY(.895),.7,.16);yield*p.saisir(tasse,'.R');p.porte=porterTasse(p);p.pose(p.droite,.6);p.root.userData.regard=null;yield*attendre(.6);
  yield*pivoter(p,p.cap+2.2);p.pose(p.droite,.3);yield*gorgee(p);if(Math.random()<.5){yield*attendre(1.5);yield*gorgee(p)}
  yield*rentrer(p);p.porte=null;yield*p.tendre('.R',surTable,.8,.34);p.lacher(tasse,p.bureau,ici);p.pose(p.droite,.5);yield*attendre(.4);yield*lever(p,-1)}
function*livre(p){
  yield*sortir(p);const mur=p.n===3?2:1,x=mur===2?2.62:-2.02,[q,c]=auMur(mur,x-.15,-3.80),m=point(mur,x,.97,-4.18);yield*aller(p,q,c);p.root.userData.regard=m;yield*attendre(.8);
  yield*p.tendre('.R',m,.8,.12);const o=p.livre;tenirOuvert(p,o);p.porte=lire(p);p.pose(p.droite,.6);p.root.userData.regard=null;yield*attendre(.4);yield*pivoter(p,p.cap+hasard(2,2.6));
  const base=t=>{const P=p.droite(t);P[PO.tet]=.42;P[PO.tet+1]=Math.sin(t*1.1)*.07;return P};p.pose(base,.5);yield*attendre(hasard(5,8));p.pose(p.droite,.5);yield*pivoter(p,c);
  p.porte=null;p.tient=null;o.visible=false;yield*p.tendre('.R',m,.6,.12);p.pose(p.droite,.5);yield*attendre(.4);yield*rentrer(p);yield*lever(p,-1)}
function*imprimer(p){
  yield*sortir(p);const[q,c]=auMur(3,1.92,-3.72),m=point(3,2.07,.78,-4.02);yield*aller(p,q,c);p.root.userData.regard=m;yield*attendre(1.2);yield*p.tendre('.R',m,.8,.26);
  const o=p.feuille;tenirOuvert(p,o);p.porte=lire(p,.02);p.root.userData.regard=null;const base=t=>{const P=p.droite(t);P[PO.tet]=.36;P[PO.tet+1]=Math.sin(t*1.3)*.06;return P};p.pose(base,.6);yield*attendre(3.2);
  yield*rentrer(p);p.porte=null;yield*p.tendre('.R',p.bureau.localToWorld(new V3(-.42,.80,.24)),.7,.3);p.tient=null;o.visible=false;p.pose(p.droite,.4);yield*attendre(.3);yield*lever(p,-1)}
const hanches=p=>t=>{const P=p.droite(t);for(const[c,x]of[['.L',1],['.R',-1]]){const h=p.C.hauteurBassin;p.main(P,c,new V3(x*.175*p.K,h+.095,.03),[x,.05,-.55],[-x*.45,-.55,.7],[-x*.75,-.1,-.6],.1)}return P};
function*fenetre(p){yield*sortir(p);const[q,c]=auMur(1,p.n===3?-1.45:1.4,-3.72);yield*aller(p,q,c);p.pose(hanches(p),.8);p.root.userData.regard=point(1,p.n===3?-2.4:2.4,1.75,-5.5);yield*attendre(hasard(5,8));p.root.userData.regard=null;yield*rentrer(p);yield*lever(p,-1)}
function*etirer(p){yield*lever(p,1);yield*attendre(.2);p.pose(t=>{const P=p.droite(t),s=Math.sin(t*1.3)*.05;P[PO.tet]=-.22;P[PO.ven]=-.06;P[PO.tor]=-.05;P[PO.tor+2]=s;for(const[c,x]of[['.L',1],['.R',-1]]){const e=p.epaule(c);p.main(P,c,new V3(e.x-x*.02+s,e.y+p.bras_(c)*.93,.03),[x,.1,.35],[-x*.25,1,0],[0,.15,1],-.1)}return P},1.2);yield*attendre(3.4);p.pose(p.droite,.9);yield*attendre(1);yield*lever(p,-1)}
// conversation : gestes de la main quand on parle, tête qui acquiesce quand on écoute
const parler=(p,parle)=>t=>{const P=p.droite(t),g=parle()?1:0;p.g=(p.g||0)+(g-(p.g||0))*Math.min(1,dt*4);const k=p.g;P[PO.tet]+=(1-k)*Math.max(0,Math.sin(t*3.1))*.10*(Math.sin(t*.7)>0?1:0)+k*Math.sin(t*2.7)*.04;
  for(const[c,x]of[['.L',1],['.R',-1]]){const j=PO.main[c],e=p.epaule(c),q=P.slice(),m=Math.sin(t*2.4+x*.9),n=Math.sin(t*1.7+x*2);p.main(q,c,new V3(e.x+x*(.05+n*.03),e.y-.29+m*.045,.24+n*.04),[x*.7,-1,-.4],[-x*.15,.25,1],[-x*.8,.55,0],.12);const w=k*(x>0?.75+.25*n:1);for(let i=0;i<13;i++)P[j+i]+=(q[j+i]-P[j+i])*w}return P};
const yeuxDe=p=>p.C.os.tete.getWorldPosition(new V3());
function*visite(p,q){
  q.invite=true;yield*sortir(p);const l=new V3(-1.16,0,-.22);yield*aller(p,q.bureau.localToWorld(l.clone()),q.bureau.rotation.y+Math.PI/2+.15);const T=hasard(8,12);p.pose(parler(p,()=>Math.sin(temps*.75)>-.15),.6);
  for(let t=0;t<T;t+=dt){p.root.userData.regard=yeuxDe(q);q.root.userData.regard=yeuxDe(p);yield}p.root.userData.regard=q.root.userData.regard=null;q.invite=false;yield*rentrer(p);yield*lever(p,-1)}
function*reunion(p,i,groupe){yield*sortir(p);const n=groupe.length,a=i*2*Math.PI/n+groupe.a,r=n>2?.62:.5;yield*aller(p,new V3(Math.sin(a)*r,0,Math.cos(a)*r),a+Math.PI);p.la=true;const cap=()=>Math.floor(temps/2.6)%n;p.pose(parler(p,()=>groupe.every(q=>q.la)&&cap()===i),.5);
  let t=0,att=0;while(t<11&&att<25){if(groupe.every(q=>q.la))t+=dt;else att+=dt;const j=cap()===i?(i+1)%n:cap();p.root.userData.regard=yeuxDe(groupe[j]);yield}p.fini=true;p.root.userData.regard=null;yield*attendre(i*1.1);p.la=false;yield*rentrer(p);yield*lever(p,-1)}
// petit signe de la main, assis ou debout
function*saluer(p){const base=p.but;p.pose(t=>{const P=p.assise(t),e=p.C.h['bras.R'],y=p.C.h['bras.R'].y-p.C.h.bassin.y+P[1];p.main(P,'.R',new V3(-.30*p.K,y+.10,.22),[-1,-.8,-.2],[Math.sin(temps*9)*.35,1,.1],[0,.05,1],-.15);P[PO.tet+2]=.06;return P},.55);yield*attendre(2.1);p.pose(p.assise,.6);yield*attendre(.6)}

// ---------- chef d'orchestre ----------
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;let prochain=5,dernieres=[];
const solos={cafe,livre,imprimer,fenetre,etirer};
function lancer(p,nom,...a){p.libre=false;p.activite=nom;const g=(solos[nom]||{visite,reunion,saluer}[nom])(p,...a);p.script=(function*(){yield*g;p.libre=true;p.activite=null;p.repos=temps+hasard(8,20)})()}
function reunir(){const g=mobiles.filter(q=>q.libre&&!q.invite);if(g.length<2)return;g.a=hasard(0,6);g.forEach((q,i)=>{q.la=false;lancer(q,'reunion',i,g)})}
function choisir(){
  const dispo=mobiles.filter(p=>p.libre&&!p.invite&&!(p.repos>temps)),dehors=mobiles.filter(p=>!p.libre&&p.activite!=='saluer').length;if(!dispo.length||dehors>1)return;
  const p=dispo[Math.random()*dispo.length|0],pris=mobiles.map(q=>q.activite);
  let liste=['cafe','cafe','livre','imprimer','fenetre','etirer','visite','reunion'].filter(n=>!pris.includes(n)&&n!==dernieres[0]&&n!==p.derniere);if(dehors)liste=liste.filter(n=>n!=='reunion');
  const n=liste[Math.random()*liste.length|0];if(!n)return;p.derniere=n;dernieres=[n];
  if(n==='visite'){const q=dispo.filter(q=>q!==p)[0];if(q)lancer(p,n,q)}
  else if(n==='reunion')reunir();
  else lancer(p,n)}

// réglages propres à chaque personne : mains (poignet, coude, doigts, paume) dans le repère du bureau, en décimètres
const GENS={
  christelle:{mains:{'.L':[1.75,8.28,.55,.9,-.7,-.5,-.08,-.12,1,0,-1,-.1],'.R':[-1.15,8.3,.62,-.9,-.7,-.5,.2,-.12,1,0,-1,-.1]},style:{souris:'.R',dos:6*rad,tourne:3*rad,regard:11*rad,nuque:-5*rad}},
  lorinda:{mains:{'.L':[2.15,8.3,.42,.95,-.7,-.5,-.22,-.12,1,0,-1,-.1],'.R':[.35,8.3,.42,-.9,-.7,-.5,.3,-.12,1,0,-1,-.1]},style:{dos:6*rad,tourne:5*rad,regard:10*rad,nuque:-4*rad,penche:-4*rad}},
  doni:{mains:{'.R':[-.72,8.72,-.12,-1,-.55,-.35,1,.02,-.42,0,-.25,-1],'.L':[-1.02,8.16,-.52,1,-.55,-.35,-1,.10,-.45,0,.1,-1]},style:{croises:true,dos:2*rad,tourne:0,regard:0,nuque:0}}
};
const cone=new THREE.Frustum(),mvp=new THREE.Matrix4(),boule=new THREE.Sphere(new V3(),1.15);
window.Vie={mobiles,reunir,
  accueillir(root,n,nom){const G=GENS[nom];for(const c in G.mains)G.mains[c].push(0);const p=new Personne(root,n,G.mains,G.style);p.nom=nom;p.livre=faireLivre([0xd98c5f,0x2f8f77,0x7a4be0][n-1]);p.feuille=faireFeuille();mobiles.push(p);p.maj();return p},
  // toucher quelqu'un devant son bureau : il ou elle fait signe
  saluer(n){const p=mobiles.find(p=>p.n===n);if(p&&p.libre&&!p.invite)lancer(p,'saluer')},
  lancer(n,nom,m){const p=mobiles.find(p=>p.n===n);if(p.libre)lancer(p,nom,mobiles.find(q=>q.n===m))},
  bouge(){return mobiles.some(p=>!p.libre)},
  avancer(d,camera){dt=Math.min(d,.05);temps+=dt;if(!calme&&!Vie.pause&&(prochain-=dt)<0){prochain=hasard(5,12);choisir()}
    mvp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);cone.setFromProjectionMatrix(mvp);
    for(const p of mobiles){if(p.script&&p.script.next().done)p.script=null;boule.center.copy(p.root.position).setY(.85);p.root.visible=cone.intersectsSphere(boule);p.maj()}}
};
}
