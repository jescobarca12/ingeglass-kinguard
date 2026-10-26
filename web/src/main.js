const P={
  EI30:{name:"Kinguard EI 30",cls:"EI",min:30,t:[16,20],max:[2440,1830]},
  EI60:{name:"Kinguard EI 60",cls:"EI",min:60,t:[28,28],max:[2440,1830],comp:{panel:["6T + 16 + 6T",28],visor:["5T + 16 + 5T",26]},flam:{panel:["6T + 5 + 6T + 5 + 6T",28],visor:["5T + 5 + 5T + 5 + 5T",25]}},
  EI90:{name:"Kinguard EI 90",cls:"EI",min:90,t:[31,31],max:[2440,1220],comp:{panel:["6T + 19 + 6T",31],visor:["5T + 19 + 5T",29]},flam:{panel:["6T + 5 + 6T + 5 + 6T + 5 + 6T",39],visor:["5T + 5 + 5T + 5 + 5T + 5 + 5T",35]}},
  EI120:{name:"Kinguard EI 120",cls:"EI",min:120,t:[34,34],max:[2440,1220],comp:{panel:["6T + 22 + 6T",34],visor:["5T + 22 + 5T",32]},flam:{panel:["6T + 5 + 6T + 5 + 6T + 5 + 6T + 5 + 6T",50],visor:["5T + 5 + 5T + 5 + 5T + 5 + 5T + 5 + 5T",45]}},
  EW30:{name:"Kinguard EW 30",cls:"EW",min:30,t:[16,16],max:[2440,1830]},
  EW60:{name:"Kinguard EW 60",cls:"EW",min:60,t:[22,22],max:[2440,1830]},
  DFB:{name:"DFB alto potasio",cls:"E",min:180,t:[5,15],max:[5000,2400],minD:[300,200],exactW:true}
};
const pickEI=r=>["EI30","EI60","EI90","EI120"].find(k=>P[k].min>=r)||null;
const pickEW=r=>r<=30?"EW30":r<=60?"EW60":null;
const S={mk:"us",sector:"gen",ess:false,app:"door",rating:60,crit:"EI",w:600,h:900,n:1};
try{const saved=JSON.parse(localStorage.getItem("kg-state")||"null");if(saved)Object.assign(S,saved)}catch(e){}
const $=id=>document.getElementById(id);
let LAST={prod:"",mark:""};
const REF=(()=>{
  try{const s=sessionStorage.getItem("kg-ref");if(s)return s}catch(e){}
  const d=new Date(),p=n=>String(n).padStart(2,"0");
  const r="KG-"+String(d.getFullYear()).slice(2)+p(d.getMonth()+1)+p(d.getDate())+"-"+Math.random().toString(36).slice(2,6).toUpperCase();
  try{sessionStorage.setItem("kg-ref",r)}catch(e){}
  return r;
})();
const fmt=n=>n.toLocaleString("es-CO");
const LBL={ok:"Cumple",warn:"Atención",gap:"Brecha",info:"Nota"};
const SECT={gen:"Edificación comercial / corporativa",hosp:"Hospital / clínica",dc:"Centro de datos",og:"Petróleo y gas"};
const APP={door:"Visor en puerta cortafuego",sidelite:"Lateral o montante de puerta",wall:"Ventana en muro clasificado",corridor:"Ventana en muro de corredor"};

function fits(p,w,h){
  const [a,b]=p.max, ok=(w<=a&&h<=b)||(w<=b&&h<=a);
  const [m1,m2]=p.minD||[100,100], okMin=(Math.min(w,h)>=Math.min(m1,m2))&&(Math.max(w,h)>=Math.max(m1,m2));
  return {ok,okMin};
}
/* Peso: suma del espesor de los vidrios (capas "T") × 2,5 kg/m² por mm × área. La intercapa entre vidrios no se suma. */
function glassMM(c){return c.split("+").map(x=>x.trim()).filter(x=>/T$/.test(x)).reduce((a,x)=>a+parseFloat(x),0)}
function glassLayers(c){const g=c.split("+").map(x=>x.trim()).filter(x=>/T$/.test(x));return g.length+" × "+parseFloat(g[0])+" mm"}
const f1=n=>(Math.round(n*10)/10).toLocaleString("es-CO",{maximumFractionDigits:1});
const f2=n=>(Math.round(n*100)/100).toLocaleString("es-CO",{maximumFractionDigits:2});
function kgm2(c){return glassMM(c)*2.5}
function compFor(p){if(!p||!p.comp)return null;const key=S.app==="door"?"visor":"panel";return {k:p.comp[key],f:p.flam&&p.flam[key],kind:key==="visor"?"visor (templado de 5 mm)":"panel (templado de 6 mm)"}}
/* Devuelve el cálculo de peso, o null cuando la ficha no da la composición de vidrios */
function weight(p,w,h){
  const m2=w*h/1e6, cf=compFor(p);
  if(cf){const g=glassMM(cf.k[0]),k=g*2.5;return {m2,g:[g,g],kg:[k,k],tot:[k*m2,k*m2],calc:"Vidrio "+glassLayers(cf.k[0])+" = "+g+" mm × 2,5 = "+f1(k)+" kg/m² × "+f2(m2)+" m² = "+f1(k*m2)+" kg por módulo. La intercapa no se suma."}}
  if(p.cls==="E"){const a=5*2.5,b=15*2.5;return {m2,g:[5,15],kg:[a,b],tot:[a*m2,b*m2],calc:"Vidrio monolítico de 5 a 15 mm × 2,5 = "+f1(a)+" a "+f1(b)+" kg/m² × "+f2(m2)+" m² = "+f1(a*m2)+" a "+f1(b*m2)+" kg por módulo."}}
  return null;
}

function evalUS(){
  const R=S.rating, in2=S.w*S.h/645.16, C=[], N=["IBC 2024 · Sección 716","IBC Tabla 716.1(1)","NFPA 80"];
  let mark, resistive=false, note="";
  if(S.app==="door"){
    N.push("NFPA 252 / UL 10C","IBC Tabla 716.1(2)");
    if(R<=20){mark="D-20";note="Puerta de 20 min: vidrio de protección, sin chorro de manguera."}
    else if(R<=45){mark="D-H-45";note="Puerta de 45 min: vidrio de protección hasta el tamaño ensayado."}
    else if(in2<=100){mark="D-H-"+R;note="Visor de hasta 0,0645 m² (límite IBC de 100 in²): se admite vidrio de protección."}
    else{mark="D-H-T-W-"+R;resistive=true;note="Visor de más de 0,0645 m² (límite IBC de 100 in²): exige vidrio resistente al fuego con marcas T y W."}
  }else if(S.app==="sidelite"){
    N.push("NFPA 252 / UL 10C","IBC Tabla 716.1(2)");
    if(R<=20)mark="D-H-OH-20";else if(R<=45)mark="D-H-OH-45";
    else{mark="D-H-W-"+R;resistive=true;note="Desde 60 min, laterales y montantes solo admiten vidrio marcado W."}
  }else if(S.app==="wall"){
    N.push("IBC Tabla 716.1(3)");
    if(R<=30){mark="OH-20";N.push("NFPA 257 / UL 9")}
    else if(R<=45){mark="OH-45";note="El vidrio de protección queda limitado al 25 % del área del muro.";N.push("NFPA 257 / UL 9")}
    else{mark="W-"+R;resistive=true;N.push("ASTM E119 / UL 263");
      note=R===60?"Escaleras, shafts y pasadizos de salida exigen W-60. Solo en otras barreras de 1 h se admite OH-45 hasta el 25 % del muro.":"Muros de más de 1 h: no se permite vidrio de protección."}
  }else{
    N.push("IBC Tabla 716.1(3)","NFPA 257 / UL 9");
    mark=R<=30?"OH-20":"OH-45";note=R<=30?"Corredor de 30 min: ventana de 20 min.":"Corredor de 1 h: ventana de 45 min con chorro de manguera.";
  }
  if(S.sector==="dc"&&S.ess){
    if(!resistive){resistive=true;mark=(S.app==="door"||S.app==="sidelite")?"D-H-T-W-"+Math.max(R,60):"W-"+Math.max(R,60)}
    N.push("IFC Sección 1207");
    C.push({s:"warn",t:"Recinto de baterías o ESS",d:"El IBC prohíbe vidrio de protección en barreras que encierran sistemas de almacenamiento de energía (IFC 1207). Solo se acepta vidrio resistente al fuego, marcado W."});
  }
  const reqR=resistive?Math.max(R,60):R;
  let prod=null, alt="";
  if(resistive){prod=pickEI(reqR)}
  else if(R<=20){prod="EI30";alt="Alternativa económica: DFB alto potasio (Clase E), apto para D-20 porque esa marca no exige chorro de manguera."}
  else{prod=pickEW(Math.max(R,30))||pickEI(R);alt=prod&&prod.startsWith("EW")?"Si el EW no supera el chorro de manguera en ensayo, usar "+P[pickEI(R)].name+".":""}
  if(prod&&P[prod].cls==="E"&&R>20)prod=pickEI(R);
  return {mark,cap:"Etiqueta requerida · IBC Tabla 716.1",type:(resistive?"Vidrio <b>resistente al fuego</b> (fire-resistive)":"Vidrio <b>de protección</b> (fire-protective)")+". "+note,prod,alt,resistive,C,N,hose:/H|OH/.test(mark)};
}

function evalCO(){
  const R=S.rating, Rr=[30,60,90,120,180].find(x=>x>=R), C=[], N=["NSR-10 Título J","NSR-10 Título K","EN 1363-1","EN 13501-2",(S.app==="door"||S.app==="sidelite")?"BS EN 1634":"BS EN 1364","Ley 1575 de 2012"];
  let prod=S.crit==="EI"?pickEI(Rr):S.crit==="EW"?pickEW(Rr):"DFB";
  let alt="";
  if(S.crit==="E")alt="Si el diseño exige aislamiento en rutas de evacuación, cambiar a "+(pickEI(Rr)?P[pickEI(Rr)].name:"un EI")+".";
  if(S.crit==="EW"&&!prod)alt="La línea EW llega hasta 60 min. Para más tiempo, usar la línea EI.";
  if(S.crit==="EI")alt=pickEW(Rr)&&(S.sector==="gen")&&S.app==="corridor"?"Si el diseñador acepta EW, "+P[pickEW(Rr)].name+" reduce espesor.":"";
  if(R!==Rr)C.push({s:"info",t:"Clase EN más cercana",d:"Las clases EN van en 30, 60, 90 y 120 min. Se toma "+Rr+" min para cubrir los "+R+" min exigidos."});
  return {mark:S.crit+" "+Rr,cap:"Clasificación EN 13501-2 a especificar",type:S.crit==="EI"?"Integridad y aislamiento: la cara protegida no sube más de 140 K de media.":S.crit==="EW"?"Integridad con radiación limitada.":"Solo integridad: deja pasar calor radiante.",prod,alt,C,N};
}

function render(){
  document.querySelectorAll("[data-mk]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.mk===S.mk));
  $("crit-wrap").hidden=S.mk!=="co";
  $("ess-wrap").hidden=S.sector!=="dc";
  if(!(S.n>=1))S.n=1;
  ["sector","app","rating","crit","w","h","n"].forEach(k=>{if(document.activeElement!==$(k))$(k).value=S[k]});
  $("ess").checked=S.ess;
  const m2=S.w*S.h/1e6;
  $("area").innerHTML="<div><span>Área por módulo</span><b>"+f2(m2)+" m²</b></div><div><span>Total · "+S.n+" módulo"+(S.n>1?"s":"")+"</span><b>"+f2(m2*S.n)+" m²</b></div>";
  const r=S.mk==="us"?evalUS():evalCO();
  const C=r.C;
  const p=r.prod?P[r.prod]:null;
  if(p){
    const cf=compFor(p);
    $("pname").textContent=p.name;
    $("pt").textContent=cf?cf.k[1]+" mm":(p.t[0]===p.t[1]?p.t[0]+" mm":p.t[0]+"–"+p.t[1]+" mm");
    $("pcomp").innerHTML=cf?"Composición "+cf.kind+": <b>"+cf.k[0]+"</b> · intercapa semirrígida"+(cf.f?"<br>Alternativa de intercapa rígida: <b>FLAMGUARD "+p.name.split(" ").slice(1).join(" ")+"</b> · "+cf.f[0]+" · "+cf.f[1]+" mm":""):"";
    const wt=weight(p,S.w,S.h);
    $("pw").textContent=!wt?"Por confirmar":(wt.tot[0]===wt.tot[1]?f1(wt.tot[0]*S.n)+" kg":f1(wt.tot[0]*S.n)+"–"+f1(wt.tot[1]*S.n)+" kg");
    $("pcalc").textContent=wt?"Peso: "+wt.calc+(S.n>1?" Total: "+S.n+" módulos × "+f1(wt.tot[0])+(wt.tot[0]!==wt.tot[1]?"–"+f1(wt.tot[1]):"")+" kg = "+f1(wt.tot[0]*S.n)+(wt.tot[0]!==wt.tot[1]?"–"+f1(wt.tot[1]*S.n):"")+" kg en "+f2(S.w*S.h*S.n/1e6)+" m².":""):"Peso: la ficha no detalla los vidrios de "+p.name+"; se calcula cuando el fabricante confirme la composición.";
    $("pmax").textContent=p.max[0]+" × "+p.max[1]+" mm";
  }else{
    $("pname").textContent="Sin producto Kinguard";$("pcomp").innerHTML="";
    $("pt").textContent="—";$("pw").textContent="—";$("pmax").textContent="—";$("pcalc").textContent="";
    C.unshift({s:"gap",t:"Resistencia fuera del portafolio",d:"La línea Kinguard llega a EI 120 y EW 60. Para "+S.rating+" min con este criterio no hay producto en el informe técnico."});
  }
  $("palt").textContent=r.alt||"";
  $("lcap").textContent=r.cap; $("lcode").textContent=r.mark; $("ltype").innerHTML=r.type;

  if(p){
    const f=fits(p,S.w,S.h);
    C.push(f.ok&&f.okMin?{s:"ok",t:"Dimensiones dentro de fabricación",d:S.w+" × "+S.h+" mm cabe en el máximo de "+p.max[0]+" × "+p.max[1]+" mm."}
      :!f.ok?{s:"gap",t:"Excede el tamaño máximo",d:"El máximo de "+p.name+" es "+p.max[0]+" × "+p.max[1]+" mm. Dividir el vano con un parteluz del sistema homologado."}
      :{s:"warn",t:"Por debajo del tamaño mínimo",d:"El mínimo de fabricación es "+(p.minD?p.minD.join(" × "):"100 × 100")+" mm."});
    if(p.exactW)C.push({s:"info",t:"Medidas exactas antes de templar",d:"El DFB no se puede cortar ni perforar después del templado. Tomar medidas finales en obra."});
    else C.push({s:"info",t:"Recortable en planta INGEGLASS",d:"Las láminas Kinguard se cortan a la medida del vano en la planta de INGEGLASS antes del montaje."});
    if(p.comp)C.push({s:"info",t:"Ensayos europeos del fabricante",d:"Hay informes de ensayo BS EN 1364 (elementos no portantes) y BS EN 1634 (puertas) para las gamas KINGUARD y FLAMGUARD. Se verifica el informe que aplica a la clase, composición, tamaño, marco e instalación de este proyecto."});
  }

  if(S.mk==="us"){
    C.push({s:"warn",t:"Informe ASTM E119 de referencia",d:"Hay un informe Intertek (230911017GZC-001, sistema FGS-2030) ensayado según ASTM E119-22 durante 120 min con chorro de manguera. El propio informe aclara que no es una certificación, y su vínculo con la línea Kinguard está pendiente de validación técnica."});
    C.push({s:"gap",t:"Listado y etiqueta en EE. UU.",d:"Un informe de ensayo no reemplaza la etiqueta. El IBC exige vidrio listado y etiquetado de forma permanente por una agencia aprobada"+(r.resistive?"":", y para esta marca el ensayo de puerta o ventana (NFPA 252 o NFPA 257)")+". Sin ese listado el inspector no puede aprobarlo."});
    if(r.hose)C.push({s:"warn",t:"Chorro de manguera",d:"La marca "+r.mark+" incluye H u OH. El informe ASTM E119 de referencia incluye chorro de manguera; el informe EN no. Validar que aplique a Kinguard y cubra el tamaño y la configuración de este vano."});
    if(r.resistive)C.push({s:"ok",t:"Criterio térmico equivalente",d:"El límite EI de 140 K coincide con el de ASTM E119 (250 °F, unos 139 K). El aislamiento de Kinguard EI es el argumento técnico."});
    if(S.app==="door"||S.app==="sidelite")C.push({s:"gap",t:"Vidrio de seguridad en puertas",d:"IBC 2406 exige vidrio de seguridad ensayado con CPSC 16 CFR 1201. Kinguard tiene EN 12600 clase A, que debe revalidarse con la norma estadounidense."});
    C.push({s:"info",t:"Instalación e inspección",d:"NFPA 80 regula el montaje y la inspección de puertas y ventanas cortafuego. El vidrio y el marco deben estar listados como conjunto."});
    if(S.sector==="hosp"){N(r,"NFPA 101 caps. 18 y 19","NFPA 99");C.push({s:"info",t:"Hospitales",d:"NFPA 101 rige los compartimientos de humo y las rutas de evacuación hospitalaria; los hospitales que facturan a Medicare deben cumplirla."})}
    if(S.sector==="dc"){N(r,"NFPA 75","FM Global DS 5-32");C.push({s:"info",t:"Centros de datos",d:"FM DS 5-32 pide limitar ventanas hacia salas de equipos. Donde se necesite visibilidad, el vidrio debe mantener la resistencia del muro."})}
  }else{
    C.push({s:"ok",t:"Evidencia de ensayo aceptable",d:"La NSR-10 no impone un sistema de etiquetado como el IBC. El informe EN 1363 / EN 13501-2 de Kinguard sirve como soporte ante el diseñador y el cuerpo de bomberos, que revisa según la Ley 1575 de 2012."});
    C.push({s:"info",t:"Requisito por ocupación",d:"El Título J fija la resistencia por grupo de ocupación y elemento, y el Título K define los medios de evacuación. Confirmar los minutos con el diseñador del proyecto."});
    if(S.crit!=="EI"&&(S.sector==="hosp"||S.app==="wall"))C.push({s:"warn",t:"Criterio débil para evacuación",d:"En escaleras, pasillos protegidos y hospitales el informe técnico recomienda EI: el algodón en la cara protegida no debe encenderse."});
    if(S.sector==="hosp")C.push({s:"info",t:"Hospitales",d:"Ocupación institucional de salud. Referencia del portafolio: Hospital 9 de Julho (Brasil) con Kinguard EI 90."});
    if(S.sector==="dc"){N(r,"FM Global DS 5-32","NFPA 75");C.push({s:"info",t:"Centros de datos",d:"Aunque la NSR-10 no lo exija, muchas aseguradoras aplican FM DS 5-32 y NFPA 75. Ofrecerlo como diferencial en la especificación."})}
    C.push({s:"info",t:"Sistema de fijación",d:"Perfil de acero galvanizado 25 × 50 × 2 mm con revestimiento inox 304, placa ignífuga perimetral de 20 mm, cinta de humo y calzos."});
  }
  if(S.sector==="og"){N(r,"ASTM F2912","USCG clases A / H");C.push({s:"gap",t:"Hidrocarburos y explosión",d:"Las clases marinas H se ensayan con la curva de hidrocarburos y el riesgo de explosión exige ASTM F2912. El informe Kinguard no cubre ninguno de los dos; validar con fábrica antes de ofertar."})}

  const order={gap:0,warn:1,ok:2,info:3};
  C.sort((a,b)=>order[a.s]-order[b.s]);
  $("checks").innerHTML=C.map(c=>`<li><div><span class="pill s-${c.s}">${LBL[c.s]}</span></div><div><h4>${c.t}</h4><p>${c.d}</p></div></li>`).join("");
  const cnt={};C.forEach(c=>cnt[c.s]=(cnt[c.s]||0)+1);
  $("sum").innerHTML=["gap","warn","ok"].filter(k=>cnt[k]).map(k=>`<span class="pill s-${k}">${cnt[k]} ${LBL[k].toLowerCase()}${cnt[k]>1&&k==="gap"?"s":""}</span>`).join("");
  $("norms").innerHTML=r.N.map(n=>`<span class="norm">${n}</span>`).join("");
  buildSpec(r,p,C);
  LASTR=r; if(typeof renderSel==="function"&&$("time-opts"))try{renderSel()}catch(e){}
  try{localStorage.setItem("kg-state",JSON.stringify(S))}catch(e){}
}
function N(r,...a){r.N.push(...a)}

function buildSpec(r,p,C){
  const lines=[
    "INGEGLASS CORTAFUEGO · ESPECIFICACIÓN DE VIDRIO KINGUARD",
    "Referencia: "+REF+" · "+new Date().toLocaleDateString("es-CO",{day:"2-digit",month:"long",year:"numeric"}),
    "",
    "Mercado: "+(S.mk==="us"?"Estados Unidos (IBC / NFPA)":"Colombia (NSR-10)"),
    "Sector: "+SECT[S.sector]+(S.sector==="dc"&&S.ess?" · recinto de baterías/ESS":""),
    "Elemento: "+APP[S.app],
    "Resistencia exigida: "+S.rating+" min",
    "Módulo: "+S.w+" × "+S.h+" mm · "+f2(S.w*S.h/1e6)+" m²",
    "Cantidad: "+S.n+" módulo"+(S.n>1?"s":"")+" · "+f2(S.w*S.h*S.n/1e6)+" m² en total",
    "",
    "Peso: "+(p&&weight(p,S.w,S.h)?weight(p,S.w,S.h).calc+" Total: "+$("pw").textContent+".":"por confirmar con el fabricante"),
    "Producto: "+(p?p.name+" · "+(compFor(p)?compFor(p).k[0]+" · "+compFor(p).k[1]:(p.t[0]===p.t[1]?p.t[0]:p.t[0]+"–"+p.t[1]))+" mm":"Sin producto en portafolio"),
    (p&&compFor(p)&&compFor(p).f?"Alternativa intercapa rígida: FLAMGUARD "+p.name.split(" ").slice(1).join(" ")+" · "+compFor(p).f[0]+" · "+compFor(p).f[1]+" mm":""),
    (S.mk==="us"?"Marca IBC requerida: ":"Clasificación EN: ")+r.mark,
    r.alt?"Alternativa: "+r.alt:"",
    "",
    "Sistema: vidrio + perfil acero galvanizado con revestimiento inox 304,",
    "placa ignífuga perimetral 20 mm, cinta de humo, calzos de asentamiento.",
    "",
    "Normas: "+r.N.join("; "),
    "",
    "Pendientes:",
    ...C.filter(c=>c.s==="gap"||c.s==="warn").map(c=>"- "+c.t+": "+c.d),
    "",
    "Documentos a entregar: informe de ensayo vigente, ficha técnica,",
    "instrucciones de instalación y garantía.",
    "",
    "CONTACTO · INGEGLASS Templados · Cortafuego con tecnología KINGUARD®",
    "WhatsApp: +57 301 431 0177",
    "Correo: mcvconsultingcomercio@gmail.com",
    "Dirección: Carrera 38 # 110-63, Barranquilla, Colombia",
    "Web: www.ingeglass-templados.com · Instagram @ingeglass",
    "Consultor comercializador: MCV Consulting SAS"
  ].filter((l,i,a)=>!(l===""&&a[i-1]===""));
  $("spec").textContent=lines.join("\n");
  LAST={prod:p?p.name:"Sin producto en portafolio",mark:r.mark};
}

/* ---- Solicitud de cotización: el correo con código de referencia es el registro comercial ---- */
const TO="mcvconsultingcomercio@gmail.com", WA="573014310177";
const LF=["nombre","empresa","cargo","ciudad","correo","tel","obra","cant","etapa","coment"];
function readLead(){const o={};LF.forEach(k=>o[k]=$("l-"+k).value.trim());return o}
try{const d=JSON.parse(localStorage.getItem("kg-lead")||"null");if(d)LF.forEach(k=>{if(d[k])$("l-"+k).value=d[k]})}catch(e){}
$("lead").addEventListener("input",()=>{try{localStorage.setItem("kg-lead",JSON.stringify(readLead()))}catch(e){}});
$("lead").addEventListener("submit",e=>{
  e.preventDefault();
  const L=readLead(), err=$("l-err"), miss=[];
  if(!L.nombre)miss.push("nombre");
  if(!L.empresa)miss.push("empresa");
  if(!/^\S+@\S+\.\S+$/.test(L.correo))miss.push("un correo válido");
  if(L.tel.replace(/\D/g,"").length<7)miss.push("un celular de contacto");
  if(!$("l-auth").checked)miss.push("la autorización de tratamiento de datos");
  if(miss.length){err.textContent="Falta "+miss.join(", ")+".";err.hidden=false;return}
  err.hidden=true;
  const subj="Solicitud de cotización Kinguard · "+REF+" · "+L.empresa;
  const body=[
    "Hola, MCV Consulting:","",
    "Solicito cotización para vidrio cortafuego INGEGLASS con tecnología Kinguard.","",
    "REFERENCIA: "+REF,
    "FECHA: "+new Date().toLocaleString("es-CO"),"",
    "DATOS DEL CONTACTO",
    "Nombre: "+L.nombre,
    "Empresa: "+L.empresa,
    "Cargo: "+L.cargo,
    "Ciudad: "+(L.ciudad||"—"),
    "Correo: "+L.correo,
    "Celular / WhatsApp: "+L.tel,"",
    "PROYECTO",
    "Obra: "+(L.obra||"—"),
    "Cantidad aproximada: "+(L.cant||"—"),
    "Etapa: "+L.etapa,
    "Comentarios: "+(L.coment||"—"),"",
    "Autorizó el tratamiento de datos (Ley 1581 de 2012): Sí","",
    "--- FICHA TÉCNICA ---",
    $("spec").textContent
  ].join("\n");
  $("m-ref").textContent="Referencia "+REF;
  $("m-to").textContent=TO; $("m-subj").textContent=subj; $("m-body").textContent=body;
  const enc=encodeURIComponent;
  $("m-gmail").href="https://mail.google.com/mail/?view=cm&fs=1&to="+enc(TO)+"&su="+enc(subj)+"&body="+enc(body);
  $("m-mailto").href="mailto:"+TO+"?subject="+enc(subj)+"&body="+enc(body);
  const waTxt="Hola, MCV Consulting. Solicito cotización de vidrio cortafuego Kinguard.\nReferencia: "+REF+"\n"+L.nombre+" · "+L.empresa+(L.ciudad?" · "+L.ciudad:"")+"\nObra: "+(L.obra||"—")+"\nProducto: "+LAST.prod+" · "+LAST.mark+" · "+S.w+" × "+S.h+" mm · "+S.n+" módulo"+(S.n>1?"s":"")+" · "+f2(S.w*S.h*S.n/1e6)+" m²"+(L.cant?" · "+L.cant:"")+"\nCorreo: "+L.correo;
  $("m-wa").href="https://wa.me/"+WA+"?text="+enc(waTxt);
  const btn=$("l-submit");
  btn.disabled=true; btn.textContent="Enviando…";
  sendLead(L).then(showMailCard).finally(()=>{btn.disabled=false;btn.textContent="Enviar solicitud"});
});

/* ---- Envío a la API: guarda la solicitud y dispara los correos. Si falla, queda el envío manual ---- */
const API=import.meta.env.VITE_API_URL||"";
async function sendLead(L){
  const payload={...L,ref:REF,auth:true,producto:LAST.prod,marca:LAST.mark,ficha:$("spec").textContent,website:$("l-website").value,
    seleccion:{mk:S.mk,sector:S.sector,ess:S.ess,app:S.app,rating:S.rating,crit:S.crit,w:S.w,h:S.h,n:S.n}};
  try{
    const r=await fetch(API+"/api/leads",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    const data=await r.json().catch(()=>({}));
    return {ok:r.ok,data,correo:L.correo};
  }catch(e){return {ok:false,data:{},correo:L.correo}}
}
function showMailCard(res){
  const sent=res.ok;
  $("m-eyebrow").textContent=sent?"Solicitud enviada":"Envío manual";
  $("m-status").textContent=sent
    ?(res.data.emails&&res.data.emails.cliente
      ?"Recibimos su solicitud. Le enviamos una copia con su ficha a "+res.correo+". Un asesor le responderá con la cotización."
      :"Recibimos su solicitud. Un asesor le responderá con la cotización. Conserve el código de referencia.")
    :(res.data.error&&res.data.details?"Revise los datos: "+Object.values(res.data.details).flat().join(", ")+". ":"No pudimos enviar la solicitud automáticamente. ")+"Puede enviarla por uno de estos medios; conserve el código de referencia.";
  ["m-gmail","m-mailto","m-copy","m-fallback"].forEach(id=>$(id).hidden=sent);
  $("m-wa").textContent=sent?"Escribirnos por WhatsApp":"Enviar por WhatsApp";
  if(sent){try{sessionStorage.removeItem("kg-ref")}catch(e){}}
  $("lead-panel").hidden=true; $("mail-card").hidden=false;
  $("mail-card").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
}
$("m-edit").addEventListener("click",()=>{$("mail-card").hidden=true;$("lead-panel").hidden=false});
$("m-copy").addEventListener("click",()=>{
  const b=$("m-copy"),t="Para: "+TO+"\nAsunto: "+$("m-subj").textContent+"\n\n"+$("m-body").textContent;
  const fall=()=>{const r=document.createRange();r.selectNodeContents($("m-body"));const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent="Texto seleccionado"};
  try{navigator.clipboard.writeText(t).then(()=>{b.textContent="Copiado";setTimeout(()=>b.textContent="Copiar correo completo",1600)},fall)}catch(e){fall()}
});
$("cta").addEventListener("click",()=>{showTab("ficha");try{history.replaceState(null,"","#ficha")}catch(e){};scrollTo({top:0})});

function curve(){
  const EN=[[0,20],[5,576],[10,678],[30,842],[60,945],[90,1006],[120,1049]];
  const AS=[[0,20],[5,538],[10,704],[30,843],[60,927],[120,1010]];
  const W=560,H=280,L=48,Rt=16,T=14,B=36,x=t=>L+t/120*(W-L-Rt),y=c=>T+(1-c/1100)*(H-T-B);
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Curvas de temperatura EN 1363 y ASTM E119">`;
  [0,200,400,600,800,1000].forEach(c=>{s+=`<line x1="${L}" x2="${W-Rt}" y1="${y(c)}" y2="${y(c)}" stroke="var(--line)" stroke-width="1"/><text x="${L-8}" y="${y(c)+4}" text-anchor="end" font-size="11" fill="var(--muted)" font-family="IBM Plex Mono,monospace">${c}</text>`});
  [0,30,60,90,120].forEach(t=>{s+=`<text x="${x(t)}" y="${H-B+18}" text-anchor="middle" font-size="11" fill="var(--muted)" font-family="IBM Plex Mono,monospace">${t} min</text>`});
  s+=`<text x="${L}" y="${T-2}" font-size="11" fill="var(--muted)" font-family="IBM Plex Mono,monospace">°C</text>`;
  const pl=(d,c,w,dash)=>`<polyline fill="none" stroke="${c}" stroke-width="${w}" ${dash?'stroke-dasharray="5 4"':""} points="${d.map(p=>x(p[0])+","+y(p[1])).join(" ")}"/>`;
  s+=pl(AS,"var(--muted)",2,true)+pl(EN,"var(--accent)",2.5);
  EN.slice(1).forEach(p=>{s+=`<circle cx="${x(p[0])}" cy="${y(p[1])}" r="3.5" fill="var(--accent)"/>`});
  s+=`<text x="${x(120)-4}" y="${y(1049)-8}" text-anchor="end" font-size="11.5" fill="var(--ink)" font-family="IBM Plex Mono,monospace">1049 °C</text>`;
  $("curve").innerHTML=s+"</svg>";
}

const NICHES=[
  {t:"Centros de datos",w:"Ventanas de salas de monitoreo, visores en puertas, divisiones de salas eléctricas, UPS y baterías.",p:"Kinguard EI 60 · EI 90",n:"FM DS 5-32 y NFPA 75 en Colombia vía aseguradora; en EE. UU., W obligatorio en recintos ESS.",q:"¿Qué ventanas necesita para operar la sala sin abrir una brecha en el muro cortafuego?"},
  {t:"Hospitales y clínicas",w:"Particiones de sectores críticos, pasillos protegidos, puertas de compartimientos de humo.",p:"Kinguard EI 60 · EI 90",n:"NSR-10 J/K, ocupación institucional; NFPA 101 en EE. UU. Referencia: Hospital 9 de Julho con EI 90.",q:"¿Dónde necesita ver al paciente sin perder la sectorización?"},
  {t:"Corporativo y aeropuertos",w:"Cerramientos de escaleras, divisiones de oficinas, puentes de acceso, techos vidriados.",p:"Kinguard EI 30 · EI 60 · DFB Clase E",n:"Referencias: Loeb Capote (EI 60), Aeropuerto de Düsseldorf, Commerzbank Frankfurt (EI 30).",q:"¿Qué tramos de la ruta de evacuación quiere mantener transparentes?"},
  {t:"Petróleo y gas",w:"Salas de control, edificios modulares de instrumentación, cabinas cercanas a proceso.",p:"Kinguard EI 60 · EI 120 (validar)",n:"Curva de hidrocarburos (clase H) y explosión (ASTM F2912) fuera del alcance del informe actual.",q:"¿El vidrio enfrenta incendio de hidrocarburos u onda expansiva, o solo incendio celulósico?"}
];
$("niches").innerHTML=NICHES.map(n=>`<div class="panel niche"><h3>${n.t}</h3><dl><dt>Dónde entra</dt><dd>${n.w}</dd><dt>Producto</dt><dd>${n.p}</dd><dt>Gancho normativo</dt><dd>${n.n}</dd></dl><p class="q">${n.q}</p></div>`).join("");

document.querySelectorAll("[data-mk]").forEach(b=>b.addEventListener("click",()=>{S.mk=b.dataset.mk;render()}));
["sector","app","crit"].forEach(k=>$(k).addEventListener("change",e=>{S[k]=e.target.value;render()}));
$("rating").addEventListener("change",e=>{S.rating=+e.target.value;render()});
["w","h","n"].forEach(k=>$(k).addEventListener("input",e=>{const v=k==="n"?Math.round(+e.target.value):+e.target.value;if(v>0){S[k]=v;render()}}));
$("ess").addEventListener("change",e=>{S.ess=e.target.checked;render()});
$("copy").addEventListener("click",()=>{
  const t=$("spec").textContent,b=$("copy");
  const done=()=>{b.textContent="Copiado";setTimeout(()=>b.textContent="Copiar texto",1600)};
  const fall=()=>{const r=document.createRange();r.selectNodeContents($("spec"));const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent="Texto seleccionado"};
  try{navigator.clipboard.writeText(t).then(done,fall)}catch(e){fall()}
});
document.querySelectorAll(".cp").forEach(b=>b.addEventListener("click",()=>{
  const t=b.dataset.copy,lab=b.textContent;
  const done=()=>{b.textContent="Copiado";setTimeout(()=>b.textContent=lab,1600)};
  try{navigator.clipboard.writeText(t).then(done,()=>{b.textContent=t})}catch(e){b.textContent=t}
}));
/* ---- Selección técnica en tres pasos (ficha KINGUARD / FLAMGUARD) ---- */
let LASTR=null;
const TIMES={EI:[30,60,90,120],EW:[30,60],E:[]};
function selKind(){return S.app==="door"?"visor":"panel"}
function selKey(){const n=S.crit,t=S.rating;return n==="E"?"DFB":(n+t)}
function renderSel(){
  const kind=selKind(),need=S.crit,t=S.rating;
  document.querySelectorAll('#selector .opt[data-k="kind"]').forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===kind));
  document.querySelectorAll('#selector .opt[data-k="need"]').forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===need));
  const avail=TIMES[need]||[];
  $("time-opts").innerHTML=[30,60,90,120].map(m=>`<button type="button" class="opt" data-k="time" data-v="${m}" aria-pressed="${avail.includes(m)&&m===t}" ${avail.includes(m)?"":"disabled"}><b>${m}</b><span>min</span></button>`).join("");
  $("time-hint").textContent=need==="E"?"Los tiempos de la clase E (DFB alto potasio) están pendientes de validación técnica con el fabricante.":need==="EW"?"La línea EW llega hasta 60 minutos.":(t===30?"EI 30: la ficha KINGUARD / FLAMGUARD detalla composición desde EI 60.":"La ficha detalla composición para EI 60, 90 y 120.");
  const out=[],key=selKey(),p=P[key];
  if(need==="EI"&&p&&p.comp){
    const k=p.comp[kind],f=p.flam[kind],lab=p.name.split(" ").slice(1).join(" ");
    out.push(`<div class="res main"><span class="tag">Recomendado · intercapa semirrígida</span><span class="nm">KINGUARD ${lab}</span><span class="cmp">${k[0]}</span><span class="th">${k[1]} mm</span><span class="wkg">${f1(kgm2(k[0]))} kg/m² · ${f1(kgm2(k[0])*S.w*S.h*S.n/1e6)} kg en ${f2(S.w*S.h*S.n/1e6)} m²</span><span class="wcalc">Vidrio ${glassLayers(k[0])} = ${glassMM(k[0])} mm × 2,5. Sin la intercapa.</span><span class="ds">${kind==="visor"?"Dos templados de 5 mm":"Dos templados de 6 mm"} y una sola cámara de intercapa. Menor espesor y peso, fácil de integrar en perfilería.</span></div>`);
    out.push(`<div class="res"><span class="tag">Alternativa · intercapa rígida</span><span class="nm">FLAMGUARD ${lab}</span><span class="cmp">${f[0]}</span><span class="th">${f[1]} mm</span><span class="wkg">${f1(kgm2(f[0]))} kg/m² · ${f1(kgm2(f[0])*S.w*S.h*S.n/1e6)} kg en ${f2(S.w*S.h*S.n/1e6)} m²</span><span class="wcalc">Vidrio ${glassLayers(f[0])} = ${glassMM(f[0])} mm × 2,5. Sin la intercapa.</span><span class="ds">Multilaminado de templados con capas de 5 mm. Para proyectos que piden intercapa rígida.</span></div>`);
  }else if(need==="EI"&&p){
    out.push(`<div class="res main"><span class="tag">Recomendado</span><span class="nm">${p.name.toUpperCase()}</span><span class="cmp">Composición por confirmar con el fabricante</span><span class="th">${p.t[0]}–${p.t[1]} mm</span><span class="ds">Laminado intumescente, integridad y aislamiento. Recortable en planta INGEGLASS.</span></div>`);
    out.push(`<div class="res"><span class="tag">FLAMGUARD</span><span class="nm">Desde EI 60</span><span class="ds">La gama de intercapa rígida empieza en 60 minutos. Si el proyecto lo permite, EI 60 da más margen de seguridad.</span></div>`);
  }else if(need==="EW"&&p){
    out.push(`<div class="res main"><span class="tag">Recomendado · radiación reducida</span><span class="nm">${p.name.toUpperCase()}</span><span class="th">${p.t[0]} mm</span><span class="ds">Laminado de radiación reducida, hasta 2440 × 1830 mm. Recortable en planta INGEGLASS.</span></div>`);
    out.push(`<div class="res"><span class="tag">Tenga en cuenta</span><span class="ds">EW no aísla el calor por completo. En escaleras, pasillos de evacuación y hospitales se recomienda EI.</span></div>`);
  }else if(need==="E"){
    out.push(`<div class="res main"><span class="tag">Recomendado · integridad</span><span class="nm">DFB ALTO POTASIO</span><span class="th">5–15 mm</span><span class="ds">Monolítico templado, hasta 2400 × 5000 mm. Se fabrica a la medida exacta: no se corta después.</span></div>`);
    out.push(`<div class="res"><span class="tag">Tenga en cuenta</span><span class="ds">No contiene el calor radiante. Sus tiempos de resistencia están pendientes de validación técnica.</span></div>`);
  }
  if(S.mk==="us"&&LASTR&&LASTR.prod&&LASTR.prod!==key)
    out.push(`<div class="res note"><span class="tag">Norma de EE. UU.</span><span class="ds" style="color:var(--ink)">Para este elemento el IBC exige la marca <b>${LASTR.mark}</b>. La verificación recomienda <b>${P[LASTR.prod].name}</b>.</span></div>`);
  $("sel-result").innerHTML=out.join("");
  const rows=[];
  ["K","F"].forEach(b=>[60,90,120].forEach(m=>{const q=P["EI"+m],c=b==="K"?q.comp[kind]:q.flam[kind];rows.push(`<tr class="${b==="F"?"flam":""} ${need==="EI"&&t===m?"hit":""}"><td><b>${b==="K"?"KINGUARD":"FLAMGUARD"}</b></td><td class="cl">EI ${m}</td><td class="mono">${c[0]}</td><td><b>${c[1]} mm</b></td><td class="mono">${f1(kgm2(c[0]))} kg/m²</td></tr>`)}));
  $("sel-table").innerHTML=`<div class="eyebrow" style="margin-bottom:8px">${kind==="visor"?"Visores para puertas cortafuego · vidrio templado de 5 mm":"Paneles grandes para muros, particiones y fachadas · vidrio templado de 6 mm"}</div><div class="tablewrap"><table><thead><tr><th>Marca</th><th class="cl">Clase</th><th>Composición (mm)</th><th>Espesor${kind==="panel"?" nominal":""}</th><th>Peso</th></tr></thead><tbody>${rows.join("")}</tbody><caption>${kind==="visor"?"5T":"6T"} = vidrio totalmente templado de ${kind==="visor"?5:6} mm. El número sin T es el espesor de la intercapa resistente al fuego. Peso = espesor total de los vidrios × 2,5 kg/m²; la intercapa no se suma. Ensayos europeos: BS EN 1364 (elementos no portantes) y BS EN 1634 (puertas). Fuente: ficha KINGUARD / FLAMGUARD, Guangdong Mingan.</caption></table></div>`;
}
$("selector").addEventListener("click",e=>{
  const b=e.target.closest(".opt");if(!b||b.disabled)return;
  const k=b.dataset.k,v=b.dataset.v;
  if(k==="kind")S.app=v==="visor"?"door":(S.app==="door"?"wall":S.app);
  if(k==="need"){S.crit=v;if(v==="EW"&&S.rating>60)S.rating=60;if(v!=="E"&&!TIMES[v].includes(S.rating))S.rating=60}
  if(k==="time")S.rating=+v;
  render();
});
$("sel-verify").addEventListener("click",()=>$("verify").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"}));

/* ---- Presentación comercial ---- */
const CHAPTERS=[{"i": 0, "t": "Qué es el vidrio cortafuego y qué exige la norma"}, {"i": 3, "t": "Clases, tiempos y funcionamiento del vidrio"}, {"i": 7, "t": "Líneas KINGUARD y FLAMGUARD: composición y ensayos"}, {"i": 12, "t": "Comparativa con tres sistemas de Estados Unidos"}, {"i": 15, "t": "Aplicaciones del vidrio cortafuego"}, {"i": 16, "t": "Segmentos con necesidad: centros de datos y petróleo y gas"}, {"i": 20, "t": "Sistema completo, especificación y contacto"}];
const SL=[...document.querySelectorAll("#stage .sl")], wrap=$("stagewrap"), stage=$("stage");
let cur=0;
function fit(){const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;const s=Math.min(w/1920,h/1080);stage.style.transform=`translate(${(w-1920*s)/2}px,${(h-1080*s)/2}px) scale(${s})`}
$("thumbs").innerHTML=SL.map((_,i)=>`<button type="button" data-i="${i}" aria-label="Diapositiva ${i+1}">${String(i+1).padStart(2,"0")}</button>`).join("");
$("chapters").innerHTML=CHAPTERS.map((c,k)=>`<button type="button" data-i="${c.i}">${c.t}</button>`).join("");
function go(i){
  cur=Math.max(0,Math.min(SL.length-1,i));
  SL.forEach((s,k)=>s.hidden=k!==cur);
  $("d-count").textContent=(cur+1)+" / "+SL.length;
  $("d-prev").disabled=cur===0; $("d-next").textContent=cur===SL.length-1?"Solicitar cotización →":"Siguiente →";
  document.querySelectorAll("#thumbs button").forEach((b,k)=>b.setAttribute("aria-current",k===cur));
  let ch=0;CHAPTERS.forEach((c,k)=>{if(c.i<=cur)ch=k});
  document.querySelectorAll("#chapters button").forEach((b,k)=>b.setAttribute("aria-current",k===ch));
  try{sessionStorage.setItem("kg-slide",cur)}catch(e){}
}
$("thumbs").addEventListener("click",e=>{const b=e.target.closest("button");if(b)go(+b.dataset.i)});
$("chapters").addEventListener("click",e=>{const b=e.target.closest("button");if(b)go(+b.dataset.i)});
$("d-prev").addEventListener("click",()=>go(cur-1));
$("d-next").addEventListener("click",()=>{if(cur===SL.length-1){goTab("ficha")}else go(cur+1)});
document.addEventListener("keydown",e=>{
  if($("tab-presentacion").hidden||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
  if(e.key==="ArrowRight"||e.key==="PageDown"){go(cur+1);e.preventDefault()}
  if(e.key==="ArrowLeft"||e.key==="PageUp"){go(cur-1);e.preventDefault()}
});
let tx=null;
wrap.addEventListener("touchstart",e=>{tx=e.touches[0].clientX},{passive:true});
wrap.addEventListener("touchend",e=>{if(tx===null)return;const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>50)go(cur+(dx<0?1:-1));tx=null});
$("d-fs").addEventListener("click",()=>{
  try{const p=document.fullscreenElement?document.exitFullscreen():wrap.requestFullscreen();if(p&&p.catch)p.catch(()=>{$("d-fs").hidden=true})}catch(e){$("d-fs").hidden=true}
});
document.addEventListener("fullscreenchange",()=>{$("d-fs").textContent=document.fullscreenElement?"Salir de pantalla completa":"Pantalla completa";requestAnimationFrame(fit)});
try{new ResizeObserver(fit).observe(wrap)}catch(e){addEventListener("resize",fit)}
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>goTab(b.dataset.go)));
function goTab(t){showTab(t);try{history.replaceState(null,"","#"+t)}catch(e){};const n=document.querySelector(".tabs");n&&n.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"})}
let startSlide=0;try{startSlide=+(sessionStorage.getItem("kg-slide")||0)}catch(e){}
go(startSlide);

const TABS=["presentacion","especificar","equivalencias","ficha","nichos"];
function showTab(id){
  document.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===id));
  TABS.forEach(t=>$("tab-"+t).hidden=t!==id);
}
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>{showTab(b.dataset.tab);try{history.replaceState(null,"","#"+b.dataset.tab)}catch(e){}}));
const h=location.hash.slice(1);showTab(TABS.includes(h)?h:"presentacion");
curve();render();
