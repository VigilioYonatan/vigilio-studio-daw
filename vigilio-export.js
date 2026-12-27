/* Vigilio export v262 */
window.vdWavExport=async function(chans,sr,bits,opts,progress,{_detRand,encodeWavChannels,_vdBuildWavHeader,vdYieldSlice}){
 // A single PRNG for the whole file, never restart a noise pattern at block boundaries.
 if(bits!==32&&opts.dither!==false&&opts.renderSeed)opts={...opts,random:_detRand(opts.renderSeed)};
 const length=chans[0].length, block=65536;
 if(length<=block)return encodeWavChannels(chans,sr,bits,opts);
 const chunks=[_vdBuildWavHeader(length,sr,bits)];
 let workStart=performance.now(), lastPercent=0;
 for(let i=0;i<length;i+=block){
  opts.checkCurrent?.();
  const pcm=chans.map(ch=>ch.subarray(i,Math.min(i+block,length)));
  chunks.push(encodeWavChannels(pcm,sr,bits,opts).slice(44));
  if(progress){
   const percent=Math.min(100,Math.floor((i+block)*100/length));
   if(percent-lastPercent>=10){progress(percent);lastPercent=percent;}
  }
  if(performance.now()-workStart>=8){await vdYieldSlice();workStart=performance.now();}
 }
 return new Blob(chunks,{type:'audio/wav'});
};
