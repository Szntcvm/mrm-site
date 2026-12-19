import * as T from '../three.min.js'
const tau=2*Math.PI
const ease=(a,b,t)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
// Coordinates in mm. Shaft axis X, cutter axis Y.
export function build(host,fail){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})
 const canvas=renderer.domElement
 canvas.addEventListener('webglcontextlost',fail,{once:true})
 host.append(canvas)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,2200)
 camera.position.z=800
 const group=new T.Group(),shaft=new T.Group()
 scene.add(group);group.add(shaft)
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{spin:{value:0}},vertexShader:`
 varying vec3 pos,n,axis;
 void main(){
  pos=position;n=normalMatrix*normal;axis=normal;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,fragmentShader:`
 varying vec3 pos,n,axis;
 uniform float spin;
 float panel(float x,float center,float width,float blur){return 1.-smoothstep(width,width+blur,abs(x-center));}
 void main(){
  vec3 N=normalize(n),A=normalize(axis);
  vec3 R=reflect(vec3(0.,0.,-1.),N);
  float x=pos.x,r=length(pos.yz),a=atan(pos.z,pos.y)+spin;
  float v=dot(R,normalize(vec3(.16,.96,.14)))+.025*sin(x*.025);
  float f=.23+.11*R.z+.08*v
     +.68*panel(v,.65,.065,.24)+.19*panel(v,.75,.03,.045)
     +.28*panel(v,.35,.025,.085)+.49*panel(v,-.305,.025,.23)
     +.64*panel(v,-.72,.035,.075)+.19*panel(v,-.08,.008,.02)
     +.36*panel(v,.055,.012,.055);
  float face=abs(A.x);
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
  float turn=sin(x*6.2)*.018*(1.-smoothstep(.15,.55,fwidth(x)));
  if(face>.96){
   f=.18+.26*pow(abs(sin(a+.4)),4.)+.64*pow(abs(cos(a-.67)),18.)
     +.38*pow(abs(cos(a+1.05)),42.)+.21*pow(abs(sin(a+.65)),14.);
   turn=.024*sin(r*6.5)*(1.-smoothstep(.15,.55,fwidth(r)));
   if(abs(x+33.)<.1)f*=.35+.65*smoothstep(35.,49.,r);
   if(x< -142.)f*=smoothstep(0.,3.8,r);
  }else if(face>.05) f=.17+.66*f+.23*abs(N.y);
  float occlusion=1.;
  if(x< -33.01) occlusion*=.28+.72*smoothstep(33.,49.,-x);
  if(x>22.01) occlusion*=.28+.72*smoothstep(22.,38.,x);
  if(x< -70.01) occlusion*=.48+.52*smoothstep(70.,77.,-x);
  if(x< -73.&&x> -141.&&r<27.99)occlusion*=.24+.52*smoothstep(24.,28.,r);
  if(x>5.99&&x<12.01&&r<58.99)occlusion*=.27;
  if(x>118.&&x<141.)occlusion*=.74+.26*cos((x-118.)*3.14159-a);
  vec3 col=(f+turn+grain*.035)*vec3(.935,.963,1.)*occlusion;
  col+=vec3(.98,.31,.09)*panel(v,-.88,.006,.055)*.62;
  col+=vec3(.6,.79,1.)*.22*pow(1.-abs(N.z),3.);
  gl_FragColor=vec4(col,1.);
 }`})
 function mesh(parent,g,m,x=0,y=0,z=0){
  const obj=new T.Mesh(g,m);obj.position.set(x,y,z);parent.add(obj);return obj
 }
 // Separate hard shoulders, continuous cylindrical normals.
 function lathe(profile){
  const xyz=[],norm=[],ids=[],N=192
  for(let j=1;j<profile.length;j++){
   let [x,r]=profile[j-1],[u,v]=profile[j],len=Math.hypot(u-x,v-r)
   const start=xyz.length/3
   for(let i=0;i<=N;i++){
    const c=Math.cos(tau*i/N),s=Math.sin(tau*i/N),a=start+i*2
    xyz.push(x,r*c,r*s,u,v*c,v*s)
    for(let k=0;k<2;k++)norm.push((r-v)/len,c*(u-x)/len,s*(u-x)/len)
    if(i<N)ids.push(a,a+2,a+1,a+1,a+2,a+3)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  geo.setIndex(ids)
  return mesh(shaft,geo,mat)
 }
 lathe([[-139,0],[-143,2.4],[-143,26],[-141,28]])
 lathe([[-73,28],[-72,27],[-70,27],[-70,34],[-68,36],[-37,36],[-35,35],[-33,35],[-33,54],[-28,59],[6,59],[6,58],[7,58],[7,59],[11,59],[11,58],[12,58],[12,59],[20,59],[22,57],[22,33],[24,33],[25,34],[54,34],[56,32],[56,27],[90,27],[92,25],[92,21],[114,21],[115,20],[115,17],[118,17],[119,18],[141,18],[143,16],[143,0]])
 // Moving boundary of remaining stock on the left journal.
 const stock=lathe([[0,28],[0,30],[1,30],[1,28]])
 // Mill a capsule with two semicircular ends and a planar floor.
 const g=new T.BufferGeometry(),pts=[],idx=[],rows=84,cols=146
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   pts.push(0,0,0)
   if(j<rows&&i<cols){let a=j*(cols+1)+i,b=a+cols+1;idx.push(a,a+1,b,b,a+1,b+1)}
 }
 g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const journal=mesh(shaft,g,mat);journal.frustumCulled=false
 let prev=''
 function slot(end,depth){
  const key=end+':'+depth
  if(prev===key)return
  prev=key
  const p=g.attributes.position
  for(let j=0;j<=rows;j++){
   let x,w=0
   if(j===0)x=-141
   else if(j<=33){let a=(33-j)*Math.PI/64;x=-130-6*Math.sin(a);w=6*Math.cos(a)}
   else if(j<=50){x=-130+(end+130)*(j-33)/17;w=6}
   else if(j<=83){let a=(j-51)*Math.PI/64;x=end+6*Math.sin(a);w=6*Math.cos(a)}
   else x=-73
   if(!depth)w=0
   const gap=Math.asin(w/28),y=Math.sqrt(784-w*w)
   let k=j*(cols+1)
   for(let i=0;i<=140;i++){let a=gap+(tau-2*gap)*i/140;p.setXYZ(k++,x,28*Math.cos(a),28*Math.sin(a))}
   const h=Math.min(y,28-depth)
   for(let [b,c] of [[y,-w],[h,-w],[h,-w],[h,w],[h,w],[y,w]])p.setXYZ(k++,x,b,c)
  }
  p.needsUpdate=true;g.computeVertexNormals()
  const n=g.attributes.normal
  for(let j=0;j<=rows;j++){
    const k=j*(cols+1)
    for(let i=0;i<=140;i++)n.setXYZ(k+i,0,p.getY(k+i)/28,p.getZ(k+i)/28)
    n.setXYZ(k+143,0,1,0);n.setXYZ(k+144,0,1,0)
  }
  n.needsUpdate=true
 }
 const steel=new T.MeshStandardMaterial({color:0x546274,roughness:.36,metalness:.43})
 const chrome=new T.MeshStandardMaterial({color:0xd9e3eb,roughness:.25,metalness:.54})
 const black=new T.MeshStandardMaterial({color:0x23282d,roughness:.4})
 const gold=new T.MeshStandardMaterial({color:0xe9a53b,metalness:.43,roughness:.28})
 const tool=new T.Group(),mill=new T.Group()
 group.add(tool,mill)
 mesh(tool,new T.BoxGeometry(21,100,20),steel,-10,62,-8)
 mesh(tool,new T.BoxGeometry(21,14,18),black,-10,16,-7)
 const outline=new T.Shape()
 outline.moveTo(0,0);outline.lineTo(-16,4);outline.lineTo(-20,20);outline.lineTo(-4,16);outline.closePath()
 mesh(tool,new T.ExtrudeGeometry(outline,{depth:3,bevelSegments:3,bevelThickness:.32,bevelSize:.32}),gold,0,0,-.8)
 function cylinder(parent,r,R,l,m,x,y,z){return mesh(parent,new T.CylinderGeometry(r,R,l,64),m,x,y,z)}
 cylinder(tool,3.8,3.8,1.7,steel,-10,10,2.3).rotation.x=Math.PI/2
 cylinder(tool,1.9,1.9,2,black,-10,10,2.4).rotation.x=Math.PI/2
 cylinder(mill,6,6,39,chrome,0,19.5,0)
 cylinder(mill,13,9,7,steel,0,40,0)
 cylinder(mill,13,13,20,steel,0,53,0)
 cylinder(mill,15,15,4,chrome,0,61,0)
 cylinder(mill,16,16,90,black,0,108,0)
 for(let i=0;i<4;i++){
   const a=i*tau/4,pts=Array.from({length:50},(_,j)=>new T.Vector3(5.5*Math.cos(a+j*.06),j*.49+.5,5.5*Math.sin(a+j*.06)))
   mesh(mill,new T.TubeGeometry(new T.CatmullRomCurve3(pts),48,.63,8,false),gold)
 }
 const chips=[]
 for(let j=0;j<20;j++){
   const pts=Array.from({length:26},(_,i)=>new T.Vector3(i*.22,1.2*Math.cos(i*.38),1.2*Math.sin(i*.38)))
   chips.push(mesh(group,new T.TubeGeometry(new T.CatmullRomCurve3(pts),25,.29,5,false),chrome))
 }
 scene.add(new T.HemisphereLight(0xebf6ff,0xb7bdce,1.5))
 for(const [x,y,z,t] of [[5,7,4,2.4],[-5,1,7,2.7],[1,-3,-4,1.6]]){
   const l=new T.DirectionalLight(0xffffff,t);l.position.set(x,y,z);scene.add(l)
 }
 let ratio=1
 function resize(){
  const w=host.clientWidth,h=host.clientHeight
  if(!w||!h)return
  ratio=w/h
  renderer.setPixelRatio(Math.min(3,Math.max(1.25,devicePixelRatio),2700/w,2100/h))
  renderer.setSize(w,h,false)
 }
 resize()
 function draw(t){
  const turn=ease(0,2.4,t)*(1-ease(6.6,8.5,t))
  const millView=ease(7.4,9.3,t)*(1-ease(13.9,16.3,t))
  const feed=-143+70*Math.min(1,Math.max(0,(t-2)/4.5))
  stock.visible=t<6.5
  stock.position.x=Math.max(-141,feed);stock.scale.x=-73-stock.position.x
  const end=-130+46*Math.min(1,Math.max(0,(t-10)/3.7))
  slot(end,5.5*ease(9.35,10,t))
  tool.visible=t<8
  tool.position.set(feed,28+165*(1-ease(.15,2,t)+ease(6.5,7.83,t)),0)
  mill.visible=t>7.95&&t<15.4
  mill.position.set(end,22.5+160*(1-ease(8,9.62,t)+ease(13.7,15.2,t))+5.5*(1-ease(9.35,10,t)),0)
  mill.rotation.y=-t*33
  shaft.rotation.x=-tau*9*ease(.08,7.75,t)+.62*ease(14.2,16,t)+.92*ease(16,19.95,t)
  mat.uniforms.spin.value=shaft.rotation.x
  const compact=Math.max(0,Math.min(1,(1.9-ratio)/.94))
  const ready=ease(14,20,t)
  group.rotation.order='ZYX'
  group.rotation.z=(.25+.26*compact)*(1-turn-millView)+.035*turn+.13*millView+.08*ready
  group.rotation.y=.72-.5*turn-.37*millView-.19*ready
  group.rotation.x=.21+.10*turn+.44*millView+.13*ready
  const focus=turn+millView
  group.position.set((76+21*compact)*focus,-(4+12*compact)*focus,0)
  const half=Math.max(145,ratio*80)*(1-focus)+Math.max(78,ratio*59)*focus
  camera.left=-half;camera.right=half;camera.top=half/ratio;camera.bottom=-half/ratio
  camera.updateProjectionMatrix()
  chips.forEach((s,j)=>{
   const milling=t>8,q=milling?mill:tool,age=(t*2.7+j*.381966)%1,birth=t-age/2.7
   s.visible=milling?birth>9.55&&birth<13.7:birth>2.12&&birth<6.5
   if(!s.visible)return
   const w=(j*.67)%1
   s.position.copy(q.position)
   s.position.x+=age*(milling?(j%2?34:-34):-(18+w*47))
   s.position.y+=age*(42+w*63)-86*age*age
   s.position.z+=age*55+6
   s.rotation.set(j+age*8,j*3-age*4,j*4+age*4)
   s.scale.setScalar((milling?.6:1)*(1-ease(.7,1,age)))
  })
  renderer.render(scene,camera)
 }
 return {draw,resize}
}
