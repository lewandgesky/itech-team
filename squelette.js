// Squelette : une pose est un tableau de nombres (bassin, dos, tête, pieds, mains) ; bras et jambes se plient tout seuls pour atteindre leur cible.
// Repère du personnage : origine au sol sous le bassin, y en haut, z devant, x vers sa gauche. Unités : mètres.
const PO={pos:0,bas:3,ven:6,tor:9,tet:12,pied:{'.L':15,'.R':23},main:{'.L':31,'.R':44},taille:57}; // pied : position 3, tangage, lacet, sens du genou 3 ; main : position 3, sens du coude 3, doigts 3, paume 3, courbure
const mixer=(a,b,k,r)=>{for(let i=0;i<PO.taille;i++)r[i]=a[i]+(b[i]-a[i])*k;return r};
class Squelette{
  constructor(rig,racine){
    this.rig=rig;this.h={};for(const k in rig.h)this.h[k]=new THREE.Vector3(...rig.h[k]);this.os={};
    const L=rig.os.map(k=>{const b=new THREE.Bone();b.name=k;b.position.copy(this.h[k]);racine.add(b);this.os[k]=b;return b});
    this.squelette=new THREE.Skeleton(L,rig.os.map(k=>new THREE.Matrix4().makeTranslation(-this.h[k].x,-this.h[k].y,-this.h[k].z)));
    const h=this.h,V=(a,b)=>b.clone().sub(a);this.bras={};this.jambe={};
    for(const[s,x]of[['.L',1],['.R',-1]]){
      const u=V(h['bras'+s],h['avant'+s]),l=V(h['avant'+s],h['main'+s]),X=V(h['main'+s],new THREE.Vector3(...rig.f3[s])).normalize(),Y=V(new THREE.Vector3(...rig.f5[s]),new THREE.Vector3(...rig.f2[s]));Y.addScaledVector(X,-X.dot(Y)).normalize();const N=new THREE.Vector3().crossVectors(X,Y).multiplyScalar(x);
      this.bras[s]={a:u.length(),b:l.length(),u:u.normalize(),l:l.normalize(),inv:new THREE.Quaternion().setFromRotationMatrix(this.base(X,N,x)).invert(),X,N,axe:new THREE.Vector3().crossVectors(X,N)};
      const c=V(h['cuisse'+s],h['jambe'+s]),m=V(h['jambe'+s],h['pied'+s]);this.jambe[s]={a:c.length(),b:m.length(),u:c.normalize(),l:m.normalize()}}
    this.hauteurCheville=h['pied.L'].y-rig.sol;this.hauteurBassin=h.bassin.y-rig.sol-.012;
    this.balance=new THREE.Quaternion()} // mouvement des tresses
  base(X,N,x){const Y=new THREE.Vector3().crossVectors(N,X).multiplyScalar(x),m=new THREE.Matrix4();m.makeBasis(X,x>0?Y:Y.negate(),N);return m} // toujours directe
  plier(p,q,a,b,pole,genou){ // deux segments : renvoie l'articulation du milieu, ramène q à portée
    const v=q.clone().sub(p),D=Math.min(v.length(),(a+b)*.999),u=v.normalize(),c=(a*a+D*D-b*b)/(2*a*D);const pl=pole.clone().addScaledVector(u,-pole.dot(u));if(pl.lengthSq()<1e-8)pl.set(0,0,1);pl.normalize();
    genou.copy(p).addScaledVector(u,a*c).addScaledVector(pl,a*Math.sqrt(Math.max(0,1-c*c)));q.copy(p).addScaledVector(u,D);return genou}
  poser(P){
    const h=this.h,o=this.os,Q=THREE.Quaternion,V3=THREE.Vector3,E=(i,k=1)=>new Q().setFromEuler(new THREE.Euler(P[i]*k,P[i+1]*k,P[i+2]*k,'YXZ')),V=i=>new V3(P[i],P[i+1],P[i+2]);
    const suit=(e,p,q)=>{o[e].quaternion.copy(q);o[e].position.copy(h[e]).sub(h[p]).applyQuaternion(o[p].quaternion).add(o[p].position)};
    o.bassin.position.set(P[0],P[1],P[2]);o.bassin.quaternion.copy(E(PO.bas));
    suit('ventre','bassin',o.bassin.quaternion.clone().multiply(E(PO.ven)));suit('torse','ventre',o.ventre.quaternion.clone().multiply(E(PO.tor)));
    suit('cou','torse',o.torse.quaternion.clone().multiply(E(PO.tet,.35)));suit('tete','cou',o.cou.quaternion.clone().multiply(E(PO.tet,.65)));
    suit('meche','torse',o.torse.quaternion.clone().multiply(this.balance));
    // les tresses se balancent depuis la base du cou
    {const c=h.cou.clone().sub(h.torse),d=c.clone().applyQuaternion(this.balance).sub(c).applyQuaternion(o.torse.quaternion);o.meche.position.sub(d)}
    for(const s of['.L','.R']){
      const J=this.jambe[s],i=PO.pied[s],hq='cuisse'+s,g=new V3(),ch=V(i);suit(hq,'bassin',o.bassin.quaternion);const hp=o[hq].position;this.plier(hp,ch,J.a,J.b,V(i+5),g);
      o[hq].quaternion.setFromUnitVectors(J.u,g.clone().sub(hp).normalize());o['jambe'+s].position.copy(g);o['jambe'+s].quaternion.setFromUnitVectors(J.l,ch.clone().sub(g).normalize());
      o['pied'+s].position.copy(ch);o['pied'+s].quaternion.setFromEuler(new THREE.Euler(P[i+3],P[i+4],0,'YXZ'));
      const B=this.bras[s],j=PO.main[s],x=s==='.L'?1:-1,e=new V3(),w=V(j);suit('bras'+s,'torse',o.torse.quaternion);const sh=o['bras'+s].position;this.plier(sh,w,B.a,B.b,V(j+3),e);
      const RL=new Q().setFromUnitVectors(B.l,w.clone().sub(e).normalize()),X=V(j+6).normalize(),N=V(j+9);N.addScaledVector(X,-X.dot(N)).normalize();const RH=new Q().setFromRotationMatrix(this.base(X,N,x)).multiply(B.inv);
      o['bras'+s].quaternion.setFromUnitVectors(B.u,e.clone().sub(sh).normalize());o['avant'+s].position.copy(e);o['avant'+s].quaternion.copy(RL);
      const tw=RH.clone().multiply(RL.clone().invert());if(tw.w<0)tw.set(-tw.x,-tw.y,-tw.z,-tw.w);suit('tors'+s,'avant'+s,new Q().slerp(tw,.55).multiply(RL));
      o['main'+s].position.copy(w);o['main'+s].quaternion.copy(RH);suit('doigts'+s,'main'+s,RH.clone().multiply(new Q().setFromAxisAngle(B.axe,P[j+12])))}
  }
  // centre d'un objet tenu dans la main, dans le repère du personnage
  prise(s,av=.088,pa=.045){const B=this.bras[s],m=this.os['main'+s];return new THREE.Vector3().addScaledVector(B.X,av).addScaledVector(B.N,pa).applyQuaternion(m.quaternion).add(m.position)}
}
