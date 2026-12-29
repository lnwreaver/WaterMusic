(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const parts = location.pathname.split("/").filter(Boolean);
  const room = decodeURIComponent(parts[1] || "");
  let source = null, reconnect = null, lastState = null;
  const fmt = (value) => {
    const n = Math.max(0, Math.floor(Number(value) || 0));
    return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
  };
  function render(state) {
    if (!state) return;
    lastState = state;
    $("roomName").textContent = state.room || room;
    const now = state.now;
    $("title").textContent = now ? now.title : "ยังไม่มีเพลงที่กำลังเล่น";
    $("artist").textContent = now ? (now.author || "") : "รอผู้ดูแลเลือกเพลง";
    $("art").hidden = !now;
    if (now) {
      $("art").src = now.art || now.thumb || "";
      $("art").alt = now.title || "";
    } else {
      $("art").removeAttribute("src");
    }
    const playback = state.playback || {};
    const duration = Number(playback.dur || now?.duration || 0);
    const position = Number(playback.pos || 0);
    $("playState").textContent = !now ? "ว่าง" : playback.playing ? "กำลังเล่น" : "หยุดชั่วคราว";
    $("position").textContent = fmt(position);
    $("duration").textContent = fmt(duration);
    $("progress").style.width = duration > 0 ? Math.min(100, Math.max(0, position / duration * 100)) + "%" : "0%";
    const queue = Array.isArray(state.queue) ? state.queue : [];
    $("queueCount").textContent = queue.length + " เพลง";
    const list = $("queueList");
    list.replaceChildren();
    if (!queue.length) {
      const empty = document.createElement("li");
      empty.className = "empty";
      empty.textContent = "ยังไม่มีเพลงในคิว";
      list.appendChild(empty);
    } else {
      queue.forEach((item, index) => {
        const li = document.createElement("li");
        li.className = "song";
        const number = document.createElement("span");
        number.className = "number";
        number.textContent = String(index + 1);
        const title = document.createElement("span");
        title.className = "song-title";
        title.textContent = item.title || "ไม่ทราบชื่อเพลง";
        li.append(number, title);
        list.appendChild(li);
      });
    }
    $("connection").textContent = "เชื่อมต่อข้อมูลห้องแบบสดแล้ว";
  }
  async function initialLoad() {
    const response = await fetch("/wm/room?room=" + encodeURIComponent(room), { credentials: "same-origin", cache: "no-store" });
    if (response.status === 401) throw new Error("กรุณาเข้าห้องผ่าน QR หรือ PIN บนอุปกรณ์นี้ก่อน แล้วเปิดหน้าจอแสดงผลอีกครั้ง");
    if (!response.ok) throw new Error("ไม่สามารถอ่านสถานะห้องได้ (" + response.status + ")");
    render(await response.json());
  }
  function connect() {
    if (!room) { $("connection").textContent = "ไม่พบชื่อห้อง"; return; }
    if (source) source.close();
    source = new EventSource("/wm/events?role=guest&room=" + encodeURIComponent(room));
    const current = source;
    current.addEventListener("state", (event) => {
      if (source !== current) return;
      try { render(JSON.parse(event.data)); } catch (_) {}
    });
    current.addEventListener("closed", () => {
      $("connection").textContent = "ห้องนี้ถูกปิดแล้ว";
      current.close();
    });
    current.onerror = () => {
      if (source !== current) return;
      current.close();
      source = null;
      $("connection").textContent = "การเชื่อมต่อขาดหาย กำลังเชื่อมต่อใหม่…";
      clearTimeout(reconnect);
      reconnect = setTimeout(connect, 2500);
    };
  }
  initialLoad().then(connect).catch((error) => {
    $("title").textContent = "ไม่สามารถเปิดจอที่สองได้";
    $("artist").textContent = error.message;
    $("connection").textContent = "ต้องผ่านการยืนยันตัวตนในห้องก่อน";
  });
  window.addEventListener("beforeunload", () => {
    clearTimeout(reconnect);
    if (source) source.close();
  });
})();
