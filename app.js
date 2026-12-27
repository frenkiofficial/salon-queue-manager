// Built by @frenkiofficial — https://github.com/frenkiofficial
const S_money=n=>"$"+n.toFixed(2);
let S_clients=JSON.parse(JSON.stringify(SALON_DATA.clients));
let S_filter="All",S_selected="S-03",S_note="",S_counter=11;
const S_svc=name=>SALON_DATA.services.find(s=>s.name===name);
const S_waiting=()=>S_clients.filter(c=>c.status==="Waiting");
function S_estimate(c){
  if(c.status!=="Waiting")return 0;
  const ahead=S_clients.filter(x=>x!==c&&(x.status==="In chair"||(x.status==="Waiting"&&S_clients.indexOf(x)<S_clients.indexOf(c))));
  // 3 chairs work in parallel, so divide the work ahead by 3
  const mins=ahead.reduce((a,x)=>a+S_svc(x.service).minutes,0);
  return Math.ceil(mins/3);
}
function S_stats(){
  const waiting=S_waiting().length, inChair=S_clients.filter(c=>c.status==="In chair").length,
  done=S_clients.filter(c=>c.status==="Done").length,
  revenue=S_clients.filter(c=>c.status==="Done").reduce((a,c)=>a+S_svc(c.service).price,0),
  longest=S_waiting().reduce((a,c)=>Math.max(a,S_estimate(c)),0);
  return{waiting,inChair,done,revenue,longest,total:S_clients.length};
}
function S_render(){
  const st=S_stats();
  document.getElementById("statWaiting").textContent=st.waiting;
  document.getElementById("statChair").textContent=st.inChair+" of 3";
  document.getElementById("statDone").textContent=st.done;
  document.getElementById("statRevenue").textContent=S_money(st.revenue);
  document.getElementById("statWait").textContent=st.longest+" min";
  const filters=["All","Waiting","In chair","Done"];
  document.getElementById("filters").innerHTML=filters.map(f=>'<button data-f="'+f+'" class="'+(S_filter===f?"active":"")+'">'+f+"</button>").join("");
  document.querySelectorAll("#filters button").forEach(b=>b.onclick=()=>{S_filter=b.dataset.f;S_render();});
  const q=(document.getElementById("search").value||"").toLowerCase();
  const rows=S_clients.filter(c=>(S_filter==="All"||c.status===S_filter)&&(!q||(c.name+" "+c.id+" "+c.service+" "+c.stylist).toLowerCase().includes(q)));
  document.getElementById("listMeta").textContent="Showing "+rows.length+" of "+st.total+" clients today.";
  document.getElementById("list").innerHTML=rows.map(c=>{
    const svc=S_svc(c.service), est=S_estimate(c);
    const badge=c.status==="Done"?"badge done":c.status==="In chair"?"badge mid":"badge";
    const right=c.status==="Waiting"?"~"+est+" min wait":c.status==="In chair"?svc.minutes+" min service":"Paid "+S_money(svc.price);
    return '<div class="row'+(S_selected===c.id?" active":"")+'" data-id="'+c.id+'"><div><b><span class="ticket">'+c.id+"</span>"+c.name+"</b><small>"+c.service+" · "+svc.minutes+" min · "+S_money(svc.price)+" · "+c.stylist+(c.booked?" · Booked":" · Walk-in")+"</small></div><div class=\"right\"><small>"+right+'</small><span class="'+badge+'">'+c.status+"</span></div></div>";
  }).join("")||'<p class="meta">No clients match this view.</p>';
  document.querySelectorAll("#list .row").forEach(r=>r.onclick=()=>{S_selected=r.dataset.id;S_render();});
  const c=S_clients.find(x=>x.id===S_selected)||rows[0];
  if(c){
    const svc=S_svc(c.service);
    document.getElementById("detailTitle").textContent=c.id+" — "+c.name;
    const steps=["Waiting","In chair","Done"].map(s=>'<span class="step'+(s===c.status?" on":"")+'">'+s+"</span>").join("");
    let action="";
    if(c.status==="Waiting")action='<button class="primary" id="advanceBtn">Seat in chair</button>';
    if(c.status==="In chair")action='<button class="primary" id="advanceBtn">Finish &amp; check out</button>';
    document.getElementById("detail").innerHTML='<div class="steps">'+steps+"</div><dl>"
      +"<dt>Service</dt><dd>"+c.service+" ("+svc.minutes+" min)</dd>"
      +"<dt>Price</dt><dd>"+S_money(svc.price)+"</dd>"
      +"<dt>Stylist</dt><dd>"+c.stylist+"</dd>"
      +"<dt>Arrived</dt><dd>"+c.arrived+(c.booked?" · Booked ahead":" · Walk-in")+"</dd>"
      +"<dt>Estimated wait</dt><dd>"+(c.status==="Waiting"?"About "+S_estimate(c)+" minutes":"—")+"</dd></dl>"
      +'<p style="margin-top:14px">'+action+"</p>";
    const btn=document.getElementById("advanceBtn");
    if(btn)btn.onclick=()=>{
      if(c.status==="Waiting"){c.status="In chair";S_note=c.name+" is now in the chair.";}
      else if(c.status==="In chair"){c.status="Done";S_note=c.name+" checked out — "+S_money(svc.price)+" added to today.";}
      S_render();
    };
  }
  document.getElementById("note").textContent=S_note;
}
document.getElementById("callNextBtn").onclick=()=>{
  const next=S_waiting()[0];
  if(!next){S_note="Nobody is waiting right now.";S_render();return;}
  if(S_clients.filter(c=>c.status==="In chair").length>=3){S_note="All 3 chairs are busy — "+next.name+" is next when one frees up.";S_selected=next.id;S_render();return;}
  next.status="In chair";S_selected=next.id;S_note="Called "+next.name+" ("+next.id+") to the chair.";S_render();
};
document.getElementById("walkInBtn").onclick=()=>{
  const w=SALON_DATA.walkIn;
  const c={id:"S-"+String(S_counter++).padStart(2,"0"),name:w.name,service:w.service,stylist:w.stylist,status:"Waiting",arrived:"Now",booked:false};
  S_clients.push(c);S_selected=c.id;S_note="Walk-in added: "+c.name+" ("+c.id+"), about "+S_estimate(c)+" min wait.";S_render();
};
document.getElementById("resetBtn").onclick=()=>{S_clients=JSON.parse(JSON.stringify(SALON_DATA.clients));S_counter=11;S_filter="All";S_selected="S-03";S_note="Demo reset.";document.getElementById("search").value="";S_render();};
document.getElementById("search").oninput=S_render;
S_render();
