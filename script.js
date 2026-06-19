const QUESTION_LIMIT = 50;
const AUTO_NEXT_DELAY = 1400;
const state = { currentExam: null, questions: [], index: 0, score: 0, answered: false, timer: null };
const el = {
  homeView: document.getElementById("homeView"), quizView: document.getElementById("quizView"), examGrid: document.getElementById("examGrid"),
  totalInfo: document.getElementById("totalInfo"), searchInput: document.getElementById("searchInput"), categoryFilter: document.getElementById("categoryFilter"),
  backBtn: document.getElementById("backBtn"), quizCategory: document.getElementById("quizCategory"), quizTitle: document.getElementById("quizTitle"),
  progressText: document.getElementById("progressText"), scoreText: document.getElementById("scoreText"), progressBar: document.getElementById("progressBar"),
  questionText: document.getElementById("questionText"), choices: document.getElementById("choices"), explanation: document.getElementById("explanation"),
  nextBtn: document.getElementById("nextBtn"), restartBtn: document.getElementById("restartBtn")
};
function clearAutoTimer(){ if(state.timer){ clearTimeout(state.timer); state.timer = null; } }
function shuffle(array){ const copy=[...array]; for(let i=copy.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [copy[i],copy[j]]=[copy[j],copy[i]]; } return copy; }
function setupCategories(){ [...new Set(window.examRegistry.map(e=>e.category))].sort().forEach(cat=>{ const o=document.createElement("option"); o.value=cat; o.textContent=cat; el.categoryFilter.appendChild(o); }); }
function renderExamList(){
  const k=el.searchInput.value.trim().toLowerCase(), cat=el.categoryFilter.value;
  const exams=window.examRegistry.filter(e=>{ const t=`${e.title} ${e.category}`.toLowerCase(); return (!k||t.includes(k))&&(cat==="all"||e.category===cat); });
  el.totalInfo.textContent=`${window.examRegistry.length}資格 / ${window.examRegistry.reduce((s,e)=>s+e.questionCount,0).toLocaleString()}問`;
  el.examGrid.innerHTML="";
  exams.forEach(exam=>{ const card=document.createElement("div"); card.className="exam-card"; card.innerHTML=`<span class="badge">${exam.category}</span><h3>${exam.title}</h3><p>${exam.questionCount}問からランダム${QUESTION_LIMIT}問を出題</p><button class="primary" data-exam-id="${exam.id}">開始する</button>`; el.examGrid.appendChild(card); });
  el.examGrid.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>startQuiz(btn.dataset.examId)));
}
function startQuiz(id){
  clearAutoTimer();
  const exam=window.quizData[id];
  if(!exam||!exam.questions||exam.questions.length===0){ alert("この資格の問題データが読み込めませんでした。"); return; }
  state.currentExam=exam; state.questions=shuffle(exam.questions).slice(0,Math.min(QUESTION_LIMIT,exam.questions.length)); state.index=0; state.score=0; state.answered=false;
  el.homeView.classList.add("hidden"); el.quizView.classList.remove("hidden"); el.quizCategory.textContent=exam.category; el.quizTitle.textContent=exam.title; el.restartBtn.classList.add("hidden"); el.nextBtn.classList.add("hidden");
  showQuestion();
}
function showQuestion(){
  clearAutoTimer();
  const q=state.questions[state.index]; state.answered=false; el.nextBtn.classList.add("hidden"); el.restartBtn.classList.add("hidden"); el.explanation.classList.add("hidden"); el.explanation.textContent=""; el.questionText.textContent=`Q${state.index+1}. ${q.question}`; el.choices.innerHTML="";
  q.choices.forEach((choice,idx)=>{ const b=document.createElement("button"); b.className="choice"; b.textContent=choice; b.addEventListener("click",()=>answerQuestion(idx)); el.choices.appendChild(b); });
  updateStatus();
}
function answerQuestion(sel){
  if(state.answered) return; state.answered=true;
  const q=state.questions[state.index], buttons=[...el.choices.querySelectorAll(".choice")];
  buttons.forEach((b,idx)=>{ b.disabled=true; if(idx===q.answer)b.classList.add("correct"); if(idx===sel&&idx!==q.answer)b.classList.add("wrong"); });
  if(sel===q.answer) state.score++;
  el.explanation.textContent=q.explanation + "　※自動で次の問題へ進みます。"; el.explanation.classList.remove("hidden"); updateStatus();
  state.timer=setTimeout(()=>{ if(state.index<state.questions.length-1){ state.index++; showQuestion(); } else { showResult(); } }, AUTO_NEXT_DELAY);
}
function showResult(){ clearAutoTimer(); el.questionText.textContent=`終了です。${state.questions.length}問中 ${state.score} 問正解しました。`; el.choices.innerHTML=""; el.explanation.textContent="お疲れさまでした。もう一度挑戦する場合は下のボタンを押してください。"; el.explanation.classList.remove("hidden"); el.nextBtn.classList.add("hidden"); el.restartBtn.classList.remove("hidden"); updateStatus(); }
function updateStatus(){ el.progressText.textContent=`${Math.min(state.index+1,state.questions.length)} / ${state.questions.length}`; el.scoreText.textContent=`正解 ${state.score}`; el.progressBar.style.width=`${(Math.min(state.index+1,state.questions.length)/state.questions.length)*100}%`; }
el.nextBtn.addEventListener("click",()=>{ clearAutoTimer(); if(state.index<state.questions.length-1){ state.index++; showQuestion(); } else showResult(); });
el.restartBtn.addEventListener("click",()=>startQuiz(state.currentExam.id));
el.backBtn.addEventListener("click",()=>{ clearAutoTimer(); el.quizView.classList.add("hidden"); el.homeView.classList.remove("hidden"); });
el.searchInput.addEventListener("input",renderExamList); el.categoryFilter.addEventListener("change",renderExamList);
setupCategories(); renderExamList();