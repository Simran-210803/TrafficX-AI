// Browser-only recruiter sandbox. No real credentials, backend requests or database data.
// All records are synthetic examples; any new detections stay inside this tab.
const TYPES = ["red_light","no_helmet","triple_riding","wrong_side","stop_line","overspeeding","no_plate"];
const severity = ["critical","medium","high","critical","medium","high","low"];
const copy = (x) => structuredClone(x);
const hex = async (data) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", data)), b => b.toString(16).padStart(2,"0")).join("");
const hashText = (text) => hex(new TextEncoder().encode(text));
const grouped = (rows, key) => Object.entries(rows.reduce((a,r) => { const k=key(r); a[k]=(a[k]||0)+1; return a; }, Object.create(null))).map(([key,count])=>({key,count})).sort((a,b)=>b.count-a.count);
const stamp = () => new Date().toISOString();

export function createDemoSandbox({ publish = () => {} } = {}) {
  const now = Date.now();
  const cameras = ["SG Highway Junction","CG Road Signal","Ashram Road","SP Ring Road","Iscon Cross Road","Satellite Road"].map((name,i)=>({
    _id: "demo-camera-"+i, cameraId: "CAM-00"+(i+1), name, status:"online",
    location:{city:"Ahmedabad",lat:23.03+(i-2)*.012,lng:72.55+((i%3)-1)*.025},
    congestionLevel:["medium","high","low","severe","medium","low"][i],
    vehicleCountToday: 100+i*53, violationCountToday: 0
  }));
  const records = Array.from({length:24},(_,i)=>{
    const camera=cameras[i%6], type=TYPES[i%TYPES.length];
    return {_id:"demo-"+(i+1),violationCode:"SAMPLE-"+String(i+1).padStart(3,"0"),type,severity:severity[i%TYPES.length],
      status:i%5===0?"verified":i%7===0?"rejected":"pending_review",camera:copy(camera),cameraLabel:camera.name,
      confidence:.78+(i%10)*.02,vehicle:{vehicleType:i%2?"motorcycle":"car",plateNumber:"DEMO-"+(i%5+1)},
      occurredAt:new Date(now-(i+1)*23*60000).toISOString(), evidence:{},
      explanation:{summary:"Illustrative sample violation, not a real enforcement record.",steps:[{t:0,label:"Sample detection",detail:"Synthetic example to demonstrate the review workflow."}]}
    };
  });
  const challans = [];
  function draft(v) {
    if(challans.some(c=>c.violation===v._id)) return;
    challans.unshift({_id:"demo-challan-"+v._id,violation:v._id,challanNo:"SAMPLE-"+v.violationCode,type:v.type,plateNumber:v.vehicle?.plateNumber,
      cameraLabel:v.cameraLabel,amount:500,currency:"INR",status:"draft",createdAt:stamp()});
  }
  records.filter(v=>v.status==="verified").forEach(draft);
  let nextId=25, chain=Promise.resolve();
  const hashRecord = (v,prev,seq)=>hashText(JSON.stringify([prev,seq,v._id,v.violationCode,v.type,v.confidence,v.vehicle,v.occurredAt,v.evidence?.imageHash||null,v.evidence?.clipHash||null]));
  async function seal(v) {
    const prev=records.filter(r=>r.integrity).sort((a,b)=>b.integrity.seq-a.integrity.seq)[0]?.integrity || {seq:0,hash:"0".repeat(64)};
    v.integrity={seq:prev.seq+1,prevHash:prev.hash,hash:await hashRecord(v,prev.hash,prev.seq+1)};
  }
  chain=(async()=>{for(const v of [...records].reverse()) await seal(v);})();
  const links = new Set();
  const media = new Map();
  function putMedia(blob) {
    // Browser-only media, bounded so a long demo cannot consume unlimited memory.
    if (media.size >= 40 || blob.size > 8*1024*1024) throw new Error("Demo media limit reached. Refresh to reset.");
    const url=URL.createObjectURL(blob);links.add(url);media.set(url,blob);return url;
  }
  function list(q={}) {
    return records.filter(v=>(!q.status||v.status===q.status)&&(!q.type||v.type===q.type)&&(!q.camera||v.camera.cameraId===q.camera)&&
      (!q.from||v.occurredAt.slice(0,10)>=q.from)&&(!q.to||v.occurredAt.slice(0,10)<=q.to)).sort((a,b)=>b.occurredAt.localeCompare(a.occurredAt));
  }
  function offenders(rows=records) {
    return grouped(rows.filter(v=>v.vehicle?.plateNumber&&v.status!=="rejected"),v=>v.vehicle.plateNumber).map(({key,count})=>{
      const vs=rows.filter(v=>v.vehicle?.plateNumber===key);const score=Math.min(100,count*13);
      return {plate:key,count,score,level:score>=75?"habitual":score>=50?"high":score>=25?"watch":"low",vehicleType:vs[0]?.vehicle?.vehicleType,types:[...new Set(vs.map(v=>v.type))],lastSeen:vs[0]?.occurredAt};
    });
  }
  async function check(v) {
    if(!v?.integrity) return {valid:false,reason:"No local seal"};
    const {seq,prevHash,hash}=v.integrity;
    if(await hashRecord(v,prevHash,seq)!==hash)return {valid:false,reason:"Local record hash mismatch"};
    for(const [urlKey,hashKey] of [["imageUrl","imageHash"],["clipUrl","clipHash"]]){
      if(v.evidence?.[hashKey]){
        const blob=media.get(v.evidence[urlKey]);
        if(!blob||await hex(await blob.arrayBuffer())!==v.evidence[hashKey])return {valid:false,reason:"Local media hash mismatch"};
      }
    }
    return {valid:true};
  }
  function fail(config,message,status=403){throw Object.assign(new Error(message),{config,response:{status,data:{error:message},config}});}
  async function adapter(config) {
    // Every request is answered or rejected here; NEVER fall through to real HTTP.
    const url=new URL(config.url,"https://demo.invalid");
    const path=url.pathname, q={...Object.fromEntries(url.searchParams),...config.params};
    const method=(config.method||"get").toLowerCase();
    const body=typeof config.data==="string"?JSON.parse(config.data):config.data||{};
    const ok=(data)=>({data:copy(data),status:200,statusText:"OK",headers:{},config});
    await chain;
    const rows=list(q);
    if(method==="get"){
      if(path==="/cameras")return ok(cameras);
      if(path==="/violations")return ok({items:rows.slice(0,100),total:rows.length});
      if(path==="/dashboard/summary")return ok({activeViolations:records.filter(v=>v.status==="pending_review").length,liveCameras:cameras.length,totalCameras:cameras.length,congestionLevel:"Medium",criticalZones:cameras.filter(c=>["high","severe"].includes(c.congestionLevel)).length,detectionRate:Math.round(records.reduce((a,v)=>a+v.confidence,0)/records.length*100),vehiclesToday:cameras.reduce((a,c)=>a+c.vehicleCountToday,0)});
      if(path==="/dashboard/violation-trends")return ok(grouped(records,v=>v.occurredAt.slice(0,13)+":00").map(r=>({hour:r.key,count:r.count})).sort((a,b)=>a.hour.localeCompare(b.hour)));
      if(path==="/dashboard/violations-by-type")return ok(grouped(records,v=>v.type).map(r=>({type:r.key,count:r.count})));
      if(path==="/dashboard/heatmap")return ok(cameras.map(c=>({cameraId:c.cameraId,name:c.name,count:records.filter(v=>v.camera.cameraId===c.cameraId).length})));
      if(path==="/dashboard/patrol-forecast")return ok({daysObserved:1,recommendations:cameras.slice(0,4).map((c,i)=>({cameraId:c.cameraId,name:c.name,hour:(new Date().getHours()+i)%24,label:((new Date().getHours()+i)%24)+":00",expected:(1+i*.4).toFixed(1),topType:TYPES[i],level:c.congestionLevel,officers:i%2+1}))});
      if(path==="/offenders")return ok(offenders().slice(0,Number(q.limit)||8));
      if(path==="/integrity/status")return ok({total:records.length,headHash:[...records].sort((a,b)=>b.integrity.seq-a.integrity.seq)[0]?.integrity?.hash,demoEnabled:false});
      if(path==="/integrity/verify"){
        const start=performance.now();let prev="0".repeat(64),seq=0;
        for(const v of [...records].sort((a,b)=>a.integrity.seq-b.integrity.seq)){
          const r=await check(v);if(!r.valid||v.integrity.prevHash!==prev||v.integrity.seq!==++seq)return ok({ok:false,broken:{seq:v.integrity.seq,violationCode:v.violationCode,reason:r.reason||"Link mismatch"}});
          prev=v.integrity.hash;
        }
        return ok({ok:true,total:records.length,tookMs:Math.round(performance.now()-start)});
      }
      const verify=path.match(/^\/violations\/([^/]+)\/verify$/);
      if(verify)return ok(await check(records.find(v=>v._id===verify[1])));
      if(path==="/challans")return ok(challans.filter(c=>!q.status||c.status===q.status));
      if(path==="/reports/summary")return ok({total:rows.length,byStatus:grouped(rows,v=>v.status),byType:grouped(rows,v=>v.type),byCamera:grouped(rows,v=>v.cameraLabel),topOffenders:offenders(rows)});
      if(path==="/reports/heatmap-time"){
        const cells=Array.from({length:7},()=>Array(24).fill(0));for(const v of rows.filter(v=>v.status!=="rejected")){const d=new Date(v.occurredAt);cells[d.getDay()][d.getHours()]++;}
        return ok({cells,max:Math.max(...cells.flat())});
      }
    }
    const review=path.match(/^\/violations\/([^/]+)\/review$/);
    if(method==="patch"&&review){
      const v=records.find(r=>r._id===review[1]);if(!v||v.status!=="pending_review"||!["verified","rejected"].includes(body.status))fail(config,"Invalid demo review",400);
      v.status=body.status;if(v.status==="verified")draft(v);return ok(v);
    }
    const telemetry=path.match(/^\/cameras\/telemetry\/([^/]+)$/);
    if(method==="post"&&telemetry){
      const c=cameras.find(x=>x.cameraId===telemetry[1]);if(!c)fail(config,"Unknown demo camera",404);
      const n=Math.max(0,Number(body.vehiclesInFrame)||0);c.vehicleCountToday+=Math.max(0,Number(body.newVehicles)||0);c.congestionLevel=n>20?"severe":n>12?"high":n>5?"medium":"low";
      publish("camera:telemetry",{...copy(c),vehiclesInFrame:n,at:Date.now()});return ok({ok:true});
    }
    if(method==="post"&&path==="/evidence"){
      if(typeof body.image!=="string"||!body.image.startsWith("data:image/jpeg;base64,"))fail(config,"No JPEG evidence",400);
      const bytes=Uint8Array.from(atob(body.image.split(",")[1]),c=>c.charCodeAt(0));const blob=new Blob([bytes],{type:"image/jpeg"});
      return ok({imageUrl:putMedia(blob),imageHash:await hex(bytes)});
    }
    if(method==="post"&&path==="/evidence/clip"){
      if(!(body instanceof Blob))fail(config,"No local clip",400);
      return ok({clipUrl:putMedia(body),clipHash:await hex(await body.arrayBuffer())});
    }
    if(method==="post"&&path==="/violations"){
      const c=cameras.find(x=>x.cameraId===body.cameraId);if(!c||records.length>=100)fail(config,"Demo record limit reached or invalid camera",400);
      const v={_id:"demo-"+nextId,violationCode:"LOCAL-"+nextId++,camera:copy(c),cameraLabel:c.name,type:body.type,severity:severity[TYPES.indexOf(body.type)]||"medium",status:"pending_review",confidence:body.confidence,vehicle:body.vehicle,evidence:body.evidence||{},explanation:body.explanation,occurredAt:stamp()};
      // Serialize all local chain updates to avoid duplicate sequence numbers.
      const job=chain.then(async()=>{await seal(v);records.unshift(v);});chain=job.catch(()=>{});await job;publish("violation:new",copy(v));return ok(v);
    }
    fail(config,"This action is available only in secure login.");
  }
  return {adapter, csv(q){const esc=v=>'"'+String(v??"").replaceAll('"','""')+'"';return ["Sample ID,Type,Status,Camera,Date",...list(q).map(v=>[v.violationCode,v.type,v.status,v.cameraLabel,v.occurredAt].map(esc).join(","))].join("\n");}, dispose(){for(const url of links)URL.revokeObjectURL(url);links.clear();media.clear();}};
}
