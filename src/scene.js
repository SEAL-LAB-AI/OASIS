import * as T from 'three'
import {people, sites, site} from './world.js'
const {sin,cos,PI,sqrt,max,min,abs,atan2,hypot}=Math, TAU=PI*2
const cut=(v,a,b)=>min(b,max(a,v))
const curve=z=>-14.35+2.7*cos(z*.215+.15)-.05*z
const span=z=>2.15+.28*sin(z*.33)+.14*sin(z*.72)
const height=(x,z)=>Math.min(0,(abs(x-curve(z))-span(z)-.6)*.48)+max(0,-z-11)*(.26+.14*cos(x*.39)+.12*sin(z*.43))+max(0,abs(x)-15)*(.17+.06*cos(z*.51))
const foot=(x,z)=>abs(z-3.25)<1.19&&x<-8.1&&x>-16.2?.17+.39*max(0,1-((x+12.25)/4)**2):max(0,height(x,z))
const clay=0x9e542e, bark=0x683b27,wood=0xaa6036,log=0xc4874b, sap=0xe6b56b,cream=0xffe6ac,deep=0x37282a,blue=0x267b75,green=0x589044,red=0xc6552c
const choice=(arr,p)=>arr[Math.floor(p*arr.length)]
export function buildScene(canvas){
 let seed=289348
 const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296),pick=a=>choice(a,random()),range=(a,b)=>a+random()*(b-a)
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-21,21,12,-12,.1,170)
 scene.background=new T.Color(0xc8e4ce)
 scene.fog=new T.FogExp2(0xffe8ac,.002)
 const sun=new T.DirectionalLight(0xffefd2,2.02)
 sun.position.set(-22,32,13);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-28,right:28,top:27,bottom:-27,near:1,far:82})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00025;sun.shadow.normalBias=.018;sun.shadow.radius=2
 const hemi=new T.HemisphereLight(0xfffae5,0xb3b6a7,1.82), fill=new T.DirectionalLight(0xffeedb,.5)
 fill.position.set(4,3,-6)
 scene.add(sun,hemi,fill)
 const base=new T.MeshLambertMaterial({flatShading:true}),glow=new T.MeshBasicMaterial(), groundMat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
 const box=new T.BoxGeometry(1,1,1),ball=new T.DodecahedronGeometry(.5,0),gem=new T.IcosahedronGeometry(.5,0),egg=new T.SphereGeometry(.5,10,7)
 const shapes={box,ball,gem,egg}
 const hue=new T.Color(), vec=new T.Vector3(), up=new T.Vector3(0,1,0), mt=new T.Matrix4(),q=new T.Quaternion(), euler=new T.Euler()
 const pots=new Map(),moving=[]
 function group(parent=scene,x=0,y=0,z=0,rot=0){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=rot;parent.add(g);return g
 }
 const land=group()
 function put(g,key,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,lit=false){
  if(!pots.has(g))pots.set(g,[])
  const m=new T.Matrix4().compose(new T.Vector3(x,y,z),rx?.isQuaternion?rx:q.setFromEuler(euler.set(rx,ry,rz)),vec.set(w,h,d))
  pots.get(g).push({key,c,m,lit})
 }
 const cube=(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,lit=false)=>put(g,'box',c,x,y,z,w,h,d,rx,ry,rz,lit)
 const blob=(g,c,x,y,z,w,h=w,d=w,rot=0,key='ball',lit=false)=>put(g,key,c,x,y,z,w,h,d,0,rot,0,lit)
 function cone(g,c,x,y,z,r,b,h,n=9,rx=0,ry=0,rz=0,lit=false){
  const k='c'+r+'_'+n
  if(!shapes[k])shapes[k]=new T.CylinderGeometry(.5*r,.5,1,n)
  put(g,k,c,x,y,z,2*b,h,2*b,rx,ry,rz,lit)
 }
 function rod(g,c,a,b,r,n=7,to=1,lit=false){
  const delta=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2])
  cone(g,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,to,r,delta.length(),n,new T.Quaternion().setFromUnitVectors(up,delta.normalize()),0,0,lit)
 }
 function ring(g,c,x,y,z,r,t,rx=0,rz=0,lit=false){
  const k='t'+Math.round(t/r*100)
  if(!shapes[k])shapes[k]=new T.TorusGeometry(1,t/r,5,24)
  put(g,k,c,x,y,z,r,r,r,rx,0,rz,lit)
 }
 const dynamic=(...args)=>{const g=group(...args);g.userData.dynamic=true;moving.push(g);return g}
 // Static transforms are baked into instance matrices. Dynamic groups are batched by pivot.
 function seal(){
  scene.updateMatrixWorld(true)
  const fixed={}
  for(const [g,items] of pots){
   let top=g
   while(top!==scene&&!top.userData.dynamic)top=top.parent
   for(const item of items){
    if(top===scene){
     item.m.premultiply(g.matrixWorld)
     const index=item.key+(item.lit?'!':'')
     ;(fixed[index]??=[]).push(item)
    }else{
     item.m.premultiply(g.matrixWorld).premultiply(top.matrixWorld.clone().invert())
     ;(top.userData.parts??=[]).push(item)
    }
   }
  }
  for(const list of Object.values(fixed)){
   const a=list[0],mesh=new T.InstancedMesh(shapes[a.key],a.lit?glow:base,list.length)
   list.forEach((row,i)=>{mesh.setMatrixAt(i,row.m);mesh.setColorAt(i,hue.set(row.c))})
   mesh.receiveShadow=!a.lit;mesh.castShadow=!a.lit&&list.length<5200
   mesh.computeBoundingSphere();scene.add(mesh)
  }
  const dm=[new T.MeshLambertMaterial({flatShading:true,vertexColors:true}),new T.MeshBasicMaterial({vertexColors:true})]
  for(const top of moving)for(const hot of [0,1]){
   const vs=[],cs=[]
   for(const p of top.userData.parts||[])if(+p.lit===hot){
    const geo=shapes[p.key], pos=geo.attributes.position
    hue.set(p.c)
    for(let i=0,count=geo.index?geo.index.count:pos.count;i<count;i++){
     vec.fromBufferAttribute(pos,geo.index?geo.index.getX(i):i).applyMatrix4(p.m)
     vs.push(vec.x,vec.y,vec.z);cs.push(hue.r,hue.g,hue.b)
    }
   }
   if(!vs.length)continue
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));geo.computeVertexNormals()
   const mesh=new T.Mesh(geo,dm[hot]);mesh.receiveShadow=!hot;top.add(mesh)
  }
  for(const g of moving)delete g.userData.parts
  land.clear();pots.clear()
 }
 function faces(vs,cs,mat=groundMat){
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(vs,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(cs,3))
  geom.computeVertexNormals()
  const m=new T.Mesh(geom,mat);m.receiveShadow=true;scene.add(m);return m
 }
 function strip(lines,tint,mat){
  let vs=[],cs=[]
  for(let i=1;i<lines.length;i++){
   let [a,b]=lines[i-1],[c,d]=lines[i]
   const col=typeof tint==='function'?tint(i):tint
   for(const pt of [a,c,b,b,c,d]){
    vs.push(...pt.slice(0,3));hue.set(pt[3]||col);cs.push(hue.r,hue.g,hue.b)
   }
  }
  return faces(vs,cs,mat)
 }
 const terrain=[],colors=[]
 function pt(x,z){
   const edge=abs(x-curve(z))-span(z)
   const n=.5+.17*sin(x*.65+z*.31)+.1*cos(z*.8)+.16*sin(x*.27-z*.22)+.08*random()
   const col=edge<.45?0xd5b575:hue.set(0x7cb75f).lerp(new T.Color(0xcfce6c),n).getHex()
   return [x,height(x,z),z,col]
 }
 for(let x=-39;x<39;x+=.75)for(let z=-43;z<35;z+=.75){
   const [a,b,c,d]=[pt(x,z),pt(x,z+.75),pt(x+.75,z),pt(x+.75,z+.75)]
   for(const p of [a,b,c,c,b,d]){terrain.push(p[0],p[1],p[2]);hue.set(p[3]);colors.push(hue.r,hue.g,hue.b)}
 }
 faces(terrain,colors)
 const waterMat=new T.ShaderMaterial({vertexColors:true,uniforms:{time:{value:0},dusk:{value:0}},
 vertexShader:`varying vec3 tint; varying vec3 wp; uniform float time;
 void main(){wp=position;tint=color;vec3 p=position;p.y+=.022*sin(p.z*3.-time*2.+p.x*2.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec3 tint;varying vec3 wp;uniform float time;uniform float dusk;
 void main(){vec2 p=wp.xz;float line=sin(p.y*36.+sin(p.x*5.1+time)+sin(p.y*13.-time*3.)-time*2.);
 float shine=smoothstep(.92,1.,line)*smoothstep(.3,.95,sin(p.x*3.+p.y*1.1-time)*sin(p.y*7.+p.x+time));
 vec3 light=tint*(1.+.08*sin(p.y*6.-time+p.x*2.))+.57*shine;
 gl_FragColor=vec4(mix(light,light*vec3(.25,.35,.6),dusk),1.);
 #include <colorspace_fragment>
 }`,side:T.DoubleSide})
 for(let k=0;k<6;k++){
   const st=[],palette=[0xacf2d8,0x65c5b5,0x389f9f,0x248b98,0x389f9f,0x65c5b5,0xacf2d8]
   for(let i=-160;i<=145;i++){
    const z=i/4
    st.push([k,k+1].map(j=>[curve(z)+span(z)*(j-3)/3,-.3,z,palette[j]]))
   }
   strip(st,0x249dae,waterMat)
 }
 const paths=[]
 const path=(points,width)=>{
   let line=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
   const inPath=[],edges=[]
   for(let i=0;i<=64;i++){
     const p=line.getPointAt(i/64),t=line.getTangentAt(i/64)
     const w=width*(.92+.09*sin(i*.34)+.07*random())
     const side=(s,r,y)=>[p.x+s*t.z*r,y,p.z-s*t.x*r]
     paths.push([p.x,p.z,w])
     edges.push([side(-1,w+.24,.012),side(1,w+.24,.012)])
     inPath.push([side(-1,w,.024),side(1,w,.024)])
     for(let j=0;j<2;j++){
        const [x,y,z]=side(range(-1.2,1.2),w,.03)
        blob(land,pick([0xc9a764,0xefce86,0xfde2a3]),x,y,z,.04+random()*.16,.025,.09,random())
     }
   }
   strip(edges,0xc7ac63);strip(inPath,0xe5bf7d)
 }
 path([[2,23],[3,17],[1,10],[-.8,6],[0,2],[.15,-4],[-.5,-7.4]],1.34)
 path([[-9,3.3],[-6,3.2],[-3,2.3],[0,1.8],[4,.8],[7,1.4],[12,3.2],[21,5.8]],1.16)
 path([[-7,-7.5],[-6,-4.4],[-4.3,-1.35],[0,1],[4,-.7],[8.2,-4.5],[10,-8]],1.06)
 path([[-31,2.2],[-23,4.1],[-18.3,3.25],[-15.9,3.25]],1.12)
 // The southern road continues past the edge of tall and narrow views.
 strip([[[.66,.024,22.8],[3.34,.024,22.8]],[[.26,.024,28],[2.94,.024,28]],[[1,.024,34],[3.68,.024,34]]],0xe5bf7d)
 for(let i=0;i<440;i++){
   const z=range(-21,23),x=curve(z)+pick([-1,1])*(span(z)+range(-.18,.73)),r=range(.09,.75)
   blob(land,pick([0xb8ae86,0x858d7b,0xcbb88c,0x697d76]),x,height(x,z)-.08,z,r*1.4,r*.9,r,random()*3)
 }
 // Gently arched footbridge across the stream.
 for(let i=0;i<24;i++){
   const x=-16.2+i*.35,y=foot(x,3.25)
   cube(land,pick([log,wood,0xbf8151]),x,y,3.25,.33,.15,2.35,0,0,(x+12)*-.041)
   if(i%4===0||i===23)for(let d of [-1,1]){
    const z=3.25+d*1.08
    cone(land,bark,x,y-.32,z,1,.105,2.34)
    cone(land,sap,x,y+.86,z,1,.105,.09)
    if(i>0){const a=x-(i===23?3:4)*.35;rod(land,wood,[a,foot(a,3.25)+.63,z],[x,y+.63,z],.067)}
   }
 }
 function pine(x,z,h){
  if(z>15&&z<21&&x< -3&&x> -10.5)h*=.55
  const y=height(x,z),t=pick([0x407e56,0x286956,0x40795a,0x28725c,0x487e59])
  cone(land,bark,x,y+h*.28,z,.48,h*.054,h*.6,7)
  for(let k=0;k<3;k++)cone(land,hue.set(t).multiplyScalar(.8+k*.26).getHex(),x,y+h*(.41+k*.207),z,.025,h*(.272-.058*k),h*(.47-.04*k),8,0,k*1.3)
 }
 function grove(x,z,h){
    if(z>12&&x> -10&&x<0)h*=.59
    if(x===-8.7)h*=.76
    if(x===-17&&z===8)h*=.64
    const y=height(x,z),a=pick([[0x789e43,0xabc44b,0x597e3a],[0x61963c,0x8cb347,0x487e40],[0x4e964d,0x89bc4b,0x387947],[0xd0842f,0xeda939,0xab612e]])
    rod(land,bark,[x,y,z],[x+.24,y+h*.72,z],h*.06,7,.5)
    for(let i=0;i<5;i++){
      const f=i*2.4,s=i===4?0:h*.22,X=x+s*cos(f),Z=z+s*sin(f),Y=y+h*(i===4?.87:range(.54,.71))
      rod(land,wood,[x+.12,y+h*.31,z],[X,Y,Z],h*.033,6,.6)
      blob(land,a[i===4?1:i%3?0:2],X,Y,Z,h*.57,h*.52,h*.55,f)
      blob(land,a[i===4?1:0],X+h*.15,Y+.12*h,Z-.07*h,h*.34,h*.31,h*.3,f)
    }
 }
 for(let i=0;i<250;i++){
   const x=range(-37,37),z=range(-36,-13.9)
   if(abs(x-curve(z))>span(z)+.5)pine(x,z,range(3.4,9))
 }
 for(let i=0;i<160;i++){
   const x=range(18.5,35)*pick([-1,1]),z=range(-15,24)
   if(abs(x-curve(z))>span(z)+.8&&abs(z-3)>2.3)pine(x,z,range(3.5,8))
 }
 for(let i=0;i<85;i++){
    const x=range(-28,28),z=range(16.2,29)
    if(abs(x)>4&&abs(x-curve(z))>span(z)+.5)pine(x,z,range(4,8))
 }
 ;[[-17,-5,6],[-19,-2,5],[-6,-11,6],[4.7,-10.7,6.6],[6.8,-12.4,5.5],[14,-8,6.3],[15.7,-5.6,6.8],[16.1,1.0,5.7],[-8.7,-1.5,4.0],[-17,8,5],[-16.1,13,5.4],[-9.2,12.8,4.5],[-6.5,15,5.6],[6.6,14.6,5.2],[12.4,12,5.8],[16.5,10.3,6]].forEach(p=>grove(...p))
 for(let i=0;i<240;i++){
    const x=range(-23,22),z=range(-15,19)
    if(abs(x-curve(z))<span(z)+.5||((x>-9&&x<15)&&z>-11.5&&z<12)||abs(z-3.4)<1.45)continue
    const h=range(.35,1.65)
    blob(land,pick([0x407a45,0x95b641,0x517e37,0x87aa4f,0x72964f]),x,height(x,z)+h*.23,z,h*1.6,h,h*1.34,x)
 }
 for(let i=0;i<4600;i++){
   const x=range(-23,22),z=range(-16,19)
   if(abs(x-curve(z))<span(z)+.6||paths.some(([a,b,w],j)=>j%3===0&&(a-x)**2+(b-z)**2<(w+.2)**2)||x*x+(z-1.3)**2<11||x>9&&x<15&&z>1&&z<7)continue
   const y=height(x,z),size=range(.1,.29),c=pick([0x75a13a,0x9dba47,0x668d38,0xb2c756,0xe6d374])
   for(let j=-1;j<=1;j++)cone(land,c,x+j*.064,y+size*.42,z,.01,.053,size,4,0,x,-.5*j)
   if(random()<.153){
    const petal=pick([0xffe779,0xfffaf0,0xffefd1,0xed8337,0xc993ec])
    blob(land,petal,x,y+size,z,.15,.11,.15,x)
    blob(land,petal,x+.18,y+size*.7,z+.14,.09)
   }
 }
 // Circular thatch, split timber, painted doorposts and reeds.
 const flames=[],smoke=[],litPlaces=[],lanterns=[]
 function lamp(g,x,y,z){
   lanterns.push(g.localToWorld(new T.Vector3(x,y,z)))
   cone(g,0x6e492d,x,y+.21,z,.5,.23,.14,6)
   cone(g,0xffca62,x,y,z,1,.153,.34,7,0,0,0,true)
   cone(g,bark,x,y-.19,z,1,.16,.065,8)
 }
 function hut(x,z,r,rot,tint,thatch,kind){
   const g=group(land,x,height(x,z),z,rot)
   const high=2.12*r/2.44
   cone(g,0xa18a69,0,.14,0,.96,r+.11,.42,14)
   cone(g,0xf0c38a,0,high/2+.17,0,.93,r,high,14)
   for(let i=0;i<14;i++){
    const f=i*TAU/14,a=sin(f),b=cos(f)
    cone(g,bark,a*r*.966,high/2,b*r*.966,.91,.112,high+.5,7)
    if(i===2||i===12){
      const win=group(g,a*r*.985,high*.59,b*r*.985,f)
      cube(win,wood,0,0,0,.93,.92,.13)
      cube(win,0xffce69,0,0,.08,.68,.65,.04,0,0,0,true)
      cube(win,bark,0,0,.14,.056,.76,.05)
      cube(win,bark,0,0,.14,.76,.056,.05)
      cube(win,bark,0,-.43,.08,1.1,.1,.3)
    }
   }
   cube(g,0x462d23,0,.94,r*.975,1.28,1.88,.14)
   for(let s of [-1,1])cube(g,log,.7*s,.95,r+.03,.17,2.1,.22)
   for(let i=0;i<3;i++)cube(g,0xad7342,.14+i*.18,.87,r+.09,.165,1.72,.09)
   cube(g,tint,0,1.87,r+.1,1.71,.29,.23)
   for(let i=-2;i<=2;i++)cube(g,cream,i*.28,1.87,r+.222,.105,.105,.04,0,0,.78)
   for(let i=0;i<2;i++)cube(g,pick([0xb8a888,0xc2966b]),0,.19-i*.11,r+.25+i*.31,1.74,.17,.5)
   const rr=r*1.24
   cone(g,bark,0,high+.035,0,.98,rr,.22,18)
   for(let i=0;i<5;i++){
     const R=rr*(1-i*.174),H=high+rr*(.111+i*.136)
     cone(g,hue.set(thatch).multiplyScalar(.86+i*.082).getHex(),0,H,0,max(.04,(R-rr*.245)/R),R,rr*.232,18,0,i*.082)
     for(let j=0;j<34-i*5;j++){
      const f=TAU*(j+random()*.26)/(34-i*5)
      const a=sin(f),b=cos(f)
      rod(g,hue.set(thatch).multiplyScalar(range(.68,1.25)).getHex(),[a*R,H-.121*rr,b*R],[a*(R-rr*.211),H+rr*.085,b*(R-rr*.211)],range(.035,.082),4,.42)
     }
   }
   const crown=high+rr*.78
   cone(g,tint,0,crown-.5,0,.55,rr*.43,.23,16)
   cone(g,bark,0,crown-.1,0,.66,.22,.72)
   rod(g,wood,[0,crown,0],[0,crown+1.12,0],.065)
   for(let j=0;j<6;j++)cube(g,tint,.1+j*.166,crown+.8+.095*sin(j),.03*j,.186,.53-j*.047,.05)
   for(let a of [-1,1])lamp(g,a*1.02,high*.74,r*.96)
   if(kind==='kitchen'){
    cube(g,0x84705a,1.33,crown-.87,-.55,.6,2.13,.61)
    cube(g,0x6d5844,1.33,crown+.15,-.55,.8,.19,.79)
    smoke.push([x+1.27,crown+.27,z-.4])
   }
   if(kind==='lab'){
    // Ceramic power columns, copper conductors and a suspended signal stone.
    for(let a of [-1,1]){
     const X=a*1.94
     cone(g,bark,X,1.6,2.4,.82,.18,3.3)
     for(let i=0;i<4;i++)cone(g,i===2?0x8dffed:0xc68648,X,1.12+i*.36,2.4,1,.25,.19,10,0,0,0,i===2)
     cone(g,blue,X,3.16,2.4,.26,.32,.42,8)
     blob(g,0x89fff3,X,3.51,2.4,.32,.6,.32,0,'gem',true)
    }
    ring(g,0xf9c076,0,high+.98,r*.96,.65,.065)
    blob(g,0x58ffe9,0,high+.98,r*.96,.48,.91,.45,0,'gem',true)
   }
   const pos=new T.Vector3(0,1,r+1);g.localToWorld(pos)
   litPlaces.push([pos.x,1.42,pos.z])
 }
 hut(-.3,-10.2,2.88,.07,red,0xd79d42,'kitchen')
 hut(9.85,-8.1,2.56,-.33,blue,0xa78048,'lab')
 hut(16.45,-12.1,2.16,-.37,red,0xdaa348,'home')
 hut(-5.6,-14.1,2.1,.36,blue,0xc89044,'home')
 hut(-19,-10.2,2.42,.55,red,0xe2ac58,'home')
 hut(20,1.5,2.45,-.71,0xb8492b,0xb88842,'home')
 // Water mill, wheel and timber axle
 const mill=group(land,-7.6,0,-8.65,.16)
 cube(mill,0x8a7554,0,.21,0,4.7,.52,4.43)
 for(let i=0;i<13;i++)cube(mill,pick([wood,log,0xb57340]),i*.31-1.86,1.59,0,.305,2.59,3.6)
 for(let a of [-1,1]){
   for(let b of [-1,1])cone(mill,bark,a*1.9,1.54,b*1.82,1,.15,3.04,7)
   for(let i=0;i<5;i++)cube(mill,i%2?0xca934a:0xd39b51,a*(.29+i*.51),4.24-i*.36,0,.85,.35,4.94,0,0,-a*.615)
   rod(mill,bark,[0,4.68,2.58],[a*2.75,2.63,2.58],.12)
   rod(mill,bark,[0,4.65,2.43],[a*2.7,2.63,2.43],.16)
   cube(mill,log,0,3.45,a*1.8,2.71,1.28,.08)
   cube(mill,bark,0,3.42,a*1.85,.23,2,.2)
 }
 cube(mill,bark,0,4.63,0,.24,.24,5.44)
 cube(mill,bark,0,2.72,2,4.8,.21,.2)
 cube(mill,deep,.32,1.2,1.87,1.46,2.15,.16)
 for(let i=0;i<6;i++)cube(mill,blue,.04+i*.177,1.18,2,.16,2.05,.12)
 for(let i=-1;i<2;i++)cube(mill,0x804624,0,.4+i*.12,2.13-i*.23,2.51,.21,.6)
 lamp(mill,1.38,1.93,2.1)
 const axle=group(land,-11.43,1.57,-6.42,.76),wheel=dynamic(scene,-11.43,1.57,-6.42,.76)
 rod(axle,bark,[0,0,-1.1],[0,0,1.06],.24)
 for(const z of [-.47,.47]){
   ring(wheel,0x824328,0,0,z,1.82,.126)
   ring(wheel,log,0,0,z,1.51,.07)
   for(let i=0;i<12;i++){
    const f=i*TAU/12
    cube(wheel,wood,.9*cos(f),.9*sin(f),z,1.73,.18,.17,0,0,f)
    cube(wheel,0xcc8c45,1.82*cos(f),1.82*sin(f),0,.43,.13,1.2,0,0,f)
    blob(wheel,sap,1.8*cos(f),1.8*sin(f),z+.13,.1)
   }
 }
 cone(wheel,log,0,0,.87,1,.35,.48,12,PI/2)
 // Orchard and terraced vegetables.
 const beds=group(land,12.25,0,3.82,-.13),crops=dynamic(scene,12.25,0,3.82,-.13)
 const channels=dynamic(scene,12.25,0,3.82,-.13)
 const ripples=dynamic(scene,12.25,0,3.82,-.13)
 for(let i=0;i<5;i++){
   const z=-2.52+i*1.27
   cube(channels,0x509da1,0,.318,z,5.55,.024,1.06)
   for(let j=0;j<5;j++)cube(ripples,0x97e2d1,-2+j,.339,z+.08*sin(i*2+j),.33,.012,.047,0,0,0,true)
 }
 for(let i=0;i<5;i++){
   const z=-2.52+i*1.27
   cube(beds,0x97542f,0,.135,z,5.6,.32,1.16)
   for(let s of [-1,1])cube(beds,log,0,.29,z+s*.59,5.8,.18,.083)
   for(let j=0;j<14;j++)for(let k=0;k<2;k++){
    const X=-2.48+j*.38+random()*.12,Z=z-.31+.52*k
    if(i<3){
     for(let a=-1;a<=1;a++){
       const h=range(.51,.94)
       cone(crops,0xc4a13b,X+a*.094,.26+h/2,Z,.5,.038,h,4,0,0,-a*.17)
       blob(crops,pick([0xf8bd39,0xffcf4b,0xe59624,0xffdf67]),X+a*.14,h+.25,Z,.176,.4,.17,a,'gem')
     }
    }else{
     blob(beds,0x528038,X,.42,Z,.44,.31,.41,random())
     blob(beds,i===4?pick([0xed8b23,0xfaa33e]):0x86b340,X,.57,Z,.38,.29,.38,random())
    }
   }
 }
 function fence(g,x,z,x2,z2,n){
   for(let i=0;i<=n;i++){
    const a=x+(x2-x)*i/n,b=z+(z2-z)*i/n
    cone(g,wood,a,.46,b,.89,.113,range(.91,1.14),7)
    cone(g,sap,a,.88,b,1,.119,.113,7)
   }
   for(let y of [.35,.71])rod(g,log,[x,y,z],[x2,y,z2],.076)
 }
 fence(beds,-2.95,-3.2,2.9,-3.2,5);fence(beds,2.9,-3.2,2.9,3.14,5);fence(beds,-2.95,3.2,2.9,3.2,5)
 fence(land,-9.1,5.3,-9.9,9.4,3);fence(land,-9.9,9.4,-4.4,9.85,4);fence(land,-3.8,9.7,-3.62,8,1)
 function crate(x,z,w,type){
   const g=group(land,x,0,z,range(-.23,.23))
   cube(g,bark,0,.34,0,w,.57,w)
   for(let a of [-1,1])for(let y of [.23,.48,.68]){
     cube(g,log,0,y,a*w*.5,w+.05,.148,.08)
     cube(g,log,a*w*.5,y,0,.072,.148,w)
   }
   for(let i=0;i<10;i++)blob(g,pick(type===1?[0xe2a336,0xe57719,0xea9a26]:[0x8aab33,0x71982c]),range(-.38,.38)*w,range(.69,.84),range(-.38,.38)*w,.32,.275,.31,i)
 }
 crate(1.9,-6.42,1,1);crate(2.96,-6.76,.85,0);crate(8.66,5.2,.83,1)
 function woodpile(x,z){
  for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
   const X=x+i*.19+j*.36,Y=.23+i*.33
   rod(land,bark,[X,Y,z-.82],[X,Y,z+.84],.192,8)
   rod(land,sap,[X,Y,z+.85],[X,Y,z+.88],.16,8)
  }
 }
 woodpile(-6.23,-6);woodpile(11.98,-5.26)
 function table(x,z){
   for(let i=0;i<4;i++)cube(land,log,x,.76,z-.46+i*.32,2.82,.15,.3)
   for(let a of [-1,1])for(let b of [-1,1])cube(land,bark,x+a*1.14,.39,z+b*.41,.15,.78,.13)
   for(let i=0;i<3;i++){
    cone(land,0xcc7439,x-.84+i*.75,.97,z,1.49,.143,.24)
    cone(land,cream,x-.84+i*.75,1.106,z,1,.2,.02)
   }
 }
 table(-3.03,-6.27)
 const meals=dynamic(scene,-3.03,0,-6.27)
 for(let i=0;i<3;i++){
   cone(meals,0x338275,i*.75-.83,.96,.39,1.38,.15,.22)
   cone(meals,0xffc661,i*.75-.83,1.08,.39,1,.19,.024)
 }
 const compute=dynamic(scene,9,0,-5.75)
 for(let i=0;i<9;i++){
   const a=i*TAU/9
   blob(compute,0x90ffff,cos(a)*1.87,2.4+.52*sin(a*3),sin(a)*.93,.114,.23,.114,0,'gem',true)
 }
 cone(land,deep,-.26,.56,-5.54,1.15,.45,.64,11)
 cone(land,0xf7bd5a,-.26,.895,-5.54,1,.48,.03,11)
 smoke.push([-.26,.83,-5.54])
 // The hearth and village assembly seats form the common centre of the paths.
 const hall=group(land,0,0,1.12)
 cone(hall,0xc49e60,0,.026,0,1,3.36,.061,34)
 cone(hall,0xeaca8c,0,.061,0,1,3.16,.035,34)
 cone(hall,0x665247,0,.12,0,1,1.03,.11,18)
 for(let i=0;i<16;i++){
   const a=i*TAU/16
   blob(hall,pick([0x938873,0x756b62,0xb1a386]),sin(a),.28,cos(a),.47,.42,.48,a)
   if(i%2===1)rod(hall,wood,[sin(a)*.68,.2,cos(a)*.68],[0,.93,0],.132)
 }
 for(let i=0;i<6;i++){
   let a=(i+.5)*TAU/6
   if(i===2||i===3)continue
   const g=group(hall,2.72*sin(a),0,2.72*cos(a),a)
   for(let s of [-1,1])cube(g,bark,s*.71,.29,0,.2,.46,.4)
   cube(g,wood,0,.54,0,1.99,.21,.49)
   cube(g,sap,0,.648,0,1.9,.032,.4)
 }
 for(let i=0;i<9;i++){
   const f=i*2.4,g=dynamic(scene,.413*sin(f),.36,1.12+.41*cos(f))
   cone(g,i%2?0xffb418:0xff6820,0,.46,0,0,.24,.98,6,.21,f,-.17,true)
   flames.push(g)
 }
 function banner(x,z,H,x2,z2,H2,n){
   for(const [X,Z,Y] of [[x,z,H],[x2,z2,H2]]){
    cone(land,wood,X,Y/2,Z,.74,.087,Y,6)
    lamp(land,X,Y+.08,Z)
   }
   let last=[x,H,z]
   for(let i=1;i<=n;i++){
    const f=i/n,X=x+(x2-x)*f,Z=z+(z2-z)*f,Y=H+(H2-H)*f-sin(PI*f)*.61
    rod(land,bark,last,[X,Y,Z],.024,5)
    const C=[0xdd5428,0xf5b82f,0x258b84,0xfde6b4][i%4]
    const t=group(land,(X+last[0])*.5,(Y+last[1])*.5,(Z+last[2])*.5,-atan2(z2-z,x2-x))
    for(let k=0;k<5;k++)cube(t,C,0,-.08-k*.103,0,.49-k*.098,.112,.041,.13)
    last=[X,Y,Z]
   }
 }
 banner(-3.6,-1.04,3.09,3.97,-1.33,3.29,11)
 banner(7.5,6.62,2.88,12.1,8.56,2.65,7)
 for(const [x,z] of [[-8.7,2],[-8.6,4.6],[4,6.2],[5.58,-6.1],[7.11,1.93],[-4.15,5.2]]){
  cone(land,wood,x,1.02,z,.82,.105,2.04);lamp(land,x,2.17,z)
 }
 const light=new T.PointLight(0xff9131,4,7.4)
 light.position.set(0,1.76,1);scene.add(light)
 for(const pos of litPlaces){const lamp=new T.PointLight(0xffab43,2.9,6);lamp.position.set(...pos);scene.add(lamp)}
 // Local path grid. Static obstacles block a direct line as well as a path search.
 const trees=[[-8.7,-1.5,.5],[14,-8,.59],[15.7,-5.6,.6],[16.1,1,.55],[-17,8,.45],[-9.2,12.8,.48],[12.4,12,.52]]
 function allowed(x,z){
   if(x< -18.82||x>16||z< -11.8||z>13.7)return false
   if(abs(x-curve(z))<span(z)+.68&&abs(z-3.25)>.84)return false
   if(x>9.26&&x<15.4&&z>.45&&z<7.33)return false
   if(x> -10.25&&x< -5.04&&z< -5.79)return false
   if(x> -4.74&&x< -1.45&&z< -5.48&&z> -7.3)return false
   if(x> -10&&x< -4.25&&abs(z-9.62)<.43)return false
   for(let [a,b,r] of blockers)if((x-a)**2+(z-b)**2<r*r)return false
   return true
 }
 const blockers=[[-.3,-10.2,3.34],[9.85,-8.1,3.11],[-11.43,-6.42,2.16],[-.26,-5.54,.75],[0,1.12,1.2],[1.99,-6.4,.88],...trees]
 for(let i of [0,1,4,5])for(let s of [-.61,0,.61]){
  const f=(i+.5)*TAU/6;blockers.push([2.72*sin(f)+s*cos(f),1.12+2.72*cos(f)-s*sin(f),.46])
 }
 const density=2.5,cols=89,rows=65, at=(x,z)=>Math.round((x+19)*density)+Math.round((z+12)*density)*cols
 const nodes=Array.from({length:cols*rows},(_,i)=>{
   const x=i%cols/density-19,z=Math.floor(i/cols)/density-12
   return allowed(x,z)?[x,z]:null
 })
 const near=(x,z)=>{
   x=cut(x,-18.7,15.8);z=cut(z,-11.7,13.4)
   const a=at(x,z)
   if(nodes[a])return a
   let best=Infinity,res=-1
   nodes.forEach((v,i)=>{if(!v)return;let d=(x-v[0])**2+(z-v[1])**2;if(d<best){best=d;res=i}})
   return res
 }
 const neighbors=nodes.map((p,i)=>p?[1,-1,cols,-cols,cols+1,cols-1,-cols+1,-cols-1].map(d=>i+d).filter(j=>nodes[j]&&abs(nodes[j][0]-p[0])<.5&&allowed((nodes[j][0]+p[0])/2,(nodes[j][1]+p[1])/2)):[])
 function route(x,z,u,v){
   let start=near(x,z),goal=near(u,v)
   const back=new Int16Array(nodes.length).fill(-1),queue=[start]
   back[start]=start
   for(let i=0;i<queue.length&&back[goal]<0;i++){
      const a=queue[i]
      for(const j of neighbors[a])if(back[j]<0){back[j]=a;queue.push(j)}
   }
   if(back[goal]<0)return []
   const raw=[nodes[goal]]
   for(let a=goal;back[a]!==start&&a!==start;){a=back[a];raw.push(nodes[a])}
   const out=[]
   let a=x,b=z
   while(raw.length){
     let selected=raw.length-1
     for(let i=0;i<raw.length;i++){
       const [ex,ez]=raw[i],n=Math.ceil(hypot(ex-a,ez-b)*6)
       let safe=true
       for(let k=1;k<n;k++)if(!allowed(a+(ex-a)*k/n,b+(ez-b)*k/n)){safe=false;break}
       if(safe){selected=i;break}
     }
     ;[a,b]=raw[selected];out.push([a,b]);raw.length=selected
   }
   return out
 }
 // Soft contact shadows stay beneath feet even when standing still.
 const texture=document.createElement('canvas');texture.width=texture.height=64
 const ctx=texture.getContext('2d'),rad=ctx.createRadialGradient(32,32,2,32,32,31)
 rad.addColorStop(0,'rgba(40,24,13,.52)');rad.addColorStop(.5,'rgba(35,22,10,.26)');rad.addColorStop(1,'rgba(35,23,10,0)')
 ctx.fillStyle=rad;ctx.fillRect(0,0,64,64)
 const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(texture),transparent:true,depthWrite:false})
 const plane=new T.PlaneGeometry(1,1)
 function shadow(g,w,d){const m=new T.Mesh(plane,shade);m.rotation.x=-PI/2;m.position.y=.08;m.scale.set(w,d,1);g.add(m)}
 const spawn=[[.2,5.5],[7.68,3.75],[-6.03,-.02],[5.57,-2.98],[-1.83,-.41],[-4.81,4.87],[3.88,2.5]]
 const routines=[
 [],[[7.68,3.75],[8.22,4.66],[6.2,1.77],[8.1,3.84]],
 [[-6.03,-.02],[-6.43,-3.8],[-7.54,2.45],[-5,2.4]],
 [[5.57,-2.98],[7.71,-4.04],[5.44,-.46],[4.64,-3]],
 [[-1.83,-.41],[-2.25,.17],[.73,-2.36],[-1.26,-.52]],
 [[-4.81,4.87],[-4.52,7.21],[-2.9,5.08]],
 [[3.88,2.5],[5.53,4.51],[4.76,1.12]]]
 const actors=people.map(({type,hue:color},i)=>{
    const robot=type==='机器人',g=group(scene,...[spawn[i][0],0,spawn[i][1]]),b=dynamic(g),head=dynamic(b,0,1.47,0),legs=[],arms=[]
    const skin=i===1?0xc78554:i===4?0xe1ad81:0xeab07b,grey=0x2b4046,ceramic=i===2?0xffe2a2:0xf0f2da
    for(let sign of [-1,1]){
       let leg=dynamic(g,.177*sign,.57,0),arm=dynamic(b,.4*sign,1.09,0)
       legs.push(leg);arms.push(arm)
       cone(leg,robot?grey:0x3a4443,0,-.211,0,.86,.119,.432,7)
       blob(leg,robot?ceramic:0x543022,0,-.441,.043,.29,.25,.409,0,'egg')
       blob(arm,robot?ceramic:color,0,-.155,0,.283,.53,.29,0,'egg')
       blob(arm,robot?grey:skin,0,-.42,.046,.219,.23,.24,0,'egg')
    }
    if(robot){
      blob(b,ceramic,0,.879,0,.793,.858,.56,0,'egg')
      cube(b,color,0,.96,.266,.47,.26,.11)
      cube(b,0xb2fff5,0,.96,.33,.2,.076,.021,0,0,0,true)
      blob(head,ceramic,0,.12,0,1.07,.92,.94,0,'egg')
      blob(head,grey,0,.11,.248,.98,.64,.6,0,'egg')
      for(const a of [-1,1]){
        blob(head,0x6cfff6,.17*a,.11,.517,.096,.197,.084,0,'egg',true)
        blob(head,color,.505*a,.097,.02,.203,.399,.364,0,'egg')
      }
      rod(head,grey,[.24,.46,0],[.35,.793,0],.036)
      blob(head,0xffc043,.35,.8,0,.169,.17,.16,0,'egg',true)
      ring(head,color,0,.11,.36,.366,.037)
    }else{
      cone(b,color,0,.868,0,.76,.379,.701,10)
      cone(b,bark,0,.698,0,.96,.366,.075,10)
      cone(b,i===0?0xffad36:cream,0,1.14,0,.83,.38,.139,10)
      blob(head,skin,0,.054,0,.886,.9,.845,0,'egg')
      const hair=i===4?0xf3e0b3:i===5?0x885030:0x452f25
      blob(head,hair,0,.29,-.067,.99,.679,.97,.09,'egg')
      for(let s of [-1,1]){
       blob(head,deep,.165*s,.038,.387,.07,.115,.073,0,'egg')
       blob(head,skin,.412*s,-.012,-.032,.18,.211,.167)
       blob(head,hair,.332*s,.189,.199,.21,.31,.265)
      }
      if(i===1||i===0){
       cone(head,0xefba5c,0,.424,0,.95,.712,.072,16)
       cone(head,0xe9a743,0,.584,0,.52,.451,.32,14)
       cone(head,i===0?blue:red,0,.504,0,.92,.436,.086,14)
      }else blob(head,hair,0,.533,-.173,.4)
      cube(b,0x945133,0,.87,-.36,.517,.53,.24)
      cube(b,sap,0,.945,-.486,.536,.085,.066)
    }
    g.rotation.y=i===0?PI-.37:(i%2?-1:1)*.71
    g.scale.setScalar(i===0?1.11:1)
    shadow(g,1.87,1.33)
    return {i,g,b,head,legs,arms,x:spawn[i][0],z:spawn[i][1],path:[],wait:6+i*1.5,way:0,pace:0}
 })
 const animals=[]
 function animal(kind,x,z,rot,scale=1){
   const g=group(scene,x,0,z,rot),b=dynamic(g),legs=[],fleece=0xfff5d9
   if(kind==='羊'){
    for(let i=0;i<6;i++)blob(b,i%2?fleece:0xffeabc,sin(i*2)*.19,.662+cos(i*1.6)*.092,cos(i*2)*.34,.77,.757,.819,i)
    blob(b,0x534036,0,.762,.667,.618,.62,.633)
    blob(b,fleece,0,1.02,.588,.656,.361,.68)
    for(let s of [-1,1]){
     blob(b,0x594444,.34*s,.841,.679,.29,.171,.143)
     blob(b,cream,.119*s,.81,.932,.064,.069,.045)
     for(let d of [-1,1]){
       const limb=dynamic(g,.25*s,.42,.35*d)
       cone(limb,0x483128,0,-.18,0,1,.082,.395,6);legs.push(limb)
     }
    }
   }else{
    blob(b,fleece,0,.281,0,.65,.48,.923)
    blob(b,kind==='鸭'?0x295d4a:cream,0,.572,.29,.423)
    blob(b,0xf6a126,0,.493,.55,.24,.12,.31)
    if(kind==='鸡')blob(b,0xcd3921,0,.814,.233,.12,.241,.32)
    for(let s of [-1,1])blob(b,deep,.168*s,.615,.366,.059)
   }
   shadow(g,1.32,1.89);g.scale.setScalar(scale);animals.push({g,b,legs,kind,x,z,phase:random()*6,home:[x,z],angle:rot})
 }
 animal('羊',-7.5,7.32,.47,1.18);animal('羊',-5.6,7,-.93,.94)
 animal('鸡',-2.9,-4.07,.43,.86);animal('鸡',-2.22,-3.26,1.26,.75);animal('鸡',2.5,-4.9,.22,.87)
 for(let i=0;i<5;i++)animal('鸭',0,i<3?6.3+i*.95:-4+i*.86,.25,.92)
 // Wind-borne ash and chimney puffs
 const puffs=[]
 for(let a of smoke)for(let i=0;i<7;i++){
   const p=new T.Mesh(new T.DodecahedronGeometry(.59,0),new T.MeshBasicMaterial({color:0xfff7da,transparent:true,opacity:.19,depthWrite:false}))
   puffs.push({p,a,i});scene.add(p)
 }
 const sparks=dynamic(scene)
 for(let i=0;i<85;i++)blob(sparks,0xffe489,range(-16,16),range(.29,2.2),range(-11,12),.067,.067,.067,i,'gem',true)
 const target=dynamic(scene)
 ring(target,0xfffbdf,0,.15,0,.447,.039,PI/2,0,true)
 // Two shared materials let tiny oil lamps cast pools of light without a point light per post.
 const glowMap=document.createElement('canvas');glowMap.width=glowMap.height=64
 const gc=glowMap.getContext('2d'),gr=gc.createRadialGradient(32,32,0,32,32,32)
 gr.addColorStop(0,'#fff1a8');gr.addColorStop(.18,'#ffb73c9a');gr.addColorStop(.49,'#ff892644');gr.addColorStop(1,'#ff842200')
 gc.fillStyle=gr;gc.fillRect(0,0,64,64)
 const spriteTex=new T.CanvasTexture(glowMap)
 const glowOpts={map:spriteTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}
 const aura=new T.SpriteMaterial(glowOpts),spill=new T.MeshBasicMaterial(glowOpts)
 const lamps=group(scene)
 for(const x of [-13.4,-10.6]){
    const y=foot(x,3.25)+1.09
    lanterns.push(new T.Vector3(x,y,2.17))
    cone(land,0xffcb79,x,y,2.17,1,.127,.34,6,0,0,0,true)
    cone(land,bark,x,y+.22,2.17,.48,.195,.12,6)
 }
 for(const p of lanterns){
   const halo=new T.Sprite(aura);halo.scale.set(1.96,1.96,1);halo.position.copy(p);lamps.add(halo)
   const pool=new T.Mesh(plane,spill);pool.rotation.x=-PI/2;pool.scale.set(5.7,5.7,1)
   pool.position.set(p.x,.06,p.z);lamps.add(pool)
 }
 seal()
 renderer.shadowMap.needsUpdate=true
 let t=0,ratio=1,zoom=1,level=1,cx=0,cz=.3,follow=false,open=false,night=0,period=0
 let focus=null,onArrival=null,lastSlot=-1,order=null,lastMeet=false,me=actors[0],viewW=42
 const keys=new Set()
 const towards=(a,v)=>{a.path=route(a.x,a.z,...v)}
 const controls={
  actors,animals,keys, get moving(){return !!onArrival},
  get together(){return !!order&&me.path.length===0&&(!order.partner||actors[order.partner].path.length===0)&&
    hypot(me.x-order.walkTo[0],me.z-order.walkTo[1])<.79&&(!order.partner||hypot(actors[order.partner].x-order.walkTo[0],actors[order.partner].z-order.walkTo[1])<2.68)},
  get zoom(){return level},
  get follow(){return follow},
  get cameraWidth(){return viewW/zoom},
  reset(){
    controls.bind(null);controls.overview()
    actors.forEach((a,i)=>{[a.x,a.z]=spawn[i];a.wait=6+i*1.5;a.path=[];a.way=0})
  },
  stop(){onArrival=null;me.path=[];keys.clear()},
  go(x,z,fn=null){onArrival=fn;towards(me,[x,z]);if(!me.path.length)onArrival=null},
  focus(v,active){focus=v;open=active;keys.clear()},
  zoomBy(f){level=cut(level*f,.77,2.28);follow=level>1.06},
  overview(){level=1;follow=false},
  followMe(){level=1.68;follow=true},
  position(x,z,y=0){
    vec.set(x,y,z).project(camera)
    return [(vec.x+1)*canvas.clientWidth*.5,(1-vec.y)*canvas.clientHeight*.5]
  },
  point(x,y){
    const rc=new T.Raycaster()
    rc.setFromCamera({x:x/canvas.clientWidth*2-1,y:1-y/canvas.clientHeight*2},camera)
    const hit=rc.ray.intersectPlane(new T.Plane(up,0),new T.Vector3())
    return hit?[hit.x,hit.z]:null
  },
  bind(j){
    onArrival=null;me.path=[];keys.clear()
    if(order?.partner){actors[order.partner].path=[];actors[order.partner].wait=3}
    order=null
    if(!j)return
    const [x,z]=site(j.key).xy
    const walkTo=[...nodes[near(x,z)]]
    order={...j,walkTo}
    towards(me,walkTo)
    if(j.partner){
      const [a,b]=walkTo
      const offsets=j.key==='walk'?[[0,1.2]]:j.key==='field'?[[0,1.4],[0,-1.4]]:[[j.key==='kitchen'?1.5:-1.35,.3],[1.36,.4],[0,1.38],[0,-1.38]]
      const spot=offsets.map(([i,k])=>nodes[near(a+i,b+k)]).find(([u,v])=>hypot(a-u,b-v)>1&&hypot(a-u,b-v)<2.05)||walkTo
      towards(actors[j.partner],spot)
    }
  },
  resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    renderer.setPixelRatio(min(devicePixelRatio,1.75,2350/w));renderer.setSize(w,h,false)
    ratio=w/h;viewW=cut(23.4*ratio,min(26,max(17.8,ratio*47)),48)
  },
  draw(dt,s,hearing){
   t+=dt
   if(period!==s.slot){period=s.slot}
   if(lastSlot!==s.slot){
    lastSlot=s.slot
    crops.scale.y=s.used.includes('field')?.32:1
   }
   night+=(Number(s.slot===2)-night)*(1-Math.exp(-dt*2.3))
   lamps.visible=night>.04;aura.opacity=.65*night;spill.opacity=.36*night
   sun.intensity=2.03-night*1.66
   sun.color.set(s.slot===1?0xfff6df:0xffecd0).lerp(duskSun,night)
   hemi.intensity=1.78-night*.62
   hemi.color.set(0xf6f8ed).lerp(duskHemi,night);hemi.groundColor.set(0xb0ac97).lerp(duskBase,night)
   fill.intensity=.51-night*.32
   scene.fog.density=.002+night*.0012
   waterMat.uniforms.time.value=t;waterMat.uniforms.dusk.value=night
   const irrigated=s.phase==='done'&&s.proposal!=='song'
   channels.visible=ripples.visible=irrigated
   channels.scale.x=ripples.scale.x=s.proposal==='both'?.5:1
   ripples.position.x=12.25+.22*sin(t*2.4)
   meals.visible=s.used.includes('kitchen')
   compute.visible=s.used.includes('lab')||(s.phase==='done'&&s.proposal!=='water')||order?.key==='lab'&&controls.together
   compute.rotation.y=t;compute.position.y=.2*sin(t*2)
   wheel.rotation.z-=dt*(s.used.includes('mill')||irrigated?.88:.42)
   crops.scale.y+=((s.used.includes('field')?.26:1)-crops.scale.y)*min(1,dt*2)
   for(let i=0;i<flames.length;i++)flames[i].scale.y=.82+.41*sin(t*6.8+i)
   light.intensity=4+night*12+sin(t*11)
   sparks.visible=night>.35;sparks.position.set(.42*cos(t),.28*sin(t),.79*sin(t*.71))
   puffs.forEach(({p,a,i})=>{
    const f=(t*.22+i/7)%1
    p.position.set(a[0]+f*f*1.73,a[1]+f*3.26,a[2]+sin(i+t)*f*.4)
    p.scale.setScalar(.14+f*.75)
    p.material.opacity=(1-f)*.28
   })
   if(hearing!==lastMeet){
     lastMeet=hearing
     if(!order)for(let i=1;i<actors.length;i++){
       const f=(i-.5)*TAU/6
       towards(actors[i],hearing?[1.85*sin(f),1.12+1.85*cos(f)]:spawn[i]);actors[i].wait=3+i
     }
   }
   const dx=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))
   const dz=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'))
   if((dx||dz)&&!open&&!order){
     const velocity=dt*5.55/hypot(dx,dz)
     onArrival=null;me.path=[]
     if(allowed(me.x+dx*velocity,me.z))me.x+=dx*velocity
     if(allowed(me.x,me.z+dz*velocity))me.z+=dz*velocity
   }
   // Once the pair meet, they pace along two parallel lanes on the bridge.
   if(order?.key==='walk'&&s.job?.elapsed>0&&controls.together){
     const f=s.job.elapsed/s.job.seconds
     order.walkTo[0]=-5.4-10.4*f
     me.x=order.walkTo[0]
     actors[order.partner].x=me.x+min(1,f*5)*1.55
     me.z=2.8;actors[order.partner].z=3.78
   }
   for(const a of actors){
    const partner=order?.partner===a.i
    if(a.i&&!partner&&!hearing&&!open&&a.path.length===0){
      a.wait-=dt
      if(a.wait<=0){
       a.way=(a.way+1)%routines[a.i].length
       towards(a,s.slot===2&&a.i===2?[-7.95,3.16]:routines[a.i][a.way]);a.wait=5+random()*6
      }
    }
    let stepping=false,angle=a.g.rotation.y
    if(a.path.length){
     let [X,Z]=a.path[0]
     const gap=hypot(X-a.x,Z-a.z),stride=dt*(a.i?(partner||hearing?5.4:1.22):6.23)
     if(gap<stride+.014){a.x=X;a.z=Z;a.path.shift()}
     else{angle=atan2(X-a.x,Z-a.z);a.x+=sin(angle)*stride;a.z+=cos(angle)*stride}
     stepping=true
    }else if(!a.i&&(dx||dz)&&!open&&!order){
      angle=atan2(dx,dz);stepping=true
    }else if(order?.key==='walk'&&(!a.i||partner)&&controls.together){angle=-PI/2;stepping=true}
    else if(a.i&&hearing)angle=atan2(-a.x,1.12-a.z)
    else if(order&&(!a.i||partner))angle=order.key==='field'?PI/2:order.key==='goat'?-.52:['walk','feast'].includes(order.key)?(a.i?1.5:-1.5):PI
    else if(a.i&&hypot(me.x-a.x,me.z-a.z)<3.4)angle=atan2(me.x-a.x,me.z-a.z)
    const turn=angle-a.g.rotation.y
    a.g.rotation.y+=atan2(sin(turn),cos(turn))*min(1,dt*11)
    a.g.position.set(a.x,foot(a.x,a.z)+.02,a.z)
    if(stepping)a.pace+=dt*(a.i&&!partner?7.5:12)
    const swing=stepping?sin(a.pace)*.61:0,work=order&&(!a.i||partner)&&controls.together
    a.b.position.y=.022*sin(2.4*t+a.i)+(stepping?.059*abs(sin(a.pace)):.01)
    a.head.rotation.y=.136*sin(t*.95+a.i*2.7)
    a.b.rotation.x=work&&order.key!=='walk'?.2+.16*sin(t*5.8):0
    for(let i=0;i<2;i++){
     a.legs[i].rotation.x=swing*(i?1:-1)
     a.arms[i].rotation.x=work&&order.key!=='walk'?-1.11+.32*cos(t*5.8+i):swing*(i?-1:1)-.105
    }
   }
   if(!me.path.length&&onArrival){
      const f=onArrival;onArrival=null;f()
   }
   target.visible=!!me.path.length
   if(target.visible){
     const [u,v]=me.path.at(-1);target.position.set(u,foot(u,v)+.045,v)
   }
   for(const a of animals){
    const f=t*.51+a.phase,[u,v]=a.home
    if(a.kind==='鸭'){
      a.z=v+1.17*sin(f*.52);a.x=curve(a.z)+.96*cos(f*.52)
      a.g.position.set(a.x,-.27+.045*sin(f*4),a.z);a.g.rotation.y=-f*.52+.3
    }else{
      const fed=s.used.includes('goat')&&a.kind==='羊'
      const x=u+.81*cos(f*.79)+(fed?(u< -7?.74:-.65):0),z=v+.61*sin(f)+(fed?-.56:0)
      a.x=x;a.z=z;a.g.position.set(x,.045,z);a.g.rotation.y=atan2(-.62*sin(f*.79),.61*cos(f))
      a.b.rotation.x=.12+.16*sin(f*2)
      a.legs.forEach((l,i)=>l.rotation.x=(i%3===0?1:-1)*.23*sin(t*5))
    }
   }
   const ease=1-Math.exp(-dt*4.5),small=canvas.clientWidth<740
   let aim=focus||(follow||order?[me.x,me.z]:[0,0])
   const zGoal=open&&focus?(small?1.78:max(1.35,level)):order?max(order.key==='walk'?1.74:1.44,level):level
   zoom+=(zGoal-zoom)*ease
   cx+=(aim[0]+(open&&focus&&!small?viewW/zoom*.154:0)-cx)*ease
   const mobileShift=open&&focus&&small?viewW/zoom/ratio*.58:0
   cz+=(aim[1]+mobileShift-cz)*ease
   const w=viewW*.5/zoom,h=w/ratio
   camera.left=-w;camera.right=w;camera.top=h;camera.bottom=-h
   camera.position.set(cx,37.5,cz+47.5);camera.lookAt(cx,0,cz);camera.updateProjectionMatrix();camera.updateMatrixWorld()
   renderer.render(scene,camera)
  }
 }
 const duskSun=new T.Color(0xef956c),duskHemi=new T.Color(0x819ce3),duskBase=new T.Color(0x8173a4)
 controls.resize()
 return controls
}
