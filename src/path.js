// Search the walkable ground with eight-way steps and reject diagonal corner cuts.
export function route(from,to,blocked){
const key=(x,z)=>(z+35)*51+x+25,seen=new Set(),queue=[{x:Math.round(from.x),z:Math.round(from.z)}]
for(let i=0;i<queue.length;i++){
let prev=queue[i]
if(Math.hypot(prev.x-to.x,prev.z-to.z)<1.65){let path=[];while(prev){path.unshift({x:prev.x,z:prev.z});prev=prev.prev}return path}
for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
let x=prev.x+dx,z=prev.z+dz,id=key(x,z)
if(x<-25||x>25||z<-35||z>20||seen.has(id)||blocked(x,z)||blocked(prev.x,z)||blocked(x,prev.z))continue
seen.add(id);queue.push({x,z,prev})}}
return []}
