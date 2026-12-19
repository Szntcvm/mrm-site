import * as T from './three.min.js'
const clamp=x=>Math.min(1,Math.max(0,x)),tau=Math.PI*2
function ramp(a,b,t){let u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
const profile=[[-143,26],[-141,28],[-73,28],[-72,27],[-70,27],[-70,34],[-68,36],[-37,36],[-35,35],[-33,35],[-33,54],[-28,59],[6,59],[6,58],[7,58],[7,59],[11,59],[11,58],[12,58],[12,59],[20,59],[22,57],[22,33],[24,33],[25,34],[54,34],[56,32],[56,27],[90,27],[92,25],[92,21],[114,21],[115,20],[115,17],[118,17],[119,18],[141,18],[143,16]]
const vtx=`
varying vec3 N,P,V,localN;
void main(){
P=position;localN=normal;
N=normalMatrix*normal;
vec4 v=modelViewMatrix*vec4(position,1.);
V=v.xyz;
gl_Position=projectionMatrix*v;}`
const frag=`
varying vec3 N,P,V,localN;
uniform float time;
uniform float heat;
uniform float angle;
float box(float x,float c,float w,float blur){return 1.-smoothstep(w,w+blur,abs(x-c));}
float light(float x){
return .08+.72*box(x,.58,.128,.10)+.21*box(x,.34,.026,.072)+.72*box(x,-.875,.086,.055)+.48*box(x,-.23,.045,.138)+.21*box(x,.12,.038,.06)+.72*box(x,-.53,.014,.025)+.29*box(x,.92,.032,.055);
}
void main(){
vec3 n=normalize(N),e=normalize(-V),h=reflect(-e,n);
float a=atan(P.z,P.y)+angle,r=length(P.yz),x=P.x;
float g=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
float side=dot(h,vec3(.29,.92,.19));
float alloy=light(side)+.10+.17*h.z+.048*sin(x*.085)+.022*cos(x*.047);

float marks=sin(x*6.28*1.52)*.022+cos(x*6.28*2.7)*.009;
float grain=.09*g;
float ao=1.;
if(time>.36){
if(x< -33.05&&x> -47.)ao*=.37+.63*smoothstep(-33.,-19.,-x-66.);
if(x>22.05&&x<36.)ao*=.37+.63*smoothstep(22.,36.,x);
if(x< -70.05&&x> -78.)ao*=.6+.4*smoothstep(70.,78.,-x);
if(x>5.99&&x<12.01&&r<58.99)ao*=.23;
if(x>118.05&&x<140.955)ao*=.77+.22*cos(x*3.14-a);
if(x< -72.1&&x> -141.&&r<27.7)ao*=.34+.5*smoothstep(23.,28.,r);
}
float s=abs(dot(normalize(localN),vec3(1.,0.,0.)));
if(s>.96){
float l=cos(2.*a+.65);
alloy=.22+.29*l+.31*pow(abs(sin(a+.25)),5.)+.58*pow(abs(cos(a-.31)),21.)+.57*pow(abs(cos(a+1.43)),38.)+.41*pow(abs(cos(a+1.14)),76.);
marks=.043*sin(8.*r)+.027*cos(11.5*r);
if(abs(x+33.)<.1)ao*=.44+.56*smoothstep(35.,49.,r);
if(x< -142.&&r<3.1)ao*=.2;
}
if(s>.06&&s<.96)alloy=.22+.73*light(side)+.22*h.y;
if(time<.304 || (x< -71. && r>29. && time<.63)){alloy=.24+.43*alloy;grain*=1.8;}
float fres=pow(max(0.,1.-abs(dot(n,e))),3.);
vec3 silver=vec3(.945,.969,1.0)*max(.036,(alloy+marks+grain)*ao)+fres*.28;
silver+=vec3(.87,.158,.036)*pow(max(0.,dot(h,normalize(vec3(.4,-.92,.1)))),32.)*.37;
gl_FragColor=vec4(clamp(silver,0.,1.),1.);}`

export function mount(container,onTouch){
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
const canvas=renderer.domElement
container.append(canvas)
const scene=new T.Scene(),camera=new T.OrthographicCamera(-200,200,155,-155,.1,2500)
camera.position.set(0,0,800)
const group=new T.Group(),shaft=new T.Group()
scene.add(group);group.add(shaft)
const mat=new T.ShaderMaterial({vertexShader:vtx,fragmentShader:frag,side:T.DoubleSide,uniforms:{time:{value:0},angle:{value:0},heat:{value:0}}})
const N=160,segments=114
// Variable profile. Independent strips give the shoulders a crisp normal.
let lathe=new T.BufferGeometry(),total=profile.length+segments+1
const data=new Float32Array((total-1)*2*(N+1)*3),idx=[]
for(let j=0;j<total-1;j++){
 for(let i=0;i<N;i++){const a=j*2*(N+1)+i,b=a+N+1;idx.push(a,a+1,b,b,a+1,b+1)}
}
lathe.setIndex(idx);lathe.setAttribute('position',new T.BufferAttribute(data,3))
const metal=new T.Mesh(lathe,mat);shaft.add(metal);metal.frustumCulled=false
const ringSin=Array.from({length:N+1},(_,i)=>Math.sin(i*tau/N)),ringCos=ringSin.map((_,i)=>Math.cos(i*tau/N))
let lastKey=''
function shape(p,feed,end){
let rough=p<.19?1-ramp(.125,.19,p):ramp(.282,.376,p),key=[rough,feed,end].join()
if(key===lastKey)return
lastKey=key
let rings=[]
for(let j=0;j<profile.length;j++){
 let [x,r]=profile[j]
 if(j===2){
 for(let k=1;k<=segments;k++){
 let a=-141+68*k/(segments+1)
 rings.push([a,28+6*ramp(feed-.38,feed+.38,a)])
 }}
 if(j===0||j===1||j===2)r+=6*ramp(feed-.38,feed+.38,x)
 rings.push([x,r])
}
let offset=0
for(let j=0;j<rings.length-1;j++)for(let row=j;row<=j+1;row++){
 let [x,r]=rings[row];r=65+(r-65)*rough
 for(let i=0;i<=N;i++){
 let radius=r,c=ringCos[i],s=ringSin[i]
 if(x>=-141&&x<=-73&&c>.84&&end>=-130){
 let d=Math.hypot(Math.max(-130-x,x-end,0),s*r)
 if(d<6)radius=r+(22.5/c-r)*(1-ramp(5.18,6,d))*ramp(.646,.683,p)
 }
 data[offset++]=x;data[offset++]=c*radius;data[offset++]=s*radius
 }}
lathe.attributes.position.needsUpdate=true;lathe.computeVertexNormals()
const arr=lathe.attributes.normal
for(let j=0;j<(total-1)*2;j++){
 let a=j*(N+1);arr.setXYZ(a+N,arr.getX(a),arr.getY(a),arr.getZ(a))
}
arr.needsUpdate=true
}
const wire=new T.Group();shaft.add(wire)
const wireMat=new T.LineBasicMaterial({transparent:true,color:0xd9e8f4})
function path(v){let g=new T.BufferGeometry().setFromPoints(v.map(x=>new T.Vector3(...x)));wire.add(new T.Line(g,wireMat))}
for(let [x,r] of profile)path(ringCos.map((c,i)=>[x,r*c,r*ringSin[i]]))
for(let i=0;i<16;i++){let a=tau*i/16;path(profile.map(([x,r])=>[x,r*Math.cos(a),r*Math.sin(a)]))}
const blue=new T.Mesh(lathe,new T.MeshBasicMaterial({color:0x202c38,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:2,side:T.DoubleSide}));shaft.add(blue)
const drawing=document.createElement('div')
drawing.className='dimensions'
drawing.innerHTML='<svg viewBox="-200 -110 400 220" stroke="#fd7445" fill="none" stroke-width=".58"><rect x="-136" y="-6" width="58" height="12" rx="6" stroke="#fff"/><path d="M-163 0H163" stroke="#cddbe7" stroke-dasharray="9 3 2 3"/><path d="M-143 33V86M143 23V86M-147 80H-37M37 80H148M-146 83l6-6m280 6 6-6M-32 -64v-22M22 -64v-22M-34 -80h57M-29 -83l-6 6M25 -83l-6 6M-105 -6v-57h-55"/><g stroke="none" fill="#ecf1f8" text-anchor="middle" font-family="monospace" font-size="7"><text x="-5" y="-89">Бурт</text><text x="0" y="82">Длина по чертежу</text><text x="-131" y="-68">Шпоночный паз</text></g></svg>'
container.append(drawing)
const solids=new T.Group();group.add(solids)
let steel=new T.MeshStandardMaterial({color:0x5d6570,roughness:.45,metalness:.45}),gold=new T.MeshStandardMaterial({color:0xffb826,metalness:.36,roughness:.26}),chrome=new T.MeshStandardMaterial({color:0xb1cadc,metalness:.38,roughness:.25}),black=new T.MeshStandardMaterial({color:0x25282b})
function add(parent,g,m,x=0,y=0,z=0){let s=new T.Mesh(g,m);parent.add(s);s.position.set(x,y,z);return s}
function cylinder(parent,r,R,l,m,x,y,z){return add(parent,new T.CylinderGeometry(r,R,l,48),m,x,y,z)}
for(let sign of [-1,1]){

 for(let outer of [true,false]){
 let geom=new T.RingGeometry(outer?2.45:0,outer?1+65:2.45,144)
 geom.rotateY(Math.PI/2);geom.translate(143*sign,0,0)
 let face=add(shaft,geom,outer?mat:black)
 face.userData.end=sign;face.userData.ring=outer
 }
}
const threadPath=[]
for(let j=0;j<=1040;j++){
 let a=j*tau/84;threadPath.push(new T.Vector3(118.8+j*.021,Math.cos(a)*18.06,Math.sin(a)*18.06))
}
let thread=add(shaft,new T.TubeGeometry(new T.CatmullRomCurve3(threadPath),920,.52,6,false),mat)
const tool=new T.Group();solids.add(tool)
const bar=add(tool,new T.BoxGeometry(28,92,25),steel,12,59,-10);bar.rotation.z=-.09
add(tool,new T.BoxGeometry(3,83,1),chrome,23,61,3).rotation.z=-.09
add(tool,new T.BoxGeometry(24,16,19),black,11,17,-8)
let outline=new T.Shape()
outline.moveTo(0,0);outline.lineTo(17,4);outline.lineTo(21,21);outline.lineTo(4,17);outline.closePath()
add(tool,new T.ExtrudeGeometry(outline,{depth:4,bevelSegments:2,bevelThickness:.6,bevelSize:.6}),gold,0,0,-1)
cylinder(tool,3.8,3.8,1.7,steel,10,10,4).rotation.x=Math.PI/2
cylinder(tool,1.9,1.9,2,black,10,10,4).rotation.x=Math.PI/2
const mill=new T.Group();solids.add(mill)
cylinder(mill,6,6,33,chrome,0,16.5,0);cylinder(mill,10,8,7,steel,0,34,0);cylinder(mill,14,14,42,steel,0,58,0);cylinder(mill,15,15,3,chrome,0,47,0)
for(let i=0;i<4;i++){let a=i*tau/4,pts=Array.from({length:45},(_,j)=>new T.Vector3(5.6*Math.cos(a+j*.06),j*.51,5.6*Math.sin(a+j*.06)))
add(mill,new T.TubeGeometry(new T.CatmullRomCurve3(pts),42,.8,6,false),gold)}
const swarf=[]
for(let j=0;j<23;j++){
 let points=[],indices=[],length=j?32:114
 for(let i=0;i<=length;i++){
 let t=i/length,a=i*.27,r=(j?1.1+j%4*.53:3)*Math.min(1,a)
 for(let k of [-1,1])points.push(t*(j?6:23)+k*(j?.7:1.35),r*(1-Math.cos(a)),r*Math.sin(a))
 let b=i*2;if(i)indices.push(b-2,b-1,b,b,b-1,b+1)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals()
 let chip=add(solids,g,new T.MeshStandardMaterial({color:[0xbfd9ef,0x829eae,0xa6c8ff,0xdac099][j%4],roughness:.18,metalness:.48,side:T.DoubleSide}))
 swarf.push(chip)
}
scene.add(new T.HemisphereLight(0xebf6ff,0xb7bdce,1.66))
for(let [x,y,z,t] of [[5,7,4,2.4],[-5,1,7,2.7],[1,-3,-4,1.6]]){let l=new T.DirectionalLight(0xffffff,t);l.position.set(x,y,z);scene.add(l)}
let p=0,spin=0,tilt=0,zoom=1,drag,ratio
function resize(){
 let width=container.clientWidth,height=container.clientHeight
 if(!width||!height)return
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2))
 renderer.setSize(width,height,false)
 ratio=width/height
 draw(p)
}
function draw(progress){
 if(progress<.97&&p>.97){zoom=1;tilt=spin=0}
 p=progress
 let turn=clamp((p-.39)/.21),key=clamp((p-.674)/.115),end=p<.646?-145:-130+key*46
 let feed=-144+turn*72,work=ramp(.324,.395,p)*(1-ramp(.59,.65,p)),slot=ramp(.596,.66,p)*(1-ramp(.806,.907,p)),ready=ramp(.832,1,p),solid=ramp(.1,.22,p)
 shape(p,p<.19?-60:feed,end)
 wire.visible=p<.194;wireMat.opacity=1-ramp(.105,.18,p);metal.visible=!wire.visible;blue.visible=wire.visible
 drawing.style.opacity=1-ramp(.015,.13,p)
 thread.visible=p>.376
 for(let obj of shaft.children)if(obj.userData.end){let s=obj.userData.end;obj.visible=p>=.194
 if(obj.userData.ring){let target=s===1?16:26+(6*ramp(feed-.38,feed+.38,-143));obj.scale.y=obj.scale.z=(65+(target-65)*ramp(.282,.376,p))/66}}
 const b=.59*solid-.35*work-.32*slot+.1*ready+tilt
 group.rotation.order='ZYX';group.rotation.z=.33*solid-.29*work-.24*slot+.08*ready
 group.rotation.y=b;group.rotation.x=.28*solid+.15*work+.40*slot
 group.position.set(work*17+slot*19,work*-10+slot*-9,0)
 shaft.rotation.x=-tau*4*ramp(.347,.63,p)+.66*ready+spin
 mat.uniforms.time.value=p;mat.uniforms.angle.value=shaft.rotation.x
 tool.visible=p>.348&&p<.648
 tool.position.set(feed,28+119*(1-ramp(.346,.39,p)+ramp(.599,.646,p)),0)
 mill.visible=p>.603&&p<.858
 mill.position.set(-130+46*key,22.5+128*(1-ramp(.609,.68,p)+ramp(.789,.856,p)),0);mill.rotation.y=p*245
 let milling=p>.64
 swarf.forEach((s,j)=>{
 let base=milling?.665:.395,until=milling?.79:.6,age=((p-base)*21+j*.381966)%1,birth=p-age/21
 s.visible=j?birth>=base&&birth<until:p>=base&&p<until&&!milling
 if(!s.visible)return
 let q=milling?mill:tool
 s.position.copy(q.position);s.position.z+=milling?5:1
 if(j===0){s.rotation.set(p*96,.72,2.43);return}
 let t=age,w=(j*.67)%1
 s.position.x+=t*(milling?(j%2?40:-40):-(14+w*54))
 s.position.y+=t*(42+w*75)-94*t*t
 s.position.z+=t*61+7
 s.rotation.set(j+t*8,j*3-t*4,j*4+t*4);s.scale.setScalar((milling?.61:1.12)*(1-ramp(.76,1,t)))
 })
 let half=Math.max(182,ratio*100)/(zoom*(1+.235*work+.215*slot+.055*ready))
 camera.left=-half;camera.right=half;camera.top=half/ratio;camera.bottom=-half/ratio;camera.updateProjectionMatrix()
 renderer.render(scene,camera)
}
canvas.onpointerdown=e=>{onTouch();drag=[e.clientX,e.clientY,spin,tilt];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(!drag)return
 if(p<.16){return}
 tilt=Math.min(.57,Math.max(-.94,drag[3]+(e.clientX-drag[0])*.008));spin=drag[2]+(e.clientY-drag[1])*.016;draw(p)}
canvas.onlostpointercapture=()=>drag=null
canvas.ondblclick=()=>{zoom=1;tilt=spin=0;draw(p)}
resize()
return{draw,resize,inspect(){zoom=zoom>1?1:1.19;tilt=zoom>1?.15:0;spin=0;draw(1)}}
}
