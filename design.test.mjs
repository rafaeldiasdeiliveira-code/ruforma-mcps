import assert from "node:assert/strict";
import {design} from "./src/design.ts";
const make = (...parts)=>design({subject:"Solar rover",parts});
const hull={name:"Shell",at:[0,0,1],size:[3,5,1.2],profile:[[-.5,.8,.8],[0,1,1],[.5,.7,.8]]};
const wheel={name:"Wheel",form:"rod",finish:"rubber",at:[1.5,-1.6,.6],size:[1.2,1.2,.4],rotation:[0,90,0],mirrorX:true,count:2,stride:[0,3.2,0]};
const steps=make(hull,wheel);
assert.equal(steps.length,5);
assert.deepEqual(steps[4].position,[-1.5,1.6,.6]);
assert.deepEqual(steps[4].rotation,[0,-90,-0]);
assert.equal(steps[4].roughness,.86);
for(const {vertices:v,faces} of [...steps,...["body","oval","panel"].map(form=>make({...hull,form,profile:undefined})[0])]){
  const edges=new Set();
  let volume=0;
  for(const face of faces){
    face.forEach((x,i)=>{
      const y=face[(i+1)%face.length];
      assert(!edges.has(x+":"+y));
      edges.add(x+":"+y);
    });
    for(let i=1;i<face.length-1;i++){
      const [a,b,c]=[v[face[0]],v[face[i]],v[face[i+1]]];
      volume+=a.reduce((s,x,j)=>s+x*(b[(j+1)%3]*c[(j+2)%3]-b[(j+2)%3]*c[(j+1)%3]),0)/6;
    }
  }
  for(const e of edges)assert(edges.has(e.split(":").reverse().join(":")));
  assert(volume>0);
}
for(const patch of [{size:[1,0,1]},{profile:hull.profile.slice().reverse()},{at:[Infinity,0,0]},{finish:"constructor"},{count:10}])assert.throws(()=>make({...hull,...patch}));
assert.throws(()=>make(...Array(3).fill({...wheel,count:24,form:"oval"})));
