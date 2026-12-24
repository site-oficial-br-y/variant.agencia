const VS=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
export function prog(cv,fs){
  const gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
  if(!gl)return null;
  const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  const P=gl.createProgram();gl.attachShader(P,mk(gl.VERTEX_SHADER,VS));gl.attachShader(P,mk(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;in vec2 v;out vec4 o;'+fs));gl.linkProgram(P);
  if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));
  gl.useProgram(P);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  const L={},loc=n=>n in L?L[n]:L[n]=gl.getUniformLocation(P,n),units={};let nu=0;
  const G={gl,
    tex(src,mip=true){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);if(mip)gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);return t},
    upd(t,src){gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src)},
    s(n,t){if(!(n in units))units[n]=nu++;gl.activeTexture(gl.TEXTURE0+units[n]);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(loc(n),units[n])},
    f(n,...a){gl['uniform'+a.length+'f'](loc(n),...a)},
    size(max){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,max),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h);G.w=w;G.h=h;G.d=d},
    draw(){gl.drawArrays(gl.TRIANGLES,0,3)}};
  return G;
}
export const NOISE=`
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;

// Everything in the opening shot is composited in one pass: mountain (with real depth), ice letters behind the peaks, jacket, mist, frost.
export const STAGE=NOISE+`
uniform vec2 uR,uM;uniform float uT,uAsp,uZoom,uSink,uFog,uFrost,uMix,uBlend,uSpin,uLogoA,uTilt,uDim;
uniform float uWear,uVeil,uFoot;uniform vec4 uL,uJ,uB; // centre xy + half size, in units of viewport height, y up from centre
uniform sampler2D tM,tMd,tLa,tLb,tJa,tJb,tJd,tCa,tCb,tCd,tF;
vec2 cover(vec2 q){float va=uR.x/uR.y;vec2 s=va>uAsp?vec2(1.,uAsp/va):vec2(va/uAsp,1.);return (q-.5)*s+.5;}
vec2 jl(vec2 q,vec4 J,float r){q-=J.xy;float c=cos(r),s=sin(r);q=mat2(c,-s,s,c)*q;return q/J.zw*.5+.5;}
float inb(vec2 u){vec2 a=step(vec2(0),u)*step(u,vec2(1));return a.x*a.y;}
// shadow, depth parallax, moving light, colour change, and freezing in/out
vec3 garment(vec3 c,vec2 q,vec4 J,float r,sampler2D A,sampler2D B,sampler2D D,float amt,float side){
  vec2 su=jl(q+vec2(.02,.045),J,r);vec2 se=smoothstep(vec2(-.02),vec2(.09),su)*smoothstep(vec2(1.02),vec2(.91),su);c*=1.-se.x*se.y*textureLod(A,clamp(su,0.,1.),5.5).a*.36*amt;
  vec2 ju=jl(q,J,r);if(inb(ju)<=0.)return c;
  vec2 t=uM*uTilt*(1.-side*.35);float jd=texture(D,ju).r;for(int i=0;i<3;i++)jd=mix(jd,texture(D,ju-t*(jd-.62)).r,.7);
  vec2 u=clamp(ju-t*(jd-.62),0.,1.);float n=fbm(u*5.)*.55+texture(tF,u).r*.35+(1.-u.y)*.35;
  float e=uMix*1.45-.1;float k=smoothstep(e,e-.06,n);vec4 j=mix(texture(A,u),texture(B,u),k);float rim=uMix>0.&&uMix<1.?smoothstep(.09,.0,abs(n-e+.03)):0.;
  vec2 ex=vec2(.012,0.);vec2 g=vec2(texture(D,u+ex).r-texture(D,u-ex).r,texture(D,u+ex.yx).r-texture(D,u-ex.yx).r);
  vec3 N=normalize(vec3(-g*2.6,1.));vec3 Ld=normalize(vec3(uM*vec2(1.3,1.)+vec2(-.35,.55),.9));float li=dot(N,Ld);
  j.rgb*=.80+.34*li;j.rgb+=j.a*vec3(.55,.75,.9)*pow(max(li,0.),14.)*.10;
  if(amt<1.){float m=fbm(q*7.)*.6+texture(tF,v).r*.5;float w=side>.5?1.-amt:amt;float th=mix(1.25,-.15,side>.5?amt:1.-amt);
    float on=side>.5?smoothstep(th-.03,th+.03,m):smoothstep(th+.03,th-.03,m);float ed=smoothstep(.17,.0,abs(m-th));
    vec3 fz=mix(vec3(.55,.70,.82),vec3(.95,.985,1.),texture(tF,q*.55+.5).r*1.2+.1);j.rgb=mix(j.rgb,fz*j.a,ed*.92);j*=on;}
  j.rgb=mix(j.rgb,vec3(.93,.98,1.)*j.a,rim*.85);return j.rgb+c*(1.-j.a);
}
void main(){
  vec2 q=(v-.5)*vec2(uR.x/uR.y,1.);
  // mountain
  vec2 mu=cover((v-vec2(.5,.62))/uZoom+vec2(.5,.62)+vec2(0.,uSink*.35));
  mu=(mu-.5)*.94+.5;vec2 par=uM*vec2(-.017,-.011);float d=texture(tMd,mu).r;
  for(int i=0;i<4;i++)d=mix(d,texture(tMd,mu+par*(d-.35)+vec2(0.,uSink*.18*d)).r,.7);
  vec2 mv=mu+par*(d-.35)+vec2(0.,uSink*.18*d);
  vec3 c=texture(tM,mv).rgb;
  float sky=1.-smoothstep(.045,.085,d);
  // slow light crossing the snow
  float cl=fbm(mv*vec2(3.,5.)+vec2(uT*.018,uT*.006));c*=.86+.34*smoothstep(.3,.75,cl);
  // ice letters
  vec2 lu=(q-uL.xy)/uL.zw*.5+.5;
  if(inb(lu)>0.&&uLogoA>0.){
    vec4 l=mix(texture(tLa,lu),texture(tLb,lu),uBlend);
    float sw=smoothstep(.12,.0,abs(fract((lu.x+lu.y*.25)*.45-uT*.055)-.5)*.9);
    l.rgb*=1.12+.55*sw*smoothstep(.35,.9,l.b);l.rgb+=l.a*.04;
    float occ=mix(1.,sky,smoothstep(.62,.40,lu.y));
    c=mix(c,l.rgb+c*(1.-l.a),uLogoA*occ);
  }
  // mist between mountain and jacket
  float mi=fbm(vec2(q.x*1.5-uT*.035,q.y*3.2+uT*.012)+uM*.12);float band=smoothstep(.02,-.55,q.y);
  c=mix(c,vec3(.70,.80,.88),smoothstep(.42,.8,mi)*band*.55);
  vec3 fg=mix(vec3(.247,.357,.459),vec3(.42,.545,.65),smoothstep(-.6,.6,q.y*.7+(mi-.5)*1.1+.1));
  c=mix(c,fg,uFog);c*=1.-uDim*smoothstep(.72,-.1,v.x)*.68;
  if(uWear<1.)c=garment(c,q,uJ,uSpin,tJa,tJb,tJd,1.-uWear,0.);
  if(uWear>0.)c=garment(c,q,uB,uSpin*.4,tCa,tCb,tCd,uWear,1.);
  c=mix(c,vec3(.247,.357,.459),uVeil*smoothstep(.50,.30,v.y)*.96);
  c=mix(c,vec3(.33,.45,.56),smoothstep(.80,.98,v.y)*uFog*.85);
  // low mist in front
  float m2=fbm(vec2(q.x*1.1+uT*.05,q.y*2.4)-uM*.25);c=mix(c,vec3(.78,.87,.93),smoothstep(.45,.85,m2)*smoothstep(-.22,-.62,q.y)*.55*(1.-uFog*.6));
  c=mix(c,c*vec3(.55,.66,.78),smoothstep(.30,.62,q.y)*.45*(1.-uFog));
  c=mix(c,vec3(.33,.45,.56),uFoot*smoothstep(.2,.0,v.y));
  // opening frost
  if(uFrost>0.){vec2 fu=cover(v);float f=texture(tF,(v-.5)*.9+.5).r;float r=length(q*vec2(.75,1.));float mm=smoothstep(uFrost*1.7-.55,uFrost*1.7-.95,1.05-r-f*.45)*0.+smoothstep(0.,.35,uFrost*1.9-1.+r*.75+f*.55-.25);
    c=mix(c,mix(vec3(.45,.58,.69),vec3(.95,.98,1.),f*1.15),clamp(mm,0.,1.)*min(1.,uFrost*4.));}
  c+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.028;
  o=vec4(c,1.);
}`;

export const TOPO=NOISE+`
uniform vec2 uR,uM;uniform float uT,uS;uniform vec2 uE;
void main(){
  vec2 q=(v-.5)*vec2(uR.x/uR.y,1.);vec2 p=q*1.15+vec2(0.,-uS);
  vec2 m=uM*vec2(uR.x/uR.y,1.)*.5;float r=length(q-m);
  float f=fbm(p*1.25+vec2(uT*.012,uT*.008));f+=.16*exp(-r*r*7.);
  float w=fwidth(f*15.);float g=abs(fract(f*15.)-.5);float ln=smoothstep(.5-w*1.3,.5,g);
  float big=smoothstep(.5-fwidth(f*3.)*1.6,.5,abs(fract(f*3.)-.5));
  vec3 a=vec3(.247,.357,.459),b=vec3(.42,.545,.65);vec3 c=mix(a,b,smoothstep(.2,.85,f+q.y*.12));
  c+=vec3(.55,.72,.85)*(ln*.10+big*.12)*(.35+1.5*exp(-r*r*3.5));
  c=mix(c,vec3(.33,.45,.56),max(smoothstep(.3,.0,uE.x-v.y),smoothstep(.3,.0,v.y-uE.y)));
  c+=(h2(gl_FragCoord.xy+fract(uT)*37.)-.5)*.022;o=vec4(c,1.);
}`;

export const FROST=NOISE+`
uniform vec2 uR,uM;uniform float uT,uAsp,uP,uFoc,uFront,uTop;uniform sampler2D tM,tMd,tMm,tF,tW,tK;
vec2 cov(vec2 q,float as,float fx){float va=uR.x/uR.y;vec2 s=va>as?vec2(1.,as/va):vec2(va/as,1.);float cx=clamp(fx,s.x*.5,1.-s.x*.5);return (q-.5)*s+vec2(cx,.5);}
void main(){
  float melt=texture(tK,v).r;vec2 fu=cov(v,1.6,.5);float f=texture(tF,fu).r;vec2 e=vec2(.0016,0.);
  vec2 g=vec2(texture(tF,fu+e).r-texture(tF,fu-e).r,texture(tF,fu+e.yx).r-texture(tF,fu-e.yx).r);
  float ice=smoothstep(.0,.42,(1.-melt)*1.35-.42+f*.5*(1.-melt));float edge=smoothstep(.0,.25,ice)*smoothstep(1.,.35,ice);
  vec2 rf=g*.045*ice+g*.02*edge;
  vec2 z=vec2(uFoc,.52),mu=cov(v+rf,uAsp,uFoc);mu=(mu-z)*(.985-uP*.09)+z;vec2 pr=uM*vec2(-.014,-.007);
  float d=texture(tMd,mu).r;for(int i=0;i<3;i++)d=mix(d,texture(tMd,mu+pr*(d-.5)).r,.7);mu=clamp(mu+pr*(d-.5),0.,1.);
  vec3 c=textureLod(tM,mu,ice*3.4).rgb;float man=textureLod(tMm,mu,ice*2.).r;float cl=fbm(mu*vec2(3.,5.)+vec2(uT*.02,0.));c*=mix(.82+.42*smoothstep(.3,.75,cl),1.,man);
  vec4 w=texture(tW,v+rf*1.6);vec3 low=mix(c,vec3(.118,.216,.314),smoothstep(.55,.22,v.y)*.9*uFront);
  c=mix(low,vec3(.95,.985,1.),w.a*mix(1.-man,1.,uFront));
  vec3 fr=mix(vec3(.40,.54,.65),vec3(.96,.985,1.),smoothstep(.12,.85,f));c=mix(c,fr,ice*(.50+.42*f));c+=vec3(.8,.93,1.)*edge*.16*(f+.3);
  c=mix(c,vec3(.118,.216,.314),smoothstep(.13,.0,v.y));c=mix(c,vec3(.33,.45,.56),uTop*smoothstep(.72,1.,v.y));
  c+=(h2(gl_FragCoord.xy+fract(uT)*37.)-.5)*.024;o=vec4(c,1.);
}`;
