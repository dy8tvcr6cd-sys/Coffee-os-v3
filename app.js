const screens = [...document.querySelectorAll(".screen")];
const dockButtons = [...document.querySelectorAll(".dock button")];
const drawer = document.getElementById("drawer");
const toastEl = document.getElementById("toast");

const phases = [
  { title: "Bloom", time: 35, guide: "40g 뜸들이기" },
  { title: "1st Pour", time: 35, guide: "120g까지" },
  { title: "2nd Pour", time: 40, guide: "220g까지" },
  { title: "Final Pour", time: 30, guide: "300g까지" },
  { title: "Drawdown", time: 20, guide: "2:30~2:50 종료" }
];

let total = phases.reduce((s,p)=>s+p.time,0);
let left = total;
let timer = null;

function route(id){
  screens.forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  dockButtons.forEach(b => b.classList.toggle("active", b.textContent === dockLabel(id)));
  drawer.classList.remove("open");
  window.scrollTo({top:0, behavior:"smooth"});
}

function dockLabel(id){
  return ({home:"홈", bean:"원두", brew:"추출", culture:"커핑", partner:"입점"})[id] || "";
}

function toggleDrawer(){
  drawer.classList.toggle("open");
}

function buildPhases(){
  const list = document.getElementById("phaseList");
  if(!list) return;
  list.innerHTML = phases.map((p,i)=>`
    <div id="phase-${i}" class="phase">
      <div><b>${p.title}</b><br><span>${p.guide}</span></div>
      <strong>${p.time}s</strong>
    </div>
  `).join("");
}

function currentPhaseIndex(){
  let passed = total - left;
  let acc = 0;
  for(let i=0;i<phases.length;i++){
    acc += phases[i].time;
    if(passed < acc) return i;
  }
  return phases.length - 1;
}

function renderTimer(){
  const clock = document.getElementById("clock");
  const phase = document.getElementById("phase");
  const progress = document.getElementById("progress");
  if(!clock || !phase || !progress) return;

  const m = Math.floor(left / 60);
  const s = left % 60;
  clock.textContent = `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;

  const idx = currentPhaseIndex();
  phase.textContent = left === total ? "Ready" : phases[idx].title;

  const dash = 653 - (653 * (left / total));
  progress.style.strokeDashoffset = dash;

  document.querySelectorAll(".phase").forEach((el,i)=>{
    el.classList.toggle("current", i === idx && left < total);
  });
}

function startTimer(){
  if(timer) return;
  timer = setInterval(()=>{
    if(left <= 0){
      clearInterval(timer);
      timer = null;
      document.getElementById("phase").textContent = "Complete";
      document.getElementById("clock").textContent = "DONE";
      toast("브루잉이 완료되었습니다.");
      return;
    }
    left--;
    renderTimer();
  },1000);
}

function pauseTimer(){
  clearInterval(timer);
  timer = null;
}

function resetTimer(){
  pauseTimer();
  left = total;
  renderTimer();
}

function fixTaste(type){
  const map = {
    sour:"분쇄도를 조금 더 곱게 하거나 추출 시간을 10~15초 늘려보세요.",
    bitter:"분쇄도를 조금 더 굵게 하고 마지막 푸어를 부드럽게 줄이세요.",
    weak:"물 온도를 1~2℃ 올리거나 뜸들이기 시간을 5초 늘려보세요."
  };
  document.getElementById("fixResult").textContent = map[type];
}

function setMode(mode){
  document.getElementById("beginnerForm").classList.toggle("hidden", mode !== "beginner");
  document.getElementById("expertForm").classList.toggle("hidden", mode !== "expert");
  document.getElementById("beginnerTab").classList.toggle("on", mode === "beginner");
  document.getElementById("expertTab").classList.toggle("on", mode === "expert");
}

function saveNote(formId){
  const form = document.getElementById(formId);
  const checks = [...form.querySelectorAll("input[type=checkbox]:checked")].map(i=>i.value);
  const ranges = [...form.querySelectorAll("input[type=range]")].map(r => `${r.parentElement.textContent.trim()} ${r.value}/5`);
  const memo = form.querySelector("textarea").value.trim();
  const result = [...checks, ...ranges, memo].filter(Boolean);
  document.getElementById("noteResult").textContent = result.length ? result.join(" · ") : "기록할 내용을 먼저 선택하세요.";
  if(result.length) toast("센서리 기록이 저장되었습니다.");
}

function recommend(){
  const v = document.getElementById("tasteSelect").value;
  const map = {
    bright:"추천: 에티오피아 워시드, 게이샤, 케냐 워시드 — 밝은 산미와 플로럴 중심.",
    sweet:"추천: 브라질 내추럴, 콜롬비아 허니, 밸런스형 블렌드 — 단맛과 안정감 중심.",
    clean:"추천: 파나마 게이샤, 에티오피아 워시드 — 차 같은 질감과 클린컵 중심.",
    unique:"추천: 무산소, 코페르먼트, 실험적 프로세스 — 개성 강한 향미 중심."
  };
  document.getElementById("recommendResult").textContent = map[v] || "취향을 먼저 선택하세요.";
}

function toast(message){
  toastEl.textContent = message;
  toastEl.classList.add("show");
  setTimeout(()=>toastEl.classList.remove("show"), 1800);
}

buildPhases();
renderTimer();
route("home");
