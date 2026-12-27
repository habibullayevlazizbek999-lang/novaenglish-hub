(()=>{
 // Local, speaker-dependent spectral similarity. No network or speech recognition.
 const freq=Array.from({length:60},(_,i)=>2*Math.cos(2*Math.PI*(190+3500*(i/60)**1.32)/8000));
 const hann=Float32Array.from({length:200},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/199));
 function features(buf){
  const raw=buf.getChannelData(0),step=buf.sampleRate/8000,x=new Float32Array(Math.floor(raw.length/step));
  for(let i=0,j=0;i<x.length;i++){
    let end=Math.min(Math.round((i+1)*step),raw.length),n=end-j,sum=0;
    while(j<end)sum+=raw[j++];x[i]=sum/Math.max(n,1)
  }
  const frames=[];let max=0;
  for(let i=1;i+200<=x.length;i+=160){
   let r=0;for(let j=i;j<i+200;j++)r+=x[j]*x[j];
   r=Math.sqrt(r/200);max=Math.max(max,r);frames.push({i,r})
  }
  if(max<.004||frames.length<12)return [];
  const voiced=frames.filter(f=>f.r>max*.095);
  if(voiced.length<(buf.fragment?3:10)||frames.every(f=>f.r>max*.5))return [];
  const samples=new Float32Array(200);
  return frames.slice(frames.indexOf(voiced[0]),frames.indexOf(voiced.at(-1))+1).map(({i,r})=>{
   for(let j=0;j<200;j++)samples[j]=(x[i+j]-.95*x[i+j-1])*hann[j];
   const y=new Float32Array(20);
   for(let k=0;k<60;k++){
    let a=0,b=0,c=freq[k];
    for(let p=0;p<200;p++){const u=samples[p]+c*a-b;b=a;a=u}
    y[Math.floor(k/3)]+=Math.max(0,a*a+b*b-c*a*b)
   }
   let m=0,n=0;
   for(let k=0;k<20;k++)m+=(y[k]=Math.log(.05+y[k]/(r*r+1e-10)))/20;
   for(let k=0;k<20;k++){y[k]-=m;n+=y[k]*y[k]}
   n=Math.sqrt(n)||1;for(let k=0;k<20;k++)y[k]/=n;
   return {y,e:Math.min(1,Math.sqrt(r/max)*1.35)}
  })
 }
 NH.matchAudio=(ref,clip)=>{
  const a=features(ref),b=features(clip),m=a.length,n=b.length;
  if(!n||!m||n/m<.36||n/m>2.7)return null;
  let prev=new Float64Array(n+1).fill(Infinity),next=new Float64Array(n+1);prev[0]=0;
  for(let i=1;i<=m;i++){
   next.fill(Infinity);const x=a[i-1];
   for(let j=1;j<=n;j++){
    if(Math.abs(i/m-j/n)>.29)continue;
    const y=b[j-1];let dot=0;
    for(let k=0;k<20;k++)dot+=x.y[k]*y.y[k];
    const cost=(1-dot)*Math.min(x.e,y.e)+.8*Math.abs(x.e-y.e);
    next[j]=Math.min(prev[j-1],prev[j]+.06,next[j-1]+.06)+cost
   }
   [prev,next]=[next,prev]
  }
  return Math.max(0,Math.min(100,Math.round((1-prev[n]/Math.max(n,m)*1.22)*Math.min(n/m,m/n)**.35*100)))
 }
})();
