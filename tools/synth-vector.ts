// AssemblyScript. No imports, allocations or calls to the host in a block.
// Each lane is a cycle position. Range reduce to ±pi/2 before Horner evaluation.
@inline function mul(a:v128,b:v128):v128{return f64x2.mul(a,b)}
@inline function add(a:v128,b:v128):v128{return f64x2.add(a,b)}
@inline function splat(x:f64):v128{return f64x2.splat(x)}
@inline function sine(turns:v128):v128{
 const x=f64x2.sub(turns,f64x2.nearest(turns))
 const a=f64x2.abs(x)
 const t=mul(splat(6.283185307179586),f64x2.min(a,f64x2.sub(splat(.5),a)))
 const t2=mul(t,t)
 let p=splat(1./355687428096000.)
 p=add(splat(-1./1307674368000.),mul(t2,p))
 p=add(splat(1./6227020800.),mul(t2,p))
 p=add(splat(-1./39916800.),mul(t2,p))
 p=add(splat(1./362880.),mul(t2,p))
 p=add(splat(-1./5040.),mul(t2,p))
 p=add(splat(1./120.),mul(t2,p))
 p=add(splat(-1./6.),mul(t2,p))
 const y=mul(t,add(splat(1.),mul(t2,p)))
 return v128.bitselect(f64x2.neg(y),y,f64x2.lt(x,splat(0)))
}
// Synchronous scratch [0,131072) holds up to 16384 Float64 samples.
// The persistent classic basis occupies the final 65536 bytes.
@inline function output(i:i32,x:v128):void{v128.store(i*8,x)}
// FM integrates a two-component cosine analytically, PM varies phase directly.
export function cycle(n:i32,ratio:f64,k1:f64,k2:f64):void{
 const inc=1./f64(n)
 for(let i=0;i<n;i+=2){
  const t=f64x2.replace_lane(splat(inc*i),1,inc*(i+1))
  const m=mul(t,splat(ratio))
  const offset=add(mul(sine(m),splat(k1)),mul(sine(add(m,m)),splat(k2)))
  output(i,sine(add(t,offset)))
 }
}
// Additional harmonic or nested phase modulation. Ratios are integral to
// keep a seamless single cycle.
export function dual(n:i32,ratio:f64,second:f64,k1:f64,k2:f64,phase:f64,nest:f64):void{
 const inc=1./f64(n)
 for(let i=0;i<n;i+=2){
  const t=f64x2.replace_lane(splat(inc*i),1,inc*(i+1))
  const b=sine(add(mul(t,splat(second)),splat(phase)))
  const a=sine(add(mul(t,splat(ratio)),mul(b,splat(nest))))
  const offset=add(mul(a,splat(k1)),mul(b,splat(k2)))
  output(i,sine(add(t,offset)))
 }
}
// Rotate two unison carriers per vector. Interleaved harmonic-major voice pairs
// are unpacked on the host into PeriodicWave real/imaginary coefficients.
export function rotate(n:i32,voices:i32):void{
 for(let k=1;k<=n;k++){
  const r=splat(load<f64>(4096+16*k)),s=splat(load<f64>(4104+16*k))
  for(let v=0;v<voices;v+=2){
   const a=mul(v128.load(1024+8*v),splat(k))
   const sn=sine(a),cs=sine(add(a,splat(.25)))
   const off=16384+(k*voices+v)*16
   v128.store(off,add(mul(r,cs),mul(s,sn)))
   v128.store(off+16,f64x2.sub(mul(s,cs),mul(r,sn)))
  }
 }
}

// Compute a 128-sample classic block. The frequency basis is laid out as
// (cos,sin) pairs starting at byte 131072. Mirror the legacy per-sample
// Float32Array rounding so old patches keep their phase and level.
@inline function mac(pair:v128,x:v128,off:i32):v128{
 return f64x2.promote_low_f32x4(f32x4.demote_f64x2_zero(add(pair,mul(x,v128.load(off)))))
}
export function classic(count:i32):void{
 for(let k=0;k<count;k+=4){
  let a=splat(0),b=splat(0),c=splat(0),d=splat(0)
  for(let j=0;j<128;j++){
   const x=splat(load<f64>(4096+8*j))
   const off=131072+16*(k*128+j)
   a=mac(a,x,off)
   b=mac(b,x,off+2048)
   c=mac(c,x,off+4096)
   d=mac(d,x,off+6144)
  }
  v128.store(8192+k*16,a)
  v128.store(8208+k*16,b)
  v128.store(8224+k*16,c)
  v128.store(8240+k*16,d)
 }
}

// 1024 stereo frames, separate Hann window. Scratch is reused synchronously.
export function analyze():f64{
 let sum=splat(0)
 for(let i=0;i<8192;i+=16){
  const l=v128.load(4096+i), r=v128.load(12288+i), w=v128.load(20480+i)
  sum=add(sum,add(mul(l,l),mul(r,r)))
  v128.store(4096+i,mul(l,w))
  v128.store(12288+i,mul(r,w))
 }
 return f64x2.extract_lane(sum,0)+f64x2.extract_lane(sum,1)
}

// Isolated worklet instance. One complex oscillator per lane pair, stereo weights.
// state layout [re, im, cos*decay, sin*decay, L, R], 16 modes per output.
export function partialBlock(base:usize, count:i32, frames:i32):void {
 for(let j=0;j<frames;j++)v128.store(j*16,splat(0))
 for(let k=0;k<count;k++){
  let p=base+k*48
  let phase=v128.load(p),a=splat(load<f64>(p+16)),b=f64x2.replace_lane(splat(load<f64>(p+24)),0,-load<f64>(p+24))
  const w=v128.load(p+32)
  for(let j=0;j<frames;j++){
   const pos=j*16
   v128.store(pos,add(v128.load(pos),mul(w,splat(f64x2.extract_lane(phase,1)))))
   phase=add(mul(phase,a),mul(i64x2.shuffle(phase,phase,1,0),b))
  }
  v128.store(p,phase)
 }
}
