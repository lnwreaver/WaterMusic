/* WaterMusic — หน้าแรก: เข้าร่วมห้องหรือสร้างห้อง Karaoke */
(function () {
  const $ = (s) => document.querySelector(s);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} },
  };

  // ชื่อห้อง case-sensitive: เก็บตามที่พิมพ์ ไม่แต่งตัวอักษร (ตัดเฉพาะยาวเกิน 40)
  const cleanName = (v) => (v || "").trim().slice(0, 40);

  const TIC = {
    ok: '<svg class="tic" viewBox="0 0 24 24"><path d="M5 13l4.5 4.5L19 7.5"/></svg>',
    err: '<svg class="tic" viewBox="0 0 24 24"><path d="M6 6l12 12"/><path d="M18 6L6 18"/></svg>',
    info: '<svg class="tic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.5v.7"/></svg>',
  };
  const activeToasts = new Set();

  function dismissToast(t) {
    if (!t || t.classList.contains("dismiss")) return;
    clearTimeout(t._kill);
    activeToasts.delete(t);
    t.classList.remove("show");
    t.classList.add("dismiss");
    t.addEventListener("transitionend", (e) => {
      if (e.propertyName === "opacity") t.remove();
    }, { once: true });
    setTimeout(() => t.remove(), 700);
  }

  function toast(msg, kind) {
    for (const old of activeToasts) dismissToast(old);
    const k = kind === "ok" ? "ok" : kind === "err" ? "err" : "info";
    const t = document.createElement("div");
    t.className = "toast " + k;
    t.innerHTML = TIC[k] + "<span></span>";
    t.lastChild.textContent = window.t ? window.t(msg) : msg;
    document.body.appendChild(t);
    activeToasts.add(t);
    requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add("show")));
    t._kill = setTimeout(() => dismissToast(t), 2800);
  }

  function navigate(formSelector, inputSelector, pathPrefix) {
    const form = $(formSelector);
    const input = $(inputSelector);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const key = cleanName(input.value);
      if (!key) {
        toast("กรุณาใส่ชื่อห้อง", "err");
        input.focus();
        return;
      }
      store.set("wm.lastRoom", key);
      location.href = pathPrefix + encodeURIComponent(key);
    });
  }

  const lastRoom = store.get("wm.lastRoom") || "";
  $("#joinKey").value = lastRoom;
  $("#hostKey").value = "";
  navigate("#joinForm", "#joinKey", "/r/");
  navigate("#hostForm", "#hostKey", "/host/");
})();
