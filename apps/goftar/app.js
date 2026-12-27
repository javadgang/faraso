const $=s=>document.querySelector(s);
const supabaseClient=window.faraso.client;let currentUser=null;window.faraso.ready.then(u=>{currentUser=u});const logActivity=(action,details={})=>window.faraso.log("goftarnegar","گفتارنگار",action,details).catch(e=>console.error("Faraso activity log:",e));
const transcript=$("#transcript"), recordBtn=$("#recordBtn"), hint=$("#recordHint");
let recognition=null, mode="online", recording=false, deferredPrompt=null, selectedFile=null, worker=null, workerBusy=false;

const fa=n=>String(n).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
function updateCount(){const t=transcript.value.trim();$("#wordCount").textContent=fa(t?t.split(/\s+/).length:0)+" واژه"}
function setTranscribeStatus(message,type=""){const el=$("#transcribeStatus");el.textContent=message;el.className="transcribe-status"+(type?" "+type:"")}
transcript.addEventListener("input",updateCount);
document.querySelectorAll(".mode").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".mode").forEach(x=>x.classList.remove("active"));b.classList.add("active");mode=b.dataset.mode;hint.textContent=mode==="offline"?"تشخیص محلی برای فایل‌ها با موتور هوش مصنوعی انجام می‌شود.":"برای گفتار زنده از قابلیت مرورگر استفاده می‌شود."}));
let recognitionRestartTimer=null;
let recognitionRunId=0;
function updateRecordingUI(active){
 recordBtn.classList.toggle("recording",active);
 recordBtn.innerHTML=active?"<span>■</span> توقف ضبط":"<span>●</span> شروع ضبط";
}
function startRecognitionSession(runId){
 if(!recording||runId!==recognitionRunId||recognition)return;
 const C=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!C){hint.textContent="این مرورگر از تشخیص گفتار پشتیبانی نمی‌کند. از Chrome یا Edge به‌روز استفاده کن.";stopRecording();return}
 const r=new C();
 recognition=r;
 r.lang=$("#language").value;
 r.continuous=true;
 r.interimResults=true;
 r.onstart=()=>{
  if(runId!==recognitionRunId)return;
  updateRecordingUI(true);
  $("#editorState").textContent="در حال دریافت گفتار…";
  hint.textContent="در حال گوش دادن… اگر مرورگر اتصال را قطع کند، ضبط خودکار ادامه پیدا می‌کند.";
 };
 r.onresult=e=>{
  if(runId!==recognitionRunId)return;
  let finalText="",interim="";
  for(let i=e.resultIndex;i<e.results.length;i++){
   const part=e.results[i][0].transcript;
   if(e.results[i].isFinal)finalText+=part+" ";
   else interim+=part;
  }
  if(finalText){
   const existing=transcript.value.trimEnd();
   transcript.value=(existing?existing+" ":"")+finalText.trim()+" ";
   updateCount();
  }
  $("#editorState").textContent=interim?"در حال تشخیص: "+interim:"گفتار دریافت شد";
 };
 r.onerror=e=>{
  if(runId!==recognitionRunId)return;
  const fatal=["not-allowed","service-not-allowed","audio-capture"].includes(e.error);
  if(fatal){
   recording=false;
   recognitionRunId++;
   if(recognitionRestartTimer){clearTimeout(recognitionRestartTimer);recognitionRestartTimer=null}
   updateRecordingUI(false);
   hint.textContent=e.error==="audio-capture"?"میکروفون در دسترس نیست یا توسط برنامه دیگری استفاده می‌شود.": "دسترسی میکروفون داده نشد؛ مجوز میکروفون مرورگر را بررسی کن.";
   $("#editorState").textContent="ضبط متوقف شد؛ متن دریافت‌شده حفظ شده است.";
  }else{
   hint.textContent="ارتباط تشخیص گفتار موقتاً قطع شد؛ تلاش برای ادامه ضبط…";
  }
 };
 r.onend=()=>{
  if(recognition===r)recognition=null;
  if(!recording||runId!==recognitionRunId)return;
  hint.textContent="اتصال گفتار قطع شد؛ در حال وصل مجدد…";
  if(recognitionRestartTimer)clearTimeout(recognitionRestartTimer);
  recognitionRestartTimer=setTimeout(()=>{
   recognitionRestartTimer=null;
   startRecognitionSession(runId);
  },650);
 };
 try{r.start()}catch(error){
  if(recognition===r)recognition=null;
  if(recording&&runId===recognitionRunId){
   hint.textContent="شروع دوباره تشخیص ممکن نشد؛ تلاش مجدد…";
   if(recognitionRestartTimer)clearTimeout(recognitionRestartTimer);
   recognitionRestartTimer=setTimeout(()=>{recognitionRestartTimer=null;startRecognitionSession(runId)},1000);
  }
 }
}
function stopRecording(){
 if(recording)logActivity("پایان ضبط گفتار",{language:$("#language").value});
 recording=false;
 recognitionRunId++;
 if(recognitionRestartTimer){clearTimeout(recognitionRestartTimer);recognitionRestartTimer=null}
 updateRecordingUI(false);
 $("#editorState").textContent="ضبط متوقف شد؛ متن دریافت‌شده حفظ شد.";
 const r=recognition;
 recognition=null;
 if(r){r.onend=null;r.onerror=null;try{r.stop()}catch(e){}}
}
recordBtn.addEventListener("click",()=>{
 if(recording){stopRecording();return}
 if(!currentUser){hint.textContent="ابتدا در فراسو با گوگل وارد شو.";return}
 if(!window.isSecureContext){hint.textContent="برای استفاده از میکروفون، سایت باید روی HTTPS یا localhost اجرا شود.";return}
 if(!(window.SpeechRecognition||window.webkitSpeechRecognition)){hint.textContent="این مرورگر از تشخیص گفتار پشتیبانی نمی‌کند. از Chrome یا Edge به‌روز استفاده کن.";return}
 recording=true;
 logActivity("شروع ضبط گفتار",{language:$("#language").value});
 recognitionRunId++;
 updateRecordingUI(true);
 startRecognitionSession(recognitionRunId);
});
$("#language").addEventListener("change",()=>{if(recording)stopRecording()});
$("#copyBtn").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(transcript.value);$("#copyBtn").textContent="کپی شد ✓";setTimeout(()=>$("#copyBtn").textContent="کپی متن",1400)}catch(e){transcript.select();document.execCommand("copy")}});
$("#saveBtn").addEventListener("click",async()=>{const text=transcript.value.trim();if(!text){$("#editorState").textContent="ابتدا متنی وارد کن.";return}if(!currentUser){$("#editorState").textContent="نشست فراسو هنوز آماده نیست؛ صفحه را تازه‌سازی کن.";return}$("#saveBtn").disabled=true;try{await logActivity("ذخیره متن", {text:text.slice(0,12000),word_count:text.split(/\\s+/).length});$("#editorState").textContent="در تاریخچه حساب فراسو ذخیره شد ✓"}catch(error){$("#editorState").textContent="ذخیره انجام نشد: "+error.message}finally{$("#saveBtn").disabled=false}});
$("#audioFile").addEventListener("change",e=>{selectedFile=e.target.files[0]||null;const player=$("#audioPlayer"),info=$("#fileInfo"),btn=$("#transcribeBtn");if(!selectedFile){player.hidden=true;info.hidden=true;btn.disabled=true;return}if(!selectedFile.type.startsWith("audio/")){setTranscribeStatus("این فایل صوتی معتبر نیست.","error");selectedFile=null;btn.disabled=true;return}player.src=URL.createObjectURL(selectedFile);player.hidden=false;info.hidden=false;info.textContent=selectedFile.name+" · "+fa((selectedFile.size/1024/1024).toFixed(1))+" مگابایت";btn.disabled=false;setTranscribeStatus("فایل آماده تبدیل است.");logActivity("انتخاب فایل صوتی",{file_name:selectedFile.name,file_size:selectedFile.size});hint.textContent="فایل انتخاب شد؛ برای شروع روی «تبدیل فایل به متن» بزن."});
function decodeAudio(file){return new Promise(async(resolve,reject)=>{let context;try{const bytes=await file.arrayBuffer();context=new (window.AudioContext||window.webkitAudioContext)();const decoded=await context.decodeAudioData(bytes);const rate=16000;const offline=new OfflineAudioContext(1,Math.ceil(decoded.duration*rate),rate);const source=offline.createBufferSource();source.buffer=decoded;source.connect(offline.destination);source.start(0);const rendered=await offline.startRendering();const samples=rendered.getChannelData(0).slice();await context.close();resolve(samples)}catch(error){if(context)try{await context.close()}catch(e){}reject(error)}})}
function getWorker(){if(worker)return worker;worker=new Worker("./transcriber.worker.js",{type:"module"});worker.onmessage=e=>{const d=e.data||{};if(d.type==="progress"){const p=d.progress||{};const percent=typeof p.progress==="number"?Math.round(p.progress):null;setTranscribeStatus(percent!==null?"در حال دریافت موتور تشخیص گفتار… "+fa(percent)+"٪":"در حال آماده‌سازی موتور تشخیص گفتار…")}else if(d.type==="status"){setTranscribeStatus(d.message)}else if(d.type==="result"){workerBusy=false;$("#transcribeBtn").disabled=!selectedFile;$("#transcribeBtn").textContent="تبدیل فایل به متن";transcript.value=(transcript.value.trim()+" "+d.text).trim();updateCount();$("#editorState").textContent="فایل صوتی به متن تبدیل شد ✓";setTranscribeStatus("تبدیل با موفقیت انجام شد.","success");logActivity("تبدیل فایل صوتی به متن",{text:String(d.text||"").slice(0,12000),file_name:selectedFile?.name||"",word_count:String(d.text||"").trim().split(/\\s+/).filter(Boolean).length})}else if(d.type==="error"){workerBusy=false;$("#transcribeBtn").disabled=!selectedFile;$("#transcribeBtn").textContent="تلاش دوباره برای تبدیل";setTranscribeStatus("خطا: "+d.message,"error")}};worker.onerror=e=>{workerBusy=false;$("#transcribeBtn").disabled=!selectedFile;$("#transcribeBtn").textContent="تلاش دوباره برای تبدیل";setTranscribeStatus("خطا در راه‌اندازی موتور تشخیص. صفحه را تازه‌سازی کن و دوباره امتحان کن.","error")};return worker}
$("#transcribeBtn").addEventListener("click",async()=>{if(!selectedFile||workerBusy)return;if(!currentUser){setTranscribeStatus("ابتدا در فراسو با گوگل وارد شو.","error");return;}if(!window.isSecureContext){setTranscribeStatus("برای پردازش فایل، سایت باید روی HTTPS اجرا شود.","error");return}workerBusy=true;$("#transcribeBtn").disabled=true;$("#transcribeBtn").textContent="در حال تبدیل…";setTranscribeStatus("در حال خواندن فایل صوتی…");try{const audio=await decodeAudio(selectedFile);getWorker().postMessage({audio,language:$("#language").value},[audio.buffer])}catch(error){workerBusy=false;$("#transcribeBtn").disabled=false;$("#transcribeBtn").textContent="تلاش دوباره برای تبدیل";setTranscribeStatus("خواندن فایل ممکن نشد؛ فرمت صوتی دیگری امتحان کن. "+error.message,"error")}});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("#installBtn").hidden=false});
$("#installBtn").addEventListener("click",async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("#installBtn").hidden=true});
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
updateCount();