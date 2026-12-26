/* Living pictures: scenes, portraits and weapons as glowing dots of light, drawn by the graphics card.
   Every picture is first drawn very small, one dot per pixel (a landscape, a sculpted 3D head, or a 16-colour
   picture from art.js), and then blown up into round dots whose size and glow follow the light.
   Without a (fast) graphics card the pictures come from the flipbook in book.js, which was made with this file. */
(function (root) {
'use strict';
const HEAD = `precision highp float; uniform vec2 N; uniform float t; uniform sampler2D I;
float h1(float n){return fract(sin(n*127.1)*43758.5453);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return ns(p)*.5+ns(p*2.1+3.)*.27+ns(p*4.3+7.)*.15+ns(p*8.7+1.)*.08;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
`;
/* ---------- a lake: sky, light, land and its reflection ---------- */
const LAKE = HEAD + `uniform vec3 top,low,land,lit,fly; uniform vec4 look,mood; uniform vec2 sun; uniform float logo,seed;
/* look: kind of land, aurora, stars, clouds. mood: what drifts, how much, flashes, brightness of the water */
float ridge(float x,float s){float a=0.,w=.62;for(int i=0;i<5;i++){a+=w*abs(fract(x+s)-.5)*2.;x*=2.17;s+=.37;w*=.36;}return a;}
vec3 aur(vec2 p,float A){vec3 c=vec3(0);for(int i=0;i<2;i++){float k=float(i),b=.60+k*.10+.085*sin(p.x*1.9+t*.10+k*2.+seed)+.05*sin(p.x*4.3-t*.13+k)+.018*sin(p.x*11.+t*.3),d=p.y-b;
 float ray=.35+.65*pow(ns(vec2(p.x*26.+t*.35+k*9.,t*.22+k)),1.6),up=exp(-max(d,0.)*(6.5-ray*3.));float on=(d<0.?exp(d*26.)*.7:up)*ray*(.55+.45*sin(p.x*1.3-t*.17+k*3.));
 c+=on*mix(mix(vec3(.25,1.,.42),vec3(.1,.75,.72),smoothstep(.03,.2,d)),vec3(.55,.2,.85),smoothstep(.14,.4,d))*(1.25-k*.45);c+=vec3(.95,.35,.75)*exp(-pow(d/.016,2.))*.32*ray*(1.-k*.5);}return c*A;}
vec3 world(vec2 p,float asp,float H){
 float y=(p.y-H)/(1.-H),x=p.x+seed*3.7; vec3 c=mix(low,top,pow(clamp(y,0.,1.),.65));
 if(look.w>0.){float f=fbm(vec2(x*2.2+t*.03,y*5.+t*.01));c=mix(c,mix(low,lit,.55),smoothstep(.45,.8,f)*look.w*(.3+.7*y));}
 vec2 g=floor(p*N.y);float s=h2(g+seed);if(s>1.-.012*look.z)c+=vec3(.8,.9,1.)*(.55+.45*sin(t*(1.+s*300.-floor(s*300.))+s*900.))*smoothstep(.05,.3,y);
 vec2 m=vec2(p.x-sun.x*asp,p.y-sun.y);float d=length(m);if(sun.y>0.)c+=lit*(smoothstep(.062,.05,d)*1.1+.16*exp(-d*7.))+lit*.06*exp(-d*2.2);
 c+=aur(p,look.y);
 if(mood.z>0.){float b=floor(t*.45),q=h1(b+seed),f=fract(t*.45);if(q>.55){float X=(h1(b*3.)-.5)*asp*.8+asp*.5,w=X+(ns(vec2(y*9.,b))-.5)*.35;c+=vec3(.75,.8,1.)*(exp(-f*9.)*(.3+smoothstep(.014,.0,abs(p.x-w))*2.*step(.0,y)))*mood.z;}}
 /* far hills */
 float hf=.10+.16*fbm(vec2(x*1.6+4.,seed));if(y<hf)c=mix(c,mix(land,low,.55),.85)*(.75+.25*y/hf);
 /* snowy mountains, taller towards the sides */
 {  float e=abs(p.x/asp-.5)*2.,h=(.10+.62*smoothstep(.1,1.,e))*ridge(x*1.35,.3)*1.12,h2n=(.10+.62*smoothstep(.1,1.,e))*ridge(x*1.35+.012,.3)*1.12;if(y<h){float sl=clamp((h2n-h)*26.+.5,0.,1.),r=fbm(vec2(x*11.+y*9.,y*13.));float snow=smoothstep(.34,.62,r+(y/h-.45)*.55);c=mix(land*.5,lit*(.32+.75*sl),snow)*(.55+.55*y/h);c+=vec3(.05,.3,.2)*look.y*sl*.5;}
 }
 return c;}
void main(){
 vec2 u=gl_FragCoord.xy/N;float asp=N.x/N.y,H=.30;vec2 p=vec2(u.x*asp,u.y);vec3 c;
 /* the sky itself, or below the waterline its reflection: the same landscape, asked for once */
 bool wet=p.y<H;float d=(H-p.y)/H,r=(ns(vec2(p.x*7.,p.y*60.-t*.9))-.5)*.05*(.3+d)+sin(p.y*90.+t*1.7)*.004;c=world(wet?vec2(p.x+r,H+(H-p.y)*(1.55)+r*.4):p,asp,H);
 if(wet){c=c*mix(.62,.20,d)*mood.w+low*.05;float gl=pow(ns(vec2(p.x*9.-t*.2,p.y*70.+t*.5)),7.);c+=mix(lit,vec3(1),.3)*gl*(.35+.5*exp(-pow((p.x-sun.x*asp)*3.,2.)))*.8;c+=low*.18*smoothstep(.03,.0,H-p.y);}
 if(logo>.5){
  /* the cabin, with light in its windows */
  vec2 b=vec2(p.x-asp*.862,p.y-H);float m=1.;if(b.y<0.){b.y=-b.y*1.5;b.x+=sin(p.y*110.+t*2.)*.006;m=.55;}
  if(abs(b.x)<.115&&b.y<.12){c=vec3(.34,.10,.05)*(.6+.4*step(.4,fract(b.y*42.)))*m;vec2 w=vec2(abs(abs(b.x)-.055),abs(b.y-.062));if(w.x<.024&&w.y<.03)c=vec3(1.,.66,.18)*(.9+.12*sin(t*3.1)*sin(t*1.7))*m*step(.004,w.x)*step(.003,w.y)+vec3(.35,.12,.03)*m;}
  if(b.y>=.115&&b.y<.215-abs(b.x)*.72)c=vec3(.75,.85,1.)*(.55+.4*step(0.,-b.x))*m; if(m>.9){float sx=b.x-.055-sin(b.y*14.-t*.9)*.012*(b.y*4.);c+=vec3(.4,.45,.55)*smoothstep(.03,.0,abs(sx))*smoothstep(.19,.23,b.y)*smoothstep(.5,.2,b.y)*.5;c+=vec3(1.,.5,.15)*.22*exp(-length(b-vec2(0.,.06))*9.);}
  /* the name, standing in the lake */
  vec2 q=u;float mir=1.;if(p.y<H){q.y=(H+(H-p.y)*1.25)+ (ns(vec2(p.x*6.,p.y*50.-t))-.5)*.02;q.x+=(ns(vec2(p.x*5.,p.y*55.-t*1.1))-.5)*.018;mir=.5*(1.-smoothstep(.0,H,H-p.y)*.75);}
  vec4 L=texture2D(I,q);float up=clamp((q.y-H)/.32,0.,1.);c*=1.-.82*smoothstep(.05,.6,L.r)*(mir>.9?1.:.6);
  vec3 ice=mix(vec3(.16,.55,1.),vec3(.78,.97,1.),smoothstep(.1,.8,up));ice=mix(ice,vec3(.45,1.,.66),.55*smoothstep(.35,1.,up)*(.5+.5*sin(p.x*1.9+t*.4)));float sweep=exp(-pow((p.x-up*.12-fract(t*.085)*(asp+1.6)+.6)*6.,2.));ice+=vec3(1.,.85,.6)*sweep*1.1;float sp=step(.988,h2(floor(gl_FragCoord.xy)+floor(t*3.)));c=mix(c,(ice*(.86+.14*sin(t*1.3+p.x*3.))+sp*.6)*mir,smoothstep(.25,.75,L.g));}
 /* what drifts through the air: 1 fireflies, 2 snow, 3 embers, 4 rain, 5 falling stars, 6 bubbles of light */
 float D=mood.x;if(D>.5)for(int i=0;i<26;i++){float k=float(i);if(k>mood.y*26.)break;float a=h1(k+1.3),b=h1(k*2.7+4.),z=.4+h1(k*5.1)*.6;vec2 q;float s=.011,v=1.;
  if(D<1.5){q=vec2(a*asp+sin(t*.4*z+k)*.12,.2+b*.6+sin(t*.6*z+k*2.)*.06);v=pow(.5+.5*sin(t*1.7*z+k*3.),2.);}else if(D<2.5){q=vec2(mod(a*asp+sin(t*.5+k)*.08+t*.03*z,asp),fract(b-t*.07*z));s=.009;v=.8*z;}else if(D<3.5){q=vec2(a*asp+sin(t*.9*z+k*2.)*.10,fract(b+t*.11*z));v=(1.-q.y)*(.6+.4*sin(t*7.+k));s=.010;}else if(D<4.5){q=vec2(mod(a*asp-t*.12,asp),fract(b-t*1.1*z));vec2 e=p-q;v=smoothstep(.05,.0,abs(e.y))*.45;s=.005;c+=lit*v*smoothstep(s,.0,abs(e.x+e.y*.1));continue;}else if(D<5.5){float f=fract(t*.13*z+b);q=vec2(a*asp*1.2-f*.6,1.1-f*.9);vec2 e=(p-q)*rot(.98);c+=fly*smoothstep(.007,.0,abs(e.x))*smoothstep(.12,.0,e.y)*step(0.,e.y)*step(k,5.)*(1.-f);continue;}else{q=vec2(a*asp+sin(t*.3*z+k)*.05,fract(b+t*.05*z));v=.5+.5*sin(t+k);s=.012*z;}
  c+=fly*v*smoothstep(s,s*.25,length(p-q));c+=fly*v*.10*exp(-length(p-q)*40.);}
 gl_FragColor=vec4(c,1.);}`;
/* Looks along one ray: walks to the shape, then feels which way it faces (n), how deep it lies (ao) and whether the
   light reaches it (sd). It is one loop on purpose, with the shape in it once: Windows copies the whole shape into
   every place that asks for it, and with four such places each picture took four times as long to prepare. */
const LOOK = (shape, steps, near, stride, glint, lights) => ` vec2 h=vec2(1.,0.);vec3 p0=vec3(0),n=vec3(0);float ao=1.,sd=1.,x=.03,ph=0.;vec3 L1=normalize(vec3(.62,.50,.62));L1.xz*=Y;
 for(int i=0;i<${steps + 4 + 1 + lights};i++){vec3 K=ph<1.5?vec3(1,-1,-1):ph<2.5?vec3(-1,-1,1):ph<3.5?vec3(-1,1,-1):vec3(1);vec3 P=ph<.5?ro+rd*d:p0+(ph<4.5?K*.003:ph<5.5?n*.07:L1*x);vec2 r=${shape}(P);
  if(ph<.5){h=r;if(r.y>5.5&&r.y<6.5)gl+=${glint}/(.01+r.x*r.x*40.);bool end=r.x<${near}||d>4.5;if(!end)d+=r.x*${stride};if(end||i==${steps - 1}){if(d>=4.5)break;p0=ro+rd*d;ph=1.;}}
  else if(ph<4.5){n+=K*r.x;ph+=1.;if(ph>4.5)n=normalize(n);}else if(ph<5.5){ao=clamp(r.x/.07,0.,1.)*.6+.4;ph=6.;}
  else{sd=min(sd,r.x*9./x);x+=clamp(r.x,.02,.09);ph+=1.;if(sd<.02||x>.7||ph>${lights + 5}.5)break;}}
 sd=clamp(sd,0.,1.);
`;
/* ---------- a sculpted head, lit from two sides ---------- */
const SDF = `float el(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/max(length(p/(r*r)),.001);} float cap(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r,s,h);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;} float sx(float a,float b,float k){return -sm(-a,-b,k);}
vec2 un(vec2 a,vec2 b){return a.x<b.x?a:b;} float tor(vec3 p,vec2 r){return length(vec2(length(p.xy)-r.x,p.z))-r.y;}

/* what burns, shines or drifts behind somebody: 1 flames, 2 stars, 3 rays, 4 splinters of ice, 5 drops */
vec3 aura(vec2 u,float k,vec3 a,vec3 b){vec3 c=vec3(0);if(k<.5)return c;float R=length(u);if(k<1.5){float f=fbm(vec2(u.x*3.2,u.y*2.-t*1.5));c=mix(vec3(1.,.22,.04),vec3(1.,.8,.25),smoothstep(.55,.8,f))*smoothstep(0.,.20,f-.47-.17*(u.y+.35)-.08*max(0.,.9-abs(u.x)))*1.1;}
 else if(k<2.5){vec2 g=floor(u*17.);float q=h2(g);c=vec3(.8,.85,1.)*step(.93,q)*smoothstep(.45,.0,length(fract(u*17.)-.5))*(.5+.5*sin(t*2.+q*90.))*1.6;}else if(k<3.5)c=vec3(1.,.8,.35)*pow(.5+.5*sin(atan(u.y,u.x)*14.+t*.4),5.)*smoothstep(1.7,.3,R)*.85;
 else if(k<4.5){vec2 q=u*3.;q.y-=t*.12;vec2 g=floor(q),f=fract(q)-.5;f*=rot(h2(g)*3.+t*.3);c=vec3(.6,.9,1.)*step(.55,h2(g+3.))*smoothstep(.03,.0,abs(f.x)*1.6+abs(f.y)*.5-.12)*.9;}else if(k>5.5){float f=fbm(vec2(u.x*2.6+.4*sin(u.y*3.+t*.5),u.y*1.3-t*.35));c=mix(vec3(.30,.08,.62),vec3(.55,.85,1.),smoothstep(.55,.8,f))*smoothstep(.42,.80,f)*smoothstep(1.7,.4,R)*1.1;}else{vec2 q=vec2(u.x*9.,u.y*1.6+t*(.5+.5*h1(floor(u.x*9.))));c=b*step(.6,h2(floor(q)))*smoothstep(.3,.0,abs(fract(q.x)-.5))*smoothstep(.2,.0,abs(fract(q.y)-.5))*.8;}return c;}
`;
const BUST = HEAD + SDF + `uniform vec4 A,B,F; uniform vec3 skin,eye,hair,rimc,keyc; uniform float V,bone,fxk,ears2; uniform vec3 cloth; uniform vec2 aim; uniform vec4 hurt;
/* A: width, jaw, ears, nose. B: brow, beard, tusks, fins. F: hair, curls, age, eyes glow. C: class, V: 1 for a woman */
float blink; 
float face(vec3 q){float w=A.x,j=A.y;
 float d=el(q-vec3(0,.14,-.05),vec3(.345*w,.41,.40));d=sm(d,el(q-vec3(0,-.16,.05),vec3(.268*j,.285,.290)),.14);d=sm(d,length(q-vec3(.175*w,-.035,.215))-.085,.10);
 d=sm(d,cap(q,vec3(.035,.105,.350),vec3(.235*w,.115,.235),.036*B.x,.026*B.x),.055);d=sx(d,-el(q-vec3(.142*w,.030,.405),vec3(.095,.060,.095)),.05);
 d=sm(d,cap(q,vec3(0,.075,.350),vec3(0,-.085,.395+.055*A.w),.024*A.w,.040*A.w),.045);d=sm(d,length(q-vec3(.038*A.w,-.098,.370))-.026*A.w,.035);
 d=sm(d,length(q-vec3(0,-.385,.205))-.092*j,.09);d=sx(d,-el(q-vec3(0,-.305,.365),vec3(.10,.018,.03)),.03);return d;}
vec2 map(vec3 p){ float hood=(C>.5&&C<2.5&&V<.5)||(C>4.5&&C<5.5)||(C>11.5&&C<12.5)?1.:0.,hat=C>2.5&&C<3.5?1.:0.;
 vec3 q=p;q.x=abs(q.x);float w=A.x;vec2 r=vec2(face(q),1.);if(bone>.5){r.x=sx(r.x,-el(q-vec3(.142*w,.035,.33),vec3(.100,.092,.13)),.03);r.x=sx(r.x,-el(q-vec3(.022,-.085,.40),vec3(.032,.055,.09)),.015);r.x=sx(r.x,-el(q-vec3(.27,-.17,.16),vec3(.09,.10,.16)),.05);float th=el(q-vec3(0,-.225,.255),vec3(.135,.075,.105));th=max(th,-(abs(fract(q.x*17.)-.5)*.05-.006));th=max(th,-(abs(q.y+.225+.03*(.5+.5*sin(t*2.)))-.007));r=un(r,vec2(th,8.));}
 if(bone>.2&&bone<.5){r.x=sx(r.x,-el(q-vec3(.262*w,-.165,.165),vec3(.075,.12,.15)),.06);r.x=sx(r.x,-el(q-vec3(.142*w,.02,.40),vec3(.092,.070,.080)),.05);}
 q.y-=q.x*(.10+.22*V);float lip=el(q-vec3(.030,-.215,.300),vec3(.080,.022,.050));lip=min(lip,el(q-vec3(0,-.255,.297),vec3(.075,.026+.006*V,0.052)));q.y=p.y;if(B.y<.5&&bone<.5&&!(C>.5&&C<1.5))r=un(r,vec2(lip,9.));
 vec3 e=q-vec3(.142*w,.030,.262);float eb=length(e)-(bone>.5?.050:.082);r=un(r,vec2(eb,4.));float lid=max(length(e)-.091,-(e.y*1.-(.030-.075*blink)+e.z*.05));float low=max(length(e)-.090,e.y+.040-.02*blink);if(bone<.5)r=un(r,vec2(min(lid,low),1.));
 /* ears */
 if(hood>.5){}else if(A.z>1.2){r.x=sm(r.x,cap(q,vec3(.325*w,.02,-.02),vec3(.36*w+.17*(A.z-1.),.05+.17*(A.z-1.),-.14),.050,.006),.03);}else r.x=sm(r.x,el(q-vec3(.345*w,.01,-.03),vec3(.035,.085,.055)),.03);
 if(B.w>.5&&hood<.5){for(int i=0;i<3;i++){float k=float(i);vec2 f=vec2(cap(q,vec3(.31*w,.10-k*.09,-.03),vec3(.60-k*.05,.30-k*.19,-.18),.022,.004),11.);r=un(r,f);}if(hat<.5&&C>.5){vec2 f=vec2(max(abs(p.x)-.012,el(p-vec3(0,.40,-.06),vec3(.1,.30+.02*sin(p.z*40.),.34))),11.);r=un(r,f);}}
 float nk=cap(q,vec3(0,-.25,-.06),vec3(0,-.70,-.10),.185*mix(1.,.72,V)*A.y,.235*mix(1.,.8,V)*A.y);r.x=sm(r.x,nk,.07);
 if(B.z>.5)r=un(r,vec2(cap(q,vec3(.075,-.27,.30),vec3(.115,-.12,.375),.026,.006),8.));
 /* hair and beards */
 float cu=F.y*.030*sin(p.x*34.)*sin(p.y*31.)*sin(p.z*33.)+.008*sin(p.x*70.+p.y*9.);
 if(F.x>.5){float hd=el(q-vec3(0,.19,-.10),vec3(.395*w,.43,.43))-.012-cu;hd=max(hd,-(el(q-vec3(0,-.10,.42),vec3(.30*w,.385+.03*sin(p.x*14.),.42))));if(F.x<1.5||hood>.5)hd=max(hd,-q.y-.10);if(hat>.5)hd=max(hd,p.y-.31);if(C>-.5&&C<.5)hd=max(hd,p.y-.1);if(hood>.5||(V>.5&&p.y>.05&&C>.5&&C<2.5))hd+=.045;else if(V>.5){vec3 z=q-vec3(0,.21,-.09);hd=el(z,vec3(.415*w,.43,.44))-.010*sin(p.x*38.+p.z*14.)*smoothstep(.1,.3,abs(p.x)+.12)-cu*.6;vec3 y=p-vec3(-.07,-.075,.43);y.xy*=rot(-.16);hd=sx(hd,-el(y,vec3(.300*w,.335,.40)),.03);if(hat>.5)hd=max(hd,p.y-.31);if(C>-.5&&C<.5)hd=max(hd,p.y-.1);if(bone>.2)hd+=.02*step(.62,ns(p.xy*vec2(22.,5.)));}r=un(r,vec2(hd,5.));}
 if(F.x>1.5&&hood<.5&&V>.5&&!(C>.5&&C<2.5)){float s=sin(p.y*7.+t*.7)*.016;float lk=sm(cap(q,vec3(.27*w,.26,-.10),vec3(.36+s,-.28,-.02),.155,.135),cap(q,vec3(.36+s,-.28,-.02),vec3(.33-s,-.80,.10),.135,.050),.05)-.009*sin(p.x*52.+p.y*5.)-cu;r=un(r,vec2(lk*.9,5.));}else if(F.x>1.5&&hood<.5){float s=sin(p.y*9.+t*.7)*.018;float lk=cap(q,vec3(.30*w,.18,-.10),vec3(.40+s,-.78,-.05),.13,.10)-.012*sin(p.x*60.+p.y*6.)-cu;r=un(r,vec2(lk,5.));}
 if(B.y>.5){float bd=el(q-vec3(0,-.42,.15),vec3(.305,.33,.23))-.016*sin(p.x*46.+sin(p.y*12.)*2.)-.008*sin(p.y*20.);bd=max(bd,-el(q-vec3(0,-.215,.40),vec3(.075,.030,.12)));bd=sm(bd,cap(q,vec3(.30,-.02,.02),vec3(.24,-.28,.10),.045,.10),.06);bd=min(bd,cap(q,vec3(.02,-.175,.385),vec3(.20,-.28,.26),.040,.018));if(B.y>1.5)bd=min(bd,cap(q,vec3(.09,-.55,.22),vec3(.11,-.88,.24),.075,.035)-.012*sin(p.y*50.));r=un(r,vec2(bd,5.));}
 /* shoulders */
 float sh=el(q-vec3(.0,-.98,-.12),vec3(.80*mix(1.,.86,V),.40,.32));sh=sm(sh,length(q-vec3(.52*mix(1.,.82,V),-.79,-.12))-.20,.12);float cloth=sh-.010*sin(p.x*22.+p.y*8.);r=un(r,vec2(cloth,2.));
 if(C<-.5)return r;
 if(C<.5){/* warrior: horned helm and heavy shoulders */
  float s=el(q-vec3(0,.16,-.05),vec3(.385*w,.455,.445));float hm=max(abs(s)-.022,-(q.y-.125+.0*q.z));hm=min(hm,max(abs(s)-.020,max(-(q.x-.235*w),-(q.y+.26))));hm=min(hm,cap(q,vec3(0,.40,.375),vec3(0,-.02,.425),.030,.036));r=un(r,vec2(hm,3.));r=un(r,vec2(max(abs(s-.020)-.016,abs(q.y-.145)-.030),8.));r=un(r,vec2(max(abs(s-.015)-.016,abs(q.x)-.024),8.));
  vec3 h=q-vec3(.37*w,.30,-.05);float an=0.;float hn=1e3;vec3 a=vec3(0);for(int i=0;i<5;i++){float k=float(i)/5.;vec3 b=vec3(.30*sin((k+.2)*1.9),.40*(k+.2)*(k+.2)*1.05,.03);hn=min(hn,cap(h,a,b,.070*(1.-k)+.004,.070*(.8-k)+.004));a=b;}r=un(r,vec2(hn-.004*sin(length(h)*70.),10.));
  float pd=length((q-vec3(.60,-.72,-.08))*vec3(1.,1.15,1.))-.25;pd=min(pd,abs(length((q-vec3(.61,-.76,-.08))*vec3(1.,1.15,1.))-.285)-.012);r=un(r,vec2(pd,3.));r=un(r,vec2(cap(q,vec3(.62,-.50,-.05),vec3(.70,-.26,-.05),.050,.003),8.));
 }else if(C<1.5||(C>4.5&&C<5.5)){/* a hood: thief and lakewarden */
  float o=el(q-vec3(0,.10,-.12),vec3(.50*w,.60,.52));o=sm(o,el(q-vec3(0,.62,-.22),vec3(.10,.17,.20)),.20);float in_=el(q-vec3(0,-.02,.42),vec3(.335*w,.52,.60));float hd=sx(max(o,-(el(q-vec3(0,.06,-.08),vec3(.44*w,.54,.47)))),-in_,.05);hd=min(hd,max(el(q-vec3(0,-.66,-.03),vec3(.46,.20,.36)),-in_-.03))-.008*sin(p.y*26.+p.x*18.);r=un(r,vec2(hd,2.));
  if(C<1.5){float mk=max(face(q)-.022,q.y+.055+.05*q.x);r=un(r,vec2(mk,7.));r=un(r,vec2(cap(p,vec3(-.42,-.55,.27),vec3(.42,-1.0,.20),.035,.035),12.));}
  else{for(int i=0;i<1;i++){vec3 h=q-vec3(.17,.56,.0);h.x-=.02*sin(t*.8);float an=cap(h,vec3(0),vec3(.17,.24,-.02),.036,.026);an=min(an,cap(h,vec3(.17,.24,-.02),vec3(.15,.50,.0),.026,.006));an=min(an,cap(h,vec3(.10,.14,-.01),vec3(.03,.33,.03),.022,.005));an=min(an,cap(h,vec3(.17,.24,-.02),vec3(.36,.36,.02),.024,.005));an=min(an,cap(h,vec3(.16,.36,.0),vec3(.29,.52,.02),.018,.004));r=un(r,vec2(an,10.));}
   r=un(r,vec2(length(p-vec3(0,-.60,.36))-.055,6.));}
 }else if(C<2.5){/* cleric: cowl, circlet and a halo */
  float o=el(q-vec3(0,.12,-.14),vec3(.46*w,.54,.50)),in_=el(q-vec3(0,-.04,.44),vec3(.33*w,.47,.60));float hd=sx(max(o,-el(q-vec3(0,.08,-.10),vec3(.41*w,.49,.46))),-in_,.05);hd=min(hd,max(el(q-vec3(0,-.70,-.04),vec3(.44,.22,.34)),-in_-.02));r=un(r,vec2(hd-.006*sin(p.x*30.+p.y*6.),2.));r=un(r,vec2(max(abs(face(q)-.018)-.014,abs(q.y-.235+.05*q.x)-.020),8.));r=un(r,vec2(length(p-vec3(0,.235,.375))-.034,6.));
  r=un(r,vec2(tor(p-vec3(0,.16,-.42),vec2(.76,.017)),6.));float ry=1e3;for(int i=0;i<12;i++){float a=float(i)*.5236+t*.12;vec2 d=vec2(cos(a),sin(a));ry=min(ry,cap(p,vec3(d*.81+vec2(0,.16),-.42),vec3(d*(.90+.05*mod(float(i),2.))+vec2(0,.16),-.42),.013,.004));}r=un(r,vec2(ry,6.));r=un(r,vec2(min(cap(p,vec3(0,-.62,.33),vec3(0,-.86,.33),.020,.020),cap(q,vec3(0,-.70,.33),vec3(.075,-.70,.33),.020,.020)),8.));
 }else if(C<3.5){/* mage: a tall crooked hat full of stars */
  vec3 h=p-vec3(0,.33,-.06);h.yz*=rot(.18);float br=max(abs(h.y+.05*length(h.xz)-.02*sin(atan(h.x,h.z)*3.))-.018,length(h.xz)-.70);float hh=clamp(h.y/.80,0.,1.);vec3 g=h;g.x-=.20*hh*hh+.03*sin(t*.6)*hh;float cn=max((length(g.xz)-mix(.385,.02,pow(hh,.8)))*.75,max(-h.y,h.y-.80))-.006*sin(h.y*34.);r=un(r,vec2(min(br,cn)*.85,2.));r=un(r,vec2(max(abs(length(g.xz)-mix(.392,.02,pow(hh,.8)))-.012,abs(h.y-.07)-.035),8.));vec3 s=p-vec3(.0,.42,.36);r=un(r,vec2(length(s)-.040,6.));
 }else if(C<4.5){/* psionicist: a third eye, and crystals that circle the mind */
  r=un(r,vec2(max(abs(p.x)+abs(p.y-.265)*.62+abs(p.z-.350)*.9-.055,-1.),6.));float cr=1e3;for(int i=0;i<6;i++){float a=float(i)*1.0472+t*.45;vec3 c=vec3(cos(a)*.80,.36+.10*sin(t*.9+float(i)*2.),sin(a)*.62-.1),d=abs(p-c);cr=min(cr,(d.x*1.5+d.y*.62+d.z*1.5-.085)*.55);}r=un(r,vec2(cr,6.));float co=max(abs(length((p-vec3(0,-.55,-.10)).xz)-(.30+.32*clamp(p.y+.80,0.,.6)))-.018,max(p.y+.34-.22*smoothstep(.0,-.4,p.z),-p.y-.86));co=max(co,p.z-.20+.5*abs(p.x)*0.);r=un(r,vec2(co*.7,2.));r=un(r,vec2(tor((p-vec3(0,-.60,.05)).xzy,vec2(.27,.018)),8.));
 }else if(C<10.5){/* a crown */
  vec3 k=p-vec3(0,.36,-.06);float R=length(k.xz),a=atan(k.x,k.z);float tp=.07+.10*pow(abs(cos(a*4.)),3.);float cr=max(abs(R-.385*w-.10*k.y)-.018,max(k.y-tp,-k.y-.05));r=un(r,vec2(cr*.6,8.));r=un(r,vec2(length(p-vec3(0,.38,.345))-.042,6.));float co=max(abs(length((p-vec3(0,-.55,-.10)).xz)-(.32+.30*clamp(p.y+.80,0.,.6)))-.03,max(p.y+.42,-p.y-.86));r=un(r,vec2(max(co,p.z-.16)*.7,2.));
 }else if(C<11.5){/* a hat with a brim */
  vec3 h=p-vec3(0,.31,-.06);h.yz*=rot(.12);float R=length(h.xz);float br=max(abs(h.y-.10*smoothstep(.38,.62,R)*(.5+.5*cos(atan(h.x,h.z)*3.)))-.020,R-.60);float cn=max(R-.375+.06*h.y,abs(h.y-.14)-.16)-.02;r=un(r,vec2(min(br,cn)*.8,2.));r=un(r,vec2(max(abs(R-.392)-.014,abs(h.y-.06)-.035),8.));
 }else if(C<12.5){/* a deep hood */
  float o=el(q-vec3(0,.10,-.12),vec3(.50*w,.60,.52));o=sm(o,el(q-vec3(0,.62,-.22),vec3(.10,.17,.20)),.20);float in_=el(q-vec3(0,-.02,.42),vec3(.335*w,.52,.60));float hd=sx(max(o,-(el(q-vec3(0,.06,-.08),vec3(.44*w,.54,.47)))),-in_,.05);hd=min(hd,max(el(q-vec3(0,-.66,-.03),vec3(.46,.20,.36)),-in_-.03))-.010*sin(p.y*26.+p.x*18.)-.014*sin(p.x*13.)*smoothstep(-.3,-.8,p.y);r=un(r,vec2(hd,2.));
 }else if(C>13.5){/* the wailing queen: a black crown of thorns, a high collar, and hair that floats as if under water */
  vec3 k=p-vec3(0,.37,-.05);k.yz*=rot(-.10);float R=length(k.xz),a=atan(k.x,k.z),sp=pow(abs(cos(a*4.5)),7.),tp=.045+(.22+.24*pow(max(0.,cos(a)),2.))*sp;float cr=max(abs(R-.395*w-.22*k.y)-.017,max(k.y-tp,-k.y-.045));r=un(r,vec2(cr*.5,7.));r=un(r,vec2(max(abs(R-.400*w-.22*k.y)-.022,abs(k.y+.03)-.012)*.8,8.));vec3 g=abs(p-vec3(0,.40,.365));r=un(r,vec2((g.x*1.3+g.y*.75+g.z-.062)*.6,6.));
  float A_=atan(p.x,-p.z-.05),co=max(abs(length((p-vec3(0,-.55,-.12)).xz)-(.33+.36*clamp(p.y+.85,0.,.9)))-.018,max(p.y-.02+.55*smoothstep(1.4,2.9,abs(A_))-.12*pow(abs(cos(A_*3.)),6.),-p.y-.86));co=max(co,p.z-.22);r=un(r,vec2(co*.6,2.));r=un(r,vec2(max(abs(abs(q.x-.17-.42*(p.y+.80))-.0)-.014,max(p.y+.46,abs(sh)-.03)),8.));
  {vec2 m=p.xy-vec2(0,.12);float R2=length(m),an=atan(abs(m.x),m.y),tw=an+.30*sin(R2*5.-t*.9)*smoothstep(.3,.9,R2)*(p.x>0.?1.:.8),lk=pow(.5+.5*cos(tw*7.+.6),.7),rb=.60+.32*lk+.05*sin(tw*17.+t*1.3);float mn=max((R2-rb)*.55,abs(p.z+.34-.10*sin(R2*6.-t*.9))-.055-.012*sin(tw*30.));r=un(r,vec2(mn*.8,13.));}
 }else{/* a closed helmet, light behind the slit */
  float s=el(q-vec3(0,.06,-.02),vec3(.375*w,.53,.455));s=max(s,-q.y-.40);float sl=max(abs(q.y-.045+.10*q.x)-.032,q.x-.24);float hm=max(abs(s)-.022,-max(sl,-q.z));float hol=max(abs(fract(q.x*13.)-.5)*.075-.014,max(abs(q.y+.22)-.075,q.x-.13));hm=max(hm,-max(hol,-q.z));r=vec2(hm,3.);r=un(r,vec2(length((q-vec3(.142*w,.040,.30))*vec3(1.,1.6,1.))-.055,4.));r=un(r,vec2(max(abs(s-.018)-.014,q.x-.022),8.));r=un(r,vec2(max(abs(s-.012)-.014,abs(q.y-.155+.10*q.x)-.022),8.));
  if(ears2>.5)for(int i=0;i<4;i++){float k=float(i);r=un(r,vec2(cap(q,vec3(.33+.10*k,.24+.05*k*k,-.05),vec3(.43+.07*k,.29+.05*k*k+.10*k,-.05),.075-.018*k,.057-.018*k),10.));}else{float pl=max(abs(p.x)-.035-.02*sin(p.z*22.+t*2.),abs(length((p-vec3(0,.10,-.12)).yz)-.60)-.10-.02*sin(atan(p.y,p.z)*22.));r=un(r,vec2(max(pl,-(p.y+p.z*.9-.12))*.6,11.));}
  float pd=length((q-vec3(.60,-.72,-.08))*vec3(1.,1.15,1.))-.25;r=un(r,vec2(pd,3.));r=un(r,vec2(cloth,2.));r=un(r,vec2(max(nk-.03,q.y+.30),3.));}
 return r;}
/* Jack: a small white dog, one black ear, one brown one */
vec2 dog(vec3 p){vec3 q=p;q.x=abs(q.x);float pant=.5+.5*sin(t*7.);
 float d=el(q-vec3(0,.12,-.06),vec3(.36,.335,.36));d=sm(d,el(q-vec3(.12,-.02,.12),vec3(.20,.18,.20)),.10);d=sm(d,cap(q,vec3(0,-.03,.24),vec3(0,-.075,.53),.150,.105),.09);d=sx(d,-el(q-vec3(.145,.095,.345),vec3(.07,.06,.06)),.05);vec2 r=vec2(d,1.);
 r=un(r,vec2(length(q-vec3(.142,.092,.240))-.078,4.));r=un(r,vec2(el(q-vec3(0,-.005,.625),vec3(.068,.048,.045)),7.));
 float jw=cap(q,vec3(0,-.17,.22),vec3(0,-.215-.02*pant,.46),.085,.062);r=un(r,vec2(jw,1.));float tg=el(q-vec3(0,-.235-.035*pant,.50),vec3(.052,.085+.02*pant,.022));r=un(r,vec2(tg,9.));
 /* ears stand up and fold over */
 vec3 e=q-vec3(.235,.36,-.08);e.x-=.02*sin(t*1.3+sign(p.x))*step(0.,e.y);float er=el(e,vec3(.105,.20,.05));e=q-vec3(.315,.44,.015);e.xy*=rot(-.75);er=sm(er,el(e,vec3(.075,.155,.045)),.05);r=un(r,vec2(er,5.));
 float bd=el(q-vec3(0,-.72,-.16),vec3(.40,.60,.33));bd=sm(bd,cap(q,vec3(0,-.2,-.12),vec3(0,-.6,-.12),.24,.30),.1);r=un(r,vec2(bd-.0025*sin(p.x*60.+p.y*50.),1.));
 float sc=max(abs(el(q-vec3(0,-.40,-.08),vec3(.36,.15,.34)))-.028,-q.y-.56);r=un(r,vec2(sc,2.));r=un(r,vec2(max(max(abs(p.z-.27-.10*(-.45-p.y))-.022,p.y+.42),q.x*1.0-(.72+p.y)*.75),2.));r=un(r,vec2(length(q-vec3(0,-.475,.335))-.045,8.));
 vec3 k=p-vec3(0,.14,-.40);r=un(r,vec2(tor(k,vec2(.74,.020)),6.));float ry=1e3;for(int i=0;i<12;i++){float a=float(i)*.5236+t*.12;vec2 g=vec2(cos(a),sin(a));ry=min(ry,cap(k,vec3(g*.80,0),vec3(g*(.90+.06*mod(float(i),2.)),0),.015,.004));}r=un(r,vec2(ry,6.));return r;}
vec2 M(vec3 p){return (C>8.5&&C<9.5)?dog(p):map(p);}
void main(){
 vec2 u=(gl_FragCoord.xy-.5*N)/N.y*2.;float z=(C>8.5&&C<9.5)?.92:C<-.5?.70:C>13.5?.88*mix(.70,1.,smoothstep(34.,100.,N.y)):(C>2.5&&C<3.5?.94:C>4.5&&C<5.5?.92:C>1.5&&C<2.5?.86:.80);vec2 s=u*z+vec2(0,(C>8.5&&C<9.5)?.06:C<-.5?-.02:C>13.5?mix(.02,.13,smoothstep(34.,100.,N.y)):(C>2.5&&C<3.5?.20:C>4.5&&C<5.5?.16:C>1.5&&C<2.5?.06:.0));
 float bt=fract(t*.23+C*.17);blink=max(0.,1.-abs(bt-.5)*38.);if(F.w>1.5)blink=0.;
 vec3 ro=vec3(s,2.4),rd=normalize(vec3(s*.10,-1.));mat2 Y=rot(aim.x+.16*sin(t*.55)+((C>8.5&&C<9.5)?.10*sin(t*1.9):0.)),X=rot(aim.y+.04*sin(t*.8+1.));ro.y+=.012*sin(t*1.5);ro.x+=hurt.x*.06*sin(t*60.);
 if((C>8.5&&C<9.5)){mat2 Z=rot(.16*sin(t*.45));ro.xy*=Z;rd.xy*=Z;}ro.yz*=X;rd.yz*=X;ro.xz*=Y;rd.xz*=Y;
 float d=0.,gl=0.;` + LOOK('M', 72, '.0015', '.78', '.012', 10) + ` float a=atan(u.y,u.x),R=length(u);vec3 bg=rimc*(.10*exp(-R*1.1)+.05*pow(max(0.,sin(a*8.+t*.25)),4.)*exp(-R*.8))+keyc*.05*smoothstep(1.6,.2,length(u-vec2(1.,-.4)));
 vec2 gg=floor(gl_FragCoord.xy/3.);bg+=rimc*.13*step(.80,h2(gg+floor(t*1.5+h2(gg)*9.)))*smoothstep(.45,1.3,R);vec3 c=bg;float al=0.;c+=aura(u,fxk,keyc,rimc);
 vec3 gc=C>13.5?vec3(.80,.35,1.):(C>8.5&&C<9.5)?vec3(1.,.84,.38):C<2.5&&C>1.5?vec3(1.,.85,.4):C>3.5&&C<4.5?vec3(.85,.35,1.):C>4.5&&C<5.5?vec3(.25,1.,.85):vec3(.5,.8,1.);
 if(d<4.5){vec3 p=p0;float m=h.y;
  vec3 b=skin;float sp=.12,em=0.;vec3 q=p;q.x=abs(q.x);
  if(m>1.5&&m<2.5)b=C<.5?vec3(.32,.10,.10):C<1.5?vec3(.12,.16,.22):C<2.5?vec3(.80,.80,.88):C<3.5?vec3(.20,.16,.62):C<4.5?vec3(.28,.08,.42):C<5.5?vec3(.10,.38,.24):vec3(.10,.36,.95);if((C<-.5||C>9.5)&&m>1.5&&m<2.5)b=cloth;
  if(C>2.5&&C<3.5&&m>1.5&&m<2.5&&p.y>.3){float s=step(.90,h2(floor(vec2(atan(p.x,p.z)*9.,p.y*13.))));em=s*(.5+.5*sin(t*2.+p.y*30.));b=mix(b,vec3(1.,.9,.4),s);}
  if(m>2.5&&m<3.5){b=C>12.5?mix(vec3(.50,.55,.64),skin,.55):vec3(.52,.58,.68);sp=1.1;}if(m>4.5&&m<5.5){b=hair*(.75+.35*sin(p.x*60.+p.y*12.));sp=.35;}if(m>5.5&&m<6.5){b=gc;em=1.1+.3*sin(t*2.3);}if(m>6.5&&m<7.5){b=vec3(.055,.06,.085);sp=.6;}if(m>7.5&&m<8.5){b=B.z>.5&&p.y>-.4&&p.y<0.&&p.z>.2?vec3(.95,.88,.7):vec3(1.,.70,.22);sp=1.;}if(m>8.5&&m<9.5){b=(C>8.5&&C<9.5)?vec3(1.,.40,.48):mix(skin,vec3(.80,.16,.20),.45+.35*V);sp=.4;}if(m>9.5&&m<10.5)b=vec3(.85,.74,.55);if(m>10.5&&m<11.5){b=C>9.5?hair:vec3(.10,.62,.75);sp=.7;}if(m>11.5)b=vec3(.35,.18,.08);if(C>13.5&&(m>12.5||m>4.5&&m<5.5)){vec2 v=p.xy-vec2(0,.12);float R2=length(v),an=atan(abs(v.x),v.y)+.30*sin(R2*5.-t*.9)*smoothstep(.3,.9,R2)*(p.x>0.?1.:.8);if(m>12.5){b=mix(hair,vec3(.42,.22,.80),smoothstep(.45,1.0,R2))*(.76+.24*sin(an*30.));em=.22+.25*smoothstep(.5,.95,R2);}else b=hair*(.85+.15*sin(p.x*60.));sp=.5;}
  if((C>8.5&&C<9.5)){if(m<1.5){b=vec3(.96,.93,.90);if(p.y>-.06&&p.z<.46){if(p.x>.065+.05*sin(p.y*17.))b=vec3(.56,.27,.09);if(p.x<-.075-.04*sin(p.y*15.))b=vec3(.10,.10,.13);}if(p.y<-.55&&p.x>.18)b=vec3(.56,.27,.09);}if(m>4.5&&m<5.5)b=p.x>0.?vec3(.56,.27,.09):vec3(.10,.10,.13);}
  else if(m<1.5){if(bone>.2&&bone<.5){b*=1.-.62*exp(-pow(length((q.xy-vec2(.142*A.x,.025))*vec2(1.,1.25))*8.,2.));b*=1.-.35*smoothstep(.10,.0,abs(q.x-.27*A.x))*smoothstep(.02,-.14,q.y)*step(-.34,q.y);b=mix(b,vec3(.20,.42,.36),.35*smoothstep(.06,.0,abs(ns(p.xy*7.+4.)-.5)));if(p.x<-.06&&p.x>-.30*A.x){float ln=abs(p.y+.155+.25*(p.x+.18));float st=step(.55,fract(p.x*26.))*step(ln,.030);b=mix(b,vec3(.05,.03,.04),max(step(ln,.008),st*.9));}}b*=1.-.25*F.z*smoothstep(.45,.7,ns(p.xy*26.));float ck=exp(-pow(length(q.xy-vec2(.19,-.08))*9.,2.));b=mix(b,b*vec3(1.25,.72,.68),ck*.6);if(C>4.5&&C<5.5&&abs(q.y+.02*0.+.045-q.x*.25)<.020&&q.x>.10)b=vec3(.15,.75,.65);if(C>3.5&&C<4.5){float v=smoothstep(.06,.0,abs(ns(p.xy*9.)-.5))*smoothstep(.0,.2,p.y);b+=vec3(.6,.2,.9)*v*.5*(.6+.4*sin(t*2.));}float br=smoothstep(.020,.006,abs(q.y-.118-.02*sin(q.x*9.)))*smoothstep(.04,.07,q.x)*smoothstep(.25,.2,q.x);if(F.x>.5||C>-.5)b=mix(b,hair*.45,br*.85*step(.2,p.z));}
  if(m>3.5&&m<4.5){vec3 k=q-((C>8.5&&C<9.5)?vec3(.142,.092,.240):vec3(.142*A.x,.030,.262));vec2 g=vec2(p.x>0.?k.x:-k.x,k.y)-vec2(aim.x*-.05+.012*sin(t*.55),aim.y*.04);float r=length(g);b=vec3(.92);float ir=(C>8.5&&C<9.5)?.060:.040;b=mix(b,eye,smoothstep(ir+.006,ir-.004,r));b=mix(b,vec3(.01),smoothstep(ir*.55,ir*.42,r));sp=1.4;if(F.w>.5){em=smoothstep(.06,.02,r)*.9;b=mix(b,eye,.6);}}
  vec3 L2=normalize(vec3(-.85,.22,-.05));L2.xz*=Y;vec3 v=-rd;float d1=max(dot(n,L1),0.),d2=max(dot(n,L2),0.),fr=pow(1.-max(dot(n,v),0.),2.5);
  c=b*(keyc*d1*sd*1.45+rimc*d2*1.0+vec3(.16,.17,.26)*(.55+.45*n.y))*ao;c+=rimc*fr*.75*(.35+.65*smoothstep(.2,-.6,(n.xz*Y).x));c+=keyc*pow(max(dot(reflect(-L1,n),v),0.),24.)*sp*sd*.8;c+=b*em;c=mix(c,vec3(1.,.15,.1)*(.3+dot(c,vec3(.5))),hurt.x*.65);al=1.;}
 c+=gc*min(gl,1.2)*.42;if(hurt.y>0.){float e=abs((u.x*.45)+(u.y*.5)-(hurt.z-.5)*.5);c+=vec3(1.,.95,.8)*smoothstep(.06*hurt.y,.0,e)*hurt.y*1.6;}gl_FragColor=vec4(c,al);}`;
/* ---------- beasts and other things without shoulders ---------- */
const BEAST = HEAD + SDF + `uniform vec4 G,T,E; uniform vec3 c1,c2,eye,keyc,rimc; uniform float fxk; uniform vec2 aim; uniform vec4 hurt; float blink; vec3 EC; float ER;
/* G: muzzle, ears, horns, skin (1 shell, 2 scales, 3 spots, 4 fur). T: teeth, whiskers or beard, crown, spikes. E: eye size, temper, slit pupils, glow */
vec2 eyes(vec2 r,vec3 q,vec3 c,float R){EC=c;ER=R;vec3 k=q-c;r=un(r,vec2(length(k)-R,4.));float h=R*(.62-1.5*blink)+E.y*(k.x*.75-.18*R);r=un(r,vec2(max(length(k)-R*1.13,h-k.y),1.));return un(r,vec2(max(length(k)-R*1.12,k.y+R*.62),1.));}
float horn(vec3 q,vec3 o,float k){float d=1e3;vec3 a=o;for(int i=0;i<5;i++){float f=float(i+1)/5.;vec3 b=o+vec3(.30*f,.52*f*f+.10*f,-.22*f)*k;d=min(d,cap(q,a,b,.085*(1.2-f),.085*(1.-f)+.004));a=b;}return d-.006*sin(length(q-o)*60.);}
float ram(vec3 q){vec3 h=q-vec3(.40,.30,-.10);h.yz*=rot(.3);float a=atan(h.y,h.z),R=length(h.yz);return max(length(vec2(R-.20,h.x-.07-.10*smoothstep(-2.,2.,-a)))-.085-.010*sin(a*18.),-1.);}
vec2 crown(vec2 r,vec3 p,vec3 c,float R){if(T.z<.5)return r;vec3 k=p-c;float a=atan(k.x,k.z);r=un(r,vec2(max(abs(length(k.xz)-R-.1*k.y)-.018,max(k.y-.06-.10*pow(abs(cos(a*4.)),3.),-k.y-.05))*.6,8.));return un(r,vec2(length(k-vec3(0,.02,R))-.035,6.));}
vec2 map(vec3 p){vec3 q=p;q.x=abs(q.x);vec2 r=vec2(1e3,1.);float br=.5+.5*sin(t*1.7);
 if(KIND<.5){/* a beast's head: rat, wolf, goat, cat, turtle, dragon */
  float m=G.x,fur=G.w>3.5?.009*sin(p.x*47.+sin(p.y*23.)*2.5)*sin(p.y*31.+sin(p.x*21.+p.z*17.)*2.5):0.;float d=el(q-vec3(0,.10,-.08),vec3(.40,.36,.42));d=sm(d,el(q-vec3(.20,-.04,.08),vec3(.20,.19,.22)),.10);float mz=cap(q,vec3(0,-.05,.18),vec3(0,-.10,.28+m),.205,.135);d=sm(d,mz,.10);d=sm(d,cap(q,vec3(.06,.22,.27),vec3(.27,.27+.05*E.y,.16),.05,.04),.06);d=sx(d,-el(q-vec3(.185,.13,.36),vec3(.09,.075,.08)),.05);
  if(G.w>1.5&&G.w<2.5)d-=.010*abs(sin(p.x*34.)*sin(p.y*34.+p.z*20.));r=vec2(d-fur,1.);r=eyes(r,q,vec3(.185,.125,.255),.082*E.x);
  float gp=.03+.03*br;float jw=cap(q,vec3(0,-.23-gp*.3,.12),vec3(0,-.27-gp,.22+m),.13,.080);r=un(r,vec2(jw,1.));r=un(r,vec2(cap(q,vec3(0,-.19,.2),vec3(0,-.215-gp*.5,.24+m),.085,.055),9.));
  if(T.x<1.5){if(T.x>.5){r=un(r,vec2(cap(q,vec3(.075,-.17,.27+m),vec3(.078,-.32,.30+m),.028,.003),8.));r=un(r,vec2(cap(q,vec3(.10,-.24-gp,.17+m),vec3(.105,-.13-gp,.18+m),.022,.003),8.));r=un(r,vec2(cap(q,vec3(.115,-.16,.10+m),vec3(.12,-.25,.12+m),.020,.003),8.));}}
  else if(T.x<2.5)r=un(r,vec2(max(max(abs(q.x-.036)-.031,abs(p.y+.285)-.085),abs(p.z-.36-m)-.018)-.006,8.));else{float bk=cap(q,vec3(0,-.02,.30+m),vec3(0,-.24,.47+m),.115,.012);r=un(r,vec2(bk,8.));}
  if(T.x<2.5){if(G.w>1.5&&G.w<2.5)r.x=sx(r.x,-(length(q-vec3(.065,-.02,.40+m))-.030),.02);else r=un(r,vec2(el(q-vec3(0,-.025,.40+m),vec3(.075,.052,.045)),7.));}
  if(G.y>.5&&G.y<1.5){float e=el(q-vec3(.35,.44,-.12),vec3(.20,.20,.06));r=un(r,vec2(e,1.));r=un(r,vec2(el(q-vec3(.35,.43,-.075),vec3(.13,.13,.045)),9.));}else if(G.y>1.5){float sw=.02*sin(t*1.3);float e=cap(q,vec3(.23,.30,-.12),vec3(.33+sw,.76,-.16),.13,.012);e=max(e,-(cap(q,vec3(.24,.32,.03),vec3(.335+sw,.72,-.06),.085,.006)));r=un(r,vec2(e-fur,1.));}
  if(G.z>.5&&G.z<1.5)r=un(r,vec2(ram(q),10.));else if(G.z>1.5)r=un(r,vec2(horn(q,vec3(.20,.34,-.10),1.),10.));
  float bd=el(q-vec3(0,-.80,-.34),vec3(.56,.62,.40));bd=sm(bd,cap(q,vec3(0,-.10,-.20),vec3(0,-.6,-.28),.30,.36),.12);r=un(r,vec2(bd-fur*1.8,G.w>3.5?5.:1.));
  if(G.w>.5&&G.w<1.5){vec3 h=q-vec3(0,-.05,-.72);float sh=el(h,vec3(1.0,.88,.42));r=un(r,vec2(sh-.020*smoothstep(.1,.3,abs(fract(h.x*3.+h.y*1.7)-.5))-.020*smoothstep(.1,.3,abs(fract(h.y*3.4)-.5)),12.));}
  if(T.y>.5&&T.y<1.5)for(int i=0;i<3;i++){float k=float(i);r=un(r,vec2(cap(q,vec3(.10,-.10-.02*k,.33+m),vec3(.56,.02-.14*k+.02*sin(t*3.+k),.24+m),.008,.004),13.));}else if(T.y>1.5)r=un(r,vec2(cap(p,vec3(0,-.32,.20+m),vec3(.03*sin(t),-.72,.18+m),.085,.01)-.010*sin(p.x*70.),5.));
  if(T.w>.5)for(int i=0;i<4;i++){float k=float(i);r=un(r,vec2(cap(q,vec3(.02+.13*k,.42-.05*k*k*.4,-.10),vec3(.03+.21*k,.70-.09*k,-.22),.055,.003),6.5+4.5));}
  r=crown(r,p,vec3(0,.46,-.08),.24);
 }else if(KIND<1.5){/* leeches and eels */
  float d=1e3;for(int i=0;i<8;i++){float k=float(i);vec3 c=vec3(.42*sin(k*.95+t*.8)*(1.-k/8.),-1.15+k*.155,-.75+k*.10);d=sm(d,length(p-c)-.27-.03*sin(t*2.-k),.10);}vec3 h=p-vec3(.04*sin(t*.8),.10,.12);float hd=el(h,G.x>.5?vec3(.36,.30,.46):vec3(.42,.42,.40));d=sm(d,hd,.14);d-=.012*sin(p.y*38.+p.z*26.);r=vec2(d,1.);
  if(G.x>.5){r.x=sx(r.x,-el(h-vec3(0,-.13,.42),vec3(.27,.035+.03*br,.26)),.02);vec3 k=h;k.x=abs(k.x);r=eyes(r,k,vec3(.20,.13,.30),.085*E.x);for(int i=0;i<4;i++){float f=float(i);r=un(r,vec2(cap(k,vec3(.03+.055*f,-.09,.41-.03*f),vec3(.03+.055*f,-.19-.02*br,.43-.03*f),.018,.002),8.));}float fn=max(abs(p.x)-.012,el(p-vec3(0,.32,-.25),vec3(.1,.30+.03*sin(p.z*44.+t*3.),.45)));r=un(r,vec2(fn,11.));}
  else{r.x=sx(r.x,-el(h-vec3(0,0,.42),vec3(.27,.27,.30)*(.92+.10*br)),.05);float a=atan(h.y,h.x);for(int j=0;j<2;j++){float f=float(j),n=14.-f*4.,b=(floor(a/6.2832*n)+.5)*6.2832/n;vec3 o=vec3(cos(b),sin(b),0.)*(.27-.075*f)*(.92+.10*br);r=un(r,vec2(cap(h,o+vec3(0,0,.27-.10*f),o*.45+vec3(0,0,.29-.10*f),.030,.003),8.));}}
 }else if(KIND<2.5){/* a spider */
  float d=el(p-vec3(0,.34,-.62),vec3(.58,.54,.52));r=vec2(d-.008*sin(p.x*50.)*sin(p.y*50.),12.);float hd=el(q-vec3(0,-.02,.05),vec3(.36,.30,.34))-.008*sin(p.x*60.)*sin(p.y*55.);r=un(r,vec2(hd,1.));vec3 a=vec3(.095,.045,.325);EC=a;ER=.080;r=un(r,vec2(length(q-a)-.080,4.));r=un(r,vec2(min(length(q-vec3(.225,.09,.25))-.055,min(length(q-vec3(.07,.175,.27))-.040,length(q-vec3(.165,.205,.20))-.034)),6.));
  r=un(r,vec2(cap(q,vec3(.11,-.16,.30),vec3(.12,-.30,.36),.075,.055),1.));r=un(r,vec2(cap(q,vec3(.12,-.33,.37),vec3(.05+.02*br,-.54,.36),.042,.004),8.));for(int i=0;i<4;i++){float k=float(i),w=.03*sin(t*2.+k*1.7);vec3 kn=vec3(.74+.06*k,.60-k*.24+w,-.02+.10*k);r=un(r,vec2(min(cap(q,vec3(.26,-.06,-.05),kn,.055,.045),cap(q,kn,vec3(1.02+.05*k,-.62-.10*k,.10+.12*k),.045,.012)),5.));}
 }else if(KIND<3.5){/* a tree with a face */
  float a=atan(p.x,p.z+.1),R=length(vec2(p.x,p.z+.1));float bk=.030*sin(a*13.+sin(p.y*5.)*1.6)+.014*sin(a*31.+p.y*9.);float d=(R-.43-.16*smoothstep(-.4,-1.1,p.y)-.05*smoothstep(.3,.8,p.y)-bk)*.7;d=max(d,p.y-.95);d=sm(d,cap(q,vec3(.05,.27,.36),vec3(.30,.36,.24),.06,.04),.06);d=sm(d,cap(q,vec3(0,.16,.36),vec3(0,-.06,.46),.045,.075),.06);d=sx(d,-el(q-vec3(.17,.14,.44),vec3(.11,.10,.12)),.04);float op=.09+.05*br;d=sx(d,-el(q-vec3(0,-.33,.42),vec3(.17,op,.22)),.04);r=vec2(d,1.);r=eyes(r,q,vec3(.17,.14,.33),.070*E.x);r=un(r,vec2(el(q-vec3(0,-.33,.12),vec3(.16,.11,.05)),6.));
  for(int i=0;i<3;i++){float k=float(i),w=.03*sin(t*.9+k*2.);vec3 s1=vec3(.34,.12+.26*k,-.10),e1=vec3(.74-.10*k,.40+.24*k+w,-.10+.05*k);r=un(r,vec2(cap(q,s1,e1,.085,.035),1.));vec3 l=q-e1;r=un(r,vec2((length(l*vec3(1.,.8,1.))-.20-.05*sin(l.x*28.+t)*sin(l.y*25.)*sin(l.z*27.))*.7,11.));r=un(r,vec2(cap(q,e1,e1+vec3(.10+w,-.62+.12*k,.06),.045,.008)-.012*sin(q.y*40.),11.));}
 }else if(KIND<4.5){/* a ball with a face */
  float d=length(p-vec3(0,0,-.05))-.56-.025*(ns(p.xy*6.+t*.5)-.5);d=sx(d,-el(q-vec3(0,-.20+.45*q.x*q.x*4.*.4,.46),vec3(.33,.065+.03*br,.22)),.03);r=vec2(d,1.);r=eyes(r,q,vec3(.20,.12,.42),.11*E.x);if(T.x>.5){float f=(floor(p.x*15.)+.5)/15.;if(abs(f)<.29){float y=-.20+.72*f*f;r=un(r,vec2(min(cap(p,vec3(f,y+.07,.44-.35*f*f),vec3(f,y-.01,.46-.35*f*f),.027,.003),cap(p,vec3(f,y-.08,.44-.35*f*f),vec3(f,y-.01,.45-.35*f*f),.022,.003))*.8,8.));}}
  if(G.z>1.5)r=un(r,vec2(horn(q,vec3(.27,.40,-.05),.9),10.));if(G.w>.5&&G.w<1.5)for(int i=0;i<3;i++){float k=float(i);r=un(r,vec2(cap(q,vec3(.50,.14-k*.14,-.05),vec3(.86,.36-k*.28+.03*sin(t*2.+k),-.15),.030,.004),11.));}
 }else if(KIND<5.5){/* a bird */
  float d=el(q-vec3(0,.14,-.04),vec3(.335,.335,.37));d=sm(d,cap(q,vec3(.05,.24,.25),vec3(.26,.30,.14),.05,.035),.05);d=sm(d,cap(q,vec3(0,0,-.10),vec3(0,-.65,-.22),.27,.44),.16);float f=.018*abs(sin(p.x*17.+floor(p.y*11.)*1.57))*smoothstep(.1,-.3,p.y)+.010*abs(sin(p.y*34.));r=vec2((d-f)*.85,1.);r=eyes(r,q,vec3(.185,.155,.215),.092*E.x);float bk=cap(q,vec3(0,.03,.27),vec3(0,-.03,.44+G.x),.125,.075-.05*step(.3,G.x));bk=sm(bk,cap(q,vec3(0,-.03,.44+G.x),vec3(0,-.19,.50+G.x),.070-.05*step(.3,G.x),.006),.04);r=un(r,vec2(bk,8.));r=un(r,vec2(cap(q,vec3(0,-.09,.25),vec3(0,-.13-.03*br,.42+G.x*.9),.070,.018),8.));
  for(int i=0;i<4;i++){float k=float(i);r=un(r,vec2(cap(q,vec3(.03*k,.42-.02*k,-.12),vec3(.02+.14*k,.80-.09*k+.02*sin(t*1.5+k),-.40),.050,.010),11.));}r=crown(r,p,vec3(0,.47,-.04),.20);
 }else if(KIND<6.5){/* cut stone and crystal */
  vec3 k=q-vec3(0,0,-.08);float d=max(max(k.x-.44,abs(k.y)-.55),abs(k.z)-.42);d=max(d,dot(k,vec3(.70,.62,.35))-.50);d=max(d,dot(k,vec3(.62,-.70,.35))-.50);d=max(d,dot(k,vec3(.55,.05,.83))-.46);d=max(d,dot(vec3(k.x,abs(k.y),k.z),vec3(0.,.70,.71))-.55);d=sm(d,max(abs(k.y-.24+.3*E.y*(.17-k.x)*.6)-.045,max(k.x-.32,k.z-.44)),.02);d=max(d,-max(max(abs(k.y+.24+.035*(step(.5,fract(k.x*9.))))-.045,k.x-.25),.22-k.z));r=vec2(d,1.);r=un(r,vec2(max(max(abs(k.y+.24)-.05,k.x-.25),abs(k.z-.20)-.03),6.));vec3 o=vec3(.19,.10,.30);EC=o;ER=.09;r=un(r,vec2(length((q-o)*vec3(.8,1.5,1.))-.075*E.x,4.));
  for(int i=0;i<5;i++){float a=float(i)*1.2566+t*.35;vec3 c=vec3(cos(a)*.84,.15+.22*sin(t*.8+float(i)*2.),sin(a)*.55-.15),g=abs(p-c);r=un(r,vec2((g.x*1.2+g.y*.65+g.z*1.2-.12)*.55,11.));}vec3 b=q-vec3(.52,-.90,-.15);r=un(r,vec2(max(max(b.x-.30,abs(b.y)-.32),max(abs(b.z)-.3,dot(b,vec3(.7,.7,0.))-.26)),1.));r=un(r,vec2(max(q.x-.42,max(abs(p.y+1.02)-.40,abs(p.z+.12)-.25)),1.));
 }else if(KIND<7.5){/* a kraken */
  float d=el(q-vec3(0,.30,-.10),vec3(.45+.02*br,.58,.46));d=sm(d,el(q-vec3(0,-.10,.02),vec3(.36,.26,.34)),.12);d-=.012*sin(p.x*21.)*sin(p.y*19.+1.)*sin(p.z*18.);r=vec2(d,1.);r=eyes(r,q,vec3(.235,.02,.215),.125*E.x);if(T.x>.5)r=un(r,vec2(cap(q,vec3(0,-.20,.24),vec3(0,-.33,.36),.085,.008),7.));for(int i=0;i<4;i++){float k=float(i);vec3 a=vec3(.07+.09*k,-.22,.12-.08*k);for(int j=0;j<5;j++){float f=float(j+1);vec3 b=vec3(.07+.09*k+(.05+.055*k)*f+.055*sin(t*1.3+k*1.9+f*1.1),-.22-.165*f+(.045*k)*f*f*.55,.12-.08*k+.06*sin(f+k+t));r.x=sm(r.x,cap(q,a,b,.105-.016*f,.090-.016*f),.03);a=b;}}
 }else if(KIND<8.5){/* a mammoth */
  float fur=.022*sin(p.x*34.+sin(p.y*9.)*2.)*(.6+.4*sin(p.y*13.));float d=el(q-vec3(0,.24,-.12),vec3(.43,.50,.42));d=sm(d,el(q-vec3(0,.62,-.16),vec3(.25,.20,.25)),.14);d=sm(d,el(q-vec3(0,-.55,-.40),vec3(.72,.70,.42)),.15);r=vec2(d-fur,5.);vec3 a=vec3(0,.10,.20);float tr=1e3;for(int j=0;j<7;j++){float f=float(j+1);vec3 b=vec3(.045*f*sin(t*.9+f*.35)*.5,.10-.165*f+.016*f*f*.6,.20+.20*sin(f*.55));tr=sm(tr,cap(p,a,b,.165-.015*f,.150-.015*f),.03);a=b;}r=un(r,vec2(tr-.008*sin(p.y*55.),1.));r=eyes(r,q,vec3(.225,.20,.225),.060*E.x);a=vec3(.17,-.10,.20);for(int j=0;j<6;j++){float f=float(j+1)/6.;vec3 b=vec3(.17+.42*sin(f*2.6)*.75,-.10-.72*f+.70*f*f*f,.20+.42*f);r=un(r,vec2(cap(q,a,b,.075*(1.12-f),.075*(1.-f)+.006),10.));a=b;}vec3 e=q-vec3(.52,.16,-.20);e.xz*=rot(.4+.15*sin(t*1.1));r=un(r,vec2(el(e,vec3(.24,.32,.05)),1.));
 }else{/* a moth */
  float fl=.35+.22*sin(t*2.2);vec3 w=q-vec3(.10,.10,-.18);w.xz*=rot(-fl);float wg=el(w-vec3(.50,.26,0.),vec3(.52,.42,.030));wg=min(wg,el(w-vec3(.36,-.38,-.02),vec3(.36,.36,.028)));r=vec2(wg*.8,12.);float fur=.018*sin(p.x*44.)*sin(p.y*41.)*sin(p.z*40.);r=un(r,vec2(el(q-vec3(0,.12,.05),vec3(.27,.26,.26))-fur,1.));r=un(r,vec2(el(q-vec3(0,-.42,-.05),vec3(.25,.50,.24))-fur-.014*sin(p.y*30.),5.));EC=vec3(.165,.13,.215);ER=.12;r=un(r,vec2(length(q-EC)-.12,4.));vec3 a=vec3(.08,.34,.10);for(int j=0;j<4;j++){float f=float(j+1);vec3 b=a+vec3(.09+.01*f,.13-.025*f+.01*sin(t*2.+f),.02);r=un(r,vec2(cap(q,a,b,.020,.014)-.020*step(.5,fract(q.y*22.)),11.));a=b;}
 }return r;}
void main(){vec2 u=(gl_FragCoord.xy-.5*N)/N.y*2.;float z=KIND>8.5?.90:KIND>7.5?.88:KIND>6.5?.94:KIND>5.5?.80:KIND>4.5?.70:KIND>3.5?.72:KIND>2.5?1.02:KIND>1.5?.92:KIND>.5?.74:.72;vec2 s=u*z+vec2(0,KIND<.5?.10+.10*step(1.5,G.y)+.06*G.z:KIND>4.5&&KIND<5.5?.12:0.);float bt=fract(t*.19+c1.x*3.);blink=max(0.,1.-abs(bt-.5)*38.);
 vec3 ro=vec3(s,2.4),rd=normalize(vec3(s*.10,-1.));mat2 Y=rot(aim.x+.18*sin(t*.6)),X=rot(aim.y+.05*sin(t*.8+1.)),Z=rot(.05*sin(t*.5));ro.y+=.018*sin(t*1.6)+(KIND>3.5&&KIND<4.5?.05*sin(t*1.1):0.);ro.x+=hurt.x*.06*sin(t*60.);ro.xy*=Z;rd.xy*=Z;ro.yz*=X;rd.yz*=X;ro.xz*=Y;rd.xz*=Y;
 float d=.6,gl=0.;` + LOOK('map', 76, '.0018', '.74', '.010', 9) + ` float a=atan(u.y,u.x),R=length(u);vec3 bg=rimc*(.10*exp(-R*1.1)+.05*pow(max(0.,sin(a*8.+t*.25)),4.)*exp(-R*.8))+keyc*.05*smoothstep(1.6,.2,length(u-vec2(1.,-.4)));vec2 gg=floor(gl_FragCoord.xy/3.);bg+=rimc*.13*step(.80,h2(gg+floor(t*1.5+h2(gg)*9.)))*smoothstep(.45,1.3,R);vec3 c=bg+aura(u,fxk,keyc,rimc);
 if(d<4.5){vec3 p=p0;float m=h.y,sp=.25,em=0.;vec3 b=c1,q=p;q.x=abs(q.x);
  if(m<1.5){float v=ns(p.xy*7.+p.z*5.);b*=.72+.5*v;if(KIND<.5||KIND>4.5&&KIND<5.5)b=mix(b,c2,smoothstep(.02,-.20,p.y)*smoothstep(-.1,.35,p.z)*.75);if(G.w>2.5&&G.w<3.5&&KIND<.5){vec2 g=vec2(atan(p.x,p.z+.3)*7.,p.y*8.+p.z*3.),f=fract(g)-.5;float o=length(f+.25*(h2(floor(g))-.5));b=mix(b,vec3(.10,.08,.07),smoothstep(.34,.26,o)*step(p.z,.36)*.85);}if(KIND>5.5&&KIND<6.5){b=c1*(.65+.6*ns(floor(n.xy*3.)+4.));sp=1.3;float cr=smoothstep(.035,.0,abs(ns(p.xy*6.+p.z*4.)-.5));em=cr*.5;}if(KIND>.5&&KIND<1.5||KIND>6.5&&KIND<7.5)sp=1.2;if(KIND>6.5&&KIND<7.5)b=mix(b,c2,smoothstep(.60,.72,ns(p.xy*13.)));if(KIND>3.5&&KIND<4.5){em=.18+.10*sin(t*2.);}if(G.w>1.5&&G.w<2.5&&KIND<.5)sp=.7;}
  if(m>4.5&&m<5.5)b=mix(c1,c2,.35)*(.65+.45*ns(p.xy*vec2(26.,9.)));if(m>5.5&&m<6.5){b=eye;em=.9+.3*sin(t*2.3);}if(m>6.5&&m<7.5){b=vec3(.055,.05,.07);sp=.9;}if(m>7.5&&m<8.5){b=T.z>.5&&p.y>.3?vec3(1.,.70,.22):KIND>4.5&&KIND<5.5||T.x>2.5?vec3(1.,.62,.16):vec3(.96,.90,.74);sp=1.;}if(m>8.5&&m<9.5){b=vec3(.85,.30,.36);sp=.5;}if(m>9.5&&m<10.5)b=vec3(.80,.70,.52);if(m>10.5&&m<11.5){b=c2;em=KIND>5.5&&KIND<6.5?.5:0.;sp=.4;}if(m>12.5)b=vec3(.8);
  if(m>11.5&&m<12.5){b=mix(c2,c1*.6,smoothstep(.2,.5,abs(fract(p.y*3.4)-.5)));if(KIND>1.5&&KIND<2.5){float g=abs(p.x)*.9+abs(p.y-.42);b=mix(c1*.6,vec3(1.,.16,.10),smoothstep(.20,.16,abs(g-.02)));}if(KIND>8.5){float o=length(q.xy-vec2(.58,.34));b=mix(c1,c2,smoothstep(.2,.9,o*1.4+.3*sin(atan(q.y,q.x)*22.)*.3));b=mix(b,vec3(.05,.03,.10),smoothstep(.17,.14,o));b=mix(b,eye,smoothstep(.10,.07,o));em=smoothstep(.10,.07,o)*.6;}}
  if(m>3.5&&m<4.5){if(KIND>8.5||KIND>1.5&&KIND<2.5){b=eye*.5;sp=2.;em=.25+.35*step(.75,h2(floor(p.xy*34.)));}else if(KIND>5.5&&KIND<6.5){b=eye;em=1.1;}else{vec3 k=q-EC;vec2 g=vec2(p.x>0.?k.x:-k.x,k.y)/ER-vec2(aim.x*-.5+.14*sin(t*.6),aim.y*.4);float l=length(g),pu=E.z>.5?length(g*vec2(3.2,.95)):length(g);b=mix(vec3(.95,.93,.86),eye,smoothstep(.70,.58,l));b=mix(b,eye*.35,smoothstep(.10,.0,abs(l-.62)));b=mix(b,vec3(.01),smoothstep(.36,.29,pu));sp=1.6;em=E.w*smoothstep(1.,.2,l)*.9+.12;if(E.w>.5)b=mix(b,eye,.7);}}
  vec3 L2=normalize(vec3(-.85,.22,-.05));L2.xz*=Y;vec3 v=-rd;float d1=max(dot(n,L1),0.),d2=max(dot(n,L2),0.),fr=pow(1.-max(dot(n,v),0.),2.5);
  c=b*(keyc*d1*sd*1.45+rimc*d2+vec3(.17,.18,.26)*(.6+.45*n.y))*ao;c+=rimc*fr*.75*(.35+.65*smoothstep(.2,-.6,(n.xz*Y).x));c+=keyc*pow(max(dot(reflect(-L1,n),v),0.),24.)*sp*sd*.8;c+=b*em;c=mix(c,vec3(1.,.15,.1)*(.3+dot(c,vec3(.5))),hurt.x*.65);}
 c+=eye*min(gl,1.2)*.35;if(hurt.y>0.){float e=abs((u.x*.45)+(u.y*.5)-(hurt.z-.5)*.5);c+=vec3(1.,.95,.8)*smoothstep(.06*hurt.y,.0,e)*hurt.y*1.6;}gl_FragColor=vec4(c,1.);}`;
/* ---------- a 16-colour picture brought to life ---------- */
const PIC = HEAD + `uniform vec4 hurt; uniform vec3 rimc; uniform float kind;
void main(){vec2 u=gl_FragCoord.xy/N;vec2 q=u;if(kind>.5){float b=1.+.018*sin(t*1.6);q=(q-vec2(.5,.1))/vec2(b*.5+.5,b)+vec2(.5,.1);q.x+=(q.y-.1)*.018*sin(t*.9);q.x+=hurt.x*.03*sin(t*70.);}
 vec2 o=.42/N;vec3 c=texture2D(I,q).rgb;vec3 s=(texture2D(I,q+vec2(o.x,0)).rgb+texture2D(I,q-vec2(o.x,0)).rgb+texture2D(I,q+vec2(0,o.y)).rgb+texture2D(I,q-vec2(0,o.y)).rgb)*.25;c=mix(c,s,.45);
 float l=dot(c,vec3(.33));if(kind>.5){float hl=dot(texture2D(I,q+vec2(-2.,2.)/N).rgb,vec3(.33))-dot(texture2D(I,q+vec2(2.,-2.)/N).rgb,vec3(.33));c*=1.+hl*.35;c+=rimc*max(0.,-hl)*.22*step(.05,l);float sw=exp(-pow((u.x+u.y*.5-fract(t*.12)*3.+.6)*5.,2.));c+=c*sw*.35;}
 c=mix(c,vec3(1.,.25,.15)*(.25+l*1.4),hurt.x*.7);if(hurt.y>0.){float e=u.x*.9+u.y-1.95+hurt.y*.0;float a=abs((u.x-.5)*.75+(u.y-.5)-(hurt.z-.5)*.5);c+=vec3(1.,.95,.8)*smoothstep(.05*hurt.y,.0,a)*hurt.y*1.6*step(1.-hurt.y*1.5,1.-u.x);}
 gl_FragColor=vec4(c,1.);}`;
/* ---------- a minute to think: somebody sits on dark water, and it grows light ---------- */
const MIND = HEAD + `uniform float pr,ri; uniform vec4 hurt;
float el2(vec2 p,vec2 r){float k=length(p/r);return k*(k-1.)/max(length(p/(r*r)),.001);} float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cap(vec2 p,vec2 a,vec2 b,float r,float s){vec2 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r,s,h);}
float body(vec2 p){p.x=abs(p.x);float d=el2(p-vec2(0,.505),vec2(.090,.112));d=sm(d,cap(p,vec2(0,.42),vec2(0,.36),.040,.050),.03);d=sm(d,cap(p,vec2(0,.28),vec2(0,.08),.135,.105),.06);d=sm(d,cap(p,vec2(.13,.31),vec2(.205,.13),.045,.036),.04);d=sm(d,cap(p,vec2(.205,.13),vec2(.27,.015),.034,.026),.02);d=min(d,cap(p,vec2(.05,.02),vec2(.32,-.035),.070,.055));d=min(d,cap(p,vec2(.32,-.05),vec2(.02,-.075),.050,.045));return d;}
void main(){vec2 u=(gl_FragCoord.xy-.5*N)/N.y*2.;float hz=-.42,lift=.10*smoothstep(.55,1.,pr)+.34*smoothstep(0.,1.,ri)+.018*sin(t*1.1);vec2 p=u;float wet=step(u.y,hz);if(wet>.5){p.y=2.*hz-u.y;p.x+=(ns(vec2(u.x*7.+t*.4,(u.y-hz)*38.+t*1.3))-.5)*.10*(.3+hz-u.y);}
 float L=smoothstep(0.,1.,pr),y=p.y-hz;vec3 c=mix(mix(vec3(.05,.02,.12),vec3(.75,.32,.30),L*L),mix(vec3(.004,.004,.02),vec3(.10,.10,.34),L),clamp(y*.85,0.,1.));
 float f=fbm(vec2(p.x*1.5+t*.05,p.y*2.4-t*.04));c+=mix(vec3(.35,.10,.75),vec3(1.,.62,.30),L)*smoothstep(.45,.85,f)*(.28+.25*L)*smoothstep(1.8,.2,y);
 float s=h2(floor(p*N.y*.5)+3.);c+=vec3(.85,.9,1.)*step(.9955,s)*(.5+.5*sin(t*(1.+s*9.)+s*900.))*(1.-.8*L);
 vec2 o=vec2(0,.02+.0),q=p-vec2(0,-.30+lift),h=q-vec2(0,.22);float R=length(h);
 c+=mix(vec3(.45,.15,.95),vec3(1.,.72,.30),L)*(.06+.40*L)*exp(-R*(2.6-1.0*L));c+=vec3(1.,.85,.5)*pow(max(0.,sin(atan(h.y,h.x)*10.+t*.3)),6.)*L*.16*smoothstep(1.6,.2,R);
 /* the hourglass ring: one full circle is one minute */
 float a=atan(p.x,p.y-.02+.0)/6.2832;a=a<0.?a+1.:a;float rr=length(p-vec2(0,.02)),on=step(a,pr),tk=.45+.55*step(.35,fract(a*60.));c+=mix(vec3(.16,.12,.30),mix(vec3(.80,.40,1.),vec3(1.,.82,.36),L)*1.5*tk,on)*smoothstep(.016,.004,abs(rr-.80));c+=vec3(1.,.8,.5)*on*.14*exp(-abs(rr-.80)*16.);{vec2 e=vec2(sin(pr*6.2832),cos(pr*6.2832))*.80+vec2(0,.02);c+=vec3(1.,.95,.8)*(.012/(.01+dot(p-e,p-e)*22.))*(1.-ri)*.5;}
 /* thoughts drift in and settle in the chest */
 for(int i=0;i<34;i++){float k=float(i);if(k>4.+30.*pr)break;float b=h1(k+2.),v=fract(t*(.05+.06*h1(k*3.))+b),w=k*2.4+v*3.+t*.1;vec2 e=vec2(cos(w),sin(w)*.8)*(1.25*(1.-v)+.05);float g=length(h-e);c+=mix(vec3(.55,.75,1.),vec3(1.,.8,.4),h1(k*5.))*smoothstep(0.,.2,v)*(smoothstep(.016,.004,g)+.10*exp(-g*30.));}
 float d=body(q),e=.004;vec2 n=vec2(body(q+vec2(e,0))-d,body(q+vec2(0,e))-d)/e;
 if(d<0.){float th=clamp(-d/.075,0.,1.);vec3 b=mix(vec3(.055,.035,.10),vec3(.20,.14,.24),L);b*=.6+.7*th;b+=mix(vec3(.55,.25,1.),vec3(1.,.66,.30),L)*pow(1.-th,2.2)*(.35+.65*max(0.,n.y*.6+.4))*1.1;b+=.05*sin(q.y*70.+q.x*q.x*60.)*step(q.y,.34)*L;float ch=length(h*vec2(1.,.9));b+=mix(vec3(.60,.25,1.),vec3(1.,.80,.36),L)*(exp(-ch*(20.-10.*L))*(.35+2.*L)*(1.+.12*sin(t*2.2)));
  vec2 ey=vec2(abs(q.x)-.035,q.y-.515);float op=smoothstep(.0,.3,ri);float eye=smoothstep(.016,.006,length(ey*vec2(.8,mix(4.5,1.5,op))));b+=vec3(1.,.72,.2)*eye*(.35+1.8*op);c=b;}
 if(ri>0.){float w=ri*2.4;c+=vec3(1.,.88,.6)*smoothstep(.12,.0,abs(R-w))*(1.-ri)*1.1;c+=vec3(1.,.9,.7)*exp(-R*(3.+5.*ri))*(1.-ri)*1.2;c+=vec3(1.,.8,.4)*smoothstep(.10,.0,abs(h.x)-.05)*step(-.3,h.y)*(1.-ri)*.35;}
 if(wet>.5){c=mix(c*.62,vec3(.02,.02,.06),.18);c+=vec3(1.,.8,.6)*L*.10*smoothstep(.75,.95,ns(vec2(u.x*22.,(u.y-hz)*90.+t*2.)));float rg=length((u-vec2(0,hz-.06))*vec2(1.,3.6));c+=mix(vec3(.4,.3,.8),vec3(1.,.8,.5),L)*.22*pow(max(0.,sin(rg*20.-t*2.)),8.)*exp(-rg*1.8);}
 gl_FragColor=vec4(c,1.);}`;
/* ---------- Banshee Scream: a face made of sound ---------- */
const SCREAM = HEAD + `uniform float age; uniform vec4 hurt; float el2(vec2 p,vec2 r){float k=length(p/r);return k*(k-1.)/max(length(p/(r*r)),.001);}
void main(){vec2 u=(gl_FragCoord.xy-.5*N)/N.y*2.,uv=gl_FragCoord.xy/N;float in_=smoothstep(0.,.14,age),out_=smoothstep(1.,.80,age);vec2 p=u-vec2(0,.24);p/=mix(.45,1.,in_)*(1.+.10*age);float R=length(p),a=atan(abs(p.x),p.y)+.08*sin(p.y*3.+t);
 float rp=sin(R*26.-t*15.)*.016*in_*smoothstep(.1,.7,R);p*=1.+rp;p.x+=.006*sin(p.y*50.+t*20.);
 vec3 c=mix(vec3(.10,.02,.20),vec3(.004,.0,.02),smoothstep(.2,1.9,R));float ray=pow(ns(vec2(a*7.,R*1.4-t*2.4)),2.)+pow(ns(vec2(a*19.+9.,R*2.-t*3.6)),3.);c+=mix(vec3(.62,.16,1.),vec3(.25,.75,1.),ns(vec2(a*3.,t*.4)))*ray*smoothstep(.25,.75,R)*smoothstep(2.4,.6,R)*1.15;
 for(int i=0;i<5;i++){float w=fract(age*2.1-float(i)*.2)*2.6;if(age*2.1>float(i)*.2)c+=mix(vec3(1.,.35,.95),vec3(.45,.9,1.),float(i)*.25)*smoothstep(.075,.0,abs(R-w))*smoothstep(2.6,.5,w)*.8;}
 /* hair flying in every direction */
 float hr=smoothstep(.35,.75,ns(vec2(a*11.+1.5*sin(R*5.-t*3.),R*.9-t*.9)));float hm=smoothstep(.95,.42,R+.12*sin(a*5.+t))*smoothstep(-.55,.0,p.y+.2);c=mix(c,mix(vec3(.42,.30,.80),vec3(.95,.95,1.),hr)*(.35+.85*hr),hm*.88*(.35+.65*hr));
 vec2 q=vec2(abs(p.x),p.y);float fc=min(el2(q-vec2(0,.10),vec2(.335,.36)),el2(q-vec2(0,-.20),vec2(.235,.37)));float fd=clamp(-fc/.20,0.,1.);
 if(fc<0.){vec3 b=mix(vec3(.38,.26,.72),vec3(.93,.92,1.),pow(fd,.7));b*=.70+.30*smoothstep(-.4,.4,p.y);b*=1.-.45*exp(-pow(length((q-vec2(.20,-.16))*vec2(1.,.55))*8.5,2.));b*=1.-.5*smoothstep(.030,.0,abs(q.y-.235-.38*q.x))*smoothstep(.02,.06,q.x)*smoothstep(.27,.2,q.x);c=b;}
 vec2 e=q-vec2(.142,.105);e*=rot(-.42);float ey=el2(e,vec2(.090,.050));c=mix(c,vec3(.03,.0,.07),smoothstep(.030,-.01,ey));c+=mix(vec3(.75,.15,1.),vec3(1.),smoothstep(-.005,-.03,ey))*smoothstep(.006,-.012,ey)*1.5;c+=vec3(.7,.2,1.)*exp(-max(ey,0.)*20.)*.55;
 float op=(.6+.4*in_)*(1.+.05*sin(t*22.));float mo=el2(q-vec2(0,-.265),vec2(.125,.225*op));c=mix(c,vec3(.015,.0,.05),smoothstep(.014,-.006,mo));float tn=step(abs(fract(q.x*24.)-.5),.34);if(mo<-.004&&(p.y>-.265+.225*op-.075||p.y<-.265-.225*op+.058))c=mix(c,vec3(.9,.9,1.),tn*.85);c+=vec3(.9,.35,1.)*smoothstep(.02,-.16,mo)*step(mo,0.)*(.45+.55*sin(length(p-vec2(0,-.27))*55.-t*18.))*.6;
 c+=vec3(.5,.2,1.)*.20*exp(-abs(fc)*9.);
 vec2 sh=vec2(.004*sin(uv.y*60.+t*17.),0.);vec4 l=texture2D(I,uv+sh),r1=texture2D(I,uv+sh+vec2(.004,0.)),r2=texture2D(I,uv+sh-vec2(.004,0.));c=mix(c,vec3(.02,.0,.06),l.r*.82);float sw=.8+.35*sin(uv.x*14.-t*6.);c=mix(c,mix(vec3(1.,.30,.92),vec3(.75,.98,1.),smoothstep(.10,.34,uv.y))*sw*1.35,l.g);c+=vec3(1.,.1,.6)*max(0.,r1.g-l.g)*.8+vec3(.1,.8,1.)*max(0.,r2.g-l.g)*.8;
 gl_FragColor=vec4(c*mix(.0,1.,in_)*out_,1.);}`;
/* ---------- the dots ---------- */
const DOTS = `precision highp float; uniform sampler2D I; uniform vec2 N; uniform float P,G,X,t; float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 p=gl_FragCoord.xy/P,c=floor(p),f=fract(p)-.5;float q=h2(c),on=step(.001,X),gone=on*step(q,X*1.15),edge=on*step(q-.12,X*1.15)*(1.-gone);vec2 lift=vec2((q-.5)*.05,-X*.10*q)*step(.001,X);vec3 s=texture2D(I,(c+.5)/N+lift).rgb*(1.-gone);s+=vec3(1.,.5,.15)*edge*step(.001,X)*.9*min(1.,length(s)*3.);s=s/(1.+max(max(s.r,s.g),s.b)*.22);s=pow(max(s,0.),vec3(.80));float l=max(max(s.r,s.g),s.b);
 float r=mix(.13,.60,pow(clamp(l,0.,1.),.62)),a=smoothstep(.75/P,-.75/P,length(f)-r);vec3 k=s/max(l,.001)*mix(.30,1.,smoothstep(.0,.75,l));k=mix(vec3(.085,.10,.17),k,smoothstep(.015,.10,l));
 vec3 b=texture2D(I,p/N).rgb;b=pow(max(b,0.),vec3(.8));vec3 o=vec3(.012,.016,.035)+b*G*(1.-X);gl_FragColor=vec4(mix(o,k,a),1.);}`;

/* ---------- the lake of the logo ---------- */
const NIGHT = { top: '050a20', low: '0c2c48', land: '14233e', lit: 'c8dcff', fly: 'ffffff', look: [0, 1.15, 1.2, 0], sun: [.12, -1], mood: [2, .35, 0, 1.15] };
/* ---------- the people ---------- */
const RACES = {
  human: [[1, 1, 1, 1], [1, 0, 0, 0], [1, 0, .2, 0], 'e0a07c', '4a90d8', '5a3418'], elf: [[.92, .88, 2.1, .85], [.8, 0, 0, 0], [2, 0, 0, 0], 'f0c8a4', '38e08a', 'f0d47a'], dwarf: [[1.16, 1.18, .9, 1.45], [1.5, 2, 0, 0], [1, 0, .7, 0], 'd98e6a', 'a86a30', 'c4541c'], halfling: [[1.08, 1.02, 1.3, 1.1], [.8, 0, 0, 0], [1, 1, 0, 0], 'eeb088', '6a9a3a', '8a4a1e'],
  troll: [[1.10, 1.30, 1.7, 1.75], [1.9, 0, 1, 0], [0, 0, 1, 0], '5a9a58', 'ffc02a', '20301c'], lakeborn: [[.96, .94, .6, .8], [.9, 0, 0, 1], [0, 0, 0, 1], '4aa6c4', '9affee', '104a66'],
  unliving: [[.93, .90, .7, .9], [1.15, 0, 0, 0], [1, .5, .9, 1], '8f9c8c', 'ffb02a', '17161e'] };
const CLS = { warrior: [0, 'ff9a50', '3a7aff'], thief: [1, 'ffb070', '2ad0b0'], cleric: [2, 'ffd890', '7a6aff'], mage: [3, 'ffa860', '6a4aff'], psionicist: [4, 'ff8a70', 'c040ff'], lakewarden: [5, 'ffd080', '20d890'] };
const rgb = s => [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16) / 255), lin = s => rgb(s).map(v => Math.pow(v, 1.3));

const HUE = { brown: ['8a5428', 'd8a868'], toxic: ['7fae2a', 'd8f06a'], lime: ['86d84a', 'e8ff9a'], green: ['4a9a48', 'b0d870'], moss: ['5c7a3c', 'b8a860'], grey: ['80889a', 'd4d8e4'], skin: ['e0a07c', '7a4a2a'], violet: ['7a48c0', 'e0a0ff'], cyan: ['3ab0c0', 'b0fff0'], blue: ['3a62c8', '9ad0ff'], bone: ['d8cdb0', 'fff6e0'], ice: ['90c8ec', 'f0fcff'], gold: ['d8a030', 'fff0a0'], ash: ['6a6468', 'b8a8a0'], pink: ['e070a0', 'ffd0e0'], red: ['c03828', 'ffb060'], sea: ['2a8a98', '90f0d8'], fire: ['f07020', 'ffe060'], night: ['2c2450', '8a70ff'], dusk: ['7a4a78', 'ffb0a0'], black: ['20202c', '505070'], white: ['e8ecf4', 'ffffff'] };
const EYES = ['40e0d0', 'ff4040', '50d060', '58e080', '6a4020', 'd040d0', '8a5a28', 'b0b4c0', '505878', '5a90ff', '60ff70', '50f0ff', 'ff4830', 'ff60f0', 'ffd030', 'f4f8ff'], hue = k => HUE[k] || HUE.grey;
/* words after a trait name its colour: hatblue, beardfire */
const trait = (l, k) => { const w = l.find(x => x.startsWith(k)); return w === undefined ? null : w.slice(k.length); };
function creature(f) {
  const [shape, col, ey, mouth, more] = f, l = more.split(' ').filter(Boolean), has = k => l.includes(k), mood = ey[3] || '', eye = lin(EYES[ey[2]] || 'ffd030'), lit = mood === 'pit' || mood === 'dead';
  const fxk = has('flames') || has('fuse') ? 1 : has('stars') ? 2 : has('rays') || has('wings') ? 3 : has('shards') ? 4 : has('drip') || has('tears') ? 5 : 0;
  const cool = ['ice', 'blue', 'cyan', 'sea', 'night'].includes(col), keyc = rgb(fxk === 1 ? 'ff9a40' : cool ? 'ffd8c0' : 'ffb478'), rimc = rgb(fxk === 1 ? 'ff4818' : cool ? 'b050ff' : ['green', 'lime', 'toxic', 'moss'].includes(col) ? '30c8ff' : ['violet', 'pink', 'dusk', 'red'].includes(col) ? '40a0ff' : '4a7aff');
  const kind = { snout: 0, dragon: 0, worm: 1, spider: 2, tree: 3, orb: 4, bird: 5, gem: 6, kraken: 7, mammoth: 8, moth: 9 }[shape];
  if (kind !== undefined) {
    const dragon = shape === 'dragon', wolf = has('wolf'), skin = has('shell') ? 1 : dragon || col === 'fire' ? 2 : has('spots') ? 3 : kind === 0 ? 4 : has('fins') ? 1 : 0;
    return { beast: kind, G: [kind === 5 ? (mouth === 'beak' && has('feather') && col === 'grey' ? .32 : .10) : kind === 1 ? (mouth === 'ring' ? 0 : 1) : dragon ? .30 : wolf ? .22 : has('cat') ? .04 : has('shell') ? .02 : .14, has('round') ? 1 : wolf || has('cat') ? 2 : 0, has('ram') ? 1 : has('horns') || dragon && !has('feather') ? 2 : 0, skin], T: [mouth === 'buck' ? 2 : mouth === 'beak' && kind !== 5 ? 3 : mouth === 'line' || mouth === 'o' || mouth === 'smirk' ? 0 : 1, has('whisk') ? 1 : has('beardwhite') ? 2 : 0, has('crown') ? 1 : 0, has('fins') || dragon ? 1 : 0], E: [(.82 + ey[1] * .07) * (mood === 'big' ? 1.12 : 1), mood === 'mad' || mood === 'goat' ? 1 : 0, mood === 'goat' || has('cat') || dragon ? 1 : 0, lit ? 1 : 0], c1: lin(hue(col)[0]), c2: lin(hue(col)[1]), eye, keyc, rimc, fxk };
  }
  const beard = trait(l, 'beard'), hair = trait(l, 'hair'), hat = trait(l, 'hat'), hood = trait(l, 'hood'), band = trait(l, 'band'), fins = has('fins'), wide = shape === 'wide', narrow = shape === 'long', skull = shape === 'skull', brute = wide && col !== 'skin' && col !== 'pink';
  const C = shape === 'helm' ? 13 : shape === 'hood' ? 12 : has('viking') ? 0 : hat === 'witch' ? 3 : has('crown') || has('mitre') ? 10 : hat !== null ? 11 : hood !== null || has('veil') ? 12 : has('mask') ? 1 : has('circlet') ? 2 : has('horns') ? 0 : -1;
  return { A: [wide ? 1.14 : narrow ? .92 : 1, wide ? 1.24 : narrow ? .88 : 1.02, brute || has('long') ? 1.9 : fins || skull ? .5 : has('point') || col === 'green' || col === 'lime' ? 2 : 1, brute ? 1.6 : narrow ? 1.05 : 1.1], B: [mood === 'mad' ? 1.6 : 1, beard === null ? 0 : 2, mouth === 'tusks' || mouth === 'fangs' && brute ? 1 : 0, fins || has('thorns') ? 1 : 0], F: [hair !== null ? 2 : beard !== null || col === 'skin' ? 1 : 0, 0, brute || beard === 'white' ? .9 : .3, lit || skull || C > 11.5 || mood === 'mad' && col !== 'skin' ? 1 : 0], skin: shape === 'hood' || col === 'night' ? [.012, .010, .03] : lin(skull ? (col === 'night' ? '5a4a90' : HUE[col][0]) : hue(col)[0]), eye, hair: lin(hue(hair || (beard !== null ? beard : col === 'skin' ? 'black' : col))[hair || beard ? 0 : 0]), keyc, rimc, C, V: narrow && hair !== null ? 1 : 0, bone: skull ? 1 : 0, ears2: has('horns') ? 1 : 0, cloth: lin(hue(hood || hat || band || (shape === 'hood' ? col : cool ? 'night' : wide ? 'brown' : 'violet'))[0]), fxk };
}
function who(name) {
  const y = name.split(':'), none = { bone: 0, fxk: 0, ears2: 0, cloth: [.30, .22, .34] }; if (y[0] === 'you') { const dead = y[1] === 'unliving'; const r = RACES[y[1]] || RACES.human, c = CLS[y[2]] || [-1, 'ff9a50', '3a8aff']; return Object.assign({ A: r[0], B: r[1], F: r[2], skin: lin(r[3]), eye: lin(r[4]), hair: lin(r[5]), keyc: rgb(c[1]), rimc: rgb(c[2]), C: c[0], V: 0 }, none, dead ? { bone: .4 } : {}, y[3] === 'f' ? { V: 1, A: [r[0][0] * .97, Math.min(1, r[0][1] * .88), r[0][2], r[0][3] * .8], B: [r[1][0] * .7, 0, r[1][2], r[1][3]], F: [2, r[2][1], r[2][2] * .3, r[2][3]], hair: lin(dead ? 'c8ccda' : y[1] === 'troll' ? '3a5a2a' : y[1] === 'lakeborn' ? '1a7a90' : r[5]) } : y[3] === 'm' && y[1] === 'elf' ? { A: [.94, .98, 2.1, .95], B: [1, 0, 0, 0] } : {}); }
  if (name === 'Victoria') return Object.assign({ A: [.93, .84, 1.5, .78], B: [.62, 0, 0, 0], F: [2, .2, 0, 1], skin: lin('b9b4d8'), eye: lin('c86aff'), hair: lin('dcdcf4'), keyc: rgb('dfe4ff'), rimc: rgb('a040ff'), C: 14, V: 1 }, none, { fxk: 6, cloth: lin('4a1a78') });
  if (name === 'Jack') return Object.assign({ A: [1, 1, 1, 1], B: [1, 0, 0, 0], F: [0, 0, 0, 0], skin: [1, 1, 1], eye: lin('6a3a14'), hair: [0, 0, 0], keyc: rgb('ffd8a0'), rimc: rgb('40a0ff'), C: 9, V: 0 }, none);
  const faces = root.LAKES_ART ? root.LAKES_ART.faces : typeof require === 'function' ? require('./art.js').faces : {}, f = Object.prototype.hasOwnProperty.call(faces, name) && faces[name]; return f ? creature(f) : null;
}
/* every program the pictures need, by name: the class of a head and the kind of a creature are fixed in its program */
const ALL = ['dots', 'lake', 'bust-1', 'bust14', 'bust9', 'pic', 'bust0', 'bust1', 'bust2', 'bust3', 'bust4', 'bust5', 'mind', 'scream', 'beast0', 'bust10', 'bust11', 'bust12', 'bust13', 'beast1', 'beast2', 'beast3', 'beast4', 'beast5', 'beast6', 'beast7', 'beast8', 'beast9'];
const source = k => ({ dots: DOTS, lake: LAKE, pic: PIC, mind: MIND, scream: SCREAM })[k] || (k.startsWith('bust') ? BUST : BEAST).replace('uniform', `const float ${k.startsWith('bust') ? 'C=' + num(k.slice(4)) : 'KIND=' + num(k.slice(5))};\nuniform`);
const num = n => Number(n).toFixed(1);
function open(document) {
  const cv = document.createElement('canvas'); let gl; try { gl = cv.getContext('webgl', { antialias: false, alpha: false, depth: false }); } catch {} if (!gl) return null;
  const par = gl.getExtension('KHR_parallel_shader_compile'), progs = {}; let lost = false; cv.addEventListener('webglcontextlost', () => { lost = true; });
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  /* a program is asked for once and used when the graphics driver has it ready; until then the caller shows the plain picture */
  function prog(k) {
    let g = progs[k]; if (!g) { const p = gl.createProgram(), fs = sh(gl.FRAGMENT_SHADER, source(k)); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}')); gl.attachShader(p, fs); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); g = progs[k] = { p, fs, u: {}, ok: 0 }; if (par) return null; }
    if (!g.ok) { if (par && !gl.getProgramParameter(g.p, par.COMPLETION_STATUS_KHR)) return null; g.ok = gl.getProgramParameter(g.p, gl.LINK_STATUS) ? 1 : -1; if (g.ok < 0 && !gl.isContextLost()) console.warn('glow', k, gl.getShaderInfoLog(g.fs), gl.getProgramInfoLog(g.p)); }
    return g.ok > 0 ? g : null;
  }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const mids = new Map(), fb = gl.createFramebuffer(), src = tex(); let of = null, big = 0; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  function pass(g, u) { gl.useProgram(g.p); for (const n in u) { if (!(n in g.u)) g.u[n] = gl.getUniformLocation(g.p, n); const l = g.u[n], v = u[n]; if (l === null) continue; typeof v === 'number' ? gl.uniform1f(l, v) : gl['uniform' + v.length + 'fv'](l, v); } gl.drawArrays(gl.TRIANGLES, 0, 3); }
  /* draws one picture on a 2D canvas, W by H pixels in dots of px pixels; false when it cannot (yet).
     o: kind 'lake' (place, seed), 'bust' (name, aim) or 'pic' (image, live, fresh); hurt [flash, slash, angle, 0]; gone 0 to 1 */
  function draw(o, to, W, H, px, t) {
    if (lost) return false; const w = Math.ceil(W / px), h = Math.ceil(H / px); let g, u;
    if (o.kind === 'lake') { g = prog('lake'); u = { look: NIGHT.look, sun: NIGHT.sun, mood: NIGHT.mood, fly: rgb(NIGHT.fly), logo: 1, seed: 0 }; for (const k of ['top', 'low', 'land', 'lit']) u[k] = lin(NIGHT[k]); }
    else if (o.kind === 'bust') { u = Object.assign(who(o.name), { aim: o.aim || [0, 0] }); g = prog(u.beast !== undefined ? 'beast' + u.beast : 'bust' + u.C); delete u.C; delete u.beast; }
    else if (o.kind === 'mind') { g = prog('mind'); u = { pr: o.pr || 0, ri: o.ri || 0 }; }
    else if (o.kind === 'scream') { g = prog('scream'); u = { age: o.age || 0 }; }
    else { g = prog('pic'); u = { kind: o.live ? 1 : 0, rimc: o.rim || [.3, .6, 1] }; }
    const d = prog('dots'); if (!g || !d) return false;
    const w2 = w * px, h2 = h * px; if (w2 * h2 * 4 > cv.width * cv.height) big = t; /* the canvas shrinks again after a large picture: every copy costs its whole size */
    if (cv.width < w2 || cv.height < h2) { cv.width = Math.max(cv.width, w2); cv.height = Math.max(cv.height, h2); big = t; } else if (Math.abs(t - big) > 4) { cv.width = w2; cv.height = h2; big = t; }
    if (o.image && (o.fresh || of !== o.image)) { gl.bindTexture(gl.TEXTURE_2D, src); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.image); of = o.image; }
    if (o.raw) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.bindTexture(gl.TEXTURE_2D, src); pass(g, Object.assign(u, { N: [w, h], t, hurt: [0, 0, 0, 0] })); to.width = w; to.height = h; to.getContext('2d').drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h); return true; } /* for test/book.js */
    let mid = mids.get(w + 'x' + h); if (mid) gl.bindTexture(gl.TEXTURE_2D, mid); else { if (mids.size > 23) { for (const m of mids.values()) gl.deleteTexture(m); mids.clear(); } mids.set(w + 'x' + h, mid = tex()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mid, 0); gl.viewport(0, 0, w, h); gl.bindTexture(gl.TEXTURE_2D, src); pass(g, Object.assign(u, { N: [w, h], t, hurt: o.hurt || [0, 0, 0, 0] }));
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w2, h2); gl.bindTexture(gl.TEXTURE_2D, mid); pass(d, { N: [w, h], P: px, G: .3, X: o.gone || 0, t });
    if (to.width !== W) to.width = W; if (to.height !== H) to.height = H; to.getContext('2d').drawImage(cv, 0, cv.height - h2 + (h2 - H >> 1), W, H, 0, 0, W, H); return true;
  }
  /* asks for the programs a few at a time, and draws one dot with each, so that nothing has to be prepared in a fight.
     Call it again and again until done is as high as all */
  const warm = new Set();
  function preload() {
    let waiting = 0, asked = 0, fresh = 0; if (lost) return { done: 0, all: ALL.length, bad: 0 };
    for (const k of ALL) { const g = progs[k]; if (g && !g.ok) { prog(k); if (!g.ok) waiting++; } if (g && g.ok > 0 && !warm.has(k) && !fresh) { fresh = 1; warm.add(k); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, 1, 1); pass(g, { N: [1, 1] }); } }
    for (const k of ALL) if (!progs[k] && waiting < 4 && asked < (par ? 4 : 1)) { prog(k); waiting++; asked++; }
    const l = Object.values(progs); return { done: l.filter(g => g.ok).length - (fresh && l.every(g => g.ok) && l.length === ALL.length ? 1 : 0), all: ALL.length, bad: l.filter(g => g.ok < 0).length };
  }
  /* what went wrong, in the driver's own words */
  const why = () => { const g = Object.values(progs).find(g => g.ok < 0); return g ? (gl.getShaderInfoLog(g.fs) || gl.getProgramInfoLog(g.p) || 'no reason given').slice(0, 200) : ''; };
  /* how long the card needs for one head, in milliseconds, once a head is ready; reading a pixel back waits for the drawing */
  function speed() {
    const g = Object.keys(progs).filter(k => k.startsWith('bust') && progs[k].ok > 0).map(k => progs[k])[0]; if (!g || lost) return 0; const u = Object.assign(who('you:human::m'), { aim: [0, 0], t: 4, N: [128, 96], hurt: [0, 0, 0, 0] }); delete u.C; delete u.beast; if (cv.width < 128 || cv.height < 96) { cv.width = 128; cv.height = 96; }
    const px = new Uint8Array(4), wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, 128, 96); pass(g, u); wait(); const t0 = performance.now(); for (let i = 0; i < 3; i++) pass(g, Object.assign(u, { t: 5 + i })); wait(); return Math.max(.01, (performance.now() - t0) / 3);
  }
  const dbg = gl.getExtension('WEBGL_debug_renderer_info'), card = String(gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''), close = () => { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); lost = true; };
  return { draw, preload, why, speed, card, close, isLost: () => lost };
}
/* Decides who draws: the graphics card, or the flipbook below. Old chips are too slow for sculpted heads, and when a drawing takes
   too long Windows restarts the graphics and Chrome locks the page out. So old chips, slow ones, and ones that stopped in the
   last day leave the card alone. localStorage 'lakes.pictures' = 'live' or 'book' overrules it. */
/* The name of a card can be wrong: a laptop with two cards may give the name of the other one. Its shader model (ps_4_1, ps_5_0) is right. */
const OLD = /SwiftShader|Basic Render|llvmpipe|\bGMA\b|\bps_[34]_|HD Graphics [23]000(?!.*ps_5)/i, tooSlow = 8;
function keep(document) {
  const mem = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } }, want = mem.get('lakes.pictures'); let g = null, timed = want === 'live';
  const stop = () => { if (g) { g.close(); g = null; } if (want !== 'live') mem.set('lakes.fell', Date.now()); };
  if (want === 'live' || want !== 'book' && !(Date.now() - (+mem.get('lakes.fell') || 0) < 864e5)) { try { g = open(document); } catch {} if (g && want !== 'live' && OLD.test(g.card)) { g.close(); g = null; } }
  const up = () => { if (g && g.isLost()) stop(); return !!g; };
  const quick = () => { if (!timed) { const ms = g.speed(); if (ms) { timed = true; if (ms > tooSlow) { stop(); return false; } } } return true; };
  return { up, stop, preload: () => { if (!up()) return null; const p = g.preload(); return quick() ? p : null; }, draw: (...a) => up() && quick() && g.draw(...a), why: () => g ? g.why() : '' };
}
/* The flipbook: every head in seven positions, the lake and the scream in a few moments, made beforehand by test/book.js and kept in
   book.js. It needs no graphics card, and has the same dots of light. draw() is called like the one above; heads turn to where
   you look. */
function flip(document, data) {
  const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, img = data ? new document.defaultView.Image() : null; let ready = !data, bad = !data; if (img) { bad = false; img.onload = () => { ready = true; }; img.onerror = () => { ready = bad = true; }; img.src = data.src; }
  const near = (l, a) => l.reduce((x, y) => Math.abs(Math.log(y[2] / y[3] / a)) < Math.abs(Math.log(x[2] / x[3] / a)) ? y : x), curve = Math.pow, step = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const index = name => { let i = data.names.indexOf(name); if (i < 0 && name.startsWith('you:')) { const y = name.split(':'); i = data.names.indexOf(`you:${y[1]}:${y[2] || ''}:${y[3] || 'm'}`); } return i; };
  const has = o => o.kind === 'pic' || !bad && (o.kind === 'bust' ? index(o.name) >= 0 : !!data[o.kind]);
  /* page k of a picture: x, y, wide, high in the big image. Other pictures are [x, y, wide, high, pages], pages below each other */
  function page(o, k, a) {
    if (o.kind !== 'bust') { const [x, y, w, h] = near(data[o.kind], a); return [x, y + k * h, w, h]; }
    const [w, h] = data.cell, i = index(o.name), x = (i % data.cols * data.aims.length + k) * w, y = Math.floor(i / data.cols) * h; return a < w / h ? [x + (w - h * a) / 2, y, h * a, h] : [x, y + (h - w / a) / 2, w, w / a];
  }
  /* one page in dots of px pixels, as a canvas of its own */
  function dots(from, image, W, H, px, flash, gone) {
    const w = Math.ceil(W / px), h = Math.ceil(H / px), small = make(w, h), s = small.getContext('2d', { willReadFrequently: true }); s.imageSmoothingQuality = 'high'; s.drawImage(image, ...from, 0, 0, w, h);
    const c = make(w * px, h * px), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(small, 0, 0, w * px, h * px); const D = s.getImageData(0, 0, w, h).data, out = x.getImageData(0, 0, w * px, h * px), B = out.data;
    const dim = Float32Array.from({ length: 256 }, (_, i) => curve(i / 255, .8) * .3 * (1 - gone)), far = Float32Array.from({ length: px * px }, (_, i) => Math.hypot((i % px + .5) / px - .5, (Math.floor(i / px) + .5) / px - .5));
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const n = (j * w + i) * 4; let r = D[n] / 255, g = D[n + 1] / 255, b = D[n + 2] / 255; if (flash) { const l = .25 + (r + g + b) / 3 * 1.4; r += (l - r) * flash; g += (l * .25 - g) * flash; b += (l * .15 - b) * flash; }
      if (gone && Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5453) % 1 < gone * 1.15) r = g = b = 0; const k = 1 + Math.max(r, g, b) * .22; r = curve(r / k, .8); g = curve(g / k, .8); b = curve(b / k, .8);
      const l = Math.max(r, g, b), size = .13 + .47 * curve(Math.min(1, l), .62), m = (.3 + .7 * step(0, .75, l)) / Math.max(l, .001), q = step(.015, .1, l), R = .085 + (r * m - .085) * q, G = .1 + (g * m - .1) * q, S = .17 + (b * m - .17) * q;
      for (let v = 0; v < px * px; v++) { const e = ((j * px + Math.floor(v / px)) * w * px + i * px + v % px) * 4, a = 1 - step(-.75 / px, .75 / px, far[v] - size); B[e] = 255 * ((.012 + dim[B[e]]) * (1 - a) + R * a); B[e + 1] = 255 * ((.016 + dim[B[e + 1]]) * (1 - a) + G * a); B[e + 2] = 255 * ((.035 + dim[B[e + 2]]) * (1 - a) + S * a); B[e + 3] = 255; }
    }
    const page = make(w * px, h * px); page.getContext('2d').putImageData(out, 0, 0); return page; /* a canvas that is only drawn from may stay on the card */
  }
  function draw(o, to, W, H, px, t) {
    if (!ready || !W || !H || !has(o)) return false; const x = to.getContext('2d'), h2 = Math.ceil(H / px) * px, put = (c, a) => { x.globalAlpha = a; x.drawImage(c, 0, -(h2 - H >> 1)); }, flash = (o.hurt && o.hurt[0] || 0) * .7, gone = o.gone || 0;
    const size = () => { if (to.width !== W) to.width = W; if (to.height !== H) to.height = H; };
    if (o.kind === 'pic') { const c = dots([0, 0, o.image.width, o.image.height], o.image, W, H, px, flash, gone); size(); put(c, 1); x.globalAlpha = 1; return true; }
    const n = o.kind === 'bust' ? data.aims.length : near(data[o.kind], W / H)[4], key = [o.kind, o.name, W, H, px].join(); let book = o.book; if (!book || book.key !== key) book = o.book = { key, pages: [] };
    /* between which pages: a head by where it looks, the scream by its age, the lake by the clock */
    let at = o.kind === 'bust' ? (Math.max(-1, Math.min(1, ((o.aim ? o.aim[0] : 0) + .08 * Math.sin(t * .8 + o.name.length % 7)) / data.aims[n - 1] * -1)) + 1) / 2 * (n - 1) : o.kind === 'scream' ? Math.min(.999, o.age || 0) * (n - 1) : t * .8 % n;
    const i = Math.floor(at) % n, k = (i + 1) % n, f = o.kind === 'bust' ? step(.3, .7, at - Math.floor(at)) : at - Math.floor(at), get = i => book.pages[i] || (book.pages[i] = dots(page(o, i, W / H), img, W, H, px, 0, 0));
    if (flash || gone) { const c = dots(page(o, f < .5 ? i : k, W / H), img, W, H, px, flash, gone); size(); put(c, 1); } else { const a = get(i), b = f > .02 ? get(k) : null; size(); put(a, 1); if (b) put(b, f); }
    x.globalAlpha = 1; return true;
  }
  /* some chips draw heads with holes and torn edges, so one head is compared with its page here: how many of its dots are clearly wrong, in percent, or -1 for not yet */
  function off(G) {
    if (!ready || bad) return -1; const [w, h] = data.cell, o = { kind: 'bust', name: 'you:human::m', aim: [0, 0], raw: true }, k = data.aims.length >> 1, a = make(w, h); if (!G.draw(o, a, w, h, 1, 4 + k * .13)) return -1;
    const b = make(w, h), x = b.getContext('2d'); x.drawImage(img, ...page(o, k, w / h), 0, 0, w, h); const p = a.getContext('2d').getImageData(0, 0, w, h).data, q = x.getImageData(0, 0, w, h).data; let s = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 150) s++; return 100 * s / (w * h);
  }
  return { draw, has, off, ready: () => ready };
}
/* the letters of the logo: red = room around them, green = the letters */
function letters(document, w, h) {
  const m = document.createElement('canvas'); m.width = w; m.height = h; const x = m.getContext('2d'), two = w / h < 2.2, L = two ? ['LAKES OF', 'LEGENDS'] : ['LAKES OF LEGENDS']; x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
  const mx = two ? w * .40 : w * .43, wide = two ? w * .66 : w * .74, f = Math.min(two ? h * .21 : h * .40, w * (two ? .15 : .115)); x.textAlign = 'center'; x.font = '900 ' + f + 'px Georgia, "Times New Roman", serif'; x.lineJoin = 'round';
  const put = c => { x.fillStyle = x.strokeStyle = c; L.forEach((s, i) => { const y = h * .695 - (L.length - 1 - i) * f * .92; x.lineWidth = c === '#f00' ? f * .22 : f * .035; x.strokeText(s, mx, y, wide); x.fillText(s, mx, y, wide); }); };
  put('#f00'); x.globalCompositeOperation = 'lighter'; put('#0f0'); return m;
}
function shout(document, w, h) {
  const m = document.createElement('canvas'); m.width = w; m.height = h; const x = m.getContext('2d'), two = w / h < 1.5, S = two ? ['BANSHEE', 'SCREAM'] : ['BANSHEE SCREAM']; x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const f = Math.min(h * (two ? .14 : .22), w * (two ? .19 : .105)); x.textAlign = 'center'; x.font = '900 italic ' + f + 'px Georgia, "Times New Roman", serif'; x.lineJoin = 'round';
  const put = c => { x.fillStyle = x.strokeStyle = c; S.forEach((s, i) => { x.lineWidth = f * (c === '#f00' ? .26 : .04); const y = h * .93 - (S.length - 1 - i) * f * .92; x.strokeText(s, w / 2, y, w * .94); x.fillText(s, w / 2, y, w * .94); }); }; put('#f00'); x.globalCompositeOperation = 'lighter'; put('#0f0'); return m;
}
const api = { open, keep, flip, OLD, who, letters, shout, ALL };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LAKES_GLOW = api;
})(typeof self !== 'undefined' ? self : this);
