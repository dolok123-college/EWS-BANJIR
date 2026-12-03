/* RiverGuard EWS — seluruh data di bawah adalah data simulasi lokal. */
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const state = {
    level: 18, previous: 18, direction: 1, running: true, mode: "auto",
    threshold2: 50, threshold1: 80, soundEnabled: false, audioContext: null,
    alarmTimer: null, tick: 0, history: [], notifications: [], chart: [],
    lastAlertLevel: 3
  };
  const MAX_POINTS = 32;
  let toastTimer;

  function getAlertLevel(value) {
    if (value >= state.threshold1) return 1;
    if (value >= state.threshold2) return 2;
    return 3;
  }
  function getLevelName(level) { return `SIAGA ${level}`; }
  function getStatusText(level, value) {
    if (level === 1) return "BAHAYA — Segera waspada";
    if (level === 2) return "WASPADA — Air meningkat";
    return value >= 30 ? "Air mulai meningkat" : "Normal / aman";
  }
  function getDescription(level, value) {
    if (level === 1) return "Ketinggian air berbahaya. Hindari area selokan dan ikuti arahan petugas.";
    if (level === 2) return "Air meningkat. Warga diminta waspada dan memantau kondisi lingkungan.";
    return value >= 30 ? "Air mulai meningkat, namun masih dalam batas siaga normal." : "Ketinggian air dalam batas aman. Tetap pantau perubahan kondisi.";
  }
  function timeNow() { return new Date().toLocaleTimeString("id-ID", {hour12:false}); }
  function updateClock() {
    const now = new Date();
    $("clock").textContent = now.toLocaleTimeString("id-ID", {hour12:false});
    $("date").textContent = now.toLocaleDateString("id-ID", {weekday:"long",day:"numeric",month:"long",year:"numeric"});
  }
  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message; toast.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
  }
  function setLevel(value, options = {}) {
    const clamped = Math.max(0, Math.min(100, Number(value) || 0));
    state.previous = state.level; state.level = clamped;
    const level = getAlertLevel(clamped);
    render();
    if (options.record !== false) {
      addHistory();
      state.chart.push({time:timeNow(), value:clamped});
      if (state.chart.length > MAX_POINTS) state.chart.shift();
      drawChart();
    }
    if (level !== state.lastAlertLevel) {
      state.lastAlertLevel = level;
      createNotification(level, clamped);
    }
  }
  function render() {
    const level = getAlertLevel(state.level);
    const levelClass = `level-${level}`;
    $("waterValue").textContent = state.level.toFixed(1);
    $("visualLevel").textContent = `${state.level.toFixed(0)} cm`;
    $("chartCurrent").textContent = `${state.level.toFixed(1)} cm`;
    $("waterFill").style.height = `${state.level}%`;
    $("statusValue").textContent = getLevelName(level);
    $("statusDescription").textContent = getStatusText(level, state.level);
    $("statusDot").className = `status-dot ${level === 1 ? "red-bg" : level === 2 ? "yellow-bg" : "green-bg"}`;
    $("statusChip").className = `status-chip ${level === 1 ? "red-chip" : level === 2 ? "yellow-chip" : "green-chip"}`;
    $("statusChip").textContent = level === 1 ? "BAHAYA" : level === 2 ? "WASPADA" : "AMAN";
    $("alertBanner").className = `alert-banner ${levelClass}`;
    $("alertSymbol").textContent = level === 1 ? "!" : level === 2 ? "⚠" : "✓";
    $("alertTitle").textContent = `${getLevelName(level)} — ${level === 1 ? "KONDISI BAHAYA" : level === 2 ? "KONDISI WASPADA" : "KONDISI NORMAL"}`;
    $("alertMessage").textContent = getDescription(level, state.level);
    $("alertTime").textContent = level === 1 ? "TINDAKAN SEGERA" : "PEMANTAUAN AKTIF";
    $("trend").textContent = state.level > state.previous ? "▲ Meningkat" : state.level < state.previous ? "▼ Menurun" : "● Stabil";
    $("trend").style.color = state.level > state.previous ? "#d58b26" : "#1a9b73";
    $("lastUpdate").textContent = timeNow();
    $("modeValue").textContent = state.mode === "auto" ? "Otomatis" : "Manual";
    $("runState").textContent = state.running ? "Berjalan" : "Dijeda";
    $("runChip").textContent = state.running ? "LIVE DEMO" : "PAUSED";
    $("simulationStatus").textContent = state.running ? "● Simulasi berjalan" : "Ⅱ Simulasi dijeda";
    $("simulationStatus").style.color = state.running ? "#269b76" : "#9a8290";
    $("manualSlider").value = state.level;
    $("sliderValue").textContent = `${state.level.toFixed(0)} cm`;
    $("manualControl").classList.toggle("visible", state.mode === "manual");
    $("chartThreshold2").textContent = `${state.threshold2} cm`;
    $("chartThreshold1").textContent = `${state.threshold1} cm`;
    updateAlarm(level);
  }
  function addHistory() {
    const level = getAlertLevel(state.level);
    state.history.unshift({time:timeNow(), value:state.level, level, text:level===1?"Bahaya":level===2?"Waspada":"Normal"});
    if (state.history.length > 12) state.history.pop();
    $("historyBody").innerHTML = state.history.map(row =>
      `<tr><td>${row.time}</td><td><b>${row.value.toFixed(1)} cm</b></td><td><span class="level-pill pill-${row.level}">SIAGA ${row.level}</span></td><td>${row.text}</td></tr>`
    ).join("");
  }
  function createNotification(level, value) {
    const title = level === 1 ? "PERINGATAN DARURAT" : level === 2 ? "Peringatan Waspada" : "Kondisi Kembali Normal";
    const message = `${getLevelName(level)}: ketinggian air ${value.toFixed(1)} cm. ${getDescription(level,value)}`;
    const item = {level,title,message,time:timeNow()};
    state.notifications.unshift(item);
    if (state.notifications.length > 10) state.notifications.pop();
    $("notificationFeed").innerHTML = state.notifications.map(n =>
      `<div class="notification-item"><div class="notification-icon level-${n.level}">${n.level===1?"!":n.level===2?"⚠":"✓"}</div><div><b>${n.title}</b><p>${n.message}</p><time>${n.time}</time></div></div>`
    ).join("");
    $("notificationCount").textContent = `${state.notifications.length} NOTIFIKASI`;
    $("telegramMessage").textContent = `🔔 ${title}: ${value.toFixed(1)} cm. ${level===1?"Warga diminta menjauhi area selokan.":level===2?"Mohon tingkatkan kewaspadaan.":"Kondisi air kembali dalam batas aman."}`;
    $("whatsappMessage").textContent = `${title} — Tinggi air saat ini ${value.toFixed(1)} cm. ${level===1?"Segera hindari area selokan dan amankan diri.":level===2?"Mohon pantau lingkungan sekitar.":"Terima kasih atas kewaspadaannya."}`;
    showToast(`${title}: ketinggian air ${value.toFixed(1)} cm`);
    if (level === 1 && state.soundEnabled) playAlarm();
    if (level !== 1) stopAlarm();
  }
  function updateAlarm(level) {
    if (level === 1 && state.soundEnabled) playAlarm();
    else stopAlarm();
  }
  function playAlarm() {
    if (!state.soundEnabled || state.alarmTimer) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      state.audioContext = state.audioContext || new AudioCtx();
      if (state.audioContext.state === "suspended") state.audioContext.resume();
      const beep = () => {
        if (!state.soundEnabled || getAlertLevel(state.level) !== 1) { stopAlarm(); return; }
        const oscillator = state.audioContext.createOscillator();
        const gain = state.audioContext.createGain();
        oscillator.type = "sawtooth"; oscillator.frequency.value = 780;
        gain.gain.setValueAtTime(0.0001, state.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.12, state.audioContext.currentTime + .03);
        gain.gain.exponentialRampToValueAtTime(0.0001, state.audioContext.currentTime + .28);
        oscillator.connect(gain); gain.connect(state.audioContext.destination);
        oscillator.start(); oscillator.stop(state.audioContext.currentTime + .3);
      };
      beep(); state.alarmTimer = setInterval(beep, 650);
    } catch (error) { console.warn("Audio alarm tidak tersedia:", error); }
  }
  function stopAlarm() { if (state.alarmTimer) clearInterval(state.alarmTimer); state.alarmTimer = null; }
  function simulationStep() {
    if (!state.running || state.mode !== "auto") return;
    state.tick++;
    // Gerakan gelombang naik-turun yang dibatasi pada rentang 5–96 cm.
    const wave = Math.sin(state.tick / 12) * 1.25 + (Math.random() - .5) * 2.2;
    let next = state.level + state.direction * (1.2 + Math.random() * 2.3) + wave;
    if (next >= 96) { next = 96; state.direction = -1; }
    if (next <= 5) { next = 5; state.direction = 1; }
    setLevel(next);
  }
  function drawChart() {
    const canvas = $("waterChart");
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr); canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext("2d"); ctx.scale(dpr,dpr);
    const w=rect.width,h=rect.height,p={l:29,r:9,t:12,b:22},cw=w-p.l-p.r,ch=h-p.t-p.b;
    const y = v => p.t + ch - (v/100)*ch;
    ctx.font='9px "DM Sans"'; ctx.fillStyle="#9aa6b5"; ctx.strokeStyle="#edf1f5"; ctx.lineWidth=1;
    [0,25,50,75,100].forEach(v=>{ctx.beginPath();ctx.moveTo(p.l,y(v));ctx.lineTo(w-p.r,y(v));ctx.stroke();ctx.fillText(v,p.l-23,y(v)+3);});
    [[state.threshold2,"#e6b12e"],[state.threshold1,"#e34d5b"]].forEach(([v,c])=>{ctx.save();ctx.strokeStyle=c;ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(p.l,y(v));ctx.lineTo(w-p.r,y(v));ctx.stroke();ctx.restore();});
    const points=state.chart;
    if(points.length>1){
      const x=i=>p.l+(i/(MAX_POINTS-1))*cw;
      const grad=ctx.createLinearGradient(0,p.t,0,h-p.b);grad.addColorStop(0,"rgba(39,132,215,.22)");grad.addColorStop(1,"rgba(39,132,215,0)");
      ctx.beginPath();points.forEach((pt,i)=>i?ctx.lineTo(x(i),y(pt.value)):ctx.moveTo(x(i),y(pt.value)));
      ctx.lineTo(x(points.length-1),h-p.b);ctx.lineTo(x(0),h-p.b);ctx.closePath();ctx.fillStyle=grad;ctx.fill();
      ctx.beginPath();points.forEach((pt,i)=>i?ctx.lineTo(x(i),y(pt.value)):ctx.moveTo(x(i),y(pt.value)));
      ctx.strokeStyle="#2784d7";ctx.lineWidth=2.2;ctx.lineJoin="round";ctx.lineCap="round";ctx.stroke();
      const last=points[points.length-1];ctx.beginPath();ctx.arc(x(points.length-1),y(last.value),3.5,0,Math.PI*2);ctx.fillStyle="#2784d7";ctx.fill();
    }
    ctx.fillStyle="#9aa6b5";ctx.fillText("Awal",p.l,h-5);ctx.fillText("Sekarang",w-52,h-5);
  }
  $("startBtn").addEventListener("click",()=>{state.running=true;render();showToast("Simulasi dilanjutkan.");});
  $("pauseBtn").addEventListener("click",()=>{state.running=false;render();showToast("Simulasi dijeda.");});
  $("resetBtn").addEventListener("click",()=>{
    state.running=true;state.mode="auto";state.direction=1;state.tick=0;state.lastAlertLevel=3;
    state.history=[];state.notifications=[];state.chart=[];state.level=18;state.previous=18;
    $("modeSelect").value="auto";$("notificationFeed").innerHTML='<div class="empty-notification">Belum ada notifikasi. Sistem akan mencatat perubahan level siaga.</div>';
    $("notificationCount").textContent="0 NOTIFIKASI";$("telegramMessage").textContent="Pesan peringatan akan muncul di sini ketika level siaga berubah.";
    $("whatsappMessage").textContent="Pesan informasi kondisi air akan ditampilkan sebagai simulasi.";
    state.chart.push({time:timeNow(),value:18});addHistory();render();drawChart();showToast("Simulasi direset ke 18 cm.");
  });
  $("modeSelect").addEventListener("change",e=>{state.mode=e.target.value;render();showToast(state.mode==="manual"?"Mode manual aktif.":"Mode otomatis aktif.");});
  $("manualSlider").addEventListener("input",e=>{if(state.mode!=="manual")return;setLevel(Number(e.target.value));});
  $("thresholdForm").addEventListener("submit",e=>{
    e.preventDefault();
    const t2=Number($("threshold2").value),t1=Number($("threshold1").value);
    if(!Number.isFinite(t2)||!Number.isFinite(t1)||t2<1||t1>100||t1<=t2){
      $("settingsFeedback").textContent="Pengaturan tidak valid. Pastikan Siaga 2 lebih kecil dari Siaga 1 (1–100 cm).";
      $("settingsFeedback").style.color="#d34b57";return;
    }
    state.threshold2=t2;state.threshold1=t1;state.lastAlertLevel=getAlertLevel(state.level);
    $("settingsFeedback").textContent=`Tersimpan: Siaga 2 = ${t2} cm, Siaga 1 = ${t1} cm.`;
    $("settingsFeedback").style.color="#198760";render();drawChart();showToast("Ambang batas berhasil diperbarui.");
  });
  $("soundBtn").addEventListener("click",()=>{
    state.soundEnabled=!state.soundEnabled;$("soundState").textContent=state.soundEnabled?"Aktif":"Nonaktif";
    $("soundBtn").querySelector("b").style.color=state.soundEnabled?"#198760":"#2675d8";
    if(state.soundEnabled&&getAlertLevel(state.level)===1)playAlarm();else stopAlarm();
    showToast(state.soundEnabled?"Simulasi suara alarm diaktifkan.":"Simulasi suara alarm dinonaktifkan.");
  });
  $("clearHistoryBtn").addEventListener("click",()=>{$("historyBody").innerHTML='<tr><td colspan="4" class="empty-row">Riwayat dikosongkan.</td></tr>';state.history=[];showToast("Riwayat pemantauan dihapus.");});
  window.addEventListener("resize",drawChart);
  updateClock();setInterval(updateClock,1000);
  state.chart.push({time:timeNow(),value:state.level});addHistory();render();drawChart();
  setInterval(simulationStep,2500);
})();
