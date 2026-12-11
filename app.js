const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];

const tools = [
  {id:"clock",name:"Relógio",desc:"Hora e data",icon:"◷",category:"time",color:"rgba(85,223,245,.15)"},
  {id:"stopwatch",name:"Cronômetro",desc:"Medir intervalos",icon:"◴",category:"time",color:"rgba(189,104,189,.18)"},
  {id:"timer",name:"Temporizador",desc:"Contagem regressiva",icon:"◴",category:"time",color:"rgba(255,200,107,.15)"},
  {id:"calculator",name:"Calculadora",desc:"Operações básicas",icon:"＋",category:"utility",color:"rgba(85,223,245,.15)"},
  {id:"notes",name:"Bloco de notas",desc:"Anotações locais",icon:"▤",category:"organize",color:"rgba(189,104,189,.18)"},
  {id:"tasks",name:"Tarefas",desc:"Lista de afazeres",icon:"☑",category:"organize",color:"rgba(255,200,107,.15)"},
  {id:"converter",name:"Conversor",desc:"Medidas e unidades",icon:"⇄",category:"utility",color:"rgba(85,223,245,.15)"},
  {id:"favorites",name:"Favoritos",desc:"Acesso rápido",icon:"☆",category:"organize",color:"rgba(189,104,189,.18)"}
];

let activeCategory = "all";
let stopwatchInterval = null, stopwatchStart = 0, stopwatchElapsed = 0;
let timerInterval = null, timerRemaining = 0;
let installPrompt = null;

function renderTools(){
  const q = ($("#searchInput").value || "").trim().toLocaleLowerCase("pt-BR");
  const list = tools.filter(t => (activeCategory==="all" || t.category===activeCategory) &&
    (t.name.toLocaleLowerCase("pt-BR").includes(q) || t.desc.toLocaleLowerCase("pt-BR").includes(q)));
  $("#toolGrid").innerHTML = list.map(t => `<button class="tool-card" data-tool="${t.id}" style="--glow:${t.color}">
    <span class="tool-icon">${t.icon}</span><b>${t.name}</b><small>${t.desc}</small></button>`).join("");
  $("#toolCount").textContent = String(tools.length).padStart(2,"0");
}
function setWorkspace(html){ $("#workspace").innerHTML = html; }
function moduleHeader(title){ return `<div class="module-head"><h3>${title}</h3><button data-close-module aria-label="Fechar módulo">×</button></div>`; }
function openTool(id){
  const t = tools.find(x=>x.id===id);
  if(!t) return;
  if(id==="clock") showClock();
  if(id==="stopwatch") showStopwatch();
  if(id==="timer") showTimer();
  if(id==="calculator") showCalculator();
  if(id==="notes") showNotes();
  if(id==="tasks") showTasks();
  if(id==="converter") showConverter();
  if(id==="favorites") showFavorites();
  $("#workspace").scrollIntoView({behavior:"smooth",block:"nearest"});
}
function showClock(){
  setWorkspace(`${moduleHeader("Relógio")}<div class="clock-face"><div class="clock-time" id="bigClock">--:--:--</div><div class="clock-date" id="bigDate"></div></div><p class="muted" style="text-align:center;font-size:11px">Horário fornecido pelo relógio do seu dispositivo.</p>`);
  updateClock();
}
function updateClock(){
  const now=new Date(), time=now.toLocaleTimeString("pt-BR"), date=now.toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"long",year:"numeric"});
  $("#miniClock").textContent=time; $("#todayDate").textContent=now.toLocaleDateString("pt-BR");
  if($("#bigClock")){$("#bigClock").textContent=time;$("#bigDate").textContent=date;}
}
function fmt(ms){
  const total=Math.max(0,Math.floor(ms/10)), cs=total%100, sec=Math.floor(total/100)%60, min=Math.floor(total/6000)%60, hr=Math.floor(total/360000);
  return [hr,min,sec].map(n=>String(n).padStart(2,"0")).join(":")+":"+String(cs).padStart(2,"0");
}
function showStopwatch(){
  clearInterval(stopwatchInterval);
  setWorkspace(`${moduleHeader("Cronômetro")}<div class="display-box" id="stopwatchDisplay">00:00:00:00</div><div class="module-actions"><button class="primary-btn" id="swStart">Iniciar</button><button class="secondary-btn" id="swReset">Zerar</button></div>`);
  $("#swStart").onclick=()=>{
    if(stopwatchInterval){clearInterval(stopwatchInterval);stopwatchInterval=null;stopwatchElapsed+=Date.now()-stopwatchStart;$("#swStart").textContent="Continuar";}
    else{stopwatchStart=Date.now();stopwatchInterval=setInterval(()=>$("#stopwatchDisplay").textContent=fmt(stopwatchElapsed+Date.now()-stopwatchStart),30);$("#swStart").textContent="Pausar";}
  };
  $("#swReset").onclick=()=>{clearInterval(stopwatchInterval);stopwatchInterval=null;stopwatchElapsed=0;$("#stopwatchDisplay").textContent="00:00:00:00";$("#swStart").textContent="Iniciar";};
}
function showTimer(){
  clearInterval(timerInterval); timerInterval=null; timerRemaining=0;
  setWorkspace(`${moduleHeader("Temporizador")}<label class="field-label" for="timerMinutes">Duração em minutos</label><input class="field" id="timerMinutes" type="number" min="1" max="1440" value="5" inputmode="numeric"><div class="display-box" id="timerDisplay">05:00</div><div class="module-actions"><button class="primary-btn" id="timerStart">Iniciar</button><button class="secondary-btn" id="timerReset">Reiniciar</button></div><p class="muted" style="font-size:10px;text-align:center">Mantenha esta tela aberta para a contagem continuar. Não substitui um alarme nativo do Android.</p>`);
  const display=$("#timerDisplay");
  const paint=()=>{const m=Math.floor(timerRemaining/60),s=timerRemaining%60;display.textContent=String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");};
  $("#timerStart").onclick=()=>{
    if(timerInterval){clearInterval(timerInterval);timerInterval=null;$("#timerStart").textContent="Continuar";return;}
    if(timerRemaining<=0){const mins=Number($("#timerMinutes").value);if(!Number.isFinite(mins)||mins<1||mins>1440){alert("Escolha entre 1 e 1440 minutos.");return;}timerRemaining=Math.floor(mins*60);}
    $("#timerStart").textContent="Pausar";
    timerInterval=setInterval(()=>{timerRemaining--;paint();if(timerRemaining<=0){clearInterval(timerInterval);timerInterval=null;$("#timerStart").textContent="Iniciar novamente";if($("#vibrateToggle")?.checked && navigator.vibrate)navigator.vibrate([250,120,250]);alert("Tempo encerrado!");}},1000);
  };
  $("#timerReset").onclick=()=>{clearInterval(timerInterval);timerInterval=null;timerRemaining=Math.max(1,Number($("#timerMinutes").value)||5)*60;paint();$("#timerStart").textContent="Iniciar";};
  $("#timerMinutes").onchange=()=>{if(!timerInterval){timerRemaining=Math.max(1,Number($("#timerMinutes").value)||5)*60;paint();}};
}
function showCalculator(){
  setWorkspace(`${moduleHeader("Calculadora")}<div class="calc"><input class="calc-display" id="calcDisplay" value="0" readonly aria-label="Visor da calculadora"><div class="calc-keys">${["7","8","9","÷","4","5","6","×","1","2","3","−","C","0",".","+","⌫","(",")","="].map(k=>`<button class="${["÷","×","−","+","="].includes(k)?"operator":""} ${k==="="?"equals":""}" data-key="${k}">${k}</button>`).join("")}</div></div>`);
}
function safeCalculate(expression){
  const s=expression.replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-").replace(/\s/g,"");
  let i=0;
  function number(){let start=i;if(s[i]==="+"||s[i]==="-")i++;while(i<s.length&&(/[0-9.]/.test(s[i])))i++;if(start===i)throw Error();const n=Number(s.slice(start,i));if(!Number.isFinite(n))throw Error();return n;}
  function factor(){if(s[i]==="("){i++;const v=expr();if(s[i]!==")")throw Error();i++;return v;}return number();}
  function term(){let v=factor();while(s[i]==="*"||s[i]==="/"){const op=s[i++],r=factor();v=op==="*"?v*r:v/r;}return v;}
  function expr(){let v=term();while(s[i]==="+"||s[i]==="-"){const op=s[i++],r=term();v=op==="+"?v+r:v-r;}return v;}
  const result=expr();if(i!==s.length||!Number.isFinite(result))throw Error();return result;
}
function showNotes(){
  const saved=localStorage.getItem("omni-notes")||"";
  setWorkspace(`${moduleHeader("Bloco de notas")}<label class="field-label" for="noteText">Suas anotações ficam salvas neste dispositivo.</label><textarea class="field note-area" id="noteText" placeholder="Escreva suas ideias aqui…"></textarea><div class="module-actions"><button class="primary-btn" id="saveNote">Salvar anotação</button><button class="secondary-btn" id="clearNote">Limpar</button></div><p id="noteStatus" class="muted" style="font-size:10px;text-align:center"></p>`);
  $("#noteText").value=saved;
  $("#saveNote").onclick=()=>{localStorage.setItem("omni-notes",$("#noteText").value);$("#noteStatus").textContent="Anotação salva neste dispositivo.";};
  $("#clearNote").onclick=()=>{if(confirm("Apagar esta anotação?")){$("#noteText").value="";localStorage.removeItem("omni-notes");$("#noteStatus").textContent="Anotação removida.";}}
}
function getTasks(){try{return JSON.parse(localStorage.getItem("omni-tasks")||"[]")}catch{return []}}
function saveTasks(tasks){localStorage.setItem("omni-tasks",JSON.stringify(tasks))}
function showTasks(){
  setWorkspace(`${moduleHeader("Lista de tarefas")}<div class="task-add"><input class="field" id="taskInput" placeholder="Adicionar uma tarefa…" maxlength="120"><button class="primary-btn" id="addTask">+</button></div><ul class="task-list" id="taskList"></ul>`);
  const draw=()=>{$("#taskList").innerHTML=getTasks().map((t,i)=>`<li class="${t.done?"done":""}"><input type="checkbox" data-task-check="${i}" ${t.done?"checked":""}><span>${escapeHTML(t.text)}</span><button data-task-delete="${i}" aria-label="Excluir tarefa">×</button></li>`).join("")||'<p class="muted" style="font-size:12px">Nenhuma tarefa por enquanto.</p>';};
  const add=()=>{const v=$("#taskInput").value.trim();if(!v)return;const a=getTasks();a.push({text:v,done:false});saveTasks(a);$("#taskInput").value="";draw();};
  $("#addTask").onclick=add;$("#taskInput").onkeydown=e=>{if(e.key==="Enter")add();};draw();
}
function escapeHTML(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function showConverter(){
  setWorkspace(`${moduleHeader("Conversor de medidas")}<div class="converter-grid"><div><label class="field-label">Valor</label><input class="field" id="convertValue" type="number" value="1"></div><div><label class="field-label">Conversão</label><select class="field" id="convertType"><option value="km-mi">Km → Milhas</option><option value="mi-km">Milhas → Km</option><option value="m-ft">Metros → Pés</option><option value="ft-m">Pés → Metros</option><option value="kg-lb">Kg → Libras</option><option value="lb-kg">Libras → Kg</option><option value="c-f">°C → °F</option><option value="f-c">°F → °C</option></select></div></div><div class="display-box" id="convertResult">1,60934</div><p class="muted" style="font-size:10px;text-align:center">Conversões matemáticas aproximadas.</p>`);
  const calc=()=>{const v=Number($("#convertValue").value),type=$("#convertType").value;const f={"km-mi":v=>v*.621371,"mi-km":v=>v/0.621371,"m-ft":v=>v*3.28084,"ft-m":v=>v/3.28084,"kg-lb":v=>v*2.20462,"lb-kg":v=>v/2.20462,"c-f":v=>v*9/5+32,"f-c":v=>(v-32)*5/9}[type];$("#convertResult").textContent=Number.isFinite(v)?f(v).toLocaleString("pt-BR",{maximumFractionDigits:5}):"—";};
  $("#convertValue").oninput=calc;$("#convertType").onchange=calc;calc();
}
function showFavorites(){
  setWorkspace(`${moduleHeader("Acesso rápido")}<p class="muted" style="font-size:12px">Seus módulos disponíveis nesta versão:</p><div class="module-actions">${tools.filter(t=>t.id!=="favorites").map(t=>`<button class="secondary-btn" data-fav-open="${t.id}">${t.icon} ${t.name}</button>`).join("")}</div>`);
}
function updateClock(){const now=new Date();$("#miniClock").textContent=now.toLocaleTimeString("pt-BR");$("#todayDate").textContent=now.toLocaleDateString("pt-BR");if($("#bigClock")){$("#bigClock").textContent=now.toLocaleTimeString("pt-BR");$("#bigDate").textContent=now.toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"long",year:"numeric"});}}
setInterval(updateClock,1000);updateClock();renderTools();

$("#toolGrid").addEventListener("click",e=>{const b=e.target.closest("[data-tool]");if(b)openTool(b.dataset.tool);});
$("#workspace").addEventListener("click",e=>{
  if(e.target.closest("[data-close-module]"))setWorkspace('<div class="workspace-empty"><div class="empty-symbol">✧</div><h3>Escolha uma ferramenta</h3><p class="muted">Toque em um cartão acima para abrir seu módulo aqui.</p></div>');
  const key=e.target.closest("[data-key]");if(key){const d=$("#calcDisplay"),k=key.dataset.key;if(k==="C")d.value="0";else if(k==="⌫")d.value=d.value.length>1?d.value.slice(0,-1):"0";else if(k==="="){try{d.value=String(safeCalculate(d.value));}catch{d.value="Erro";}}else d.value=d.value==="0"||d.value==="Erro"?k:d.value+k;}
  const del=e.target.closest("[data-task-delete]");if(del){const a=getTasks();a.splice(Number(del.dataset.taskDelete),1);saveTasks(a);showTasks();}
  const fav=e.target.closest("[data-fav-open]");if(fav)openTool(fav.dataset.favOpen);
});
$("#workspace").addEventListener("change",e=>{const c=e.target.closest("[data-task-check]");if(c){const a=getTasks();a[Number(c.dataset.taskCheck)].done=c.checked;saveTasks(a);showTasks();}});
$("#searchInput").addEventListener("input",renderTools);
$("#categoryRow").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;activeCategory=b.dataset.category;$$(".chip").forEach(x=>x.classList.toggle("active",x===b));renderTools();});
$("#showAllBtn").onclick=()=>{activeCategory="all";$("#searchInput").value="";$$(".chip").forEach(x=>x.classList.toggle("active",x.dataset.category==="all"));renderTools();};
$("#settingsBtn").onclick=()=>$("#settingsDialog").showModal();
$("#effectsToggle").onchange=e=>document.body.classList.toggle("no-effects",!e.target.checked);
$("#installBtn").onclick=async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$("#installBtn").hidden=true;};
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("#installBtn").hidden=false;});
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(()=>{}));
document.addEventListener("keydown",e=>{if(e.key==="/" && !["INPUT","TEXTAREA"].includes(document.activeElement.tagName)){e.preventDefault();$("#searchInput").focus();}});
