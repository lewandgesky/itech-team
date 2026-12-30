// Lecture des fichiers .bin : maillages compressés (triangles de proche en proche, positions prédites par parallélogramme, puis gzip)
async function lireMaillage(url){
  const rep=await fetch(url);if(!rep.ok)throw new Error(url+' '+rep.status);let b=new Uint8Array(await rep.arrayBuffer());
  if(b[0]===0x1f&&b[1]===0x8b){ // certains serveurs décompressent déjà
    if(window.DecompressionStream)b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    else{await new Promise((ok,non)=>{const e=document.createElement('script');e.src='lib/fflate.js';e.onload=ok;e.onerror=non;document.head.append(e)});b=fflate.gunzipSync(b)}} // navigateurs plus anciens
  return decoder(b)}
function decoder(b){
  const n=new DataView(b.buffer,b.byteOffset).getUint32(0,true),D=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n)));let o=4+n;
  const lire=N=>{const r=new Uint16Array(N);for(let i=0;i<N;i++)r[i]=b[o+i]|b[o+N+i]<<8;o+=2*N;return r},zz=x=>(x>>>1)^-(x&1);
  if(D.tl){const N=D.tl.reduce((a,c)=>a+c,0),forme=()=>{const T=lire(N);let k=0;return D.tl.map(L=>{const f=new Int16Array(L);for(let i=0;i<L;i++)f[i]=(i>2?f[i-3]:0)+zz(T[k++]);return f})};D.tresses=forme();D.tressesDebout=forme()}
  for(const m of D.m){const I=lire(m.i);let haut=0;for(let i=0;i<m.i;i++){const c=I[i];I[i]=haut-c;if(!c)haut++}
    const P=new Int16Array(m.v*3),R=lire(m.v*3),U=m.t&&new Uint16Array(m.v*2),S=m.t&&lire(m.v*2),V=m.v;
    let bits=12;while(1<<bits<m.i*2)bits++;const M=(1<<bits)-1,cle=new Uint32Array(M+1),val=new Uint16Array(M+1); // table des arêtes déjà vues
    const place=k=>{let h=Math.imul(k,0x9E3779B1)>>>(32-bits);while(cle[h]&&cle[h]!==k)h=(h+1)&M;return h};
    const sommet=(x,y,z,vus)=>{if(z<vus)return;let d=-1,a=0;if(x<vus&&y<vus){const k=(y*65536+x+1)>>>0,h=place(k);a=2;if(cle[h]===k)d=val[h]}
      for(let c=0;c<3;c++)P[z*3+c]=(d>=0?P[x*3+c]+P[y*3+c]-P[d*3+c]:a?(P[x*3+c]+P[y*3+c])>>1:z?P[z*3-3+c]:0)+zz(R[c*V+z]);
      if(U)for(let c=0;c<2;c++)U[z*2+c]=(d>=0?U[x*2+c]+U[y*2+c]-U[d*2+c]:a?(U[x*2+c]+U[y*2+c])>>1:z?U[z*2-2+c]:0)+zz(S[c*V+z])};
    const arete=(x,y,z)=>{const k=(x*65536+y+1)>>>0,h=place(k);cle[h]=k;val[h]=z};let vus=0;
    for(let i=0;i<m.i;i+=3){const x=I[i],y=I[i+1],z=I[i+2];sommet(y,z,x,vus);sommet(z,x,y,vus);sommet(x,y,z,vus);vus=Math.max(vus,x+1,y+1,z+1);arete(x,y,z);arete(y,z,x);arete(z,x,y)}
    if(m.q>1)for(let i=0;i<P.length;i++)P[i]*=m.q;
    // peau : au plus quatre articulations par sommet
    const J=new Uint8Array(V*4),W=new Uint8Array(V*4),B=m.b,q=new Uint8Array(B.length);for(let v=0;v<V;v++){let reste=255,c=0;for(let j=1;j<B.length;j++){q[j]+=b[o+(j-1)*V+v];if(q[j]&&c<4){J[v*4+c]=B[j];W[v*4+c++]=q[j];reste-=q[j]}}if(reste>0&&c<4){J[v*4+c]=B[0];W[v*4+c]=reste}}o+=(B.length-1)*V;
    D[m.n]={p:P,i:I,t:U,mi:m.mi,mp:m.mp,os:J,poids:W}}
  return D}
