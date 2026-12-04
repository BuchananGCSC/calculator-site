
const calc=document.querySelector(".calc");
const $=id=>calc.querySelector("#"+id);
const S={sci:false,resVal:null,buf:"",cur:0,ans:0,mem:0,mode:"DEG",second:false,done:false,result:"0"};
const K=[
["2nd","","2nd","","s"],["DRG","","drg","","d"],["STO","","sto","","d"],["RCL","","rcl","","d"],["%","","ins:%","","d"],
["sin","sin⁻¹","ins:sin(","ins:asin(","d"],["cos","cos⁻¹","ins:cos(","ins:acos(","d"],["tan","tan⁻¹","ins:tan(","ins:atan(","d"],["log","10ˣ","ins:log(","ins:10^(","d"],["ln","eˣ","ins:ln(","ins:e^(","d"],
["x²","√","ins:²","ins:√(","d"],["xʸ","ˣ√","ins:^","ins:ˣ√","d"],["x!","π","ins:!","ins:π","d"],["(","","ins:(","","d"],[")","","ins:)","","d"],
["◀","","left","","d"],["▶","","right","","d"],["EE","","ins:E","","d"],["DEL","","del","","d"],["CLR","","clr","","d"],
["7","","ins:7","","n"],["8","","ins:8","","n"],["9","","ins:9","","n"],["÷","","ins:÷","","d"],["1/x","","ins:^(−1)","","d"],
["4","","ins:4","","n"],["5","","ins:5","","n"],["6","","ins:6","","n"],["×","","ins:×","","d"],["M+","M−","mplus","mminus","d"],
["1","","ins:1","","n"],["2","","ins:2","","n"],["3","","ins:3","","n"],["−","","ins:−","","d"],["Ans","","ins:Ans","","d"],
["0","","ins:0","","n"],[".","","ins:.","","n"],["(−)","","neg","","n"],["+","","ins:+","","d"],["=","","eq","","e"]];
K.forEach((k,i)=>{const b=document.createElement("button");
 b.className=k[4]+("÷×−+%M+".includes(k[0])&&k[4]=="d"?" o":"");
 b.innerHTML=(k[1]?`<small>${k[1]}</small>`:"")+k[0];b.setAttribute("aria-label",k[0]);b.onclick=e=>{press(i);if(e.detail)b.blur()};$("keys").appendChild(b)});

const FN=["asin","acos","atan","sin","cos","tan","log","ln","√"];
function tokenize(s){const t=[];let i=0;
 while(i<s.length){const c=s[i];
  if(/[0-9.]/.test(c)){const m=s.slice(i).match(/^(\d+\.?\d*|\.\d+)(E[+−-]?\d+)?/);if(!m)throw 0;t.push({n:parseFloat(m[0].replace("E","e").replace("−","-"))});i+=m[0].length;continue}
  const f=FN.find(f=>s.startsWith(f,i));if(f){t.push({f});i+=f.length;continue}
  if(s.startsWith("Ans",i)){t.push({n:S.ans});i+=3;continue}
  if(c=="π"){t.push({n:Math.PI});i++;continue}
  if(c=="e"){t.push({n:Math.E});i++;continue}
  if(s.startsWith("ˣ√",i)){t.push({o:"ˣ√"});i+=2;continue}
  if("+−×÷^()!%²".includes(c)){t.push({o:c});i++;continue}
  throw 0}
 return t}
const ang=x=>S.mode=="DEG"?x*Math.PI/180:S.mode=="RAD"?x:x*Math.PI/200;
const unang=x=>S.mode=="DEG"?x*180/Math.PI:S.mode=="RAD"?x:x*200/Math.PI;
function fact(n){if(n<0||n!=Math.floor(n)||n>69)throw 0;let r=1;for(let i=2;i<=n;i++)r*=i;return r}
const z=r=>Math.abs(r)<1e-15?0:r;
const FNS={sin:x=>z(Math.sin(ang(x))),cos:x=>z(Math.cos(ang(x))),
 tan:x=>{if(S.mode=="DEG"&&Math.abs(x%180)==90)throw 0;return z(Math.tan(ang(x)))},
 asin:x=>{if(Math.abs(x)>1)throw 0;return unang(Math.asin(x))},acos:x=>{if(Math.abs(x)>1)throw 0;return unang(Math.acos(x))},atan:x=>unang(Math.atan(x)),
 log:x=>{if(x<=0)throw 0;return Math.log10(x)},ln:x=>{if(x<=0)throw 0;return Math.log(x)},"√":x=>{if(x<0)throw 0;return Math.sqrt(x)}};
function evaluate(src){const t=tokenize(src);let p=0;
 const pk=()=>t[p],nx=()=>t[p++];
 const sp=x=>x&&(x.n!==undefined||x.f||x.o=="(");
 function expr(){let v=term();while(pk()&&(pk().o=="+"||pk().o=="−")){const o=nx().o;const r=term();v=o=="+"?v+r:v-r}return v}
 function term(){let v=unary();for(;;){const x=pk();
  if(x&&(x.o=="×"||x.o=="÷")){nx();const r=unary();if(x.o=="÷"){if(r==0)throw 0;v/=r}else v*=r}
  else if(sp(x)){v*=unary()}else break}return v}
 function unary(){if(pk()&&pk().o=="−"){nx();return -unary()}if(pk()&&pk().o=="+"){nx();return unary()}return power()}
 function power(){const b=post();const x=pk();
  if(x&&x.o=="^"){nx();const r=Math.pow(b,unary());if(!isFinite(r))throw 0;return r}
  if(x&&x.o=="ˣ√"){nx();const e=unary();if(b==0)throw 0;const r=Math.pow(e,1/b);if(!isFinite(r))throw 0;return r}
  return b}
 function post(){let v=prim();for(;;){const x=pk();if(!x||!x.o)break;
  if(x.o=="²"){nx();v*=v}else if(x.o=="!"){nx();v=fact(v)}else if(x.o=="%"){nx();v/=100}else break}return v}
 function prim(){const x=nx();if(!x)throw 0;if(x.n!==undefined)return x.n;
  if(x.f){if(!(pk()&&pk().o=="("))throw 0;nx();const a=expr();if(pk()&&pk().o==")")nx();return FNS[x.f](a)}
  if(x.o=="("){const v=expr();if(pk()&&pk().o==")")nx();return v}throw 0}
 const v=expr();if(p<t.length)throw 0;if(!isFinite(v)||Math.abs(v)>=1e100)throw 0;return v}
function fmt(v){if(v===0)return "0";v=parseFloat(v.toPrecision(10));
 const sci=()=>{let [m,e]=v.toExponential(9).split("e");m=m.replace(/\.?0+$/,"");return m.replace("-","−")+"E"+parseInt(e)};
 if(S.sci)return sci();
 const a=Math.abs(v);if(a>=1e10||a<1e-9)return sci();
 let s=String(v);if(s.includes("e"))s=v.toFixed(12).replace(/\.?0+$/,"");return s.replace("-","−")}

function press(i){const k=K[i];const act=S.second&&k[3]?k[3]:k[2];
 if(act=="2nd"){S.second=!S.second}else{S.second=false;run(act)}render()}
function ins(s){if(S.done){if(/^(\+|×|÷|\^|ˣ|²|!|%)/.test(s)||s=="−"){S.buf="Ans";S.cur=3}else{S.buf="";S.cur=0}S.done=false}
 S.resVal=null;S.result="";S.buf=S.buf.slice(0,S.cur)+s+S.buf.slice(S.cur);S.cur+=s.length}
function run(a){
 if(a.startsWith("ins:"))return ins(a.slice(4));
 if(a=="neg"){if(S.done){S.buf="";S.cur=0;S.done=false}return ins("−")}
 switch(a){
 case "left":S.cur=Math.max(0,S.cur-1);break;
 case "right":S.cur=Math.min(S.buf.length,S.cur+1);break;
 case "del":S.done=false;if(S.cur>0){const m=S.buf.slice(0,S.cur).match(/(asin|acos|atan|sin|cos|tan|log|ln)\($|Ans$|ˣ√$|[\s\S]$/);const n=m?m[0].length:1;S.buf=S.buf.slice(0,S.cur-n)+S.buf.slice(S.cur);S.cur-=n}break;
 case "clr":S.resVal=null;S.buf="";S.cur=0;S.done=false;S.result="0";break;
 case "drg":S.mode=S.mode=="DEG"?"RAD":S.mode=="RAD"?"GRAD":"DEG";break;
 case "sto":try{S.mem=S.buf?evaluate(S.buf):S.ans;S.resVal=S.mem}catch(e){S.resVal=null;S.result="ERROR"}break;
 case "rcl":ins(fmt(S.mem).replace("−","−"));break;
 case "mplus":case "mminus":try{const v=S.buf?evaluate(S.buf):S.ans;S.mem+=a=="mplus"?v:-v;S.resVal=null;S.result="M="+fmt(S.mem)}catch(e){S.result="ERROR"}break;
 case "eq":if(!S.buf)break;try{const v=evaluate(S.buf);S.ans=v;S.resVal=v;S.done=true;S.cur=S.buf.length}catch(e){S.resVal=null;S.result="ERROR";S.done=true}break}}
const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;");
function render(){const l1=$("l1");
 l1.innerHTML=esc(S.buf.slice(0,S.cur))+(S.done?"":'<span class="cur"></span>')+esc(S.buf.slice(S.cur));
 l1.scrollLeft=l1.scrollWidth;
 $("l2").textContent=S.resVal!=null?fmt(S.resVal):(S.result||(S.buf?"":"0"));
 $("tF").className=S.sci?"":"on";$("tS").className=S.sci?"on":"";
 $("iF").textContent=S.sci?"SCI":"FLO";$("iF").className="on";
 $("i2").className=S.second?"on":"";$("iD").textContent=S.mode;$("iD").className="on";$("iM").className=S.mem?"on":"";
 calc.classList.toggle("second",S.second)}
function onKey(e){if(e.ctrlKey||e.metaKey||e.altKey)return;
 const m={"*":"×","/":"÷","-":"−","+":"+",".":".","^":"^","(":"(",")":")","!":"!","%":"%"};let a=null;
 if(/^[0-9]$/.test(e.key))a="ins:"+e.key;else if(m[e.key])a="ins:"+m[e.key];
 else if(e.key=="Enter"||e.key=="=")a="eq";else if(e.key=="Backspace")a="del";else if(e.key=="Escape")a="clr";
 else if(e.key=="ArrowLeft")a="left";else if(e.key=="ArrowRight")a="right";
 else if(e.key=="p")a="ins:π";else if(e.key=="s")a="ins:sin(";else if(e.key=="c")a="ins:cos(";else if(e.key=="t")a="ins:tan(";
 else if(e.key=="r")a="ins:√(";else if(e.key=="E"||e.key=="e")a="ins:E";
 if(a){e.preventDefault();S.second=false;run(a);render()}}
addEventListener("keydown",onKey);
$("tog").onclick=()=>{S.sci=!S.sci;render()};

// ---- Pop-out ----
const wrap=document.querySelector(".wrap");
let pipWin=null;
async function popOut(){
 if(pipWin){pipWin.focus();return}
 if("documentPictureInPicture" in window){
  try{
   pipWin=await documentPictureInPicture.requestWindow({width:380,height:640});
   const st=pipWin.document.createElement("style");
   st.textContent=[...document.styleSheets].map(s=>{try{return [...s.cssRules].map(r=>r.cssText).join("\n")}catch(e){return ""}}).join("\n");
   pipWin.document.head.appendChild(st);
   pipWin.document.body.className="compact";
   pipWin.document.body.append(wrap);
   pipWin.addEventListener("keydown",onKey);
   $("pop").style.display="none";
   pipWin.addEventListener("pagehide",()=>{document.body.append(wrap);$("pop").style.display="";pipWin=null;render()});
   return}catch(e){}
 }
 window.open(location.pathname+"?popup=1","calc","popup,width=400,height=660");
}
$("pop").onclick=popOut;
const params=new URLSearchParams(location.search);
const isExt=location.protocol=="chrome-extension:";
if(params.has("popup")||isExt||matchMedia("(display-mode: standalone)").matches){document.body.classList.add("compact")}
if(params.has("popup")||isExt)$("pop").style.display="none";
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js");
render();
