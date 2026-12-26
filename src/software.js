import {Matrix4,Vector3,Frustum} from 'three'
// Perspective-correct triangle rasterizer for browsers without WebGL2.
export function software(canvas){
let ctx=canvas.getContext('2d'),w,h,im,depth,out,proj=new Matrix4(),mvp=new Matrix4(),cam,sky=[119,143,158],tex=new WeakMap(),grad,lights=[],actors=[]
const byte=x=>Math.max(0,Math.min(255,x|0)),pack=(r,g,b)=>0xff000000|(byte(b)<<16)|(byte(g)<<8)|byte(r)
function resize(W,H){let ratio=Math.min(1,690/W,460/H);w=canvas.width=Math.round(W*ratio);h=canvas.height=Math.round(H*ratio);im=ctx.createImageData(w,h);out=new Uint32Array(im.data.buffer);depth=new Float32Array(w*h);grad=new Uint32Array(w*h);for(let j=0;j<h;j++){let v=1-j/h;grad.fill(pack(99+v*25,124+v*27,139+v*30),j*w,(j+1)*w)}}
function texture(m){if(!m.map)return null;if(!tex.has(m.map)){let c=m.map.image;tex.set(m.map,{a:new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer),w:c.width,h:c.height,r:m.map.repeat.x})}return tex.get(m.map)}
function clip(a,b){let f=(.1-a[2])/(b[2]-a[2]);return a.map((v,i)=>v+(b[i]-v)*f)}
function tri(a,b,c,r,g,bl,t,ground){
let x0=a[0]/a[2]+w*.5,y0=a[1]/a[2]+h*.5,x1=b[0]/b[2]+w*.5,y1=b[1]/b[2]+h*.5,x2=c[0]/c[2]+w*.5,y2=c[1]/c[2]+h*.5
let ax=x1-x0,ay=y1-y0,bx=x2-x0,by=y2-y0,det=ax*by-ay*bx;if(det>=-.015)return
let minX=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),maxX=Math.min(w-1,Math.floor(Math.max(x0,x1,x2))),minY=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),maxY=Math.min(h-1,Math.floor(Math.max(y0,y1,y2)));if(minX>maxX||minY>maxY)return
let sa=1/a[2],sb=1/b[2],sc=1/c[2],ux=by/det,uy=-bx/det,vx=-ay/det,vy=ax/det
for(let y=minY;y<=maxY;y++){
let u=(minX-x0)*ux+(y-y0)*uy,v=(minX-x0)*vx+(y-y0)*vy
for(let x=minX,i=y*w+x;x<=maxX;x++,i++,u+=ux,v+=vx){
if(u<-.00001||v<-.00001||u+v>1.00001)continue
let A=(1-u-v)*sa,B=u*sb,C=v*sc,D=A+B+C;if(D<=depth[i])continue;depth[i]=D
let z=1/D,rr=r,gg=g,bb=bl
if(t){let tx=(((A*a[3]+B*b[3]+C*c[3])*z*t.w*t.r)|0)&(t.w-1),ty=((1-(A*a[4]+B*b[4]+C*c[4])*z*t.r)*t.h|0)&(t.h-1),col=t.a[ty*t.w+tx];rr*= (col&255)/255;gg*=(col>>8&255)/255;bb*=(col>>16&255)/255}
if(ground){let X=(A*a[5]+B*b[5]+C*c[5])*z,Z=(A*a[6]+B*b[6]+C*c[6])*z,shade=1;for(let j=0;j<2;j++){let p=actors[j];let dx=X-p.x,dz=Z-p.z;if(dx*dx+dz*dz<3)shade*=.5+.5*Math.min(1,dx*dx*2.2+dz*dz*1.1)}rr*=shade;gg*=shade;bb*=shade;for(let l of lights){let dx=X-l.x,dz=Z-l.z,dist=dx*dx+dz*dz;if(dist<22){let k=(1/(1+dist*.45)-.09)*.8;rr+=k*100;gg+=k*52;bb+=k*15}}}
let fog=1/(1+z*z*.00155);out[i]=pack(119+(rr-119)*fog,143+(gg-143)*fog,158+(bb-158)*fog)
}}}
let frustum=new Frustum(),cache,cacheDepth,stamp=""
function draw(o){if(!frustum.intersectsObject(o))return;
let geo=o.geometry,attr=geo.attributes,p=attr.position.array,n=attr.normal.array,uv=attr.uv.array,idx=geo.index?.array,len=idx?idx.length:p.length/3,m=o.material,t=texture(m),col=m.color.getHex(),r=col>>16,g=col>>8&255,b=col&255,world=o.matrixWorld.elements,screen=mvp.multiplyMatrices(proj,o.matrixWorld).elements,ground=t?.r===13
let verts=geo.userData.projected;if(!verts){verts=geo.userData.projected=Array.from({length:p.length/3},()=>new Float32Array(8))}
for(let j=0,i=0;j<p.length;j+=3,i++){
let v=verts[i],x=p[j],y=p[j+1],z=p[j+2],X=screen[0]*x+screen[4]*y+screen[8]*z+screen[12],Y=screen[1]*x+screen[5]*y+screen[9]*z+screen[13],D=screen[3]*x+screen[7]*y+screen[11]*z+screen[15];v[0]=X*w*.5;v[1]=-Y*h*.5;v[2]=D;v[3]=uv[i*2];v[4]=uv[i*2+1];v[5]=world[0]*x+world[4]*y+world[8]*z+world[12];v[6]=world[2]*x+world[6]*y+world[10]*z+world[14];v[7]=(D<.1?1:0)|(X<-D?2:0)|(X>D?4:0)|(Y<-D?8:0)|(Y>D?16:0)|(D>65?32:0)}
for(let j=0;j<len;j+=3){let i=idx?idx[j]:j,a=verts[i],q=verts[idx?idx[j+1]:j+1],c=verts[idx?idx[j+2]:j+2];if(a[7]&q[7]&c[7])continue
let ix=i*3,nx=n[ix],ny=n[ix+1],nz=n[ix+2],X=world[0]*nx+world[4]*ny+world[8]*nz,Y=world[1]*nx+world[5]*ny+world[9]*nz,Z=world[2]*nx+world[6]*ny+world[10]*nz,L=Math.sqrt(X*X+Y*Y+Z*Z)||1,k=m.isMeshBasicMaterial?1.25:.76+(.17*Y+.35*Math.max(0,-.5*X+.76*Y-.42*Z))/L,rr=r*k*.95,gg=g*k,bb=b*k*1.04
if((a[7]|q[7]|c[7])&1){let vs=[];for(let [v,u] of [[a,q],[q,c],[c,a]]){if(v[2]>=.1)vs.push(v);if((v[2]>=.1)!=(u[2]>=.1))vs.push(clip(v,u))}for(let i=2;i<vs.length;i++)tri(vs[0],vs[i-1],vs[i],rr,gg,bb,t,ground)}else tri(a,q,c,rr,gg,bb,t,ground)
}}
function render(scene,camera){scene.updateMatrixWorld();camera.updateMatrixWorld();proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(proj);depth.fill(0);out.set(grad);lights=[];actors=[];let effects=[];scene.traverseVisible(o=>{if(o.isPointLight)lights.push(o.position);if(o.userData.actor)actors.push(o.position);if(o.isSprite||o.isLineSegments)effects.push(o)});let city=scene.children.find(o=>o.userData.staticCity),key=w+":"+h+":"+proj.elements.join(",");
if(key===stamp){depth.set(cacheDepth);out.set(cache)}else{city.traverseVisible(o=>{if(o.isMesh)draw(o)});cacheDepth=depth.slice();cache=out.slice();stamp=key}
city.visible=false;scene.traverseVisible(o=>{if(o.isMesh)draw(o)});city.visible=true;ctx.putImageData(im,0,0)
for(let o of effects){let v=new Vector3().setFromMatrixPosition(o.matrixWorld).project(camera);if(o.isSprite&&v.z<1&&v.z>0){let x=(v.x+1)*w/2,y=(1-v.y)*h/2,sz=h*o.scale.x*(1-v.z)*2.5;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.23;ctx.drawImage(o.material.map.image,x-sz,y-sz,sz*2,sz*2);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}else if(o.isLineSegments){ctx.strokeStyle='#baddf02b';ctx.beginPath();let a=o.geometry.attributes.position.array;for(let j=0;j<a.length;j+=12){let x=(a[j]+15)/30*w,y=(17-a[j+1])/17*h;ctx.moveTo(x,y);ctx.lineTo(x+1.8,y-9)}ctx.stroke()}}}
return {shadowMap:{},setPixelRatio(){},setSize:resize,render}}
