// Bake the spherical noise and limb lighting once so mobile browsers only composite the layers.
// node scripts/planet.mjs | cwebp -quiet -q 93 -o public/planet.webp -- -
const size = 900
const image = Buffer.alloc(size*size*3)
let seed = 1463
const noise = Float32Array.from({length:65536}, () => (seed = seed*16807%2147483647)/2147483647)
const sample = (x,y) => noise[(x&255)+256*(y&255)]
function texture(x,y) {
  const i=Math.floor(x), j=Math.floor(y), u=x-i, v=y-j
  return (1-v)*((1-u)*sample(i,j)+u*sample(i+1,j))+v*((1-u)*sample(i,j+1)+u*sample(i+1,j+1))
}
for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
  const u=(2*x+1)/size-1, v=(2*y+1)/size-1
  const z=Math.sqrt(Math.max(0,1-u*u-v*v))
  const a=Math.atan2(u,z), b=Math.asin(v)*2+.55*u
  let t=0
  for (let i=1;i<500;i*=2) t+=(texture(a*i*3,(b+.05*Math.sin(6*a+b)+t*.19)*i*7)-.5)/i**.42
  const light=Math.max(0,-.64*u-.74*v-.58*z)
  const gas=light**1.45*(.78+t*.44)
  const rim=Math.exp(-z*7)*(.11+light)
  const sky=Math.exp(-z*2)*(.12+light)
  const grain=sample(x,y)*4
  const rgb=[3+gas*57+rim*230+sky*45,11+gas*142+rim*222+sky*80,31+gas*220+rim*185+sky*126]
  rgb.forEach((channel,k)=>image[3*(y*size+x)+k]=Math.min(255,channel+grain))
}
process.stdout.write('P6\n'+size+' '+size+'\n255\n')
process.stdout.write(image)
