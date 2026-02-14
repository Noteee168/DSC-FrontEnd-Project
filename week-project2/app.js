// Simple single-file app logic — stores data in localStorage
const storage = {
  get(k){return JSON.parse(localStorage.getItem(k) || 'null')},
  set(k,v){localStorage.setItem(k, JSON.stringify(v))}
}

// App state
let state = storage.get('sb_state') || {users:{}, rooms:{}, leaderboard:{}};
function save(){ storage.set('sb_state', state) }

// Helpers
const $ = id => document.getElementById(id);
function formatTime(s){ return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0') }

// User join
let currentUser = null; let currentRoom = null;
$('joinBtn').addEventListener('click', ()=>{
  const name = $('username').value.trim(); if(!name) return alert('Masukkan nama');
  if(!state.users[name]) state.users[name] = {minutes:0, tasks:0, status:''};
  currentUser = name; save(); renderAll();
});

// Room management
$('createRoom').addEventListener('click', ()=>{
  const rn = $('roomName').value.trim(); if(!rn) return alert('Masukkan nama room');
  const id = 'room-'+Date.now(); state.rooms[id] = {id, name:rn, participants:[], statusMap:{}}; save(); renderRooms(); $('roomName').value='';
});
function renderRooms(){
  const list = $('roomsList'); list.innerHTML='';
  for(const id in state.rooms){
    const r = state.rooms[id];
    const div = document.createElement('div');
    div.className='flex items-center justify-between p-3 border rounded';
    div.innerHTML = `<div><div class="font-medium">${r.name}</div><div class="text-sm text-slate-600">${r.participants.length} peserta</div></div>`;
    const btn = document.createElement('button'); btn.className='bg-blue-600 text-white px-3 py-1 rounded'; btn.textContent='Join';
    btn.onclick = ()=>{ if(!currentUser) return alert('Masuk dulu dengan nama'); joinRoom(id) };
    div.appendChild(btn); list.appendChild(div);
  }
}
function joinRoom(id){
  const r = state.rooms[id]; if(!r) return;
  if(!r.participants.includes(currentUser)) r.participants.push(currentUser);
  currentRoom = id; save(); renderRoomView(); renderRooms();
}
$('leaveRoom').addEventListener('click', ()=>{
  if(!currentRoom) return; const r = state.rooms[currentRoom]; r.participants = r.participants.filter(u=>u!==currentUser); currentRoom=null; save(); renderAll();
});

// Status
$('setStatus').addEventListener('click', ()=>{
  const txt = $('statusText').value.trim(); if(!currentRoom) return alert('Masuk room dulu');
  const r = state.rooms[currentRoom]; r.statusMap[currentUser]=txt; state.users[currentUser].status=txt; save(); renderRoomView(); renderLeaderboard();
});

// Pomodoro timer
let timerSeconds = 25*60; let timerInterval = null; let timerMode='Work';
function renderTimer(){ $('timerDisplay').textContent = formatTime(timerSeconds); $('timerMode').textContent = timerMode }
$('startTimer').addEventListener('click', ()=>{
  if(timerInterval) return;
  timerInterval = setInterval(()=>{ timerSeconds--; if(timerSeconds<=0){
    // switch mode
    if(timerMode==='Work'){ timerMode='Break'; timerSeconds = 5*60; addMinutesForCurrentUser(25); }
    else { timerMode='Work'; timerSeconds = 25*60 }
    save(); renderLeaderboard();
  } renderTimer(); },1000)
});
$('pauseTimer').addEventListener('click', ()=>{ clearInterval(timerInterval); timerInterval=null });
$('resetTimer').addEventListener('click', ()=>{ clearInterval(timerInterval); timerInterval=null; timerMode='Work'; timerSeconds=25*60; renderTimer(); });
function addMinutesForCurrentUser(min){ if(!currentUser) return; state.users[currentUser].minutes += min; save(); renderProgress(); renderLeaderboard() }

// Progress tracker
$('addTask').addEventListener('click', ()=>{
  const t = $('taskInput').value.trim(); if(!t) return; if(!currentUser) return alert('Masuk dulu'); state.users[currentUser].tasks += 1; save(); $('taskInput').value=''; renderProgress(); renderLeaderboard();
});

// Rendering
function renderRoomView(){
  if(!currentRoom){ $('roomView').classList.add('hidden'); return }
  const r = state.rooms[currentRoom]; $('roomView').classList.remove('hidden'); $('roomTitle').textContent = r.name;
  const ul = $('participants'); ul.innerHTML=''; r.participants.forEach(u=>{ const li=document.createElement('li'); li.textContent = u + (r.statusMap[u] ? ' — '+r.statusMap[u] : ''); ul.appendChild(li) });
  $('currentStatus').textContent = r.statusMap[currentUser] || 'Belum ada status.';
}
function renderProgress(){ if(!currentUser) return; $('todayMinutes').textContent = state.users[currentUser].minutes || 0; $('tasksDone').textContent = state.users[currentUser].tasks || 0 }
function renderLeaderboard(){ const lb = $('leaderboard'); lb.innerHTML=''; const arr = Object.entries(state.users).map(([name,u])=>({name,minutes:u.minutes||0,tasks:u.tasks||0})); arr.sort((a,b)=> (b.minutes+b.tasks*5) - (a.minutes+a.tasks*5)); arr.slice(0,10).forEach(u=>{ const li = document.createElement('li'); li.textContent = `${u.name} — ${u.minutes}m • ${u.tasks} tugas`; lb.appendChild(li) }) }

function renderAll(){ renderRooms(); renderRoomView(); renderProgress(); renderLeaderboard(); renderTimer() }

// Initialize
renderAll();
