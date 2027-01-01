import assert from "node:assert/strict";
import {rigSteps} from "./src/rigging.ts";
for (const preset of ["humanoid","quadruped","rigid","flexible"]) {
 const targets=["Shell","Motor"];
 assert.deepEqual(rigSteps({preset,targets}),[{op:"auto_rig",preset,targets}]);
}
for(const targets of [[],[null],[" ","a"],["a","a"],["a",17]])assert.throws(()=>rigSteps({preset:"rigid",targets}));
assert.throws(()=>rigSteps({preset:"bad",targets:["leg"]}));
