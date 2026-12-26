import {route} from '../src/path.js'
import {buildings,cars} from '../src/scene.js'
import assert from 'node:assert/strict'
const obs=[...buildings,...cars.map(([x,z])=>[x,z,1.85,4]),[-7.7,-1,7,.28],[7.7,-1,7,.28]]
const blocked=(x,z)=>obs.some(([a,b,w,d])=>Math.abs(x-a)<w/2+.27&&Math.abs(z-b)<d/2+.27)
let start={x:0,z:5}
for(let [x,z] of [[6,-8],[16,-19],[-10,-23],[4,5],[-3,9]]){
let path=route(start,{x,z},blocked)
assert(path.length)
for(let next of path){for(let j=0;j<=10;j++)assert(!blocked(start.x+(next.x-start.x)*j/10,start.z+(next.z-start.z)*j/10));start=next}
assert(Math.hypot(start.x-x,start.z-z)<2.8);console.log('Reachable',x,z,path.length)}
