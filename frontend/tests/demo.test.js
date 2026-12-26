import test from "node:test";
import assert from "node:assert/strict";
import { createDemoSandbox } from "../src/api/demo.js";
const request=(s,method,url,data,params)=>s.adapter({method,url,data,params}).then(r=>r.data);

test("demo loads sample data and reviews only its own session", async()=>{
 const a=createDemoSandbox(), b=createDemoSandbox();
 const records=await request(a,"get","/violations");
 const pending=records.items.find(x=>x.status==="pending_review");
 assert.equal((await request(a,"get","/dashboard/summary")).totalCameras,6);
 await request(a,"patch",`/violations/${pending._id}/review`,JSON.stringify({status:"verified"}));
 assert.equal((await request(a,"get","/violations")).items.find(x=>x._id===pending._id).status,"verified");
 assert.equal((await request(b,"get","/violations")).items.find(x=>x._id===pending._id).status,"pending_review");
 assert.ok((await request(a,"get","/challans")).some(c=>c.violation===pending._id));
 assert.equal((await request(a,"get","/integrity/verify")).ok,true);
 a.dispose();b.dispose();
});
test("demo rejects private credentials, admin operations and relay", async()=>{
 const s=createDemoSandbox();
 for(const [m,p] of [["post","/auth/me/password"],["get","/auth/users"],["patch","/auth/users/demo"],["post","/auth/login"],["post","/streams"],["post","/integrity/demo/tamper"],["patch","/challans/demo/issue"],["get","/reports/summary.pdf"],["post","/alerts/test"]]){
   await assert.rejects(request(s,m,p, m==="get"?undefined:"{}"), e=>e.response?.status===403);
 }
 s.dispose();
});
test("local AI data and events are isolated; sample exports and hash verification work",async()=>{
 const events=[];const s=createDemoSandbox({publish:(n,d)=>events.push([n,d])});
 const img=await request(s,"post","/evidence",JSON.stringify({image:"data:image/jpeg;base64,AQID"}));
 assert.match(img.imageUrl,/^blob:/);assert.equal(img.imageHash.length,64);
 const v=await request(s,"post","/violations",JSON.stringify({cameraId:"CAM-001",type:"red_light",confidence:.91,vehicle:{vehicleType:"car",plateNumber:"DEMO-TEST"},evidence:img,explanation:{steps:[]}}));
 assert.equal((await request(s,"get",`/violations/${v._id}/verify`)).valid,true);
 assert.equal((await request(s,"get","/integrity/verify")).ok,true);
 assert.match(s.csv({}),/LOCAL-25/);
 await request(s,"post","/cameras/telemetry/CAM-001",JSON.stringify({vehiclesInFrame:14,newVehicles:1}));
 assert.deepEqual(events.map(e=>e[0]),["violation:new","camera:telemetry"]); s.dispose();
});
