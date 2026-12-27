#version 300 es
precision highp float;
precision highp sampler3D;
precision highp sampler2D;
uniform sampler3D material;
uniform sampler2D weather;
uniform sampler2D blueNoise;
uniform sampler2D history;
uniform vec2 resolution;
uniform vec2 historyScale;
uniform vec3 eye;
uniform vec3 lastEye;
uniform mat3 basis;
uniform mat3 lastBasis;
uniform float daylightPhase;
uniform float samplePhase;
uniform float reuse;
uniform float quality;
out vec4 outColor;
const float FOCAL = .91;
const float FAR = 68.;

float hash(vec2 p){
  vec3 v = fract(vec3(p.xyx)*.1031);
  v += dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}

vec4 forecast(vec3 p) {
  return textureLod(weather,(p.xz+vec2(64.,8.))/vec2(128.,160.),0.);
}

// The field is fixed. No camera, screen, time or scroll inputs here.
float cloud(vec3 p,vec4 w,float footprint,bool shadow) {
  float deck = 1.05 + 2.45*w.r;
  float top = deck + 12.*w.g;
  float base = -.55 + .56*w.a;
  if(p.y < base || (p.y>top+2.4 && (w.b<.001 || p.y>5.48))) return 0.;
  // Offset the periodic material by the non-repeating weather field.
  vec3 q = p*vec3(.146,.167,.146) + vec3(w.a,w.r,w.a-w.r)*.16;
  vec2 large = textureLod(material,q,0.).rg;
  float bulk = top-p.y + (large.x-.5)*1.42 + (large.y-.5)*1.24;
  float mist = w.b*(1.-smoothstep(.0,1.12,abs(p.y-4.12+(large.x-.5)*.46)));
  if(bulk < -1. && mist<.001) return 0.;
  // Filter frequencies smaller than the sampling interval. The same
  // low-frequency density is used for wide shadow cones and distant rays.
  vec2 middle=vec2(.5);
  if(footprint<1.45) {
    vec3 rotated = vec3(.8*p.x-.6*p.z,p.y,.6*p.x+.8*p.z);
    vec2 noise = textureLod(material,rotated*.52+large.x*.059+w.a*.29,0.).rg;
    middle=mix(noise,middle,smoothstep(.52,1.45,footprint));
    bulk += (middle.y-.5)*.83 + (middle.x-.5)*.44;
  }
  // The light cone covers many small features. Resolve fine erosion only
  // along the viewing ray and only where it affects the density.
  float erosion = 0.;
  if(!shadow && footprint<.88 && (bulk<.91 || mist>0.)) {
    vec2 detail = textureLod(material,p.zyx*1.3+middle.y*.12,0.).rg;
    erosion = ((detail.y-.53)*.32 + (detail.x-.5)*.14)*(1.-smoothstep(.3,.88,footprint));
  }
  float edge=.32*smoothstep(.5,1.45,footprint);
  float core = smoothstep(-.12-edge,.65+edge,bulk+erosion)*smoothstep(base,base+.55,p.y);
  float veil = mist*max(0.,.28+middle.x-.5+erosion);
  return core*(.55+.42*large.x+.18*middle.y)+veil;
}

float opticalDepth(vec3 p,vec3 sun) {
  // Integrate short edge shadows and the broader shadow cast by the bank.
  float tau=0.;
  float stepSize=.34;
  float t=.17;
  for(int i=0;i<3;i++) {
    vec3 s=p+sun*t;
    tau+=cloud(s,forecast(s),stepSize,true)*stepSize;
    if(tau>2.7) break;
    t+=2.05*stepSize;
    stepSize*=3.1;
  }
  return 1.86*tau;
}

// Henyey-Greenstein phase relative to isotropic scattering.
float hg(float cosine,float g) {
  float m=max(.001,1.+g*g-2.*g*cosine);
  return (1.-g*g)/(m*sqrt(m));
}
vec3 skyLight(vec3 ray,float mu,float dusk,float night,out vec3 horizonLight) {
  float y=ray.y+.064;
  float altitude=1.-exp(-3.75*(y+sqrt(y*y+.0016)));
  vec3 horizon=mix(vec3(.80,.852,.925),vec3(1.45,.416,.128),dusk);
  vec3 zenith=mix(vec3(.006,.166,.508),vec3(.058,.087,.239),dusk);
  vec3 sky=mix(mix(horizon,zenith,altitude),
               mix(vec3(.024,.044,.103),vec3(.001,.003,.016),altitude),night);
  float glow=pow(max(mu,0.),22.)*.24+pow(max(mu,0.),410.)*.46;
  vec3 tint=mix(vec3(1.,.84,.59),vec3(1.,.45,.15),dusk)*(1.-night);
  horizonLight=sky+tint*glow;
  sky=horizonLight+tint*(4.*smoothstep(.99991,.99997,mu));
  vec2 cell=ray.xy/max(.1,ray.z)*132.;
  float star=hash(floor(cell));
  sky+=night*smoothstep(-.015,.09,ray.y)*step(.988,star)*(.08+.6*hash(floor(cell)+8.))*
       (1.-smoothstep(.0,.2,length(fract(cell)-.5)));
  return sky;
}

void main() {
  vec2 pixel = gl_FragCoord.xy;
  vec3 ray = basis*normalize(vec3((pixel-.5*resolution)/resolution.y,FOCAL));
  float dusk=smoothstep(.31,.71,daylightPhase);
  float night=smoothstep(.69,.955,daylightPhase);
  vec3 sun=normalize(vec3(.69*cos(3.47*daylightPhase),.289-.257*dusk-.315*night,1.));
  vec3 source=normalize(mix(sun,vec3(-.47,.59,.49),night));
  float mu=dot(ray,source);
  vec3 horizonLight;
  vec3 sky=skyLight(ray,dot(ray,sun),dusk,night,horizonLight);
  vec3 air=mix(mix(vec3(.76,.85,.99),vec3(.82,.38,.19),dusk),vec3(.014,.024,.058),night);
  vec3 sunlight=mix(mix(vec3(1.1,1.02,.87),vec3(1.96,.69,.22),dusk),vec3(.118,.184,.38),night);
  vec3 ambient=mix(mix(vec3(.27,.398,.625),vec3(.125,.103,.219),dusk),vec3(.006,.012,.035),night);
  float phase=.57+.13*hg(mu,.54)+.12*hg(mu,-.3);
  float rim=min(1.75,.064*hg(mu,.84));
  float haze=1.-night*.68;
  float jitter=texelFetch(blueNoise,ivec2(pixel)&63,0).r;
  float offset=fract(jitter+samplePhase);
  float trans=1.;
  vec3 result=vec3(0.);
  float depth=0.;
  float t=0.;
  float coarse=mix(1.46,1.,quality);
  float limit=min(FAR,ray.y<-.0001?(-.65-eye.y)/ray.y:FAR);
  // At full quality 95 intervals reach FAR. Cap the stride so a ray
  // cannot jump over an entire distant bank in one step.
  for(int i=0;i<100;i++){
    if(t>=limit || trans<.009) break;
    // Stratified intervals always cover the entire frustum. A local skip
    // must not shift subsequent samples or truncate the distant horizon.
    float footprint=.103+.032*t+.0004*t*t;
    float stepSize=min(min(footprint,1.45)*coarse,limit-t);
    // Narrow the jitter cone in the distance, where one step covers
    // many fine-scale wisps. Never offset the underlying density itself.
    float sampleT=t+.5*stepSize+(offset-.5)*min(.32*stepSize,.065);
    offset=fract(offset+.381966);
    t+=stepSize;
    vec3 p=eye+sampleT*ray;
    if(p.y>16. && ray.y>0.) break;
    vec4 region=forecast(p);
    float ceiling=max(3.45+2.45*region.r+12.*region.g, region.b>0.?5.48:0.);
    float gap=p.y-ceiling;
    if(gap>0.) continue;
    float d=cloud(p,region,footprint,false);
    if(d>.001) {
      float tau=opticalDepth(p,source);
      float direct=exp(-tau);
      float height=clamp(p.y/(1.05+2.45*region.r+12.*region.g),0.,1.);
      // Two wider, less attenuated lobes approximate higher scattering orders.
      float multiple=.32*exp(-.38*tau)+.14*exp(-.12*tau);
      vec3 scatter=ambient*(.22+.54*height)+sunlight*
        (direct*(phase+rim*(1.-min(d,1.)))+multiple)*.66;
      float alpha=1.-exp(-d*stepSize*2.38);
      float fog=1.-exp(-.021*haze*sampleT);
      // Far extinction converges to sky radiance before the ray ends.
      // This leaves no contrasting slice at the end of the volume.
      vec3 radiance=mix(mix(scatter,air,fog),horizonLight,smoothstep(26.,FAR,sampleT));
      result+=trans*alpha*radiance;
      depth+=trans*alpha*sampleT;
      trans*=1.-alpha;
    } else if(t<32. && mu>.72 && dusk>.1 && night<.85 && gap<.32) {
      // A thin illuminated aerosol layer picks up shadows near the setting sun.
      vec3 s=p+source*1.5;
      result+=trans*sunlight*exp(-4.*cloud(s,forecast(s),1.5,true))*
         (.004*dusk*(1.-night)*stepSize*pow(mu,12.));
    }
  }
  result+=trans*sky;
  depth = trans>.99?FAR:max(.02,depth/max(.01,1.-trans));
  // Compress highlights only, then encode for the normalized history texture.
  vec3 roll=max(result-.72,vec3(0.));
  result=sqrt(min(result,vec3(.72))+.28*roll/(roll+.28));

  // Reproject the extinction-weighted world point. Low confidence, mixed
  // sky/cloud samples, disocclusions and camera cuts favor the current ray.
  vec3 oldRay=transpose(lastBasis)*(eye+depth*ray-lastEye);
  vec2 prevUV=.5+FOCAL*oldRay.xy/max(oldRay.z,.001)*resolution.y/resolution;
  if(reuse>0. && oldRay.z>0. && all(greaterThan(prevUV,vec2(0.))) && all(lessThan(prevUV,vec2(1.)))) {
    vec2 halfTexel=.5/vec2(textureSize(history,0));
    vec4 prev=textureLod(history,clamp(prevUV*historyScale,halfTexel,historyScale-halfTexel),0.);
    float oldDepth=prev.a*prev.a*FAR;
    float dz=abs(oldDepth-length(oldRay))/max(1.,oldDepth);
    float weight=reuse*(1.-smoothstep(.03,.19,dz))*(1.-smoothstep(.07,.24,length(result-prev.rgb)));
    result=mix(result,clamp(prev.rgb,result-.068,result+.068),weight);
  }
  outColor=vec4(result,sqrt(clamp(depth/FAR,0.,1.)));
}
