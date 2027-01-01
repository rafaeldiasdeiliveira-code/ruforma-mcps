// One model proposal from the connected assistant, translated to ordinary native steps.
export const guidance = "For a short model request, infer proportions, construction, colors and surface finishes yourself. No reference or longer prompt needed. Read get_scene, respect existing work, then use design_model for custom bodies, rounded panels and mirrored details, or build for sculpting and rigging. Work from silhouette through functional seams and small accents. Ground the model and verify contacts, symmetry, proportions and budget with check_model and look_around. Correct visible problems in the same request. Never retry a crashed VM. Inspect last_build before switching to native steps. Preview is optional on mobile.\n";
export const pythonTip = "When get_scene advertises import ruforma as rf, put that exact import first for lightweight geometry-only Python (no bpy). Use rf.box(name,size,at,color), rf.sphere(name,radius,at,color), rf.cylinder(name,radius,height,at,color), rf.ring(name,count,radius,z,size,color), rf.mesh(name,vertices,faces,color) or rf.step(op,**fields). On VM startup failure switch to design_model or build. ";
const finishes:Record<string,number[]> = {
  paint:[.27,.25,0], steel:[.88,.31,0], brass:[.86,.24,0], rubber:[0,.86,0],
  ceramic:[0,.2,0], satin:[.08,.45,0], light:[0,.3,1.8], matte:[0,.74,0]
};
const triple={type:"array",items:{type:"number"},minItems:3,maxItems:3};
export const designTool = {
  name:"design_model", title:"Shape a model",
  description:"Infer parts yourself from a short subject. Native editable closed meshes in one build. Z up. Use varied custom profiles for silhouette, panels and trim. Up to 96 expanded parts and 19,800 triangles per call. Use inspect tools after building.",
  inputSchema:{type:"object",required:["subject","parts"],properties:{
    subject:{type:"string",maxLength:60},look:{type:"boolean"},
    parts:{type:"array",minItems:1,maxItems:96,items:{type:"object",required:["name","at","size"],properties:{
      name:{type:"string"},at:{...triple,description:"Center XYZ"},size:{...triple,description:"Full XYZ dimensions before rotation"},
      rotation:{...triple,description:"XYZ degrees"},color:{type:"string",description:"#rrggbb"},
      finish:{type:"string",enum:Object.keys(finishes)},
      form:{type:"string",enum:["body","panel","oval","rod"],description:"Default body. Optional profile replaces default shape."},
      profile:{type:"array",minItems:2,maxItems:20,items:triple,description:"Increasing [local Z from -0.5 to 0.5, width fraction, depth fraction]. Positive widths. Rotate X -90 for a longitudinal hull."},
      mirrorX:{type:"boolean",description:"Also reflect across world X=0."},
      count:{type:"integer",minimum:1,maximum:24},stride:triple
    }}}
  }}
};
const profiles:Record<string,number[][]>={
  body:[[-.5,.52,.48],[-.44,.81,.75],[-.24,1,1],[.16,.95,.96],[.41,.74,.7],[.5,.38,.34]],
  panel:[[-.5,.94,.94],[-.43,1,1],[.43,1,1],[.5,.94,.94]],
  oval:Array.from({length:11},(_,i)=>{const t=(i-5)*.29;return [Math.sin(t)/2,Math.cos(t),Math.cos(t)]}),
  rod:[[-.5,.94,.94],[-.47,1,1],[.47,1,1],[.5,.94,.94]]
};
function vec(a:any):number[]{
  if(!Array.isArray(a)||a.length!==3||!a.every(x=>Number.isFinite(x)&&Math.abs(x)<=10000)) throw Error("Expected three finite coordinates");
  return a;
}
export function design(args:any){
  if(typeof args?.subject!=="string"||!args.subject.trim()||args.subject.length>60||!Array.isArray(args.parts)||!args.parts.length||args.parts.length>96) throw Error("Supply a subject and 1–96 parts");
  const steps=[];
  let tris=0;
  for(const p of args.parts){
    const form=p.form??"body", finish=p.finish??"satin", color=p.color??({brass:"#be944d",rubber:"#272933",steel:"#89939e",light:"#fff1d0"} as Record<string,string>)[finish]??"#bbc3cb";
    if(typeof p.name!=="string"||!p.name.trim()||p.name.length>60||!Object.hasOwn(profiles,form)||!Object.hasOwn(finishes,finish)||typeof color!=="string"||!/^#[\da-f]{6}$/i.test(color)) throw Error("Check part name, form, finish and hex color");
    const [metallic,roughness,glow]=finishes[finish],size=vec(p.size),at=vec(p.at),rotation=vec(p.rotation??[0,0,0]);
    const count=p.count??1, stride=vec(p.stride??[0,0,0]);
    if(Math.min(...size)<.001||!Number.isInteger(count)||count<1||count>24||(count>1&&!stride.some(Boolean)))throw Error("Use positive dimensions and a nonzero stride for copies");
    const rings=p.profile??profiles[form], n=16;
    if(!Array.isArray(rings)||rings.length<2||rings.length>20)throw Error("Use 2–20 rings");
    const vertices:number[][]=[],faces:number[][]=[];
    let last=-1;
    for(const ring of rings){
      const [z,w,d]=vec(ring);
      if(z<=last||Math.abs(z)>.5||Math.min(w,d)<=0||Math.max(w,d)>2)throw Error("Use rising Z in [-0.5,0.5] and positive width and depth up to 2");
      last=z;
      const start=vertices.length;
      const curve=(x:number)=>Math.sign(x)*Math.abs(Math.abs(x)<1e-8?0:x)**(form==="panel"?.23:form==="body"?.7:1);
      for(let j=0;j<n;j++){
        const a=j*2*Math.PI/n;
        vertices.push([curve(Math.cos(a))*w*size[0]/2,curve(Math.sin(a))*d*size[1]/2,z*size[2]].map(x=>+x.toPrecision(7)));
        const k=start+j,l=start+(j+1)%n;
        if(start)faces.push([k-n,l-n,l,k]);
      }
    }
    const cap=Array.from({length:n},(_,j)=>j);
    faces.push([...cap].reverse(),cap.map(j=>vertices.length-n+j));
    for(let i=0;i<count;i++){
      const pos=vec(at.map((x,j)=>x+stride[j]*i));
      for(const sign of p.mirrorX&&pos[0]!==0?[1,-1]:[1]){
        tris+=2*vertices.length-4;
        if(tris>19800||steps.length>=96)throw Error("Reduce copies or profile rings for this batch");
        steps.push({op:"mesh",name:p.name+(count>1?" "+(i+1):"")+(sign<0?" mirrored":""),position:[sign*pos[0],pos[1],pos[2]],
          rotation:[rotation[0],sign*rotation[1],sign*rotation[2]],vertices,faces,color,metallic,roughness,glow,smooth:true});
      }
    }
  }
  return steps;
}
