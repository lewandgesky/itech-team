// Chargement : tout se prépare par petites étapes derrière l'écran d'accueil, puis la salle apparaît d'un coup, déjà fluide.
{
// Images des cadres : fichiers cadre-<bureau>-<n>.webp, et photo-<bureau>-<n>.jpg pour la version nette quand elle existe
const CADRES={
  1:{titres:['La Dame à l’hermine, Léonard de Vinci','La Joconde, Léonard de Vinci','Image choisie par Mr Doni']},
  2:{titres:['Christelle','Christelle','Christelle'],net:true},
  3:{titres:['Lorinda','Lorinda','Lorinda'],net:true}
};
const accueil=document.getElementById('accueil'),barre=accueil.querySelector('i'),tip=document.getElementById('tip');
const respire=()=>new Promise(r=>setTimeout(r)),attends=ms=>new Promise(r=>setTimeout(r,ms));
let faites=0;const total=5+Object.values(CADRES).reduce((n,c)=>n+c.titres.length,0),etape=()=>barre.style.setProperty('--p',Math.min(1,++faites/total));
const image=async src=>{const im=new Image();im.src=src;await im.decode();return im};
// une étape lourde à la fois
let file=Promise.resolve();const tour=f=>file=file.catch(()=>{}).then(respire).then(f);
const sansBloquer=p=>p.catch(e=>console.warn('Élément non chargé :',e)); // une image ou une personne absente n'empêche pas la visite
const aEnvoyer=new Set();

async function asseoir(n,nom){
  const style=STYLES[nom],[D,visage]=await Promise.all([lireMaillage(nom+'.bin?v=2'),style.masque?null:image(`visage-${nom}.webp`)]);D.visage=visage;
  await tour(()=>{const p=creerPersonnage(D,style);
    p.traverse(o=>{const m=o.material;if(m&&m.map&&m.map.image)renderer.initTexture(m.map)});
    persos.push(p);Vie.accueillir(p,n,nom);renderer.shadowMap.needsUpdate=true});etape()}
async function accrocher(b,k,titre,net){
  const im=await image(`cadre-${b}-${k+1}.webp`);
  await tour(()=>{const i=(b-1)*3+k,t=new THREE.Texture(im);t.anisotropy=renderer.capabilities.getMaxAnisotropy();t.minFilter=THREE.LinearFilter;t.needsUpdate=true;renderer.initTexture(t);
    images[i].map=t;images[i].needsUpdate=true;toilesCadres[i].scale.x=Math.min(1,1.3*im.width/im.height); // image entière, sans recadrage
    Object.assign(tableaux.find(o=>o.n===i),{titre,grand:()=>im.src,net:net?`photo-${b}-${k+1}.jpg`:null})});etape()}

const monde=Promise.all([
  ...[[2,'christelle'],[3,'lorinda'],[1,'doni']].map(a=>sansBloquer(asseoir(...a))),
  ...Object.entries(CADRES).flatMap(([b,c])=>c.titres.map((t,k)=>sansBloquer(accrocher(+b,k,t,c.net))))]);

// ---------- affichage : la résolution baisse seule si l'appareil peine, et la salle au repos ménage la batterie ----------
let ecoule=0,premier=true,avant=0,somme=0,images_=0,pair=false,actif=0,densite=Math.min(devicePixelRatio,2);
const minimum=Math.min(1,densite);for(const e of['pointerdown','pointermove','wheel','keydown'])addEventListener(e,()=>actif=performance.now(),{passive:true});
function loop(t){requestAnimationFrame(loop);const dt=t-avant;avant=t;
  if(vue.open||document.hidden){somme=images_=0;return}
  const[p,c]=goal(),bouge=premier||Vie.bouge()||cur.distanceToSquared(p)>1e-6||t-actif<400;
  if(bouge&&dt<250){somme+=dt;if(++images_===30){const m=somme/30;somme=images_=0;if(m>26&&densite>minimum){densite=Math.max(minimum,densite-.25);renderer.setPixelRatio(densite)}}}
  ecoule+=dt;if(!bouge&&(pair=!pair))return;
  const k=premier?1:1-Math.pow(.9,Math.min(dt,100)/16.7);premier=false; // même vitesse de caméra sur tous les écrans
  cur.lerp(p,k);look.lerp(c,k);camera.position.copy(cur);camera.lookAt(look);Vie.avancer(ecoule/1000,camera);ecoule=0;for(const o of persos)if(o.visible)o.userData.vivre(t/1000,camera);renderer.render(scene,camera)}

(async()=>{
  etape();await respire();
  scene.traverse(o=>{if(o.material&&o.material.map&&o.material.map.image)aEnvoyer.add(o.material.map)});
  for(const t of aEnvoyer)await tour(()=>renderer.initTexture(t));etape(); // textures envoyées une par une à la carte graphique
  await Promise.race([monde,attends(9000)]); // réseau très lent : la salle s'ouvre quand même, le reste arrive ensuite
  await tour(()=>{const[p,c]=goal();cur.copy(p);look.copy(c);camera.position.copy(cur);camera.lookAt(look);renderer.compile(scene,camera)});await respire();
  renderer.render(scene,camera);barre.style.setProperty('--p',1);await attends(120);
  requestAnimationFrame(t=>{avant=t;loop(t)});accueil.classList.add('fini');window.PRET=Math.round(performance.now());
  setTimeout(()=>tip.classList.add('vu'),9000); // l'aide s'efface pour dégager l'enseigne
})();
}
