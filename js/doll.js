/* Ba nhân vật 3D kiểu đồ chơi. Khối dựng bằng công thức khoảng cách, card đồ hoạ dò tia,
   nên bóng đổ, hướng đèn và phối cảnh đều là 3D thật. Không có WebGL2 thì trang dùng hình vẽ cũ. */
(function () {
  'use strict';
  const FS = `#version 300 es
precision highp float;
/*DEF*/
out vec4 O; uniform vec2 R; uniform int AA; uniform bool lab; uniform float yaw,hat,foc,dst,camy; uniform vec3 Ld[3],Lc[3],AM,BGC;
#define ZERO min(AA,0)
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float el(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float tor(vec3 p,float a,float b){return length(vec2(length(p.xz)-a,p.y))-b;}
float cyl(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xy)-r,abs(p.z)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
void U(inout vec2 r,float d,float m){if(d<r.x)r=vec2(d,m);}
vec3 hd(vec3 p){p.y-=1.72;p.xy=rot(TILT)*p.xy;p.y+=1.72;return p;}
// 1 da 2 tóc 3 áo 4 nhấn 5 quần 6 giày trắng 7 giày màu 8 mũ 9 máy ảnh 10 kính 11 dây 12 tất 13 sừng 14 lót
void headMap(vec3 p,inout vec2 r){
  vec3 q=vec3(abs(p.x),p.yz);
  float f=el(p-vec3(0,2.34,0),vec3(.80,.70,.70));
  f=smin(f,length(q-vec3(.34,2.10,.30))-.33,.22);
  f=smin(f,length(p-vec3(0,1.97,.36))-.20,.20);
  f=smin(f,el(p-vec3(0,2.185,.735),vec3(.055,.045,.05)),.07);
  float e=el(q-vec3(.82,2.22,-.02),vec3(.12,.18,.13)); e=smax(e,-(length(q-vec3(.90,2.22,.10))-.085),.05);
  f=smin(f,e,.06); f=smin(f,cap(p,vec3(0,1.9,-.02),vec3(0,1.55,-.02),.17,.2),.08);
  U(r,f,1.);
  float g=.010*sin(atan(p.x,p.z)*26.+p.y*4.);
#if OUT==0
  float h=el(p-vec3(0,2.43,-.07),vec3(.90,.76,.80)); h=smax(h,-el(p-vec3(0,2.02,.80),vec3(.74,.66,.66)),.08);
  h=min(h,cap(q,vec3(.70,2.52,.30),vec3(.83,2.02,.30),.16,.06)); h=smin(h,cap(q,vec3(.83,2.02,.30),vec3(.76,1.78,.38),.06,.018),.05);
  float b=cap(p,vec3(.10,2.86,.50),vec3(-.20,2.46,.74),.17,.055);
  b=min(b,cap(p,vec3(-.26,2.84,.46),vec3(-.54,2.36,.60),.17,.05)); b=min(b,cap(p,vec3(.22,2.86,.48),vec3(.24,2.47,.73),.16,.045)); b=min(b,cap(p,vec3(.48,2.80,.38),vec3(.62,2.36,.52),.16,.05));
  h=smin(h,b,.045);
  vec3 bu=p-vec3(.70,2.02,-.62); h=min(h,el(bu,vec3(.32,.30,.30))+.022*sin(bu.y*30.+atan(bu.x,bu.z)*3.));
  h=min(h,cap(p,vec3(.86,1.86,-.55),vec3(1.0,1.58,-.45),.08,.015));
  U(r,h+g,2.);
  if(hat<.5)return; vec3 c=p; c.y-=2.60; c.yz=rot(-.12)*c.yz;
  float k=el(c,vec3(.95,.62,.90)); k=smax(k,-(c.y-.06),.05); k=min(k,length(c-vec3(0,.61,0))-.055);
  vec3 v=c-vec3(0,.075,.86); v.y+=.32*v.x*v.x; v.y+=.10*v.z; float br=el(v,vec3(.60,.055,.52)); k=smin(k,br,.05);
  U(r,k,8.); U(r,max(abs(el(c,vec3(.965,.635,.915)))-.006,abs(c.y-.105)-.035),4.);
  vec3 bd=c-vec3(0,.34,.80); bd.yz=rot(.55)*bd.yz; U(r,min(box(bd,vec3(.13,.085,.02),.03),1e3),4.); U(r,cyl(bd-vec3(0,0,.015),.045,.02,.01),8.);
#elif OUT==1
  float h=el(p-vec3(0,2.43,-.08),vec3(.90,.76,.80)); h=smax(h,-el(p-vec3(0,2.03,.80),vec3(.73,.66,.66)),.08);
  h=min(h,cap(q,vec3(.70,2.50,.30),vec3(.84,1.90,.26),.17,.12)); h=smin(h,cap(q,vec3(.84,1.90,.26),vec3(.64,1.20,.34),.12,.03),.08);
  float b=cap(q,vec3(.06,2.88,.48),vec3(.34,2.62,.66),.16,.10); b=smin(b,cap(q,vec3(.34,2.62,.66),vec3(.66,2.34,.52),.10,.05),.06); h=smin(h,b,.04);
  h=smin(h,el(p-vec3(0,1.75,-.52),vec3(.66,1.02,.30)),.12);
  U(r,h+g,2.);
  if(hat<.5)return; vec3 c=p-vec3(0,2.66,-.02); c.yz=rot(-.10)*c.yz; float l=length(c.xz); vec2 n=normalize(vec2(.84,1.13));
  float k=dot(vec2(l,c.y-.84),n); k=smax(k,-(c.y+.02),.04); k=smax(k,l-1.13,.04);
  k+=.006*sin(c.y*58.); U(r,k*.95,8.); U(r,tor(c-vec3(0,.0,0),1.10,.028),4.);
#else
  float h=el(p-vec3(0,2.42,-.02),vec3(.86,.74,.75)); h=smax(h,-el(p-vec3(0,2.00,.80),vec3(.76,.66,.66)),.08);
  float b=cap(p,vec3(-.10,2.92,.50),vec3(.18,2.58,.70),.17,.05); b=min(b,cap(p,vec3(.20,2.90,.46),vec3(.46,2.56,.60),.16,.05)); b=min(b,cap(p,vec3(-.24,2.88,.46),vec3(-.14,2.56,.69),.15,.05)); b=min(b,cap(p,vec3(-.42,2.82,.40),vec3(-.50,2.50,.56),.16,.05)); b=min(b,cap(q,vec3(.66,2.6,.30),vec3(.74,2.18,.38),.14,.04)); h=smin(h,b,.045);
  U(r,h+g,2.);
  vec3 c=p-vec3(0,2.42,-.10); float s=el(c,vec3(1.06,.95,.98)); float cut=el(p-vec3(0,2.28,.98),vec3(.86,.80,.72));
  float o=smax(s,-cut,.07); o=max(o,-el(c-vec3(0,-.02,.05),vec3(.93,.84,.88))); U(r,o,3.);
  U(r,smax(abs(el(c-vec3(0,-.02,.05),vec3(.93,.84,.88)))-.012,-cut-.02,.01),14.);
  // sừng, tai, mũi trâu trên mũ trùm
  vec3 w=q-vec3(.60,3.12,-.10); float a=cap(w,vec3(0),vec3(.36,.12,0.),.15,.115); a=smin(a,cap(w,vec3(.36,.12,0),vec3(.50,.42,.05),.115,.035),.07); U(r,a,13.);
  vec3 t=q-vec3(1.10,2.86,-.05); t.xy=rot(-.45)*t.xy; float ea=el(t,vec3(.30,.15,.09)); ea=smax(ea,-el(t-vec3(.02,0,.10),vec3(.22,.09,.08)),.03); U(r,ea,3.);
  vec3 m=p-vec3(0,3.08,.62); m.yz=rot(.62)*m.yz; U(r,el(m,vec3(.34,.17,.13)),4.); U(r,el(vec3(abs(m.x)-.12,m.y,m.z-.115),vec3(.045,.032,.03)),9.);
#endif
}
void bodyMap(vec3 p,inout vec2 r){
  vec3 q=vec3(abs(p.x),p.yz); float s=sign(p.x);
#if OUT==1
  // áo dài: thân ôm, hai tà, quần trắng
  vec3 b=p; b.z*=1.25; float d=cap(b,vec3(0,1.52,0),vec3(0,1.12,0),.27,.30); d=smin(d,cap(b,vec3(0,1.12,0),vec3(0,.42,0),.30,.44),.12); d=smax(d,-(p.y-.24),.04);
  float slit=.03-abs(p.z)-max(p.y-.95,0.)*.6; d=smax(d,slit*step(.2,q.x)-0.,.02); d=smin(d,cyl(p.xzy-vec3(0,0,1.66),.20,.07,.03),.05); U(r,d*.85,3.);
  U(r,cap(q,vec3(.19,.9,0),vec3(.21,.20,0),.17,.20),5.);
  vec3 h=vec3(p.x,p.yz); float a; vec3 hp;
  a=cap(p,vec3(-.24,1.48,0),vec3(-.52,1.12,.05),.135,.115); a=smin(a,cap(p,vec3(-.52,1.12,.05),vec3(-.60,.86,.14),.115,.13),.05); U(r,a,3.); U(r,length(p-vec3(-.61,.74,.17))-.115,1.);
  a=cap(p,vec3(.24,1.48,0),vec3(.62,1.22,.12),.135,.115); a=smin(a,cap(p,vec3(.62,1.22,.12),vec3(.86,1.52,.30),.115,.13),.05); U(r,a,3.);
  hp=p-vec3(.93,1.64,.34); a=length(hp)-.115; for(int i=0;i<4;i++){float x=float(i)-1.5;a=smin(a,cap(hp,vec3(x*.05,.05,0),vec3(x*.085,.20-.018*x*x,.01),.036,.032),.025);} a=smin(a,cap(hp,vec3(-.06,-.01,.03),vec3(-.17,.07,.05),.038,.032),.03); U(r,a,1.);
  U(r,smax(el(q-vec3(.21,.10,.10),vec3(.17,.14,.29)),-(p.y-.02),.03),6.);
  // hoa sen thêu nhỏ do phần tô màu lo
#else
  vec3 b=p; b.z*=1.12; float d=cap(b,vec3(0,1.44,0),vec3(0,1.08,0),.33,.46); d=smax(d,-(p.y-.80),.10); d-=.012*sin(p.y*22.+3.*p.x)*smoothstep(1.15,.85,p.y);
  U(r,d*.9,3.); U(r,tor((p-vec3(0,.80,0))*vec3(1,1,1.1),.40,.065),3.);
  // túi trước
  U(r,smax(abs(cap(b,vec3(0,1.44,0),vec3(0,1.08,0),.33,.46)-.016)-.012,box(p-vec3(0,.98,.5),vec3(.27-.12*smoothstep(.95,1.12,p.y),.13,.3),.03),.015),3.);
  float hood=tor((p-vec3(0,1.62,-.10))*vec3(1,.9,1)+vec3(0,.12*(p.z+.1),0),.31,.125);
#if OUT==0
  hood=smin(hood,el(p-vec3(0,1.48,-.44),vec3(.34,.24,.16)),.14);
#endif
  U(r,hood,3.);
  U(r,min(cap(q,vec3(.11,1.56,.33),vec3(.12,1.30,.47),.018,.018),cap(q,vec3(.12,1.30,.47),vec3(.12,1.25,.48),.032,.03)),OUT==0?12.:4.);
  U(r,smin(cap(q,vec3(.18,.80,0),vec3(.24,.60,0),.25,.235),1e2,.1)+0.*p.y,5.);
  U(r,smax(cap(q,vec3(.18,.80,0),vec3(.24,.54,0),.255,.245),abs(p.y-.545)-.035,.03),5.);
  U(r,cap(q,vec3(.23,.6,0),vec3(.24,.28,0),.115,.115),1.);
  U(r,min(tor(q-vec3(.24,.41,0),.105,.045),min(tor(q-vec3(.24,.345,0),.11,.045),cap(q,vec3(.24,.34,0),vec3(.24,.2,0),.14,.14))),12.);
  vec3 f=q-vec3(.27,.14,.10); f.xz=rot(-.18)*f.xz; float sh=smin(el(f-vec3(0,.02,.07),vec3(.195,.155,.27)),cap(f,vec3(0,.05,-.13),vec3(0,.13,-.12),.155,.15),.10); sh=smax(sh,-(f.y+.09),.03);
  U(r,sh,f.z>.10?6.:7.); U(r,box(f-vec3(0,-.095,.02),vec3(.20,.05,.315-.0*f.x),.05),6.); U(r,smax(sh-.02,abs(f.z-.045+.25*f.y)-.045,.02),4.);
#if OUT==0
  float a=cap(q,vec3(.33,1.44,-.02),vec3(.66,1.14,.12),.155,.175); a=smin(a,cap(q,vec3(.66,1.14,.12),vec3(.40,1.12,.54),.175,.13),.08); a+=.010*sin(q.x*30.+p.y*16.)*smoothstep(.3,.6,q.x); U(r,a*.9,3.);
  U(r,cap(q,vec3(.41,1.12,.53),vec3(.375,1.12,.575),.125,.125),4.);
  float h=length(q-vec3(.29,1.14,.66))-.105; for(int i=0;i<3;i++){float y=float(i)*.062;h=smin(h,cap(q,vec3(.29,1.10+y,.70),vec3(.20,1.10+y,.775),.034,.032),.02);} U(r,h,1.);
  vec3 c=p-vec3(0,1.17,.66); U(r,box(c,vec3(.25,.145,.085),.04),9.); U(r,box(c-vec3(0,.16,0),vec3(.085,.05,.06),.03),9.); U(r,box(c-vec3(0,.045,.0),vec3(.253,.035,.088),.03),4.);
  U(r,cyl(c-vec3(0,-.01,.13),.115,.09,.02),9.); U(r,cyl(c-vec3(0,-.01,.215),.10,.02,.015),4.); U(r,el(c-vec3(0,-.01,.215),vec3(.082,.082,.035)),10.); U(r,cyl((c-vec3(.17,.155,0)).xzy,.03,.02,.01),4.);
  U(r,min(cap(q,vec3(.25,1.62,.20),vec3(.34,1.36,.42),.026,.026),cap(q,vec3(.34,1.36,.42),vec3(.25,1.24,.65),.026,.022)),11.);
#else
  float a=cap(p,vec3(-.33,1.44,-.02),vec3(-.70,1.16,.08),.155,.175); a=smin(a,cap(p,vec3(-.70,1.16,.08),vec3(-.74,1.50,.42),.175,.13),.08); a=min(a,smin(cap(p,vec3(.33,1.44,-.02),vec3(.70,1.12,.0),.155,.18),cap(p,vec3(.70,1.12,.0),vec3(.42,.94,.34),.18,.13),.08)); a+=.010*sin(q.x*30.+p.y*16.)*smoothstep(.3,.6,q.x); U(r,a*.9,3.);
  U(r,min(cap(p,vec3(-.74,1.50,.43),vec3(-.735,1.55,.46),.125,.125),cap(p,vec3(.43,.945,.33),vec3(.39,.93,.37),.12,.12)),4.);
  vec3 hp=p-vec3(-.73,1.69,.50); float h=length(hp)-.115; h=smin(h,cap(hp,vec3(-.03,.06,0),vec3(-.13,.27,.02),.045,.04),.03); h=smin(h,cap(hp,vec3(.035,.06,0),vec3(.12,.27,.02),.045,.04),.03); h=smin(h,cap(hp,vec3(-.05,.0,.08),vec3(.05,.02,.105),.045,.042),.03); U(r,h,1.);
  vec3 ta=p-vec3(.62,.86,-.42); U(r,cap(p,vec3(.10,.86,-.42),vec3(.60,.70,-.62),.045,.035),3.); U(r,el(p-vec3(.70,.70,-.66),vec3(.15,.11,.11)),13.);
#endif
#endif
}
vec2 map(vec3 p){
  vec2 r=vec2(1e3,0.); vec3 h=hd(p);
  float a=length(h-vec3(0,2.5,-.05))-1.42,b=length((p-vec3(0,.85,0))*vec3(1,.92,1))-1.18;
  if(a<.15)headMap(h,r);else U(r,a,0.);
  if(b<.15)bodyMap(p,r);else U(r,b,0.);
  return r;
}
vec3 nor(vec3 p){vec3 n=vec3(0);for(int i=ZERO;i<4;i++){vec3 e=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.);n+=e*map(p+.0016*e).x;}return normalize(n);}
float shd(vec3 p,vec3 l,float k){float r=1.,t=.03;for(int i=ZERO;i<34;i++){float h=map(p+l*t).x;r=min(r,.5+.5*h*k/t);if(r<0.||t>4.5)break;t+=clamp(h,.025,.22);}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float occ(vec3 p,vec3 n){float o=0.,s=1.;for(int i=ZERO;i<5;i++){float h=.02+.09*float(i);o+=(h-map(p+n*h).x)*s;s*=.72;}return clamp(1.-1.25*o,0.,1.);}
float E(vec2 q,vec2 r){return (length(q/r)-1.)*min(r.x,r.y);}
float M(float d){return 1.-smoothstep(-.004,.004,d);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void faceCol(vec3 p,inout vec3 c,inout float gl){
  if(p.z<.2)return; float s=sign(p.x); vec2 q=vec2(abs(p.x)-.315,p.y-2.27);
  c=mix(c,lin(vec3(.98,.56,.50)),.62*exp(-dot(q-vec2(.13,-.20),(q-vec2(.13,-.20))*vec2(38.,70.))));
  c=mix(c,lin(vec3(.98,.62,.54)),.45*exp(-dot(p.xy-vec2(0,2.18),(p.xy-vec2(0,2.18))*vec2(120.,200.))));
  bool wink=OUT==2&&s>0.;
  if(!wink){
    float w=E(q,vec2(.150,.168)); c=mix(c,vec3(.93),M(w)); vec2 i=q-vec2(-.012,-.006); float ir=max(E(i,vec2(.118,.146)),w);
    vec3 dk=lin(IRIS*.32),lt=lin(IRIS); vec3 ic=mix(lt,dk,smoothstep(-.11,.06,i.y)); ic=mix(ic,dk*.6,smoothstep(.75,1.,length(i/vec2(.118,.146)))); c=mix(c,ic,M(ir)); c=mix(c,vec3(.012),M(max(E(i-vec2(0,.008),vec2(.060,.080)),w)));
    vec2 u=vec2(p.x-s*.315,q.y); c=mix(c,vec3(1.),M(E(u-vec2(-.045,.068),vec2(.036,.042)))); c=mix(c,vec3(1.),.8*M(E(u-vec2(.045,-.066),vec2(.018,.021))));
    float la=abs(E(q-vec2(0.,-.004),vec2(.157,.176)))-.016*smoothstep(-.02,.12,q.y); c=mix(c,vec3(.02,.012,.012),M(max(la,-q.y+.02)));
    c=mix(c,vec3(.02,.012,.012),M(max(E(q-vec2(.165,.085),vec2(.05,.016)),-1.))); gl=mix(gl,1.,M(w));
  } else { float y=q.y+.02-1.7*q.x*q.x*-1.; c=mix(c,vec3(.02,.012,.012),M(max(abs(q.y-.02+3.2*q.x*q.x)-.017,abs(q.x)-.14))); }
  float bw=abs(q.y-.255+.9*(q.x-.02)*(q.x-.02))-.017; c=mix(c,lin(BROW),.85*M(max(bw,abs(q.x-.01)-.10)));
  vec2 m=p.xy-vec2(0,2.005);
#if OUT==2
  float o=max(E(m-vec2(.01,.025),vec2(.105,.10)),m.y-.022); c=mix(c,lin(vec3(.55,.13,.15)),M(o)); c=mix(c,lin(vec3(.96,.50,.50)),M(max(o+.008,E(m-vec2(.01,-.075),vec2(.07,.045))))); c=mix(c,vec3(.9),M(max(o+.006,-(m.y-.004))));
#else
  c=mix(c,lin(vec3(.62,.20,.20)),M(max(abs(m.y-2.6*m.x*m.x+.008)-.011,abs(m.x)-.085)));
#endif
}
vec3 albedo(float m,vec3 p,out float gl,out float sk){
  gl=.25;sk=0.; vec3 h=hd(p);
  if(m<1.5){sk=1.;gl=.32;vec3 c=lin(vec3(1.,.86,.785)); if(p.y>1.75)faceCol(h,c,gl); vec3 q=vec3(abs(h.x),h.yz); c=mix(c,lin(vec3(.98,.60,.52)),.45*smoothstep(.10,.02,length(q-vec3(.90,2.22,.06))-.04)); return c;}
  if(m<2.5){gl=.55;return lin(HAIR);} if(m<3.5){vec3 c=lin(TOP);
#if OUT==1
    vec2 f=p.xy-vec2(.10,.62); float a=atan(f.y,f.x),l=length(f); if(p.z>0.){c=mix(c,lin(vec3(1.,.80,.82)),M(l-.10-.035*cos(a*6.)));c=mix(c,lin(vec3(1.,.82,.35)),M(l-.035)); f=p.xy-vec2(-.13,.44);a=atan(f.y,f.x);l=length(f);c=mix(c,lin(vec3(1.,.80,.82)),M(l-.065-.022*cos(a*5.)));c=mix(c,lin(vec3(1.,.82,.35)),M(l-.024));}
#elif OUT==0
    if(abs(p.x)>.42&&p.y<1.45&&abs(length(p.xy-vec2(sign(p.x)*.33,1.44))-.24)<.035)c=lin(vec3(.97,.94,.88));
#endif
    return c;}
  if(m<4.5){gl=.35;return lin(ACC);} if(m<5.5)return lin(PANT); if(m<6.5){gl=.4;return lin(vec3(.97,.955,.93));} if(m<7.5){gl=.4;return lin(SHOE);} if(m<8.5){gl=.15;return lin(CAPC);}
  if(m<9.5){gl=.5;return lin(vec3(.17,.17,.20));} if(m<10.5){gl=1.;return lin(vec3(.16,.22,.42));} if(m<11.5)return lin(vec3(.62,.36,.22)); if(m<12.5)return lin(vec3(.97,.95,.91)); if(m<13.5){gl=.5;return lin(vec3(.93,.87,.76));} return lin(LINE);
}
// Tối đa 3 đèn: Ld = (hướng, độ cao, độ mềm), Lc = màu nhân công suất. Góc tính theo máy ảnh.
vec4 shade(vec2 fc){
  vec2 uv=(fc-.5*R)/foc; vec3 w=-vec3(sin(yaw),0,cos(yaw)),u=vec3(cos(yaw),0,-sin(yaw)),ro=vec3(0,camy,0)-w*dst,rd=normalize(uv.x*u+vec3(0,uv.y,0)+w);
  float t=max(.05,dst-2.7),px=.5/foc; vec2 h=vec2(0); bool hit=false;
  for(int i=ZERO;i<130;i++){h=map(ro+rd*t);if(h.x<t*px){hit=true;break;}t+=h.x*.86;if(t>dst+4.)break;}
  if(!hit){
    if(lab)return vec4(BGC*(1.2-.75*length(fc/R-vec2(.5,.55))),1.);
    float tf=-ro.y/rd.y; if(rd.y<0.&&tf>0.){vec3 p=ro+rd*tf;float d=length(p.xz);if(d<1.05)return vec4(0,0,0,.62*(1.-smoothstep(-.02,.34,map(p+vec3(0,.02,0)).x))*smoothstep(1.05,.5,d));}
    return vec4(0);
  }
  vec3 p=ro+rd*t,n=nor(p); float gl,sk; vec3 c=albedo(h.y,p,gl,sk); float ao=occ(p,n),fr=pow(clamp(1.+dot(n,rd),0.,1.),3.);
  vec3 li=AM*mix(vec3(.78,.72,.70),vec3(1.04,1.05,1.10),n.y*.5+.5)*ao,sp=vec3(0);
  for(int j=ZERO;j<3;j++){
    if(dot(Lc[j],vec3(1))<.001)continue;
    float az=Ld[j].x+yaw,el=Ld[j].y,so=Ld[j].z; vec3 l=vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el)); float nl=dot(n,l),wr=mix(.06,.34,so)+.08*sk; if(nl<-wr)continue;
    float s=shd(p+n*.014,l,mix(30.,3.2,so)); vec3 sh=mix(vec3(s),pow(vec3(s),vec3(.66,1.,1.1)),sk);
    li+=Lc[j]*((nl+wr)/(1.+wr))*sh*mix(1.,ao,.35); vec3 hv=normalize(l-rd); sp+=Lc[j]*s*pow(max(dot(n,hv),0.),mix(12.,180.,gl*gl)*mix(1.,.5,so))*mix(.04,.6,gl*gl)*step(0.,nl);
  }
  li=mix(li,li*mix(vec3(1.08,.93,.90),vec3(1),ao),sk); return vec4(c*li+sp*.7+fr*.10*ao*AM,1.);
}
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec4 c=vec4(0);for(int j=ZERO;j<AA;j++)for(int i=ZERO;i<AA;i++){vec4 s=shade(gl_FragCoord.xy+(vec2(i,j)+.5)/float(AA)-.5);if(lab)s.rgb=pow(aces(s.rgb*.95),vec3(1./2.2));c+=s;}c/=float(AA*AA);
  c.rgb=max(mix(vec3(dot(c.rgb,vec3(.3,.59,.11))),c.rgb,1.2),0.); if(!lab)c.rgb=pow(min(c.rgb*.5,1.),vec3(1./2.2)); O=c;}`;

  const V = (a) => `vec3(${a.map((x) => x.toFixed(3))})`;
  const LIST = [
    { n: 'Bạn nhiếp ảnh', hat: true, yaw: .3, o: { TILT: '.07', BG: [.96, .86, .84], HAIR: [.36, .23, .18], TOP: [.56, .60, .42], ACC: [.95, .62, .30], PANT: [.86, .77, .65], SHOE: [.60, .62, .46], CAPC: [.93, .84, .71], LINE: [1, .8, .3], IRIS: [.62, .38, .22], BROW: [.32, .2, .16] } },
    { n: 'Cô gái áo dài', hat: true, yaw: -.22, o: { TILT: '-.05', BG: [.80, .90, .84], HAIR: [.16, .12, .14], TOP: [.86, .24, .24], ACC: [.78, .60, .34], PANT: [.98, .96, .93], SHOE: [.9, .8, .6], CAPC: [.95, .87, .66], LINE: [.86, .30, .40], IRIS: [.50, .30, .20], BROW: [.17, .12, .13] } },
    { n: 'Bé trâu', hat: false, yaw: .2, o: { TILT: '.06', BG: [.80, .84, .95], HAIR: [.93, .86, .76], TOP: [.47, .44, .54], ACC: [.93, .68, .66], PANT: [.34, .33, .42], SHOE: [.47, .44, .54], CAPC: [1, 1, 1], LINE: [.98, .78, .32], IRIS: [.24, .62, .58], BROW: [.70, .60, .50] } }
  ];
  const M = .26, EYE = 2.2, RAD = Math.PI / 180; // 1 đơn vị = 0,26 m, nhân vật cao khoảng 0,9 m
  const cv = document.createElement('canvas'); cv.width = 460; cv.height = 580;
  let g = null, vs, par, progs = [], cur = 0, dead = false;
  function init() {
    g = g || cv.getContext('webgl2', { antialias: false, premultipliedAlpha: false }); progs = []; if (!g) return;
    par = g.getExtension('KHR_parallel_shader_compile'); vs = g.createShader(g.VERTEX_SHADER); g.shaderSource(vs, '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}'); g.compileShader(vs);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  }
  init();
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); progs = []; });
  cv.addEventListener('webglcontextrestored', init);

  function prog(i) { // biên dịch chạy nền, xong mới có .u
    let q = progs[i]; if (!q) {
      const f = g.createShader(g.FRAGMENT_SHADER), P = g.createProgram(); g.shaderSource(f, FS.replace('/*DEF*/', `#define OUT ${i}\n` + Object.entries(LIST[i].o).map(([k, v]) => `#define ${k} ${Array.isArray(v) ? V(v) : v}\n`).join(''))); g.compileShader(f);
      g.attachShader(P, vs); g.attachShader(P, f); g.bindAttribLocation(P, 0, 'p'); g.linkProgram(P); q = progs[i] = { P, f };
    }
    if (!q.u) {
      if (g.isContextLost() || (par && !g.getProgramParameter(q.P, par.COMPLETION_STATUS_KHR))) return null;
      if (!g.getProgramParameter(q.P, g.LINK_STATUS)) { if (!g.isContextLost()) { dead = true; console.warn('Không dựng được nhân vật 3D', g.getShaderInfoLog(q.f)); } return null; }
      q.u = {}; ['R', 'AA', 'lab', 'yaw', 'hat', 'foc', 'dst', 'camy', 'Ld', 'Lc', 'AM', 'BGC'].forEach((n) => q.u[n] = g.getUniformLocation(q.P, n));
    }
    return q;
  }
  function draw(i, w, h, a) {
    const q = prog(i); if (!q) return false; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const u = q.u, ld = new Float32Array(9), lc = new Float32Array(9);
    a.lights.slice(0, 3).forEach((l, k) => { ld.set([l.az * RAD, l.el * RAD, l.soft], k * 3); lc.set(l.c, k * 3); });
    g.useProgram(q.P); g.viewport(0, 0, w, h); g.uniform2f(u.R, w, h); g.uniform1i(u.AA, a.aa); g.uniform1i(u.lab, a.lab ? 1 : 0); g.uniform1f(u.yaw, a.yaw); g.uniform1f(u.hat, a.hat ? 1 : 0); g.uniform1f(u.foc, a.foc); g.uniform1f(u.dst, a.dst); g.uniform1f(u.camy, a.camy);
    g.uniform3fv(u.Ld, ld); g.uniform3fv(u.Lc, lc); g.uniform3fv(u.AM, a.amb); g.uniform3fv(u.BGC, a.bg || [0, 0, 0]); g.drawArrays(g.TRIANGLES, 0, 3); return true;
  }

  /* Phòng đèn: chân dung cận, trả về false nếu chưa sẵn sàng */
  function lab(out, p, fast) {
    const K = window.SIM.kelvin, ww = K(p.wb), i = cur, col = (k, m) => K(k).map((v, c) => v / ww[c] * m), s = p.az > 0 ? 1 : -1;
    const lights = [{ az: p.az, el: p.el, soft: p.soft, c: col(p.k, p.pow * 1.35) }];
    if (p.refl !== 'none' && p.refl !== 'black') lights.push({ az: p.under ? 0 : -62 * s, el: p.under ? -42 : -4, soft: 1, c: col(p.refl === 'gold' ? Math.min(p.k, 3900) : p.k, { white: .3, silver: .55, gold: .52 }[p.refl] * p.pow) });
    if (p.rim) lights.push({ az: -148 * s, el: 32, soft: .1, c: col(p.k, 2.2) });
    const am = p.refl === 'black' ? .05 : .09 + .1 * p.amb, tall = i === 2, H = out.height;
    if (!draw(i, out.width, H, { lab: true, aa: fast ? 1 : 2, yaw: LIST[i].yaw + (p.turn || 0), hat: !!p.hat, foc: H * (tall || p.hat ? 2.85 : 3.3), dst: 9, camy: tall ? 2.42 : p.hat ? 2.36 : 2.2, lights, amb: [am, am, am], bg: LIST[i].o.BG.map((v) => Math.pow(v, 2.2) * (.05 + .13 * p.amb)) })) return false;
    out.getContext('2d').drawImage(cv, 0, 0); return true;
  }

  /* Mô phỏng: phối cảnh thật theo khoảng cách và tiêu cự. Trả về ánh sáng cảnh và ánh sáng flash, tuyến tính, đã nhân alpha */
  const DEC = new Float32Array(256); for (let k = 0; k < 256; k++) DEC[k] = 2 * Math.pow(k / 255, 2.2);
  let ck = '', ca = null;
  function layers(W, H, st, s, focPx) {
    const key = [cur, W, H, st.scn, st.d, focPx, st.refl, st.flash].join(); if (key === ck) return ca; if (!prog(cur)) return null;
    const base = { aa: 2, yaw: LIST[cur].yaw, hat: true, foc: focPx, dst: st.d / M + .7, camy: EYE }, px = new Uint8Array(W * H * 4), read = () => { g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, px); const f = new Float32Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = ((H - 1 - y) * W + x) * 4, b = (y * W + x) * 4; f[b] = DEC[px[a]]; f[b + 1] = DEC[px[a + 1]]; f[b + 2] = DEC[px[a + 2]]; f[b + 3] = px[a + 3] / 255; } return f; };
    const L = (az, el, soft, m, c = [1, 1, 1]) => ({ az, el, soft, c: c.map((v) => v * m) }), lights = [], sd = s.dir < 0 ? -1 : 1;
    if (s.rim) lights.push(L(148, 26, .15, 3.2)); else lights.push(L(s.dir * 62, 36, Math.min(1, s.shade), (1.15 - s.shade) * 1.45));
    const rf = { white: .3, silver: .62, gold: .56 }[st.refl]; if (rf) lights.push(L(s.rim ? -20 : -55 * sd, -6, 1, rf * (s.rim ? 1.1 : .7), st.refl === 'gold' ? [1.25, 1, .55] : [1, 1, 1]));
    const am = s.shade * (st.refl === 'black' ? .72 : 1), sub = Math.pow(2, s.sub); lights.forEach((l) => { if (!s.rim) l.c = l.c.map((v) => v * sub); else if (l.az !== 148) l.c = l.c.map((v) => v * .6); });
    draw(cur, W, H, Object.assign({ lights, amb: [am * sub, am * sub, am * sub] }, base)); const amb = read(); let fl = null;
    if (st.flash !== 'off') { const F = { direct: [[L(3, 5, 0, 1.15)], .04], bounce: [[L(0, 58, 1, .95), L(0, 5, 1, .35)], .3], soft: [[L(-42, 32, .75, 1.25)], .1] }[st.flash]; draw(cur, W, H, Object.assign({ lights: F[0], amb: [F[1], F[1], F[1]] }, base)); fl = read(); }
    ck = key; ca = { amb, fl }; return ca;
  }
  function when(fn) { const i = cur; (function go() { if (dead || !g || i !== cur || prog(i)) fn(); else setTimeout(go, 60); })(); }
  window.DOLL = { LIST, EYE: EYE * M, lab, layers, when, get ok() { return !!g && !dead; }, get ready() { return !!g && !dead && !!prog(cur); }, get cur() { return cur; }, set cur(i) { cur = LIST[i] ? i : 0; } };
})();
