(function(){
"use strict";
var DOCS=[
 {id:1,name:"Dr. Amirtham",spec:"Cardiologist",fee:800,exp:14,col:0xe5484d,skin:0xe0b48a,female:true,days:[1,2,3,4,5]},
 {id:2,name:"Dr. Sanjay Prakash",spec:"Dermatologist",fee:600,exp:9,col:0x8e4ec6,skin:0xc68e5f,days:[1,3,5,6]},
 {id:3,name:"Dr. Meera Nair",spec:"Pediatrician",fee:500,exp:11,col:0x0ea5e9,skin:0xf0c9a0,female:true,days:[1,2,3,4,5,6]},
 {id:4,name:"Dr. Imran Sheikh",spec:"Orthopedic Surgeon",fee:900,exp:17,col:0xf59e0b,skin:0xa8744a,days:[2,4,6]},
 {id:5,name:"Dr. Lakshmi Devi",spec:"General Physician",fee:400,exp:20,col:0x10b981,skin:0xd9a577,female:true,days:[0,1,2,3,4,5,6]},
 {id:6,name:"Dr. Saran Raj",spec:"Neurologist",fee:700,exp:10,col:0x2563eb,skin:0xc68e5f,days:[1,2,3,4,5]}
];
var TIMES=[];for(var h=9;h<17;h++){if(h===13)continue;TIMES.push(pad(h)+":00");TIMES.push(pad(h)+":30");}
function pad(n){return String(n).padStart(2,"0");}
function $(id){return document.getElementById(id);}
function esc(s){var d=document.createElement("div");d.textContent=s;return d.innerHTML;}
function iso(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());}
function t12(t){var p=t.split(":"),h=+p[0];return (h%12||12)+":"+p[1]+(h<12?" AM":" PM");}
function dLabel(s){var p=s.split("-");return new Date(+p[0],+p[1]-1,+p[2]).toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"});}
function hash(s){var h=0;for(var i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))>>>0;}return h;}

/* ---------- storage ---------- */
var KEY="curaslot_appts_v1",mem=[];
function load(){try{var r=localStorage.getItem(KEY);return r?JSON.parse(r):[];}catch(e){return mem;}}
function save(a){mem=a;try{localStorage.setItem(KEY,JSON.stringify(a));}catch(e){}}
var appts=load();

/* ---------- state ---------- */
var S={doc:null,date:null,time:null};
var days=[];for(var i=0;i<7;i++){var d=new Date();d.setDate(d.getDate()+i);days.push(iso(d));}

function docById(id){return DOCS.filter(function(d){return d.id===id;})[0];}
function dayOk(doc,s){var p=s.split("-");return doc.days.indexOf(new Date(+p[0],+p[1]-1,+p[2]).getDay())>-1;}
function taken(doc,date,time){
  if(appts.some(function(a){return a.docId===doc.id&&a.date===date&&a.time===time;}))return "yours";
  if(hash(doc.id+date+time)%5===0)return "full";
  return "";
}
function past(date,time){
  if(date!==iso(new Date()))return false;
  var p=time.split(":"),n=new Date();return (+p[0]*60+ +p[1])<=n.getHours()*60+n.getMinutes();
}

/* ---------- UI ---------- */
function toast(m){var t=$("toast");t.textContent=m;t.className="on";clearTimeout(toast.t);toast.t=setTimeout(function(){t.className="";},3200);}

function renderDocs(){
  $("docList").innerHTML=DOCS.map(function(d){
    var ini=d.name.replace("Dr. ","").split(" ").map(function(w){return w[0];}).join("");
    return '<button class="doc" data-id="'+d.id+'" aria-pressed="'+(S.doc&&S.doc.id===d.id)+'">'+
    '<span class="dot" style="background:#'+d.col.toString(16).padStart(6,"0")+'">'+ini+'</span>'+
    '<span><b>'+d.name+'</b><small>'+d.spec+' · '+d.exp+' yrs experience</small>'+(d.badge?'<small class="doctor-badge">'+d.badge+'</small>':"")+'</span><span class="fee">₹'+d.fee+'</span></button>';
  }).join("");
}
function renderDates(){
  if(!S.doc){$("dates").innerHTML="";return;}
  $("dates").innerHTML=days.map(function(s){
    var ok=dayOk(S.doc,s);
    return '<button class="chip" data-date="'+s+'" aria-pressed="'+(S.date===s)+'"'+(ok?"":" disabled")+'>'+dLabel(s)+'</button>';
  }).join("");
}
function renderSlots(){
  var box=$("slots"),hint=$("slotHint");
  if(!S.doc){box.innerHTML="";hint.textContent="Select a doctor to see open slots.";return;}
  if(!S.date){box.innerHTML="";hint.textContent=S.doc.name+" is available on the enabled days above. Pick one.";return;}
  box.innerHTML=TIMES.map(function(t){
    var off=!!taken(S.doc,S.date,t)||past(S.date,t);
    return '<button class="chip" data-time="'+t+'" aria-pressed="'+(S.time===t)+'"'+(off?" disabled":"")+'>'+t12(t)+'</button>';
  }).join("");
  hint.textContent="Struck-through times are already booked or have passed.";
}
function renderSum(){
  var ok=S.doc&&S.date&&S.time;
  $("sum").innerHTML=ok?"<b>"+S.doc.name+"</b> ("+S.doc.spec+")<br>"+dLabel(S.date)+" at "+t12(S.time)+" · Fee ₹"+S.doc.fee:"Choose a doctor, day and time to see your summary.";
  $("book").disabled=!ok;
}
function renderList(){
  $("cnt").textContent=appts.length;
  if(!appts.length){$("list").innerHTML='<div class="empty">No appointments yet. Pick a doctor on the stage to book your first one.</div>';return;}
  var sorted=appts.slice().sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1;});
  $("list").innerHTML=sorted.map(function(a){
    var d=docById(a.docId);
    return '<div class="appt"><div class="row"><span class="id">'+esc(a.id)+'</span><button class="btn sm" data-cancel="'+esc(a.id)+'">Cancel</button></div>'+
    '<b>'+esc(d.name)+'</b><span>'+esc(d.spec)+' · '+dLabel(a.date)+' at '+t12(a.time)+'</span>'+
    '<span>Patient: '+esc(a.name)+', '+esc(a.age||"–")+' yrs, '+esc(a.gender)+' · '+esc(a.phone)+'</span>'+
    (a.reason?'<span style="color:var(--mute)">Reason: '+esc(a.reason)+'</span>':"")+'</div>';
  }).join("");
}
function selectDoc(id){
  S.doc=docById(id);
  if(S.date&&!dayOk(S.doc,S.date))S.date=null;
  S.time=null;
  if(!S.date){for(var i=0;i<days.length;i++){if(dayOk(S.doc,days[i])){S.date=days[i];break;}}}
  renderDocs();renderDates();renderSlots();renderSum();focus3D();
}
function tab(which){
  var book=which==="book";
  $("bookView").hidden=!book;$("mineView").hidden=book;
  $("tabBook").setAttribute("aria-selected",book);$("tabMine").setAttribute("aria-selected",!book);
  if(!book)renderList();
}

$("docList").addEventListener("click",function(e){var b=e.target.closest("[data-id]");if(b)selectDoc(+b.dataset.id);});
$("dates").addEventListener("click",function(e){var b=e.target.closest("[data-date]");if(!b)return;S.date=b.dataset.date;S.time=null;renderDates();renderSlots();renderSum();});
$("slots").addEventListener("click",function(e){var b=e.target.closest("[data-time]");if(!b||b.disabled)return;S.time=b.dataset.time;renderSlots();renderSum();});
$("tabBook").onclick=function(){tab("book");};
$("tabMine").onclick=function(){tab("mine");};
$("list").addEventListener("click",function(e){
  var b=e.target.closest("[data-cancel]");if(!b)return;
  var id=b.dataset.cancel;
  appts=appts.filter(function(a){return a.id!==id;});save(appts);renderList();renderSlots();toast("Appointment "+id+" cancelled.");
});
$("prev").onclick=function(){step(-1);};
$("next").onclick=function(){step(1);};
function step(dir){var i=S.doc?DOCS.indexOf(S.doc):-1;i=(i+dir+DOCS.length)%DOCS.length;selectDoc(DOCS[i].id);}

function setErr(inp,err,msg){$(err).textContent=msg||"";$(inp).setAttribute("aria-invalid",msg?"true":"false");return !msg;}
$("book").onclick=function(){
  var name=$("pName").value.trim(),age=$("pAge").value.trim(),phone=$("pPhone").value.replace(/[\s-]/g,"");
  var a=setErr("pName","eName",name.length<2?"Enter the patient’s full name.":"");
  var b=setErr("pAge","eAge",age&&(+age<0||+age>120)?"Enter an age between 0 and 120.":"");
  var c=setErr("pPhone","ePhone",/^[6-9]\d{9}$/.test(phone)?"":"Enter a valid 10-digit mobile number.");
  if(!(a&&b&&c)){toast("Fix the highlighted fields to continue.");return;}
  if(taken(S.doc,S.date,S.time)){toast("That slot was just taken. Pick another time.");renderSlots();return;}
  var rec={id:"APT"+Math.random().toString(36).slice(2,7).toUpperCase(),docId:S.doc.id,date:S.date,time:S.time,
    name:name,age:age,phone:phone,gender:$("pGender").value,reason:$("pReason").value.trim()};
  appts.push(rec);save(appts);
  burst();
  toast("Booked! "+S.doc.name+", "+dLabel(S.date)+" at "+t12(S.time)+". ID "+rec.id);
  S.time=null;renderSlots();renderSum();$("cnt").textContent=appts.length;
  $("pReason").value="";
};

/* ---------- 3D ---------- */
var stage=$("stage"),R=4.2;
var renderer,scene,camera,ring=new THREE.Group(),figs=[],pickables=[],targetRot=0,bursts=[];
var ok3d=true;
try{
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
}catch(err){ok3d=false;}
if(ok3d){
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  stage.appendChild(renderer.domElement);
  scene=new THREE.Scene();
  camera=new THREE.PerspectiveCamera(42,1,0.1,100);
  camera.position.set(0,3.6,10.2);camera.lookAt(0,1.5,0);
  scene.add(new THREE.HemisphereLight(0xffffff,0x6b8a84,0.85));
  var sun=new THREE.DirectionalLight(0xffffff,0.8);sun.position.set(4,9,6);scene.add(sun);

  var floor=new THREE.Mesh(new THREE.CylinderGeometry(R+1.6,R+1.8,0.2,64),new THREE.MeshStandardMaterial({color:0x1f7a6d,roughness:.6,metalness:.1}));
  floor.position.y=-0.15;ring.add(floor);
  var rim=new THREE.Mesh(new THREE.TorusGeometry(R+1.7,0.05,8,96),new THREE.MeshBasicMaterial({color:0xf2b33d}));
  rim.rotation.x=Math.PI/2;rim.position.y=-0.03;ring.add(rim);
  scene.add(ring);

  DOCS.forEach(function(d,i){
    var a=i/DOCS.length*Math.PI*2,g=new THREE.Group();
    g.position.set(Math.sin(a)*R,0,Math.cos(a)*R);
    g.rotation.y=a;
    var ped=new THREE.Mesh(new THREE.CylinderGeometry(0.95,1.05,0.3,32),new THREE.MeshStandardMaterial({color:d.col,roughness:.4,emissive:d.col,emissiveIntensity:0}));
    ped.position.y=0.15;g.add(ped);
    var coat=new THREE.MeshStandardMaterial({color:0xf7fbfa,roughness:.7});
    var body=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.48,1.1,24),coat);body.position.y=1.08;g.add(body);
    var sh=new THREE.Mesh(new THREE.SphereGeometry(0.44,24,12,0,Math.PI*2,0,Math.PI/2),coat);sh.position.y=1.67;sh.scale.set(1,0.5,0.8);g.add(sh);
    var shirt=new THREE.Mesh(new THREE.BoxGeometry(0.24,0.72,0.035),new THREE.MeshStandardMaterial({color:d.female?d.col:0xd9f0ed,roughness:.6}));shirt.position.set(0,1.25,0.46);g.add(shirt);
    var tie=new THREE.Mesh(new THREE.ConeGeometry(0.065,0.34,4),new THREE.MeshStandardMaterial({color:d.col,roughness:.45}));tie.position.set(0,1.32,0.51);g.add(tie);
    var pants=new THREE.MeshStandardMaterial({color:0x344c55,roughness:.8});
    var shoes=new THREE.MeshStandardMaterial({color:0x263a3f,roughness:.55});
    [-1,1].forEach(function(s){
      var leg=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.16,0.48,12),pants);leg.position.set(s*0.19,0.48,0);g.add(leg);
      var shoe=new THREE.Mesh(new THREE.SphereGeometry(0.16,12,8),shoes);shoe.scale.set(1,0.55,1.35);shoe.position.set(s*0.19,0.39,0.1);g.add(shoe);
    });
    var head=new THREE.Mesh(new THREE.SphereGeometry(0.36,28,20),new THREE.MeshStandardMaterial({color:d.skin,roughness:.8}));head.position.y=2.12;g.add(head);
    var neck=new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.15,0.24,16),head.material);neck.position.y=1.82;g.add(neck);
    var hairMat=new THREE.MeshStandardMaterial({color:0x2a2018,roughness:.9});
    var hair=new THREE.Mesh(new THREE.SphereGeometry(0.38,24,14,0,Math.PI*2,0,Math.PI*0.5),hairMat);hair.position.y=2.17;hair.rotation.x=-0.25;g.add(hair);
    if(d.female){
      [-1,1].forEach(function(s){
        var lock=new THREE.Mesh(new THREE.SphereGeometry(0.13,14,10),hairMat);lock.scale.set(0.8,2.1,0.9);lock.position.set(s*0.29,1.98,0.015);g.add(lock);
        var tip=new THREE.Mesh(new THREE.SphereGeometry(0.12,14,10),hairMat);tip.scale.set(0.9,1.1,0.9);tip.position.set(s*0.29,1.74,0.015);g.add(tip);
      });
    }
    var eyeM=new THREE.MeshBasicMaterial({color:0x1b1b1b});
    [-0.13,0.13].forEach(function(x){var e=new THREE.Mesh(new THREE.SphereGeometry(0.04,10,8),eyeM);e.position.set(x,2.14,0.33);g.add(e);});
    var nose=new THREE.Mesh(new THREE.SphereGeometry(0.055,10,8),head.material);nose.scale.set(0.8,0.8,0.8);nose.position.set(0,2.04,0.35);g.add(nose);
    var smilePath=new THREE.CatmullRomCurve3([new THREE.Vector3(-0.1,1.99,0.335),new THREE.Vector3(0,1.96,0.35),new THREE.Vector3(0.1,1.99,0.335)]);
    var smile=new THREE.Mesh(new THREE.TubeGeometry(smilePath,8,0.012,6,false),new THREE.MeshBasicMaterial({color:0x75463b}));g.add(smile);
    var steth=new THREE.Mesh(new THREE.TorusGeometry(0.26,0.03,8,28,Math.PI),new THREE.MeshStandardMaterial({color:d.col}));
    steth.position.set(0,1.55,0.5);steth.rotation.z=Math.PI;g.add(steth);
    [-1,1].forEach(function(s){
      var arm=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.1,0.95,12),coat);arm.position.set(s*0.58,1.05,0);arm.rotation.z=s*0.14;g.add(arm);
      var hand=new THREE.Mesh(new THREE.SphereGeometry(0.11,12,10),head.material);hand.position.set(s*0.66,0.55,0);g.add(hand);
    });
    var cross=new THREE.Group(),cm=new THREE.MeshStandardMaterial({color:d.col,emissive:d.col,emissiveIntensity:.35});
    cross.add(new THREE.Mesh(new THREE.BoxGeometry(0.5,0.16,0.16),cm));cross.add(new THREE.Mesh(new THREE.BoxGeometry(0.16,0.5,0.16),cm));
    cross.position.y=3.05;g.add(cross);
    var sp=label(d.name.replace("Dr. ","Dr "),d.spec);sp.position.y=3.7;g.add(sp);
    g.traverse(function(o){if(o.isMesh){o.userData.docId=d.id;pickables.push(o);}});
    ring.add(g);
    figs.push({d:d,g:g,ped:ped,cross:cross,head:head,sp:sp,s:1});
  });
}
function label(t1,t2){
  var c=document.createElement("canvas");c.width=512;c.height=144;var x=c.getContext("2d");
  x.fillStyle="rgba(12,36,32,.88)";x.beginPath();
  if(x.roundRect){x.roundRect(6,6,500,132,28);}else{x.rect(6,6,500,132);}
  x.fill();x.fillStyle="#fff";x.textAlign="center";
  x.font="700 46px Figtree,Arial,sans-serif";x.fillText(t1,256,64);
  x.fillStyle="#9fe0d3";x.font="500 32px Figtree,Arial,sans-serif";x.fillText(t2,256,108);
  var tex=new THREE.CanvasTexture(c);
  var s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));
  s.scale.set(2.6,0.73,1);s.renderOrder=5;return s;
}
function focus3D(){
  var i=DOCS.indexOf(S.doc);if(i<0)return;
  var a=i/DOCS.length*Math.PI*2;
  var cur=ring.rotation.y,t=-a;
  while(t-cur>Math.PI)t-=Math.PI*2;while(t-cur<-Math.PI)t+=Math.PI*2;
  targetRot=t;
  $("hudName").textContent=S.doc.name;$("hudSpec").textContent=S.doc.spec+" · ₹"+S.doc.fee+" per visit";
}
function burst(){
  if(!ok3d||!S.doc)return;
  var f=figs[DOCS.indexOf(S.doc)],wp=new THREE.Vector3();f.cross.getWorldPosition(wp);
  for(var i=0;i<46;i++){
    var m=new THREE.Mesh(new THREE.SphereGeometry(0.07,8,6),new THREE.MeshBasicMaterial({color:i%2?0xf2b33d:S.doc.col,transparent:true}));
    m.position.copy(wp);
    var th=Math.random()*Math.PI*2,u=Math.random()*2-1,r=Math.sqrt(1-u*u),v=1.5+Math.random()*2.5;
    bursts.push({m:m,v:new THREE.Vector3(r*Math.cos(th)*v,Math.abs(u)*v+1,r*Math.sin(th)*v),life:1});
    scene.add(m);
  }
}
function resize(){
  if(!ok3d)return;var w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  camera.position.z=w/h<0.9?15:(w/h<1.3?12:10.2);
}
if(ok3d){
  if(window.ResizeObserver)new ResizeObserver(resize).observe(stage);else window.addEventListener("resize",resize);
  resize();
  var ray=new THREE.Raycaster(),mv=new THREE.Vector2(),down=null;
  renderer.domElement.addEventListener("pointerdown",function(e){down={x:e.clientX,y:e.clientY};});
  renderer.domElement.addEventListener("pointerup",function(e){
    if(!down||Math.abs(e.clientX-down.x)+Math.abs(e.clientY-down.y)>8)return;
    var r=renderer.domElement.getBoundingClientRect();
    mv.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
    ray.setFromCamera(mv,camera);
    var hit=ray.intersectObjects(pickables,false)[0];
    if(hit)selectDoc(hit.object.userData.docId);
  });
  renderer.domElement.addEventListener("pointermove",function(e){
    var r=renderer.domElement.getBoundingClientRect();
    mv.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
    ray.setFromCamera(mv,camera);
    renderer.domElement.style.cursor=ray.intersectObjects(pickables,false).length?"pointer":"default";
  });
  var clock=new THREE.Clock(),reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  (function loop(){
    requestAnimationFrame(loop);
    var dt=Math.min(clock.getDelta(),0.05),t=clock.elapsedTime;
    ring.rotation.y+=(targetRot-ring.rotation.y)*Math.min(1,dt*5);
    if(!S.doc&&!reduce)targetRot+=dt*0.25;
    figs.forEach(function(f){
      var sel=S.doc&&S.doc.id===f.d.id,ts=sel?1.12:0.9;
      f.s+=(ts-f.s)*Math.min(1,dt*6);f.g.scale.setScalar(f.s);
      f.ped.material.emissiveIntensity+=((sel?0.7:0)-f.ped.material.emissiveIntensity)*Math.min(1,dt*6);
      f.cross.rotation.y=reduce?0:t*1.6+f.d.id;
      f.cross.position.y=3.05+(sel&&!reduce?Math.sin(t*3)*0.1:0);
      f.head.rotation.y=sel&&!reduce?Math.sin(t*1.5)*0.25:0;
      f.sp.material.opacity=sel?1:0.7;
    });
    for(var i=bursts.length-1;i>=0;i--){
      var b=bursts[i];b.life-=dt*0.7;b.v.y-=6*dt;b.m.position.addScaledVector(b.v,dt);b.m.material.opacity=Math.max(b.life,0);
      if(b.life<=0){scene.remove(b.m);b.m.geometry.dispose();b.m.material.dispose();bursts.splice(i,1);}
    }
    renderer.render(scene,camera);
  })();
}else{
  stage.innerHTML='<p class="empty">3D view isn’t supported on this device. You can still book using the list.</p>';
}

/* ---------- init ---------- */
renderDocs();renderSlots();renderSum();$("cnt").textContent=appts.length;
})();
