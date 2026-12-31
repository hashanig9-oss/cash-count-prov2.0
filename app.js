(() => {
  "use strict";

  const DB_NAME = "world-dominion-db";
  const DB_VERSION = 1;
  const STORE = "campaigns";
  const ACTIVE_KEY = "activeCampaignId";
  const DAY_MS = 1000;
  const $ = (selector) => document.querySelector(selector);

  const state = {
    campaign: null,
    running: false,
    speed: 1,
    timer: null,
    db: null,
    toastTimer: null
  };

  const monthNames = ["JANAR", "SHKURT", "MARS", "PRILL", "MAJ", "QERSHOR", "KORRIK", "GUSHT", "SHTATOR", "TETOR", "NËNTOR", "DHJETOR"];

  function formatDate(date) {
    const day = String(date.getUTCDate()).padStart(2, "0");
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    return `${day}.${month}.${date.getUTCFullYear()}`;
  }

  function formatLongDate(date) {
    return `${String(date.getUTCDate()).padStart(2, "0")} ${monthNames[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
  }

  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        reject(new Error("Shfletuesi nuk e mbështet IndexedDB."));
        return;
      }
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          const store = db.createObjectStore(STORE, { keyPath: "id" });
          store.createIndex("updatedAt", "updatedAt", { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Nuk u hap databaza lokale."));
    });
  }

  function dbPut(campaign) {
    return new Promise((resolve, reject) => {
      const tx = state.db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(campaign);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error("Ruajtja dështoi."));
      tx.onabort = () => reject(tx.error || new Error("Ruajtja u anulua."));
    });
  }

  function dbGet(id) {
    return new Promise((resolve, reject) => {
      const tx = state.db.transaction(STORE, "readonly");
      const request = tx.objectStore(STORE).get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error("Leximi dështoi."));
    });
  }

  function dbGetAll() {
    return new Promise((resolve, reject) => {
      const tx = state.db.transaction(STORE, "readonly");
      const request = tx.objectStore(STORE).getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error || new Error("Nuk u lexuan fushatat."));
    });
  }

  function makeId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
    return `wd-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function createCampaign(name, year) {
    const safeName = name.trim().slice(0, 48);
    const startDate = new Date(Date.UTC(Number(year), 0, 1));
    return {
      id: makeId(),
      name: safeName,
      startYear: Number(year),
      currentDate: startDate.toISOString(),
      speed: 1,
      running: false,
      historyMode: "alternative",
      difficulty: "realistic",
      contentScope: "global",
      language: "sq",
      gameMode: "both",
      status: "created",
      events: [{
        id: makeId(),
        date: startDate.toISOString(),
        type: "campaign",
        title: "Fushata u krijua",
        description: `U krijua bota "${safeName}". Historia alternative është gati të marrë formë.`
      }],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  function setCampaign(campaign) {
    state.campaign = campaign;
    localStorage.setItem(ACTIVE_KEY, campaign.id);
    render();
  }

  async function persistCampaign(showMessage = false) {
    if (!state.campaign || !state.db) return;
    state.campaign.updatedAt = new Date().toISOString();
    await dbPut(state.campaign);
    if (showMessage) showToast("Fushata u ruajt me sukses.");
  }

  function render() {
    const campaign = state.campaign;
    const date = campaign ? new Date(campaign.currentDate) : new Date(Date.UTC(1914, 0, 1));
    const dateText = formatDate(date);
    $("#gameDate").textContent = dateText;
    $("#gameYear").textContent = `VITI ${date.getUTCFullYear()}`;
    $("#statDate").textContent = dateText;
    $("#largeDate").textContent = formatLongDate(date);
    $("#statSpeed").textContent = `${state.speed}×`;
    $("#statRunState").textContent = state.running ? "Simulimi është aktiv" : "Simulimi në pauzë";
    $("#timeStatus").textContent = state.running ? "Koha po ecën në këtë fushatë" : "Simulimi është në pauzë";
    $("#statCampaign").textContent = campaign ? campaign.name : "Asnjë";
    $("#statStatus").textContent = campaign ? (state.running ? "Në zhvillim" : "Gati") : "Gati";
    $("#pausePlayButton").textContent = state.running ? "Ⅱ Ndal simulimin" : "▶ Fillo simulimin";
    $("#continueButton").disabled = !campaign;
    $("#continueButton").style.opacity = campaign ? "1" : ".55";
    document.querySelectorAll(".speed-button").forEach(button => {
      button.classList.toggle("selected", Number(button.dataset.speed) === state.speed);
    });
    renderEvents();
  }

  function renderEvents() {
    const list = $("#eventList");
    const events = state.campaign ? [...state.campaign.events].reverse().slice(0, 5) : [];
    if (!events.length) {
      list.innerHTML = '<div class="empty-state"><span>◷</span><strong>Nuk ka ende ngjarje</strong><small>Krijo një fushatë për të nisur kronikën tënde.</small></div>';
      return;
    }
    list.innerHTML = events.map(event => {
      const date = formatDate(new Date(event.date));
      return `<div class="event-row"><span class="event-marker">◆</span><div><strong>${escapeHTML(event.title)}</strong><small>${escapeHTML(event.description)}</small></div><time>${date}</time></div>`;
    }).join("");
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function addEvent(title, description, type = "system") {
    if (!state.campaign) return;
    state.campaign.events.push({
      id: makeId(),
      date: state.campaign.currentDate,
      type,
      title,
      description
    });
    if (state.campaign.events.length > 100) state.campaign.events.shift();
    renderEvents();
  }

  function advanceOneDay() {
    if (!state.campaign) {
      showToast("Së pari krijo një fushatë të re.");
      openCampaignModal();
      return;
    }
    const date = new Date(state.campaign.currentDate);
    date.setUTCDate(date.getUTCDate() + 1);
    state.campaign.currentDate = date.toISOString();
    render();
    persistCampaign().catch(() => showToast("Kujdes: dita kaloi, por ruajtja dështoi."));
  }

  function stopTimer() {
    if (state.timer !== null) {
      window.clearInterval(state.timer);
      state.timer = null;
    }
  }

  function setRunning(running) {
    if (running && !state.campaign) {
      showToast("Krijo një fushatë para se të nisësh simulimin.");
      openCampaignModal();
      return;
    }
    state.running = running;
    if (state.campaign) state.campaign.running = running;
    stopTimer();
    if (running) {
      const interval = Math.max(120, DAY_MS / state.speed);
      state.timer = window.setInterval(advanceOneDay, interval);
    }
    render();
    persistCampaign().catch(() => showToast("Nuk u ruajt statusi i simulimit."));
  }

  function setSpeed(speed) {
    state.speed = Number(speed);
    if (state.campaign) state.campaign.speed = state.speed;
    if (state.running) {
      stopTimer();
      state.timer = window.setInterval(advanceOneDay, Math.max(120, DAY_MS / state.speed));
    }
    render();
    persistCampaign().catch(() => showToast("Nuk u ruajt shpejtësia."));
  }

  function openCampaignModal() {
    $("#campaignModal").classList.remove("hidden");
    $("#modalError").textContent = "";
    $("#campaignName").focus();
  }

  function closeCampaignModal() {
    $("#campaignModal").classList.add("hidden");
  }

  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  }

  async function handleCreateCampaign() {
    const name = $("#campaignName").value.trim();
    const year = $("#startYear").value;
    if (!name) {
      $("#modalError").textContent = "Shkruaj një emër për fushatën.";
      $("#campaignName").focus();
      return;
    }
    const campaign = createCampaign(name, year);
    try {
      await dbPut(campaign);
      setCampaign(campaign);
      state.running = false;
      state.speed = 1;
      closeCampaignModal();
      showToast("Fushata e re u krijua dhe u ruajt.");
    } catch (error) {
      $("#modalError").textContent = "Nuk u ruajt fushata. Kontrollo hapësirën e shfletuesit.";
    }
  }

  async function loadActiveCampaign() {
    const id = localStorage.getItem(ACTIVE_KEY);
    if (!id) return;
    const campaign = await dbGet(id);
    if (campaign) {
      setCampaign(campaign);
      state.speed = Number(campaign.speed) || 1;
      state.running = false;
      campaign.running = false;
      render();
    }
  }

  function showView(view) {
    const titles = {
      overview: ["Paneli kryesor", "Përgatitu të shkruash historinë. Bota pret vendimet e tua."],
      map: ["Harta globale", "Harta interaktive dhe sistemi i provincave do të ndërtohen në Fazën 2."],
      country: ["Shteti im", "Administrimi i shtetit do të aktivizohet pas krijimit të hartës dhe shteteve."],
      economy: ["Ekonomia", "Sistemi ekonomik do të ndërtohet në fazat e ardhshme."],
      military: ["Ushtria", "Menaxhimi ushtarak do të ndërtohet në fazat e ardhshme."],
      diplomacy: ["Diplomacia", "Marrëdhëniet ndërkombëtare do të ndërtohen në fazat e ardhshme."],
      politics: ["Politika", "Sistemi politik do të ndërtohet në fazat e ardhshme."],
      technology: ["Teknologjia", "Pema e kërkimit do të ndërtohet në fazat e ardhshme."],
      campaigns: ["Fushatat e mia", "Fushatat ruhen lokalisht në këtë pajisje."],
      events: ["Kronika botërore", "Ngjarjet e regjistruara gjatë fushatës aktive."],
      settings: ["Cilësimet", "Konfigurimi bazë i aplikacionit."]
    };
    const info = titles[view] || titles.overview;
    $("#pageTitle").textContent = info[0];
    $("#pageSubtitle").textContent = info[1];
    document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.view === view));
    if (view !== "overview") showToast(info[1]);
    if (view === "campaigns") openCampaignModalForList();
    if (view === "events") showToast(state.campaign ? `${state.campaign.events.length} ngjarje të regjistruara.` : "Nuk ka ende fushatë aktive.");
  }

  async function openCampaignModalForList() {
    const campaigns = await dbGetAll().catch(() => []);
    if (!campaigns.length) {
      showToast("Nuk ke ende fushata të ruajtura.");
      return;
    }
    const latest = campaigns.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))[0];
    showToast(`Fushata e fundit: ${latest.name}`);
  }

  async function init() {
    try {
      state.db = await openDatabase();
      await loadActiveCampaign();
    } catch (error) {
      showToast("Ruajtja lokale nuk është e disponueshme në këtë mjedis.");
    }

    $("#startCampaignButton").addEventListener("click", openCampaignModal);
    $("#newCampaignTop").addEventListener("click", openCampaignModal);
    $("#closeModal").addEventListener("click", closeCampaignModal);
    $("#cancelCampaign").addEventListener("click", closeCampaignModal);
    $("#createCampaign").addEventListener("click", handleCreateCampaign);
    $("#campaignModal").addEventListener("click", event => {
      if (event.target === $("#campaignModal")) closeCampaignModal();
    });
    $("#campaignName").addEventListener("keydown", event => {
      if (event.key === "Enter") handleCreateCampaign();
    });
    $("#pausePlayButton").addEventListener("click", () => setRunning(!state.running));
    $("#advanceDayButton").addEventListener("click", advanceOneDay);
    document.querySelectorAll(".speed-button").forEach(button => button.addEventListener("click", () => setSpeed(button.dataset.speed)));
    $("#saveButton").addEventListener("click", () => persistCampaign(true).catch(() => showToast("Ruajtja dështoi.")));
    $("#continueButton").addEventListener("click", () => {
      if (!state.campaign) return openCampaignModal();
      setRunning(true);
    });
    $("#brandHome").addEventListener("click", () => showView("overview"));
    document.querySelectorAll("[data-view]").forEach(button => button.addEventListener("click", () => showView(button.dataset.view)));
    $("#notificationsButton").addEventListener("click", () => showToast(state.campaign ? `Kronika ka ${state.campaign.events.length} ngjarje.` : "Nuk ka njoftime të reja."));
    $("#profileButton").addEventListener("click", () => showToast("Profili i lojtarit do të zgjerohet në fazat e ardhshme."));

    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => showToast("Instalimi offline nuk u aktivizua."));
      });
    }
    render();
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state.running) {
      // Në Fazën 1 simulimi ndalet kur aplikacioni largohet, për të shmangur humbjen e kohës.
      setRunning(false);
    }
  });

  init();
})();