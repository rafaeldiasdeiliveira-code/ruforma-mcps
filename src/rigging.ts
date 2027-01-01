// The app owns undo, scene validation, skin fitting and model permissions.
const presets=["humanoid","quadruped","rigid","flexible"];
export const rigGuidance="When making a character, animal, robot, or other articulated model, finish the model with a working rig by default unless asked for a static asset. Call get_scene to check names and existing bones. If tool_guidance advertises auto_rig, call rig_model with only that model's mesh names. Use humanoid for bipeds, quadruped for four legs facing -Y, rigid for separate mechanical parts, flexible for a six-bone chain. For wings, extra limbs or unusual anatomy use build op rig with custom bones instead. Verify the result with get_scene. Never rig scenery or replace existing rigs and animations. ";
export const rigTool={
  name:"rig_model", title:"Rig an editor model",
  description:"Fit one shared skeleton to specified meshes in RuForma 1.0.41+. Works with in-editor and imported models. Get exact names first. Use separate parts for robots or disconnected islands in a joined mesh (up to 80 pieces). Flexible follows the longest axis. Use build op rig for custom anatomy.",
  inputSchema:{type:"object",required:["targets","preset"],additionalProperties:false,properties:{
    targets:{type:"array",minItems:1,maxItems:500,items:{type:"string",minLength:1},description:"Exact mesh names for one model, excluding other objects."},
    preset:{type:"string",enum:presets},look:{type:"boolean",description:"Include a preview if the editor supports it."}
  }}
};
export function rigSteps(args:any) {
  if(!presets.includes(args?.preset))throw Error("Select humanoid, quadruped, rigid or flexible");
  const targets=args.targets;
  if(!Array.isArray(targets)||!targets.length||targets.length>500||!targets.every(n=>typeof n==="string"&&n.trim()&&n.length<=256)||new Set(targets).size!==targets.length)throw Error("Provide 1–500 distinct mesh names from get_scene");
  return [{op:"auto_rig",preset:args.preset,targets}];
}
