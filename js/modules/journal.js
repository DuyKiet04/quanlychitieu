/* ==========================================================================
   PERSONAL JOURNAL, MOOD TRACKER & MEMORY VAULT CONTROLLER (#screen-journal)
   - Header Greeting + Daily Quote + Privacy Lock + Trash Integration
   - Daily Mood (5 Emoji + 1-5 Scale + Reason) & 7d/30d Mood Charts
   - Guided Quick Prompts, Markdown Rich Text, Auto-Save Draft
   - Multi-Photo, Video (IndexedDB Blob), Audio Memo Recorder, GPS, People & Trips
   - Monthly Mood Calendar, Monthly Album & On-This-Day Throwbacks
   ========================================================================== */
let selectedJournalStars = 5;
let selectedJournalMoodKey = "great";
let selectedQuickDailyMoodKey = "happy";
let selectedQuickDailyScale = 4;
let tempJournalPhotos = [];
let tempJournalVideos = [];
let tempJournalAudios = [];
let selectedJournalLinkedTxIds = [];
let _journalMediaRecorder = null;
let _journalRecChunks = [];
let _journalRecTimer = null;
let _journalRecSec = 0;
let _journalDraftTimer = null;
let _journalMoodChartInstance = null;
const _journalMediaUrlCache = new Map();

const JOURNAL_DRAFT_STORAGE_KEY = "finmaster_journal_draft_v1";
const MAX_JOURNAL_PHOTOS = 6;
const MAX_JOURNAL_VIDEO_BYTES = 25 * 1024 * 1024;

const JOURNAL_QUOTES = [
  "Mỗi trang nhật ký là một cái ôm nhẹ gửi tới chính mình của tương lai.",
  "Ghi lại những ngày bình dị để sau này thấy đời mình đã rực rỡ nhường nào.",
  "Cảm xúc được gọi tên là cảm xúc bắt đầu được chữa lành.",
  "Không cần viết hay, chỉ cần viết thật cho riêng mình đọc.",
  "Hôm nay trôi qua rất nhanh, nhưng kỷ niệm được giữ lại sẽ ở mãi.",
  "Biết ơn điều nhỏ bé hôm nay là cách dễ nhất để thấy mình giàu có.",
];

const JOURNAL_MOOD_META = {
  great: { label: "😄 Tuyệt vời", short: "Tuyệt vời", icon: "😄", score: 5, positive: true },
  happy: { label: "🙂 Vui vẻ", short: "Vui vẻ", icon: "🙂", score: 4, positive: true },
  neutral: { label: "😐 Bình thường", short: "Bình thường", icon: "😐", score: 3, positive: false },
  sad: { label: "😔 Buồn", short: "Buồn", icon: "😔", score: 2, positive: false },
  tired: { label: "😫 Mệt mỏi", short: "Mệt mỏi", icon: "😫", score: 1, positive: false },
};

const LEGACY_MOOD_MAP = {
  confident: "great",
  happy: "happy",
  thinking: "neutral",
  overspent: "tired",
  regret: "sad",
};

const JOURNAL_PROMPTS = {
  happened: {
    subject: "Chuyện đáng nhớ hôm nay",
    line: "**Hôm nay đã xảy ra chuyện gì:**\n- ",
    mood: "happy",
    tag: "#KyNiem",
  },
  happy_thing: {
    subject: "Điều nhỏ bé khiến mình vui",
    line: "**Điều khiến mình mỉm cười hôm nay:**\n- ",
    mood: "great",
    tag: "#VuiVe",
  },
  thought: {
    subject: "Điều làm mình suy ngẫm",
    line: "**Điều khiến mình suy nghĩ nhiều hôm nay:**\n> ",
    mood: "neutral",
    tag: "#SuyNgam",
  },
  gratitude: {
    subject: "Lời cảm ơn gửi hôm nay",
    line: "**3 điều mình biết ơn hôm nay:**\n- ",
    mood: "great",
    tag: "#BietOn",
  },
  worth: {
    subject: "Khoản chi đáng giá hôm nay",
    line: "💡 **Khoản xứng đáng nhất hôm nay:** ",
    mood: "great",
    tag: "#CongViec",
  },
  impulse: {
    subject: "Rút kinh nghiệm hôm nay",
    line: "🛑 **Điều cần kiềm chế lần sau:** ",
    mood: "tired",
    tag: "#BaiHoc",
  },
};

function normalizeJournalMood(raw) {
  if (!raw) return "great";
  if (JOURNAL_MOOD_META[raw]) return raw;
  return LEGACY_MOOD_MAP[raw] || "neutral";
}
window.normalizeJournalMood = normalizeJournalMood;

function escapeJournalHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderJournalMarkdownHtml(raw) {
  const safe = escapeJournalHtml(raw || "");
  if (!safe.trim()) return "<em>Chưa có nội dung chi tiết.</em>";
  const lines = safe.split(/\r?\n/);
  const out = [];
  let inList = false;

  const formatInline = (txt) =>
    txt
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>");

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^-\s+\[( |x|X)\]\s+/.test(trimmed)) {
      if (!inList) {
        out.push("<ul>");
        inList = true;
      }
      const checked = /^-\s+\[(x|X)\]/.test(trimmed);
      const body = formatInline(trimmed.replace(/^-\s+\[( |x|X)\]\s+/, ""));
      out.push(`<li>${checked ? "☑️" : "⬜"} ${body}</li>`);
    } else if (/^[-•]\s+/.test(trimmed)) {
      if (!inList) {
        out.push("<ul>");
        inList = true;
      }
      out.push(`<li>${formatInline(trimmed.replace(/^[-•]\s+/, ""))}</li>`);
    } else {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      if (trimmed.startsWith("&gt; ")) {
        out.push(`<blockquote>${formatInline(trimmed.slice(5))}</blockquote>`);
      } else if (trimmed === "") {
        out.push("<div style='height:4px'></div>");
      } else {
        out.push(`<div>${formatInline(trimmed)}</div>`);
      }
    }
  }
  if (inList) out.push("</ul>");
  return out.join("");
}
window.renderJournalMarkdownHtml = renderJournalMarkdownHtml;

function getTodayIsoSafe() {
  if (typeof getTodayString === "function") return getTodayString();
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function shiftIsoDays(baseIso, deltaDays) {
  const parts = String(baseIso || getTodayIsoSafe()).split("-").map(Number);
  const dt = new Date(parts[0] || 2026, (parts[1] || 1) - 1, (parts[2] || 1) + deltaDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

function computeJournalStreak(journals) {
  const dateSet = new Set((journals || []).map((j) => j?.date).filter(Boolean));
  if (dateSet.size === 0) return 0;
  const today = getTodayIsoSafe();
  let cur = dateSet.has(today) ? today : dateSet.has(shiftIsoDays(today, -1)) ? shiftIsoDays(today, -1) : null;
  if (!cur) return 0;
  let streak = 0;
  while (cur && dateSet.has(cur) && streak < 3650) {
    streak += 1;
    cur = shiftIsoDays(cur, -1);
  }
  return streak;
}
window.computeJournalStreak = computeJournalStreak;

function computeBestJournalStreak(journals) {
  const dates = Array.from(new Set((journals || []).map((j) => j?.date).filter(Boolean))).sort();
  if (dates.length === 0) return 0;
  let best = 1;
  let cur = 1;
  for (let i = 1; i < dates.length; i++) {
    if (shiftIsoDays(dates[i - 1], 1) === dates[i]) {
      cur += 1;
      if (cur > best) best = cur;
    } else {
      cur = 1;
    }
  }
  return best;
}

function buildDailyExpenseIndex(txs) {
  const byDate = {};
  (txs || []).forEach((t) => {
    if (!t || !t.date || t.type !== "expense") return;
    byDate[t.date] = (byDate[t.date] || 0) + (Number(t.amount) || 0);
  });
  return byDate;
}

function getEntryPhotosList(entry) {
  if (!entry) return [];
  if (Array.isArray(entry.photos) && entry.photos.length > 0) return entry.photos.filter(Boolean);
  return entry.photo ? [entry.photo] : [];
}

function computeJournalAnalytics(journals = State.journals, txs = State.transactions) {
  const list = Array.isArray(journals) ? journals : [];
  const totalCount = list.length;
  const uniqueDays = new Set(list.map((j) => j?.date).filter(Boolean)).size;
  const moodCounts = { great: 0, happy: 0, neutral: 0, sad: 0, tired: 0 };
  const byDateLatestMood = {};
  const byDateLatestScore = {};
  const reasonCounts = {};
  let sumRating = 0;
  let positiveCount = 0;
  let totalPhotos = 0;
  let totalVideos = 0;
  let totalAudios = 0;
  const placesSet = new Set();

  const sortedByTime = [...list].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  sortedByTime.forEach((j) => {
    if (!j) return;
    const m = normalizeJournalMood(j.mood);
    const score = Number(j.disciplineRating || j.moodScore) || JOURNAL_MOOD_META[m].score;
    moodCounts[m] = (moodCounts[m] || 0) + 1;
    sumRating += score;
    if (JOURNAL_MOOD_META[m].positive) positiveCount += 1;
    if (j.date) {
      byDateLatestMood[j.date] = m;
      byDateLatestScore[j.date] = score;
    }
    if (j.moodReason) {
      const rKey = String(j.moodReason).split(",")[0].trim().slice(0, 26);
      if (rKey) reasonCounts[rKey] = (reasonCounts[rKey] || 0) + 1;
    }
    totalPhotos += getEntryPhotosList(j).length;
    totalVideos += Array.isArray(j.videos) ? j.videos.length : 0;
    totalAudios += Array.isArray(j.audios) ? j.audios.length : 0;
    if (j.location?.name) placesSet.add(String(j.location.name).trim());
    else if (typeof j.location === "string" && j.location.trim()) placesSet.add(j.location.trim());
  });

  let dominantMood = "great";
  let maxMoodCount = 0;
  Object.entries(moodCounts).forEach(([m, count]) => {
    if (count > maxMoodCount) {
      maxMoodCount = count;
      dominantMood = m;
    }
  });

  const avgRating = totalCount > 0 ? (sumRating / totalCount).toFixed(1) : "5.0";
  const positivePct = totalCount > 0 ? Math.round((positiveCount / totalCount) * 100) : 100;
  const streak = computeJournalStreak(list);
  const bestStreak = Math.max(streak, computeBestJournalStreak(list));

  // Mood vs Daily Spend comparison
  const expenseByDate = buildDailyExpenseIndex(txs);
  let posSpendSum = 0;
  let posDays = 0;
  let overSpendSum = 0;
  let overDays = 0;
  Object.entries(byDateLatestMood).forEach(([d, m]) => {
    const dayExp = expenseByDate[d];
    if (!(dayExp > 0)) return;
    if (m === "great" || m === "happy") {
      posSpendSum += dayExp;
      posDays += 1;
    } else if (m === "sad" || m === "tired") {
      overSpendSum += dayExp;
      overDays += 1;
    }
  });

  const today = getTodayIsoSafe();
  const heatmapDays = [];
  for (let i = 27; i >= 0; i--) {
    const iso = shiftIsoDays(today, -i);
    heatmapDays.push({
      iso,
      dayNum: Number(iso.slice(8, 10)) || 1,
      mood: byDateLatestMood[iso] || "",
      score: byDateLatestScore[iso] || null,
      isToday: iso === today,
    });
  }

  // Happiest day spotlight
  let happiestEntry = null;
  list.forEach((j) => {
    const sc = Number(j.disciplineRating || j.moodScore) || JOURNAL_MOOD_META[normalizeJournalMood(j.mood)].score;
    if (!happiestEntry || sc > (Number(happiestEntry.disciplineRating || happiestEntry.moodScore) || 0)) {
      happiestEntry = j;
    }
  });

  const topReasons = Object.entries(reasonCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return {
    totalCount,
    uniqueDays,
    avgRating,
    dominantMood,
    maxMoodCount,
    positivePct,
    moodCounts,
    streak,
    bestStreak,
    totalPhotos,
    totalVideos,
    totalAudios,
    totalPlaces: placesSet.size,
    happiestEntry,
    topReasons,
    byDateLatestScore,
    positiveAvgSpend: posDays > 0 ? Math.round(posSpendSum / posDays) : 0,
    overspentAvgSpend: overDays > 0 ? Math.round(overSpendSum / overDays) : 0,
    positiveDaysCount: posDays,
    overspentDaysCount: overDays,
    heatmapDays,
    expenseByDate,
  };
}
window.computeJournalAnalytics = computeJournalAnalytics;

// Binary IndexedDB Blob helper (Video / Audio Memos)
async function saveJournalMediaBlob(mediaObj) {
  if (!mediaObj || !mediaObj.id || typeof DB === "undefined" || !DB.put) return false;
  try {
    await DB.put("journal_media", mediaObj);
    return true;
  } catch (err) {
    console.warn("saveJournalMediaBlob warning:", err);
    return false;
  }
}

async function hydrateJournalMediaElements() {
  if (typeof document === "undefined" || typeof DB === "undefined" || !DB.get) return;
  const nodes = document.querySelectorAll("[data-jmedia-id]");
  for (const el of nodes) {
    const mid = el.getAttribute("data-jmedia-id");
    if (!mid || el.dataset.jmediaLoaded === "1") continue;
    el.dataset.jmediaLoaded = "1";
    let url = _journalMediaUrlCache.get(mid);
    if (!url) {
      try {
        const rec = await DB.get("journal_media", mid);
        if (rec?.blob) {
          url = URL.createObjectURL(rec.blob);
          _journalMediaUrlCache.set(mid, url);
        } else if (rec?.dataUrl) {
          url = rec.dataUrl;
          _journalMediaUrlCache.set(mid, url);
        }
      } catch {}
    }
    if (url && el.isConnected) {
      el.src = url;
    }
  }
}

/* --------------------------------------------------------------------------
   SUBTABS, GREETING & JOURNAL PRIVACY LOCK
   -------------------------------------------------------------------------- */
function switchJournalSubtab(tabKey) {
  if (typeof closeCurrentJournalSwipe === "function") closeCurrentJournalSwipe();
  State.journalActiveSubtab = tabKey || "timeline";
  document.querySelectorAll("#journalSubtabsBar .journal-subtab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.jtab === State.journalActiveSubtab);
  });
  const panes = {
    timeline: document.getElementById("journalPaneTimeline"),
    map: document.getElementById("journalPaneMap"),
    calendar: document.getElementById("journalPaneCalendar"),
    stats: document.getElementById("journalPaneStats"),
  };
  Object.entries(panes).forEach(([k, el]) => {
    if (el) el.style.display = k === State.journalActiveSubtab ? "block" : "none";
  });
  if (State.journalActiveSubtab === "map") {
    renderJournalInlineJourneyTab();
  } else if (State.journalActiveSubtab === "calendar") {
    renderJournalCalendar();
    renderJournalAlbum();
  } else if (State.journalActiveSubtab === "stats") {
    renderJournalStatsAndCharts();
  }
}
window.switchJournalSubtab = switchJournalSubtab;

function updateJournalHeaderGreeting() {
  const greetEl = document.getElementById("journalGreetingTitle");
  const dateEl = document.getElementById("journalGreetingDate");
  const quoteEl = document.getElementById("journalDailyQuoteText");
  const now = new Date();
  const h = now.getHours();
  const greeting = h < 12 ? "Chào buổi sáng" : h < 18 ? "Chào buổi chiều" : "Chào buổi tối";
  if (greetEl) greetEl.textContent = greeting;
  if (dateEl) {
    const weekdays = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
    const dStr = `${weekdays[now.getDay()]}, ${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;
    dateEl.textContent = dStr;
  }
  if (quoteEl) {
    const dayIdx = Math.floor(now.getTime() / 86400000);
    quoteEl.textContent = `"${JOURNAL_QUOTES[dayIdx % JOURNAL_QUOTES.length]}"`;
  }
}

function isJournalLocked() {
  return Boolean(State.settings?.journal_lock && !State._journalSessionUnlocked);
}

function syncJournalLockUI() {
  const gate = document.getElementById("journalLockGateCard");
  const body = document.getElementById("journalUnlockedContent");
  const iconBtn = document.getElementById("journalLockToggleBtn");
  const bioBtn = document.getElementById("journalBiometricUnlockBtn");
  const isLocked = isJournalLocked();

  if (gate) gate.style.display = isLocked ? "block" : "none";
  if (body) body.style.display = isLocked ? "none" : "block";
  if (iconBtn) {
    iconBtn.title = State.settings?.journal_lock ? "Nhật ký đang bật khóa bảo vệ" : "Bật khóa bảo vệ Nhật ký";
    iconBtn.innerHTML = `<i data-lucide="${State.settings?.journal_lock ? (isLocked ? "lock" : "unlock") : "lock-open"}" style="width:14px;height:14px"></i>`;
  }
  if (bioBtn) {
    bioBtn.style.display = Boolean(State.settings?.biometric_enabled && State.settings?.biometric_credential_id)
      ? "inline-flex"
      : "none";
  }
  if (typeof lucide !== "undefined") lucide.createIcons();
}

async function toggleJournalPrivacyLock() {
  const hasPin = typeof hasPinConfigured === "function" ? hasPinConfigured() : Boolean(localStorage.getItem("finmaster_pin_hash"));
  if (!hasPin) {
    if (typeof openPasscodeSettingsModal === "function") {
      openPasscodeSettingsModal();
      showToast("Hãy thiết lập mã PIN 4 số trước rồi bật Khóa Nhật ký!");
    }
    return;
  }
  if (State.settings?.journal_lock && !State._journalSessionUnlocked) {
    document.getElementById("journalUnlockPinInput")?.focus?.();
    return;
  }
  const nextVal = !Boolean(State.settings?.journal_lock);
  if (!State.settings) State.settings = {};
  State.settings.journal_lock = nextVal;
  State._journalSessionUnlocked = true;
  if (typeof DB !== "undefined" && DB.put) {
    await DB.put("settings", { key: "journal_lock", value: nextVal });
  }
  showToast(nextVal ? "🔒 Đã bật khóa bảo vệ trang Nhật ký!" : "🔓 Đã tắt khóa riêng Nhật ký");
  syncJournalLockUI();
}
window.toggleJournalPrivacyLock = toggleJournalPrivacyLock;

async function submitJournalPinUnlock() {
  const inp = document.getElementById("journalUnlockPinInput");
  const pin = String(inp?.value || "").trim();
  if (!pin) return;
  let ok = false;
  if (typeof verifyPinMatch === "function") {
    ok = await verifyPinMatch(pin);
  }
  if (ok) {
    State._journalSessionUnlocked = true;
    if (inp) inp.value = "";
    showToast("✓ Đã mở khóa Nhật ký!");
    renderJournalScreen();
  } else {
    showToast("Mã PIN chưa đúng!", true);
  }
}
window.submitJournalPinUnlock = submitJournalPinUnlock;

async function unlockJournalWithBiometric() {
  if (typeof unlockWithBiometricFaceId !== "function") return;
  const ok = await unlockWithBiometricFaceId();
  if (ok) {
    State._journalSessionUnlocked = true;
    renderJournalScreen();
  }
}
window.unlockJournalWithBiometric = unlockJournalWithBiometric;

/* --------------------------------------------------------------------------
   02 & 03 · DAILY MOOD CHECK-IN & GUIDED QUICK JOURNAL
   -------------------------------------------------------------------------- */
function selectQuickDailyMood(moodKey, scaleVal) {
  selectedQuickDailyMoodKey = normalizeJournalMood(moodKey);
  selectedQuickDailyScale = Number(scaleVal) || JOURNAL_MOOD_META[selectedQuickDailyMoodKey].score;
  document.querySelectorAll("#journalDailyMoodPicker .jdm-emoji-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.dmood === selectedQuickDailyMoodKey);
  });
  setQuickDailyScale(selectedQuickDailyScale);
}
window.selectQuickDailyMood = selectQuickDailyMood;

function setQuickDailyScale(val) {
  selectedQuickDailyScale = Math.max(1, Math.min(5, Number(val) || 4));
  document.querySelectorAll("#journalDailyScalePills .jdm-scale-btn").forEach((b) => {
    b.classList.toggle("active", Number(b.dataset.sc) === selectedQuickDailyScale);
  });
}
window.setQuickDailyScale = setQuickDailyScale;

function appendQuickMoodReason(reason) {
  const inp = document.getElementById("journalQuickMoodReason");
  if (!inp || !reason) return;
  const cur = inp.value.trim();
  if (cur.toLowerCase().includes(reason.toLowerCase())) return;
  inp.value = cur ? `${cur}, ${reason}` : reason;
}
window.appendQuickMoodReason = appendQuickMoodReason;

async function saveQuickDailyMood() {
  const mood = selectedQuickDailyMoodKey || "happy";
  const score = selectedQuickDailyScale || JOURNAL_MOOD_META[mood].score;
  const reason = (document.getElementById("journalQuickMoodReason")?.value || "").trim();
  const meta = JOURNAL_MOOD_META[mood] || JOURNAL_MOOD_META.happy;
  const today = getTodayIsoSafe();

  const newEntry = {
    id: "jrn_" + Date.now(),
    date: today,
    subject: `Check-in cảm xúc: ${meta.short}`,
    content: reason ? `Nguyên nhân: ${reason}` : `Ghi nhanh tâm trạng hôm nay (${score}/5).`,
    mood,
    moodScore: score,
    disciplineRating: score,
    moodReason: reason,
    isMoodCheckin: true,
    tags: reason ? [`#${reason.split(",")[0].trim().replace(/\s+/g, "")}`] : ["#TamTrang"],
    photos: [],
    videos: [],
    audios: [],
    createdAt: Date.now(),
  };

  if (typeof DB !== "undefined" && DB.put) await DB.put("journals", newEntry);
  if (!Array.isArray(State.journals)) State.journals = [];
  State.journals.unshift(newEntry);
  const inp = document.getElementById("journalQuickMoodReason");
  if (inp) inp.value = "";
  if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
  showToast(`✓ Đã lưu tâm trạng hôm nay (${meta.label})!`);
  renderJournalScreen();
  if (typeof renderOverviewSubscreenWidgets === "function") renderOverviewSubscreenWidgets();
}
window.saveQuickDailyMood = saveQuickDailyMood;

function openJournalWithPrompt(promptKey) {
  openNewJournalModal(null, { promptKey });
}
window.openJournalWithPrompt = openJournalWithPrompt;

/* --------------------------------------------------------------------------
   ON THIS DAY SPOTLIGHT & RENDER JOURNAL SCREEN
   -------------------------------------------------------------------------- */
function renderOnThisDaySpotlight(journals) {
  const box = document.getElementById("journalOnThisDayCard");
  if (!box) return;
  const today = getTodayIsoSafe();
  const curYear = today.slice(0, 4);
  const mmdd = today.slice(5, 10);

  let match = (journals || []).find((j) => j && j.date && j.date.slice(5, 10) === mmdd && j.date.slice(0, 4) !== curYear);
  let badgeLabel = "✨ Ngày này năm trước";
  if (!match) {
    const prevMonthIso = shiftIsoDays(today, -30);
    match = (journals || []).find((j) => j && j.date && j.date <= prevMonthIso);
    badgeLabel = "🕰️ Nhìn lại kỷ niệm cũ";
  }
  if (!match) {
    box.style.display = "none";
    return;
  }

  const mMeta = JOURNAL_MOOD_META[normalizeJournalMood(match.mood)];
  box.style.display = "block";
  box.innerHTML = `
    <div class="jhm-head" style="margin-bottom:4px;">
      <div class="jhm-title"><span>${badgeLabel}</span></div>
      <span class="jc-date-label">${escapeJournalHtml(match.date)}</span>
    </div>
    <div style="font-size:0.84rem;font-weight:800;color:var(--text-primary);margin-bottom:3px;">
      ${mMeta.icon} ${escapeJournalHtml(match.subject || "Kỷ niệm")}
    </div>
    <div style="font-size:0.74rem;color:var(--text-secondary);line-height:1.4;margin-bottom:7px;">
      ${escapeJournalHtml(String(match.content || "").slice(0, 120))}${String(match.content || "").length > 120 ? "..." : ""}
    </div>
    <button type="button" class="jc-act-btn" onclick="openJournalReaderModal('${match.id}')">Mở xem lại →</button>
  `;
}

function renderJournalMoodChipsCounts(moodCounts, totalCount) {
  document.querySelectorAll("#journalQuickMoodChips .mood-chip-btn").forEach((btn) => {
    const mood = btn.dataset.mood || "all";
    btn.classList.toggle("active", (State.journalMoodFilter || "all") === mood);
    if (mood === "all") {
      btn.textContent = totalCount > 0 ? `Tất cả (${totalCount})` : "Tất cả";
    } else if (JOURNAL_MOOD_META[mood]) {
      const c = moodCounts[mood] || 0;
      const lbl = JOURNAL_MOOD_META[mood].label;
      btn.textContent = c > 0 ? `${lbl} (${c})` : lbl;
    }
  });
}

function renderJournalScreen() {
  const container = document.getElementById("journalEntriesContainer");
  if (!container) return;

  updateJournalHeaderGreeting();
  syncJournalLockUI();

  const journals = State.journals || [];
  const txs = State.transactions || [];
  const stats = computeJournalAnalytics(journals, txs);
  const masked = Boolean(State.isBalanceHidden);

  const countEl = document.getElementById("journalTotalEntriesCount");
  const starEl = document.getElementById("journalAvgRatingScore");
  const streakEl = document.getElementById("journalStreakBadge");
  const domEl = document.getElementById("journalDominantMoodPill");
  const posRatioEl = document.getElementById("journalPositiveRatioBadge");
  const meterEl = document.getElementById("journalSentimentBarFill");

  if (countEl) countEl.textContent = `${stats.totalCount} bài viết`;
  if (starEl) starEl.textContent = `★ ${stats.avgRating} / 5`;
  if (streakEl) streakEl.textContent = `🔥 Chuỗi ${stats.streak} ngày`;
  if (domEl) {
    domEl.textContent =
      stats.totalCount > 0
        ? `${JOURNAL_MOOD_META[stats.dominantMood]?.label || "😄 Tuyệt vời"} (${stats.maxMoodCount})`
        : "😄 Chưa có dữ liệu";
  }
  if (posRatioEl) posRatioEl.textContent = `${stats.positivePct}%`;
  if (meterEl) meterEl.style.width = `${stats.positivePct}%`;

  // Always keep 28-day heatmap populated in DOM (Stats tab)
  const heatGrid = document.getElementById("journalMoodHeatmapGrid");
  const selectedDate = State.journalDateFilter || null;
  if (heatGrid) {
    heatGrid.innerHTML = stats.heatmapDays
      .map((d) => {
        const cls = [
          "jhm-cell",
          d.mood ? `mood-${d.mood}` : "",
          d.isToday ? "is-today" : "",
          selectedDate === d.iso ? "is-selected" : "",
        ]
          .filter(Boolean)
          .join(" ");
        const title = d.mood ? `${d.iso} · ${JOURNAL_MOOD_META[d.mood]?.label || ""}` : `${d.iso} · Chưa ghi`;
        return `<button type="button" class="${cls}" title="${title}" onclick="filterJournalByDate('${d.iso}'); switchJournalSubtab('timeline');">${d.dayNum}</button>`;
      })
      .join("");
  }

  if (isJournalLocked()) return;

  renderOnThisDaySpotlight(journals);
  renderJournalMoodChipsCounts(stats.moodCounts, stats.totalCount);

  const flagBtns = {
    journalHasPhotoFilterBtn: State.journalOnlyPhoto,
    journalHasVideoFilterBtn: State.journalOnlyVideo,
    journalHasAudioFilterBtn: State.journalOnlyAudio,
    journalHasTripFilterBtn: State.journalOnlyTrip,
    journalPinnedFilterBtn: State.journalOnlyPinned,
  };
  Object.entries(flagBtns).forEach(([id, on]) => {
    document.getElementById(id)?.classList.toggle("active", Boolean(on));
  });

  const moodFilter = State.journalMoodFilter || "all";
  const searchQuery = String(State.journalSearchQuery || "").trim().toLowerCase();
  const txMap = new Map(txs.map((t) => [t.id, t]));
  const catMap = typeof getCategoryMap === "function" ? getCategoryMap() : new Map();

  let filtered = [...journals];
  if (moodFilter !== "all") filtered = filtered.filter((j) => normalizeJournalMood(j.mood) === moodFilter);
  if (selectedDate) filtered = filtered.filter((j) => j.date === selectedDate);
  if (State.journalOnlyPhoto) filtered = filtered.filter((j) => getEntryPhotosList(j).length > 0);
  if (State.journalOnlyVideo) filtered = filtered.filter((j) => Array.isArray(j.videos) && j.videos.length > 0);
  if (State.journalOnlyAudio) filtered = filtered.filter((j) => Array.isArray(j.audios) && j.audios.length > 0);
  if (State.journalOnlyTrip) filtered = filtered.filter((j) => Boolean(j.tripName));
  if (State.journalOnlyPinned) filtered = filtered.filter((j) => Boolean(j.pinned));

  if (searchQuery) {
    filtered = filtered.filter((j) => {
      const tagsTxt = Array.isArray(j.tags) ? j.tags.join(" ") : String(j.tags || "");
      const peopleTxt = Array.isArray(j.people) ? j.people.join(" ") : String(j.people || "");
      const locTxt = typeof j.location === "object" ? j.location?.name || "" : String(j.location || "");
      const linkedNotes = (j.linkedTxIds || []).map((id) => txMap.get(id)?.note || "").join(" ");
      const blob = `${j.subject || ""} ${j.content || ""} ${j.moodReason || ""} ${tagsTxt} ${peopleTxt} ${locTxt} ${j.tripName || ""} ${linkedNotes}`.toLowerCase();
      return blob.includes(searchQuery);
    });
  }

  filtered.sort(
    (a, b) =>
      (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) ||
      (b.date || "").localeCompare(a.date || "") ||
      (b.createdAt || 0) - (a.createdAt || 0),
  );

  container.innerHTML = "";
  if (filtered.length === 0) {
    const hasFilter =
      moodFilter !== "all" ||
      selectedDate ||
      searchQuery ||
      State.journalOnlyPhoto ||
      State.journalOnlyVideo ||
      State.journalOnlyAudio ||
      State.journalOnlyTrip ||
      State.journalOnlyPinned;
    container.innerHTML = `
      <div class="editorial-card" style="text-align:center;padding:28px 16px;color:var(--text-secondary);">
        <i data-lucide="book-open" style="width:32px;height:32px;margin:0 auto 10px;opacity:0.6;color:var(--primary);"></i>
        <div style="font-size:0.9rem;font-weight:800;color:var(--text-primary);">${hasFilter ? "Không tìm thấy kỷ niệm phù hợp" : "Cuốn nhật ký đang chờ trang đầu tiên"}</div>
        <div style="font-size:0.74rem;color:var(--text-muted);margin-top:4px;max-width:280px;margin-left:auto;margin-right:auto;">
          ${hasFilter ? "Thử bỏ bộ lọc hiện tại để xem lại toàn bộ nhật ký." : "Ghi lại cảm xúc, ảnh kỷ niệm, giọng nói và những khoảnh khắc đáng nhớ mỗi ngày."}
        </div>
        <div style="margin-top:12px;">
          ${
            hasFilter
              ? '<button type="button" class="jc-act-btn" onclick="resetAllJournalFilters()">Bỏ toàn bộ bộ lọc</button>'
              : '<button type="button" class="btn-cta-primary btn-cta-sm" onclick="openNewJournalModal()">+ Viết trang đầu tiên</button>'
          }
        </div>
      </div>
    `;
    if (typeof lucide !== "undefined") lucide.createIcons();
    return;
  }

  filtered.forEach((entry) => {
    container.appendChild(buildJournalEntryCardEl(entry, txMap, catMap, stats.expenseByDate, masked));
  });

  if (State.journalActiveSubtab === "map") {
    renderJournalInlineJourneyTab();
  } else if (State.journalActiveSubtab === "calendar") {
    renderJournalCalendar();
    renderJournalAlbum();
  } else if (State.journalActiveSubtab === "stats") {
    renderJournalStatsAndCharts();
  }

  hydrateJournalMediaElements();
  if (typeof lucide !== "undefined") lucide.createIcons();
}
window.renderJournalScreen = renderJournalScreen;

let currentlyOpenJournalSwipeWrapper = null;

function closeCurrentJournalSwipe() {
  if (!currentlyOpenJournalSwipeWrapper) return;
  const w = currentlyOpenJournalSwipeWrapper;
  const card = w.querySelector(".journal-card");
  const editBtn = w.querySelector(".journal-action-btn.edit-btn");
  const deleteBtn = w.querySelector(".journal-action-btn.delete-btn");
  w.classList.remove("dragging", "full-swipe-ready", "swiped-open");
  if (card) {
    card.classList.remove("dragging");
    card.style.transform = "translateX(0px)";
  }
  if (editBtn) {
    editBtn.style.transform = "scale(0)";
    editBtn.style.opacity = "0";
  }
  if (deleteBtn) {
    deleteBtn.style.transform = "scale(0)";
    deleteBtn.style.opacity = "0";
  }
  currentlyOpenJournalSwipeWrapper = null;
}
window.closeCurrentJournalSwipe = closeCurrentJournalSwipe;

function stripJournalMarkdownPreview(raw) {
  return String(raw || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/-\s+\[[xX ]\]\s?/g, "• ")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/`(.+?)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function buildJournalEntryCardEl(entry, txMap, catMap, expenseByDate, masked) {
  const wrapper = document.createElement("div");
  wrapper.className = "journal-swipe-wrapper";
  wrapper.id = `jrnSwipe_${entry.id}`;

  const moodKey = normalizeJournalMood(entry.mood);
  const starsCount = Math.max(1, Math.min(5, Number(entry.disciplineRating || entry.moodScore) || 5));
  const daySpend = expenseByDate[entry.date] || 0;
  const photos = getEntryPhotosList(entry);
  const videos = Array.isArray(entry.videos) ? entry.videos : [];
  const audios = Array.isArray(entry.audios) ? entry.audios : [];
  const linkedTxs = (Array.isArray(entry.linkedTxIds) ? entry.linkedTxIds : []).map((id) => txMap.get(id)).filter(Boolean);
  const locName = typeof entry.location === "object" ? entry.location?.name || "" : String(entry.location || "");
  const tagsArr = Array.isArray(entry.tags)
    ? entry.tags
    : entry.tags
      ? String(entry.tags).split(",").map((t) => t.trim()).filter(Boolean)
      : [];

  const dateText = typeof formatDateWithWeekday === "function" ? formatDateWithWeekday(entry.date) : entry.date;
  const excerpt = stripJournalMarkdownPreview(entry.content) || entry.moodReason || "Chạm để mở đọc trang nhật ký...";

  const footerPills = [];
  if (locName) {
    const shortLoc = locName.length > 22 ? `${locName.slice(0, 21)}…` : locName;
    footerPills.push(
      `<button type="button" class="jcard-meta-pill" onclick="event.stopPropagation(); openJournalLocationInMap('${escapeJournalHtml(entry.id)}')">📍 ${escapeJournalHtml(shortLoc)}</button>`,
    );
  }
  if (entry.tripName) {
    footerPills.push(
      `<button type="button" class="jcard-meta-pill" onclick="event.stopPropagation(); filterJournalByTag('${escapeJournalHtml(entry.tripName)}')">✈️ ${escapeJournalHtml(entry.tripName)}</button>`,
    );
  }
  if (audios.length > 0) footerPills.push(`<span class="jcard-meta-pill">🎙️ ${audios.length} ghi âm</span>`);
  if (videos.length > 0) footerPills.push(`<span class="jcard-meta-pill">🎬 ${videos.length} video</span>`);
  if (linkedTxs.length > 0) footerPills.push(`<span class="jcard-meta-pill">💳 ${linkedTxs.length} GD</span>`);
  if (tagsArr.length > 0) {
    const firstTag = tagsArr[0].startsWith("#") ? tagsArr[0] : `#${tagsArr[0]}`;
    footerPills.push(
      `<button type="button" class="jc-tag-pill" onclick="event.stopPropagation(); filterJournalByTag('${escapeJournalHtml(firstTag)}')">${escapeJournalHtml(firstTag)}</button>`,
    );
  }

  const coverHtml = photos.length > 0
    ? `<div class="jc-thumb-wrap" onclick="event.stopPropagation(); openJournalPhotoViewer('${escapeJournalHtml(entry.id)}', 0)" title="Xem ảnh">
         <img src="${photos[0]}" alt="Ảnh kỷ niệm" />
         ${photos.length > 1 ? `<span class="jc-thumb-more">+${photos.length - 1}</span>` : ""}
       </div>`
    : "";

  wrapper.innerHTML = `
    <div class="journal-swipe-actions">
      <div class="journal-full-swipe-bg">
        <i data-lucide="trash-2" style="width:19px;height:19px;"></i>
        <span>Xóa</span>
      </div>
      <div class="journal-short-swipe-btns">
        <button type="button" class="journal-action-btn edit-btn" title="Sửa nhật ký" aria-label="Sửa">
          <i data-lucide="edit-3" style="width:17px;height:17px;"></i>
        </button>
        <button type="button" class="journal-action-btn delete-btn" title="Xóa nhật ký" aria-label="Xóa">
          <i data-lucide="trash-2" style="width:17px;height:17px;"></i>
        </button>
      </div>
    </div>

    <div class="journal-card jcard-mood-${moodKey}${entry.pinned ? " is-pinned" : ""}" id="jrnCard_${escapeJournalHtml(entry.id)}">
      <div class="jc-header-row">
        <div class="jc-top-left">
          <span class="jc-mood-pill j-mood-${moodKey}">${JOURNAL_MOOD_META[moodKey].label}</span>
          <span class="jc-date-chip">${escapeJournalHtml(dateText)}</span>
          ${daySpend > 0 ? `<span class="jc-spend-badge">Chi ${masked ? "••••" : formatShortVND(daySpend)}</span>` : ""}
        </div>
        <div class="jc-right-indicators">
          <span class="jc-rating-chip" title="Đánh giá ${starsCount}/5">★ ${starsCount}</span>
          <button type="button" class="jc-pin-icon-btn${entry.pinned ? " active" : ""}" onclick="event.stopPropagation(); toggleJournalPin('${escapeJournalHtml(entry.id)}')" title="${entry.pinned ? "Bỏ ghim" : "Ghim kỷ niệm"}">📌</button>
          <i data-lucide="chevron-left" class="jc-swipe-hint" style="width:12px;height:12px;"></i>
        </div>
      </div>

      <div class="jc-main-grid">
        <div class="jc-text-col">
          <div class="jc-title">${escapeJournalHtml(entry.subject || "Trang nhật ký")}</div>
          <div class="jc-excerpt">${escapeJournalHtml(excerpt)}</div>
        </div>
        ${coverHtml}
      </div>

      ${footerPills.length > 0 ? `<div class="jc-meta-footer">${footerPills.slice(0, 4).join("")}</div>` : ""}
    </div>
  `;

  const card = wrapper.querySelector(".journal-card");
  if (!card) return wrapper;
  const editBtn = wrapper.querySelector(".journal-action-btn.edit-btn");
  const deleteBtn = wrapper.querySelector(".journal-action-btn.delete-btn");

  let isPointerDown = false;
  let startX = 0;
  let startY = 0;
  let currentOffsetX = 0;
  let lastSwipeX = 0;
  let isSwiping = false;
  let hasDragged = false;
  let isFullSwipeReady = false;
  const snapWidth = -116;
  const longSwipeThreshold = -170;

  const updateScale = (progress) => {
    const p = Math.min(Math.max(progress, 0), 1);
    const scaleVal = 0.05 + 0.95 * p;
    if (editBtn) {
      editBtn.style.transform = `scale(${scaleVal})`;
      editBtn.style.opacity = `${p}`;
    }
    if (deleteBtn) {
      deleteBtn.style.transform = `scale(${scaleVal})`;
      deleteBtn.style.opacity = `${p}`;
    }
  };

  card.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, a, .jc-thumb-wrap")) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (currentlyOpenJournalSwipeWrapper && currentlyOpenJournalSwipeWrapper !== wrapper) {
      closeCurrentJournalSwipe();
    }
    isPointerDown = true;
    hasDragged = false;
    isSwiping = false;
    isFullSwipeReady = false;
    startX = e.clientX;
    startY = e.clientY;
    currentOffsetX = wrapper.classList.contains("swiped-open") ? snapWidth : 0;
    lastSwipeX = currentOffsetX;
  });

  card.addEventListener("pointermove", (e) => {
    if (!isPointerDown) return;
    const deltaX = e.clientX - startX;
    const deltaY = e.clientY - startY;

    if (!isSwiping) {
      if (Math.abs(deltaX) > 7 && Math.abs(deltaX) > Math.abs(deltaY)) {
        isSwiping = true;
        hasDragged = true;
        try { card.setPointerCapture(e.pointerId); } catch {}
        wrapper.classList.add("dragging");
        card.classList.add("dragging");
      } else if (Math.abs(deltaY) > 8) {
        isPointerDown = false;
        return;
      }
    }

    if (isSwiping) {
      let newX = currentOffsetX + deltaX;
      if (newX > 0) newX = newX * 0.2;
      if (newX < -270) newX = -270 + (newX - (-270)) * 0.35;
      lastSwipeX = newX;
      card.style.transform = `translateX(${newX}px)`;

      if (newX < longSwipeThreshold) {
        if (!isFullSwipeReady) {
          isFullSwipeReady = true;
          wrapper.classList.add("full-swipe-ready");
          if (typeof triggerHaptic === "function") triggerHaptic("heavy");
        }
      } else {
        if (isFullSwipeReady) {
          isFullSwipeReady = false;
          wrapper.classList.remove("full-swipe-ready");
          if (typeof triggerHaptic === "function") triggerHaptic("light");
        }
        const dist = Math.max(0, -newX);
        updateScale(Math.min(dist / Math.abs(snapWidth), 1));
      }
    }
  });

  const finishSwipe = () => {
    if (!isPointerDown) return;
    isPointerDown = false;
    if (!isSwiping) return;
    wrapper.classList.remove("dragging");
    card.classList.remove("dragging");

    const curX = lastSwipeX;

    if (curX <= longSwipeThreshold) {
      isFullSwipeReady = false;
      wrapper.classList.remove("swiped-open");
      if (currentlyOpenJournalSwipeWrapper === wrapper) currentlyOpenJournalSwipeWrapper = null;
      card.style.transition = "transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.2s ease";
      card.style.transform = "translateX(-115%)";
      card.style.opacity = "0";
      setTimeout(async () => {
        wrapper.style.transition = "max-height 0.26s ease, margin 0.26s ease, opacity 0.2s ease";
        wrapper.style.maxHeight = `${wrapper.offsetHeight || 120}px`;
        void wrapper.offsetHeight;
        wrapper.style.maxHeight = "0px";
        wrapper.style.marginBottom = "0px";
        wrapper.style.opacity = "0";
        if (typeof SoundEngine !== "undefined" && SoundEngine.play) SoundEngine.play("delete");
        if (typeof triggerHaptic === "function") triggerHaptic("medium");
        if (typeof moveEntityToTrash === "function") {
          await moveEntityToTrash("journal", entry);
        } else {
          await DB.delete("journals", entry.id);
        }
        State.journals = (State.journals || []).filter((j) => j.id !== entry.id);
        setTimeout(() => renderJournalScreen(), 240);
        showToast(`Đã xóa kỷ niệm "${entry.subject || "Nhật ký"}" vào Thùng rác!`, false, () => {
          if (typeof openTrashBinModal === "function") openTrashBinModal();
        });
      }, 130);
    } else if (curX < -45) {
      wrapper.classList.remove("full-swipe-ready");
      card.style.transform = `translateX(${snapWidth}px)`;
      updateScale(1);
      wrapper.classList.add("swiped-open");
      currentlyOpenJournalSwipeWrapper = wrapper;
    } else {
      wrapper.classList.remove("full-swipe-ready", "swiped-open");
      card.style.transform = "translateX(0px)";
      updateScale(0);
      if (currentlyOpenJournalSwipeWrapper === wrapper) currentlyOpenJournalSwipeWrapper = null;
    }
    if (hasDragged) {
      setTimeout(() => {
        hasDragged = false;
      }, 40);
    }
  };

  card.addEventListener("pointerup", (e) => {
    try { card.releasePointerCapture(e.pointerId); } catch {}
    finishSwipe();
  });
  card.addEventListener("pointercancel", finishSwipe);

  card.addEventListener("click", (e) => {
    if (e.target.closest("button, a, .jc-thumb-wrap")) return;
    if (hasDragged) {
      hasDragged = false;
      return;
    }
    if (wrapper.classList.contains("swiped-open")) {
      closeCurrentJournalSwipe();
      return;
    }
    openJournalReaderModal(entry.id);
  });

  if (editBtn) {
    editBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeCurrentJournalSwipe();
      openNewJournalModal(entry.id);
    });
  }
  if (deleteBtn) {
    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeCurrentJournalSwipe();
      deleteJournalEntry(entry.id);
    });
  }

  return wrapper;
}

/* --------------------------------------------------------------------------
   05 · MONTHLY JOURNAL CALENDAR & MONTHLY MEMORY ALBUM
   -------------------------------------------------------------------------- */
function getActiveCalendarYm() {
  if (State.journalCalYm) return State.journalCalYm;
  return getTodayIsoSafe().slice(0, 7);
}

function shiftJournalCalendarMonth(delta) {
  const [y, m] = getActiveCalendarYm().split("-").map(Number);
  const dt = new Date(y || 2026, (m || 1) - 1 + delta, 1);
  State.journalCalYm = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
  renderJournalCalendar();
}
window.shiftJournalCalendarMonth = shiftJournalCalendarMonth;

function selectJournalCalendarDay(iso) {
  State.journalSelectedCalDay = iso;
  renderJournalCalendar();
}
window.selectJournalCalendarDay = selectJournalCalendarDay;

function renderJournalCalendar() {
  const grid = document.getElementById("journalMonthCalendarGrid");
  const label = document.getElementById("journalCalendarMonthLabel");
  const detail = document.getElementById("journalCalendarDayDetail");
  if (!grid) return;

  const ym = getActiveCalendarYm();
  const [y, m] = ym.split("-").map(Number);
  if (label) label.textContent = `Tháng ${String(m).padStart(2, "0")}/${y}`;

  const firstDt = new Date(y, m - 1, 1);
  const leadEmpty = (firstDt.getDay() + 6) % 7; // Mon = 0 .. Sun = 6
  const daysInMonth = new Date(y, m, 0).getDate();
  const today = getTodayIsoSafe();
  const selectedDay = State.journalSelectedCalDay || (ym === today.slice(0, 7) ? today : `${ym}-01`);

  const byDate = {};
  (State.journals || []).forEach((j) => {
    if (!j || !j.date) return;
    if (!byDate[j.date]) byDate[j.date] = [];
    byDate[j.date].push(j);
  });

  const cells = [];
  for (let i = 0; i < leadEmpty; i++) {
    cells.push('<div class="jcal-cell is-empty"></div>');
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${ym}-${String(day).padStart(2, "0")}`;
    const list = byDate[iso] || [];
    const latest = list[0];
    const moodCls = latest ? `mood-${normalizeJournalMood(latest.mood)}` : "";
    const hasPhoto = list.some((x) => getEntryPhotosList(x).length > 0);
    const hasVideo = list.some((x) => Array.isArray(x.videos) && x.videos.length > 0);
    const hasEvent = list.some((x) => Boolean(x.tripName || x.location));
    const cls = ["jcal-cell", moodCls, iso === today ? "is-today" : "", iso === selectedDay ? "is-selected" : ""]
      .filter(Boolean)
      .join(" ");

    const dotsHtml = [hasPhoto ? "📷" : "", hasVideo ? "🎬" : "", hasEvent ? "📍" : ""].filter(Boolean).join("");
    cells.push(`
      <button type="button" class="${cls}" onclick="selectJournalCalendarDay('${iso}')">
        <span class="jcal-day-num">${day}</span>
        ${list.length > 0 ? `<span class="jcal-count-pill">${list.length}</span>` : ""}
        <span class="jcal-dot-row">${dotsHtml}</span>
      </button>
    `);
  }
  grid.innerHTML = cells.join("");

  if (detail) {
    const dayEntries = byDate[selectedDay] || [];
    const txMap = new Map((State.transactions || []).map((t) => [t.id, t]));
    const catMap = typeof getCategoryMap === "function" ? getCategoryMap() : new Map();
    const expIdx = buildDailyExpenseIndex(State.transactions || []);
    const masked = Boolean(State.isBalanceHidden);

    detail.innerHTML = `
      <div class="jhm-head" style="margin-bottom:8px;">
        <div class="jhm-title">
          <span>📅 Ngày ${selectedDay.split("-").reverse().join("/")}</span>
          <span style="font-size:0.68rem;color:var(--text-muted);">(${dayEntries.length} nhật ký)</span>
        </div>
        <button type="button" class="btn-cta-primary btn-cta-sm" onclick="openNewJournalModal(null, { presetDate: '${selectedDay}' })">+ Viết ngày này</button>
      </div>
      <div id="journalCalDayListContainer"></div>
    `;
    const listWrap = document.getElementById("journalCalDayListContainer");
    if (listWrap) {
      if (dayEntries.length === 0) {
        listWrap.innerHTML = `<div style="font-size:0.75rem;color:var(--text-muted);padding:8px 0;">Chưa có nhật ký nào cho ngày này.</div>`;
      } else {
        dayEntries.forEach((e) => listWrap.appendChild(buildJournalEntryCardEl(e, txMap, catMap, expIdx, masked)));
        hydrateJournalMediaElements();
      }
    }
    if (typeof lucide !== "undefined") lucide.createIcons();
  }
  if (typeof renderCalendarMapTeaser === "function") renderCalendarMapTeaser();
}
window.renderJournalCalendar = renderJournalCalendar;

let _lastCalendarMapClusters = [];

function openCalendarTeaserPlace(idx) {
  const cl = _lastCalendarMapClusters[Number(idx)];
  if (cl && typeof openJournalPlaceModal === "function") {
    openJournalPlaceModal(cl);
  }
}
window.openCalendarTeaserPlace = openCalendarTeaserPlace;

function openJournalMapInMode(mode = "memory") {
  State.journalInlineMapMode = mode || "memory";
  switchJournalSubtab("map");
}
window.openJournalMapInMode = openJournalMapInMode;

function renderCalendarMapTeaser() {
  const card = document.getElementById("journalCalendarMapTeaserCard");
  if (!card) return;
  const data = typeof getJournalJourneyPoints === "function"
    ? getJournalJourneyPoints({ period: "all" })
    : { clusters: [], uniquePlacesCount: 0, memoriesCount: 0, tripsCount: 0 };
  const clusters = data.clusters || [];
  _lastCalendarMapClusters = clusters;

  const recentChips = clusters.length > 0
    ? clusters
        .slice(0, 6)
        .map(
          (cl, idx) => `
            <button type="button" class="jmap-trip-pill" onclick="openCalendarTeaserPlace(${idx})">
              <span>📍 ${escapeJournalHtml(cl.name)}</span>
              <span style="opacity:0.78;">(${cl.count})</span>
            </button>
          `,
        )
        .join("")
    : `<span style="font-size:0.72rem;color:var(--text-muted);">Gắn địa điểm hoặc bật GPS khi viết nhật ký để xem các nơi đã đi qua tại đây.</span>`;

  card.innerHTML = `
    <div class="jhm-head" style="margin-bottom:4px;">
      <div class="jhm-title">
        <i data-lucide="map-pinned" style="width:14px;height:14px;color:var(--primary)"></i>
        <span>Bản đồ kỷ niệm · Journal Map</span>
      </div>
      <button type="button" class="jc-act-btn is-active" onclick="switchJournalSubtab('map')" style="height:26px;border-radius:99px;">
        <span>Mở bản đồ →</span>
      </button>
    </div>
    <div style="font-size:0.7rem;color:var(--text-muted);margin-bottom:8px;">Những nơi bạn đã đi qua và lưu lại kỷ niệm.</div>
    <div class="jmap-kpi-row" style="margin:6px 0 8px;">
      <div class="jmap-kpi-tile">
        <div class="jmap-kpi-num">${data.uniquePlacesCount || 0}</div>
        <div class="jmap-kpi-lbl">Địa điểm đã lưu</div>
      </div>
      <div class="jmap-kpi-tile">
        <div class="jmap-kpi-num">${data.memoriesCount || 0}</div>
        <div class="jmap-kpi-lbl">Kỷ niệm</div>
      </div>
      <div class="jmap-kpi-tile">
        <div class="jmap-kpi-num">${data.tripsCount || 0}</div>
        <div class="jmap-kpi-lbl">Chuyến đi</div>
      </div>
    </div>
    <div class="jmap-mode-switcher" style="margin-bottom:8px;">
      <button type="button" class="jmap-mode-btn active" onclick="openJournalMapInMode('memory')"><span>📸</span><span>Memory</span></button>
      <button type="button" class="jmap-mode-btn" onclick="openJournalMapInMode('journey')"><span>🧭</span><span>Journey</span></button>
      <button type="button" class="jmap-mode-btn" onclick="openJournalMapInMode('mood')"><span>🎭</span><span>Mood</span></button>
    </div>
    <div style="font-size:0.68rem;font-weight:800;color:var(--text-secondary);margin-bottom:5px;">Địa điểm gần đây</div>
    <div class="jmap-inline-trip-bar">${recentChips}</div>
  `;
  if (typeof lucide !== "undefined") lucide.createIcons();
}
window.renderCalendarMapTeaser = renderCalendarMapTeaser;

function renderJournalAlbum() {
  const box = document.getElementById("journalAlbumContainer");
  if (!box) return;
  const groups = {};
  (State.journals || []).forEach((entry) => {
    if (!entry || entry.deletedAt || !entry.date) return;
    const ym = entry.date.slice(0, 7);
    const photos = getEntryPhotosList(entry);
    const videos = Array.isArray(entry.videos) ? entry.videos : [];
    if (photos.length === 0 && videos.length === 0) return;
    if (!groups[ym]) groups[ym] = [];
    photos.forEach((src, idx) => groups[ym].push({ type: "photo", entryId: entry.id, idx, src, title: entry.subject || "" }));
    videos.forEach((vid) => groups[ym].push({ type: "video", entryId: entry.id, id: vid.id || vid, title: entry.subject || "" }));
  });

  const months = Object.keys(groups).sort((a, b) => b.localeCompare(a));
  if (months.length === 0) {
    box.innerHTML = `<div style="font-size:0.74rem;color:var(--text-muted);padding:10px 0;">Thêm ảnh hoặc video vào nhật ký để tạo Album kỷ niệm theo tháng.</div>`;
    return;
  }

  box.innerHTML = months
    .map((ym) => {
      const [yy, mm] = ym.split("-");
      const items = groups[ym];
      return `
        <div class="jalbum-month-group">
          <div class="jalbum-month-hdr">Tháng ${mm}/${yy} · ${items.length} khoảnh khắc</div>
          <div class="jalbum-grid">
            ${items
              .map((it) =>
                it.type === "photo"
                  ? `<button type="button" class="jalbum-tile" onclick="openJournalPhotoViewer('${it.entryId}', ${it.idx})"><img src="${it.src}" alt="${escapeJournalHtml(it.title)}" /></button>`
                  : `<button type="button" class="jalbum-tile" onclick="openNewJournalModal('${it.entryId}')"><video muted playsinline preload="metadata" data-jmedia-id="${escapeJournalHtml(it.id)}"></video><span class="jalbum-badge">🎬 Video</span></button>`,
              )
              .join("")}
          </div>
        </div>
      `;
    })
    .join("");
  hydrateJournalMediaElements();
}

/* --------------------------------------------------------------------------
   06 · PERSONAL STATISTICS & 7D / 30D MOOD TRACKER CHARTS
   -------------------------------------------------------------------------- */
function switchJournalChartRange(days) {
  State.journalChartDays = days === 30 ? 30 : 7;
  document.getElementById("journalChart7dBtn")?.classList.toggle("active", State.journalChartDays === 7);
  document.getElementById("journalChart30dBtn")?.classList.toggle("active", State.journalChartDays === 30);
  renderJournalStatsAndCharts();
}
window.switchJournalChartRange = switchJournalChartRange;

function renderJournalStatsAndCharts() {
  const stats = computeJournalAnalytics(State.journals || [], State.transactions || []);
  const kpiGrid = document.getElementById("journalStatsKpiGrid");
  if (kpiGrid) {
    kpiGrid.innerHTML = `
      <div class="jstat-kpi-box">
        <div class="jstat-kpi-lbl">Tổng ngày viết nhật ký</div>
        <div class="jstat-kpi-val">${stats.uniqueDays} ngày (${stats.totalCount} bài)</div>
      </div>
      <div class="jstat-kpi-box">
        <div class="jstat-kpi-lbl">Chuỗi liên tục / Kỷ lục</div>
        <div class="jstat-kpi-val">🔥 ${stats.streak} · 🏆 ${stats.bestStreak} ngày</div>
      </div>
      <div class="jstat-kpi-box">
        <div class="jstat-kpi-lbl">Ảnh & Video kỷ niệm</div>
        <div class="jstat-kpi-val">📸 ${stats.totalPhotos} · 🎬 ${stats.totalVideos}</div>
      </div>
      <div class="jstat-kpi-box">
        <div class="jstat-kpi-lbl">Ghi âm & Địa điểm</div>
        <div class="jstat-kpi-val">🎙️ ${stats.totalAudios} · 📍 ${stats.totalPlaces}</div>
      </div>
    `;
  }

  const spotEl = document.getElementById("journalHappyDaySpotlight");
  if (spotEl) {
    if (stats.happiestEntry) {
      const hm = JOURNAL_MOOD_META[normalizeJournalMood(stats.happiestEntry.mood)];
      spotEl.innerHTML = `🌟 <b>Ngày rực rỡ gần đây:</b> ${escapeJournalHtml(stats.happiestEntry.date)} — ${hm.icon} <b>${escapeJournalHtml(stats.happiestEntry.subject || "")}</b>`;
    } else {
      spotEl.textContent = "Viết bài nhật ký đầu tiên để khám phá xu hướng cảm xúc của bạn!";
    }
  }

  const reasonBox = document.getElementById("journalMoodReasonBars");
  if (reasonBox) {
    if (stats.topReasons.length === 0) {
      reasonBox.innerHTML = "";
    } else {
      reasonBox.innerHTML =
        `<div style="font-size:0.72rem;font-weight:800;color:var(--text-secondary);margin-top:4px;">Yếu tố ảnh hưởng cảm xúc nhiều nhất:</div>` +
        stats.topReasons
          .map(([r, c]) => `<div class="jstat-reason-row"><span>• ${escapeJournalHtml(r)}</span><b>${c} lần</b></div>`)
          .join("");
    }
  }

  const compareEl = document.getElementById("journalMoodSpendCompare");
  if (compareEl) {
    const masked = Boolean(State.isBalanceHidden);
    const posAmt = stats.positiveDaysCount > 0 ? (masked ? "••••" : `${formatShortVND(stats.positiveAvgSpend)}/ngày`) : "Chưa đủ dữ liệu";
    const overAmt = stats.overspentDaysCount > 0 ? (masked ? "••••" : `${formatShortVND(stats.overspentAvgSpend)}/ngày`) : "Chưa có dữ liệu";
    compareEl.innerHTML = `
      <div class="jsc-pill">
        <div class="jsc-label">😄 TB chi ngày Vui / Tuyệt vời</div>
        <div class="jsc-val" style="color:var(--income)">${posAmt}</div>
      </div>
      <div class="jsc-pill">
        <div class="jsc-label">😫 TB chi ngày Buồn / Mệt mỏi</div>
        <div class="jsc-val" style="color:var(--expense)">${overAmt}</div>
      </div>
    `;
  }

  const canvas = document.getElementById("journalMoodTrendCanvas");
  if (!canvas || typeof Chart === "undefined") return;
  const daysN = State.journalChartDays === 30 ? 30 : 7;
  const today = getTodayIsoSafe();
  const labels = [];
  const dataPts = [];
  for (let i = daysN - 1; i >= 0; i--) {
    const iso = shiftIsoDays(today, -i);
    labels.push(iso.slice(8, 10) + "/" + iso.slice(5, 7));
    dataPts.push(stats.byDateLatestScore[iso] ?? null);
  }
  if (_journalMoodChartInstance) {
    try { _journalMoodChartInstance.destroy(); } catch {}
  }
  const primaryCol = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim() || "#0e7490";
  const textCol = getComputedStyle(document.documentElement).getPropertyValue("--text-secondary").trim() || "#64748b";
  _journalMoodChartInstance = new Chart(canvas.getContext("2d"), {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Cảm xúc (1-5)",
          data: dataPts,
          spanGaps: true,
          borderColor: primaryCol,
          backgroundColor: `${primaryCol}22`,
          fill: true,
          tension: 0.36,
          pointRadius: 4,
          pointBackgroundColor: primaryCol,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { min: 1, max: 5, ticks: { stepSize: 1, color: textCol } },
        x: { ticks: { maxTicksLimit: 7, color: textCol } },
      },
    },
  });
}

/* --------------------------------------------------------------------------
   MODAL EDITOR: MARKDOWN, MULTI-PHOTO, VIDEO, AUDIO RECORDER, GPS & AUTOSAVE
   -------------------------------------------------------------------------- */
function syncJournalModalMediaPreviews() {
  const strip = document.getElementById("journalModalMediaStrip");
  const audBox = document.getElementById("journalModalAudiosList");
  const legacyInp = document.getElementById("journalEntryPhoto");
  if (legacyInp) legacyInp.value = tempJournalPhotos[0] || "";

  if (strip) {
    const hasMedia = tempJournalPhotos.length > 0 || tempJournalVideos.length > 0;
    strip.style.display = hasMedia ? "flex" : "none";
    const itemsHtml = [];
    tempJournalPhotos.forEach((src, i) => {
      itemsHtml.push(`<div class="jmodal-media-item"><img src="${src}" alt="Ảnh" /><button type="button" class="jmodal-media-del" onclick="removeJournalPhotoAt(${i})">✕</button></div>`);
    });
    tempJournalVideos.forEach((vid, i) => {
      itemsHtml.push(`<div class="jmodal-media-item"><video muted playsinline data-jmedia-id="${escapeJournalHtml(vid.id || vid)}"></video><button type="button" class="jmodal-media-del" onclick="removeJournalVideoAt(${i})">✕</button></div>`);
    });
    strip.innerHTML = itemsHtml.join("");
    hydrateJournalMediaElements();
  }

  if (audBox) {
    audBox.style.display = tempJournalAudios.length > 0 ? "flex" : "none";
    audBox.innerHTML = tempJournalAudios
      .map(
        (aud, i) => `
          <div class="jcard-audio-box" style="width:100%;margin:0;">
            <span>🎙️</span>
            <audio controls preload="metadata" data-jmedia-id="${escapeJournalHtml(aud.id || aud)}"></audio>
            <button type="button" class="btn-icon-subtle" onclick="removeJournalAudioAt(${i})" style="color:var(--expense);width:26px;height:26px;">✕</button>
          </div>`,
      )
      .join("");
    hydrateJournalMediaElements();
  }
}

async function handleJournalMultiPhotoChange(fileList) {
  const files = Array.from(fileList || []);
  if (files.length === 0) return;
  showToast("Đang tối ưu ảnh kỷ niệm...");
  for (const file of files) {
    if (tempJournalPhotos.length >= MAX_JOURNAL_PHOTOS) {
      showToast(`Tối đa ${MAX_JOURNAL_PHOTOS} ảnh cho mỗi trang nhật ký.`, true);
      break;
    }
    try {
      const res = await compressImageFile(file);
      if (res?.dataUrl) tempJournalPhotos.push(res.dataUrl);
    } catch (err) {
      console.warn("Multi-photo compress error:", err);
    }
  }
  syncJournalModalMediaPreviews();
  scheduleJournalDraftAutosave();
}
window.handleJournalMultiPhotoChange = handleJournalMultiPhotoChange;

function handleJournalPhotoChange(file) {
  if (file) handleJournalMultiPhotoChange([file]);
}
window.handleJournalPhotoChange = handleJournalPhotoChange;

function removeJournalPhotoAt(idx) {
  tempJournalPhotos.splice(idx, 1);
  syncJournalModalMediaPreviews();
  scheduleJournalDraftAutosave();
}
window.removeJournalPhotoAt = removeJournalPhotoAt;

function removeJournalPhoto() {
  tempJournalPhotos = [];
  tempJournalVideos = [];
  tempJournalAudios = [];
  const cam = document.getElementById("journalCameraInput");
  const gal = document.getElementById("journalGalleryInput");
  const vid = document.getElementById("journalVideoInput");
  if (cam) cam.value = "";
  if (gal) gal.value = "";
  if (vid) vid.value = "";
  syncJournalModalMediaPreviews();
}
window.removeJournalPhoto = removeJournalPhoto;

async function handleJournalVideoChange(file) {
  if (!file) return;
  if (file.size > MAX_JOURNAL_VIDEO_BYTES) {
    showToast("Video dài/lớn quá 25MB — hãy chọn clip ngắn hơn để không đầy bộ nhớ Safari!", true);
    return;
  }
  const vidId = `jvid_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const saved = await saveJournalMediaBlob({ id: vidId, kind: "video", mime: file.type || "video/mp4", size: file.size, blob: file });
  if (saved) {
    _journalMediaUrlCache.set(vidId, URL.createObjectURL(file));
    tempJournalVideos.push({ id: vidId, mime: file.type || "video/mp4", size: file.size });
    syncJournalModalMediaPreviews();
    showToast("✓ Đã đính kèm video kỷ niệm!");
  } else {
    showToast("Không thể lưu video vào IndexedDB!", true);
  }
}
window.handleJournalVideoChange = handleJournalVideoChange;

function removeJournalVideoAt(idx) {
  tempJournalVideos.splice(idx, 1);
  syncJournalModalMediaPreviews();
}
window.removeJournalVideoAt = removeJournalVideoAt;

async function toggleJournalAudioRecording() {
  const btn = document.getElementById("journalAudioRecBtn");
  const lbl = document.getElementById("journalAudioRecLabel");
  if (_journalMediaRecorder && _journalMediaRecorder.state === "recording") {
    try { _journalMediaRecorder.stop(); } catch {}
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
    showToast("Thiết bị hoặc trình duyệt chưa hỗ trợ ghi âm trực tiếp!", true);
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    _journalRecChunks = [];
    const mimeType = MediaRecorder.isTypeSupported?.("audio/mp4")
      ? "audio/mp4"
      : MediaRecorder.isTypeSupported?.("audio/webm")
        ? "audio/webm"
        : "";
    const rec = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    _journalMediaRecorder = rec;
    _journalRecSec = 0;
    if (btn) btn.classList.add("is-listening");
    if (lbl) lbl.textContent = "Dừng 0s";
    clearInterval(_journalRecTimer);
    _journalRecTimer = setInterval(() => {
      _journalRecSec += 1;
      if (lbl) lbl.textContent = `Dừng ${_journalRecSec}s`;
    }, 1000);

    rec.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) _journalRecChunks.push(ev.data);
    };
    rec.onstop = async () => {
      clearInterval(_journalRecTimer);
      stream.getTracks().forEach((t) => { try { t.stop(); } catch {} });
      _journalMediaRecorder = null;
      if (btn) btn.classList.remove("is-listening");
      if (lbl) lbl.textContent = "Ghi âm";
      if (_journalRecChunks.length === 0) return;
      const blob = new Blob(_journalRecChunks, { type: rec.mimeType || "audio/webm" });
      const audId = `jaud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const ok = await saveJournalMediaBlob({ id: audId, kind: "audio", mime: blob.type, size: blob.size, blob });
      if (ok) {
        _journalMediaUrlCache.set(audId, URL.createObjectURL(blob));
        tempJournalAudios.push({ id: audId, durationSec: _journalRecSec, mime: blob.type });
        syncJournalModalMediaPreviews();
        showToast(`✓ Đã lưu ghi âm (${_journalRecSec}s)!`);
      }
    };
    rec.start();
    showToast("🎙️ Đang ghi âm giọng nói... Bấm lại để dừng");
  } catch (err) {
    clearInterval(_journalRecTimer);
    _journalMediaRecorder = null;
    if (btn) btn.classList.remove("is-listening");
    if (lbl) lbl.textContent = "Ghi âm";
    showToast("Không thể mở Micro để ghi âm — hãy kiểm tra quyền Micro!", true);
  }
}
window.toggleJournalAudioRecording = toggleJournalAudioRecording;

function removeJournalAudioAt(idx) {
  tempJournalAudios.splice(idx, 1);
  syncJournalModalMediaPreviews();
}
window.removeJournalAudioAt = removeJournalAudioAt;

function applyJournalMarkdown(mode, emojiArg = "") {
  const ta = document.getElementById("journalEntryContent");
  if (!ta) return;
  const start = ta.selectionStart ?? ta.value.length;
  const end = ta.selectionEnd ?? ta.value.length;
  const sel = ta.value.slice(start, end);
  let insert = "";
  if (mode === "bold") insert = `**${sel || "chữ đậm"}**`;
  else if (mode === "italic") insert = `*${sel || "chữ nghiêng"}*`;
  else if (mode === "list") insert = `${start > 0 && ta.value[start - 1] !== "\n" ? "\n" : ""}- ${sel || "Mục mới"}`;
  else if (mode === "todo") insert = `${start > 0 && ta.value[start - 1] !== "\n" ? "\n" : ""}- [ ] ${sel || "Việc cần làm"}`;
  else if (mode === "quote") insert = `${start > 0 && ta.value[start - 1] !== "\n" ? "\n" : ""}> ${sel || "Suy nghĩ đáng nhớ"}`;
  else if (mode === "emoji") insert = emojiArg;

  ta.value = ta.value.slice(0, start) + insert + ta.value.slice(end);
  ta.focus?.();
  scheduleJournalDraftAutosave();
}
window.applyJournalMarkdown = applyJournalMarkdown;

let _journalLocationManualEdited = false;
let _journalAutoGpsSeq = 0;

function syncJournalLocationUi({ text = "", state = "idle" } = {}) {
  const inp = document.getElementById("journalEntryLocation");
  const clearBtn = document.getElementById("journalClearLocationBtn");
  const statusEl = document.getElementById("journalLocationStatusText");
  const hasVal = Boolean(inp && inp.value && inp.value.trim());
  if (clearBtn) clearBtn.style.display = hasVal ? "inline-flex" : "none";
  if (statusEl) {
    if (text) {
      statusEl.textContent = text;
      statusEl.dataset.state = state;
      statusEl.style.display = "flex";
    } else {
      statusEl.textContent = "";
      statusEl.dataset.state = "idle";
      statusEl.style.display = "none";
    }
  }
}

function markJournalLocationManual() {
  _journalLocationManualEdited = true;
  const inp = document.getElementById("journalEntryLocation");
  if (!inp) return;
  if (inp.dataset.autoGps === "1") {
    inp.dataset.autoGps = "";
    inp.dataset.lat = "";
    inp.dataset.lng = "";
    inp.dataset.road = "";
    inp.dataset.ward = "";
    inp.dataset.city = "";
  }
  const val = inp.value.trim();
  syncJournalLocationUi({
    state: val ? "manual" : "idle",
    text: val ? "✍️ Địa điểm nhập thủ công · Bản đồ sẽ tự định vị theo tên" : "",
  });
  scheduleJournalDraftAutosave();
}
window.markJournalLocationManual = markJournalLocationManual;

function clearJournalLocation() {
  _journalLocationManualEdited = true;
  _journalAutoGpsSeq += 1;
  const inp = document.getElementById("journalEntryLocation");
  if (inp) {
    inp.value = "";
    inp.dataset.lat = "";
    inp.dataset.lng = "";
    inp.dataset.road = "";
    inp.dataset.ward = "";
    inp.dataset.city = "";
    inp.dataset.autoGps = "";
  }
  const suggestBox = document.getElementById("journalLocationSuggestions");
  if (suggestBox) suggestBox.style.display = "none";
  syncJournalLocationUi({ state: "idle", text: "" });
  scheduleJournalDraftAutosave();
}
window.clearJournalLocation = clearJournalLocation;

let _lastJournalLocSuggestions = [];

function updateJournalLocationSuggestions(query = "") {
  const box = document.getElementById("journalLocationSuggestions");
  if (!box) return;
  const list = typeof searchJournalLocationsCatalog === "function" ? searchJournalLocationsCatalog(query) : [];
  _lastJournalLocSuggestions = list;
  const qTrim = String(query || "").trim();

  if (list.length === 0 && (!qTrim || qTrim.length < 2)) {
    box.style.display = "none";
    box.innerHTML = "";
    return;
  }

  const onlineBtn =
    qTrim.length >= 2 && navigator?.onLine !== false
      ? `<button type="button" class="jloc-suggest-item" onclick="searchOnlineJournalPlace()">
           <div style="min-width:0;">
             <div style="font-size:0.74rem;font-weight:800;color:var(--primary);">🔍 Tìm "${escapeJournalHtml(qTrim)}" trên bản đồ</div>
             <div style="font-size:0.62rem;color:var(--text-muted);">Lấy tọa độ chính xác khi có mạng</div>
           </div>
           <span style="font-size:0.65rem;font-weight:800;">Tìm →</span>
         </button>`
      : "";

  const rows = list
    .map(
      (item, idx) => `
        <button type="button" class="jloc-suggest-item" onclick="selectJournalLocationSuggestion(${idx})">
          <div style="min-width:0;">
            <div style="font-size:0.74rem;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeJournalHtml(item.name)}</div>
            <div style="font-size:0.62rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeJournalHtml(item.subtitle || "")}</div>
          </div>
          <span style="font-size:0.62rem;font-weight:800;flex-shrink:0;color:var(--text-secondary);">${escapeJournalHtml(item.badge || "")}</span>
        </button>
      `,
    )
    .join("");

  box.innerHTML = rows + onlineBtn;
  box.style.display = rows || onlineBtn ? "flex" : "none";
}
window.updateJournalLocationSuggestions = updateJournalLocationSuggestions;

function selectJournalLocationSuggestion(idx) {
  const item = _lastJournalLocSuggestions[Number(idx)];
  const inp = document.getElementById("journalEntryLocation");
  const box = document.getElementById("journalLocationSuggestions");
  if (!item || !inp) return;
  _journalLocationManualEdited = true;
  inp.value = item.name;
  inp.dataset.lat = Number.isFinite(item.lat) ? String(item.lat) : "";
  inp.dataset.lng = Number.isFinite(item.lng) ? String(item.lng) : "";
  inp.dataset.autoGps = "";
  if (box) box.style.display = "none";
  syncJournalLocationUi({
    state: "done",
    text: `📌 Đã chọn: ${item.name}`,
  });
  scheduleJournalDraftAutosave();
}
window.selectJournalLocationSuggestion = selectJournalLocationSuggestion;

async function searchOnlineJournalPlace() {
  const inp = document.getElementById("journalEntryLocation");
  const q = inp?.value?.trim() || "";
  if (q.length < 2) return;
  syncJournalLocationUi({ state: "loading", text: `🔍 Đang tìm "${q}" trên bản đồ...` });
  try {
    const res = await Promise.race([
      fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=4&countrycodes=vn&q=${encodeURIComponent(q)}`),
      new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 4500)),
    ]);
    const rows = await res.json();
    if (Array.isArray(rows) && rows.length > 0) {
      _lastJournalLocSuggestions = rows.map((r) => ({
        name: String(r.display_name || q).split(",").slice(0, 2).join(", ").trim(),
        lat: Number(r.lat),
        lng: Number(r.lon),
        subtitle: String(r.display_name || ""),
        badge: "🌐 Bản đồ",
      }));
      const box = document.getElementById("journalLocationSuggestions");
      if (box) {
        box.innerHTML = _lastJournalLocSuggestions
          .map(
            (item, idx) => `
              <button type="button" class="jloc-suggest-item" onclick="selectJournalLocationSuggestion(${idx})">
                <div style="min-width:0;">
                  <div style="font-size:0.74rem;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeJournalHtml(item.name)}</div>
                  <div style="font-size:0.62rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeJournalHtml(item.subtitle)}</div>
                </div>
                <span style="font-size:0.62rem;font-weight:800;flex-shrink:0;">Chọn</span>
              </button>
            `,
          )
          .join("");
        box.style.display = "flex";
      }
      syncJournalLocationUi({ state: "done", text: "🌐 Chạm chọn địa điểm bên dưới để gắn tọa độ" });
    } else {
      syncJournalLocationUi({ state: "warn", text: "Không tìm thấy trực tuyến — vẫn lưu tên địa điểm của bạn" });
    }
  } catch {
    syncJournalLocationUi({ state: "warn", text: "Đang offline — vẫn lưu tên địa điểm của bạn" });
  }
}
window.searchOnlineJournalPlace = searchOnlineJournalPlace;

async function resolveJournalGpsLabel(lat, lng) {
  let saved = null;
  if (typeof findMatchingSavedPlace === "function") {
    saved = findMatchingSavedPlace(lat, lng);
  } else if (typeof findNearestSavedPlace === "function") {
    saved = findNearestSavedPlace(lat, lng, 250);
  }
  if (saved?.name) {
    return {
      label: saved.name,
      road: saved.address || "",
      ward: "",
      city: "",
      source: "saved_place",
    };
  }

  let nearestKnown = null;
  if (typeof KNOWN_GEO_LOCATIONS !== "undefined" && Array.isArray(KNOWN_GEO_LOCATIONS) && typeof getDistanceKm === "function") {
    let bestDist = Infinity;
    KNOWN_GEO_LOCATIONS.forEach((loc) => {
      const d = getDistanceKm(lat, lng, loc.lat, loc.lng);
      if (d < bestDist && d <= 2.5) {
        bestDist = d;
        nearestKnown = loc;
      }
    });
  }

  if (typeof reverseGeocodeVietnamese === "function" && navigator?.onLine !== false) {
    try {
      const geo = await Promise.race([
        reverseGeocodeVietnamese(lat, lng),
        new Promise((resolve) => setTimeout(() => resolve(null), 4200)),
      ]);
      if (geo && (geo.address || geo.road || geo.ward || geo.city)) {
        const parts = [geo.road, geo.ward].filter(Boolean);
        const label = (parts.length > 0 ? parts.join(", ") : "") || geo.address || geo.city;
        return {
          label,
          road: geo.road || "",
          ward: geo.ward || "",
          city: geo.city || "",
          source: "geocode",
        };
      }
    } catch {}
  }

  if (nearestKnown?.name) {
    return {
      label: nearestKnown.name,
      road: "",
      ward: "",
      city: nearestKnown.name,
      source: "known_area",
    };
  }

  return {
    label: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
    road: "",
    ward: "",
    city: "",
    source: "coords",
  };
}

function autoDetectJournalLocation({ silent = true, force = false } = {}) {
  const seq = ++_journalAutoGpsSeq;
  const inp = document.getElementById("journalEntryLocation");
  if (!inp) return Promise.resolve(null);
  if (!force && (_journalLocationManualEdited || inp.value.trim())) {
    syncJournalLocationUi();
    return Promise.resolve(null);
  }

  syncJournalLocationUi({ state: "loading", text: "📡 Đang tự động lấy vị trí hiện tại..." });

  const applyCoords = async (lat, lng) => {
    if (seq !== _journalAutoGpsSeq) return null;
    if (!force && (_journalLocationManualEdited || (inp.value.trim() && inp.dataset.autoGps !== "1"))) {
      return null;
    }
    const geo = await resolveJournalGpsLabel(lat, lng);
    if (seq !== _journalAutoGpsSeq) return null;
    if (!force && (_journalLocationManualEdited || (inp.value.trim() && inp.dataset.autoGps !== "1"))) {
      return null;
    }
    inp.value = geo.label;
    inp.dataset.lat = String(lat);
    inp.dataset.lng = String(lng);
    inp.dataset.road = geo.road || "";
    inp.dataset.ward = geo.ward || "";
    inp.dataset.city = geo.city || "";
    inp.dataset.autoGps = "1";
    if (!State.userGpsCoords || Date.now() - (State.userGpsCoords.timestamp || 0) > 60000) {
      State.userGpsCoords = { lat, lng, timestamp: Date.now() };
    }
    const statusText =
      geo.source === "saved_place"
        ? `📌 Vị trí quen thuộc: ${geo.label}`
        : `🛰️ Đã tự động gắn vị trí${geo.city && !geo.label.includes(geo.city) ? ` · ${geo.city}` : ""}`;
    syncJournalLocationUi({ state: "done", text: statusText });
    scheduleJournalDraftAutosave();
    if (!silent) showToast(`✓ Đã gắn vị trí: ${geo.label}`);
    return geo;
  };

  if (!force && State.userGpsCoords?.lat != null && Date.now() - (State.userGpsCoords.timestamp || 0) < 180000) {
    return applyCoords(State.userGpsCoords.lat, State.userGpsCoords.lng);
  }

  if (!navigator?.geolocation?.getCurrentPosition) {
    syncJournalLocationUi({
      state: "warn",
      text: "📍 Thiết bị chưa bật GPS — hãy nhập tên địa điểm thủ công",
    });
    if (!silent) showToast("Trình duyệt không hỗ trợ GPS — bạn gõ tên địa điểm trực tiếp nhé!", true);
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const res = await applyCoords(pos.coords.latitude, pos.coords.longitude);
        resolve(res);
      },
      () => {
        if (seq === _journalAutoGpsSeq && !inp.value.trim()) {
          syncJournalLocationUi({
            state: "warn",
            text: "📍 Chưa lấy được GPS — gõ tay hoặc chạm nút GPS để thử lại",
          });
        }
        if (!silent) showToast("Chưa lấy được GPS — hãy gõ tên địa điểm thủ công!", true);
        resolve(null);
      },
      { enableHighAccuracy: !silent, timeout: 6500, maximumAge: 60000 },
    );
  });
}
window.autoDetectJournalLocation = autoDetectJournalLocation;

function fillJournalGpsLocation() {
  _journalLocationManualEdited = false;
  const inp = document.getElementById("journalEntryLocation");
  if (inp) inp.dataset.autoGps = "";
  showToast("📍 Đang định vị GPS hiện tại...");
  return autoDetectJournalLocation({ silent: false, force: true });
}
window.fillJournalGpsLocation = fillJournalGpsLocation;

function openJournalLocationInMap(entryId) {
  const entry = (State.journals || []).find((j) => j.id === entryId);
  const locName = typeof entry?.location === "object" ? entry.location?.name : String(entry?.location || "");
  State.mapType = "journal";
  State.mapJournalMode = entryId ? "journey" : (State.journalInlineMapMode || "memory");
  State.mapJournalTrip = "all";
  State.mapPeriod = "all";
  State.mapSearch = "";
  const searchInp = document.getElementById("mapSearchInput");
  if (searchInp) searchInp.value = "";
  if (typeof switchActiveScreen === "function") switchActiveScreen("map");
  if (typeof window.syncMapTypeChipsActive === "function") window.syncMapTypeChipsActive("journal");
  if (typeof renderSpendingMapScreen === "function") renderSpendingMapScreen();
  setTimeout(() => {
    if (typeof window.selectJournalMapPoint === "function") {
      window.selectJournalMapPoint(entryId);
    }
  }, 190);
  showToast(locName ? `📓 Hành trình tại: ${locName}` : "📓 Đang mở Bản đồ Hành trình");
}
window.openJournalLocationInMap = openJournalLocationInMap;

function scheduleJournalDraftAutosave() {
  const editId = document.getElementById("journalEntryId")?.value?.trim();
  if (editId) return; // Auto-save only for new entries to protect existing edits
  clearTimeout(_journalDraftTimer);
  _journalDraftTimer = setTimeout(() => {
    try {
      const locEl = document.getElementById("journalEntryLocation");
      const draft = {
        date: document.getElementById("journalEntryDate")?.value || "",
        subject: document.getElementById("journalEntrySubject")?.value || "",
        content: document.getElementById("journalEntryContent")?.value || "",
        mood: selectedJournalMoodKey,
        rating: selectedJournalStars,
        moodReason: document.getElementById("journalEntryMoodReason")?.value || "",
        location: locEl?.value || "",
        locationLat: locEl?.dataset?.lat || "",
        locationLng: locEl?.dataset?.lng || "",
        people: document.getElementById("journalEntryPeople")?.value || "",
        tripName: document.getElementById("journalEntryTrip")?.value || "",
        tags: document.getElementById("journalEntryTags")?.value || "",
        savedAt: Date.now(),
      };
      if (draft.subject.trim() || draft.content.trim()) {
        localStorage.setItem(JOURNAL_DRAFT_STORAGE_KEY, JSON.stringify(draft));
        const pill = document.getElementById("journalDraftStatusPill");
        if (pill) pill.style.display = "inline-flex";
      }
    } catch {}
  }, 600);
}
window.scheduleJournalDraftAutosave = scheduleJournalDraftAutosave;

function clearJournalDraft() {
  clearTimeout(_journalDraftTimer);
  try { localStorage.removeItem(JOURNAL_DRAFT_STORAGE_KEY); } catch {}
  const pill = document.getElementById("journalDraftStatusPill");
  if (pill) pill.style.display = "none";
}

function renderJournalDateTxPicker(dateIso, preIds = null) {
  const host = document.getElementById("journalLinkedTxPicker");
  if (!host) return;
  if (Array.isArray(preIds)) selectedJournalLinkedTxIds = [...preIds];
  const targetDate = dateIso || document.getElementById("journalEntryDate")?.value || getTodayIsoSafe();
  const dayTxs = (State.transactions || [])
    .filter((t) => t && t.date === targetDate && t.type !== "transfer")
    .slice(0, 8);
  const masked = Boolean(State.isBalanceHidden);

  if (dayTxs.length === 0) {
    host.innerHTML = `<span style="font-size:0.7rem;color:var(--text-muted);">Chưa có khoản thu/chi nào trong ngày ${targetDate}.</span>`;
    return;
  }
  host.innerHTML = dayTxs
    .map((tx) => {
      const active = selectedJournalLinkedTxIds.includes(tx.id);
      const sign = tx.type === "income" ? "+" : "-";
      const amt = masked ? "••••" : `${sign}${formatShortVND(tx.amount)}`;
      return `<button type="button" class="journal-linked-tx-chip${active ? " active" : ""}" onclick="toggleJournalLinkedTx('${tx.id}')">${active ? "✓ " : ""}${escapeJournalHtml((tx.note || "Giao dịch").slice(0, 22))} (${amt})</button>`;
    })
    .join("");
}
window.renderJournalDateTxPicker = renderJournalDateTxPicker;

function toggleJournalLinkedTx(txId) {
  if (!txId) return;
  if (selectedJournalLinkedTxIds.includes(txId)) {
    selectedJournalLinkedTxIds = selectedJournalLinkedTxIds.filter((id) => id !== txId);
  } else {
    selectedJournalLinkedTxIds.push(txId);
  }
  renderJournalDateTxPicker(document.getElementById("journalEntryDate")?.value);
}
window.toggleJournalLinkedTx = toggleJournalLinkedTx;

function insertJournalPrompt(key) {
  const p = JOURNAL_PROMPTS[key];
  if (!p) return;
  const subEl = document.getElementById("journalEntrySubject");
  const contentEl = document.getElementById("journalEntryContent");
  if (subEl && !subEl.value.trim()) subEl.value = p.subject;
  if (contentEl) {
    const cur = contentEl.value.trim();
    contentEl.value = cur ? `${cur}\n\n${p.line}` : p.line;
    contentEl.focus?.();
  }
  if (p.mood) selectJournalMood(p.mood);
  if (p.tag) toggleJournalTagChip(p.tag, true);
  scheduleJournalDraftAutosave();
}
window.insertJournalPrompt = insertJournalPrompt;

function toggleJournalTagChip(tag, forceAdd = false) {
  const input = document.getElementById("journalEntryTags");
  if (!input || !tag) return;
  const clean = tag.startsWith("#") ? tag : `#${tag}`;
  const list = input.value.split(",").map((x) => x.trim()).filter(Boolean);
  const idx = list.findIndex((x) => x.toLowerCase() === clean.toLowerCase());
  if (idx !== -1) {
    if (!forceAdd) list.splice(idx, 1);
  } else {
    list.push(clean);
  }
  input.value = list.join(", ");
  scheduleJournalDraftAutosave();
}
window.toggleJournalTagChip = toggleJournalTagChip;

function openNewJournalModal(editId = null, opts = {}) {
  const modal = document.getElementById("journalEntryModal");
  if (!modal) return;
  if (typeof window.dismissVoiceHelperBanner === "function") window.dismissVoiceHelperBanner();

  const idInput = document.getElementById("journalEntryId");
  const dateInput = document.getElementById("journalEntryDate");
  const subjectInput = document.getElementById("journalEntrySubject");
  const contentInput = document.getElementById("journalEntryContent");
  const tagsInput = document.getElementById("journalEntryTags");
  const reasonInput = document.getElementById("journalEntryMoodReason");
  const locInput = document.getElementById("journalEntryLocation");
  const peopleInput = document.getElementById("journalEntryPeople");
  const tripInput = document.getElementById("journalEntryTrip");
  const pinToggle = document.getElementById("journalPinEntryToggle");
  const modalTitle = document.getElementById("journalModalTitle");
  const draftPill = document.getElementById("journalDraftStatusPill");
  if (draftPill) draftPill.style.display = "none";
  _journalLocationManualEdited = false;
  _journalAutoGpsSeq += 1;

  if (editId) {
    const entry = (State.journals || []).find((j) => j.id === editId);
    if (entry) {
      if (idInput) idInput.value = entry.id;
      if (dateInput) dateInput.value = entry.date || getTodayIsoSafe();
      if (subjectInput) subjectInput.value = entry.subject || "";
      if (contentInput) contentInput.value = entry.content || "";
      if (tagsInput) tagsInput.value = Array.isArray(entry.tags) ? entry.tags.join(", ") : entry.tags || "";
      if (reasonInput) reasonInput.value = entry.moodReason || "";
      if (locInput) {
        const locObj = typeof entry.location === "object" && entry.location ? entry.location : null;
        locInput.value = locObj ? locObj.name || "" : String(entry.location || "");
        locInput.dataset.lat = locObj?.lat != null ? String(locObj.lat) : "";
        locInput.dataset.lng = locObj?.lng != null ? String(locObj.lng) : "";
        locInput.dataset.road = locObj?.road || "";
        locInput.dataset.ward = locObj?.ward || "";
        locInput.dataset.city = locObj?.city || "";
        locInput.dataset.autoGps = "";
      }
      if (peopleInput) peopleInput.value = Array.isArray(entry.people) ? entry.people.join(", ") : entry.people || "";
      if (tripInput) tripInput.value = entry.tripName || "";
      if (pinToggle) pinToggle.checked = Boolean(entry.pinned);
      const normMood = normalizeJournalMood(entry.mood);
      selectJournalMood(normMood);
      setJournalStars(entry.disciplineRating || entry.moodScore || JOURNAL_MOOD_META[normMood].score);
      if (modalTitle) modalTitle.textContent = "Chỉnh sửa nhật ký";
      tempJournalPhotos = [...getEntryPhotosList(entry)];
      tempJournalVideos = [...(Array.isArray(entry.videos) ? entry.videos : [])];
      tempJournalAudios = [...(Array.isArray(entry.audios) ? entry.audios : [])];
      syncJournalModalMediaPreviews();
      renderJournalDateTxPicker(entry.date || getTodayIsoSafe(), entry.linkedTxIds || []);
      const hasSavedCoords = Boolean(entry.location?.lat && entry.location?.lng);
      syncJournalLocationUi({
        state: hasSavedCoords ? "done" : "idle",
        text: hasSavedCoords ? "📍 Đã gắn tọa độ GPS cho kỷ niệm này" : "",
      });
    }
  } else {
    const presetDate = opts.presetDate || getTodayIsoSafe();
    let draft = null;
    if (!opts.promptKey && !opts.presetMood && !opts.presetDate) {
      try {
        const rawDraft = localStorage.getItem(JOURNAL_DRAFT_STORAGE_KEY);
        if (rawDraft) draft = JSON.parse(rawDraft);
      } catch {}
    }
    if (idInput) idInput.value = "";
    if (dateInput) dateInput.value = opts.presetDate || draft?.date || presetDate;
    if (subjectInput) subjectInput.value = draft?.subject || "";
    if (contentInput) contentInput.value = draft?.content || "";
    if (tagsInput) tagsInput.value = draft?.tags || "";
    if (reasonInput) reasonInput.value = draft?.moodReason || "";
    if (locInput) {
      locInput.value = draft?.location || "";
      locInput.dataset.lat = draft?.locationLat || "";
      locInput.dataset.lng = draft?.locationLng || "";
      locInput.dataset.road = "";
      locInput.dataset.ward = "";
      locInput.dataset.city = "";
      locInput.dataset.autoGps = "";
    }
    if (peopleInput) peopleInput.value = draft?.people || "";
    if (tripInput) tripInput.value = draft?.tripName || "";
    if (pinToggle) pinToggle.checked = false;
    if (draftPill && draft) draftPill.style.display = "inline-flex";

    const initMood = normalizeJournalMood(opts.presetMood || draft?.mood || "great");
    selectJournalMood(initMood);
    setJournalStars(draft?.rating || JOURNAL_MOOD_META[initMood].score);
    if (modalTitle) modalTitle.textContent = "Viết nhật ký cá nhân";
    removeJournalPhoto();
    renderJournalDateTxPicker(dateInput?.value || presetDate, []);
    if (opts.promptKey) insertJournalPrompt(opts.promptKey);
    if (locInput && !locInput.value.trim()) {
      autoDetectJournalLocation({ silent: true, force: false });
    } else {
      syncJournalLocationUi({ state: "idle", text: "" });
    }
  }

  if (typeof openModalSmooth === "function") openModalSmooth(modal);
  else modal.classList.add("active");
  if (typeof lucide !== "undefined") lucide.createIcons();
}
window.openNewJournalModal = openNewJournalModal;

function closeJournalModal() {
  _journalAutoGpsSeq += 1;
  if (_journalMediaRecorder && _journalMediaRecorder.state === "recording") {
    try { _journalMediaRecorder.stop(); } catch {}
  }
  if (typeof window.stopActiveVoiceInput === "function") window.stopActiveVoiceInput();
  if (typeof window.dismissVoiceHelperBanner === "function") window.dismissVoiceHelperBanner();
  const modal = document.getElementById("journalEntryModal");
  if (modal) {
    if (typeof closeModalSmooth === "function") closeModalSmooth(modal);
    else modal.classList.remove("active");
  }
  const suggestBox = document.getElementById("journalLocationSuggestions");
  if (suggestBox) suggestBox.style.display = "none";
  removeJournalPhoto();
}
window.closeJournalModal = closeJournalModal;

function selectJournalMood(mood) {
  selectedJournalMoodKey = normalizeJournalMood(mood);
  const moodInput = document.getElementById("journalEntryMood");
  if (moodInput) moodInput.value = selectedJournalMoodKey;
  document.querySelectorAll("#journalModalMoodSelector .mood-chip-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.jmood === selectedJournalMoodKey);
  });
}
window.selectJournalMood = selectJournalMood;

function setJournalStars(stars) {
  selectedJournalStars = Math.max(1, Math.min(5, Number(stars) || 5));
  const ratingInput = document.getElementById("journalEntryRating");
  if (ratingInput) ratingInput.value = selectedJournalStars;
  document.querySelectorAll("#journalStarSelector span").forEach((span, idx) => {
    span.textContent = idx < selectedJournalStars ? "★" : "☆";
  });
  const label = document.getElementById("journalStarsLabel");
  const starTexts = {
    1: "1/5 - Mệt mỏi / Kém",
    2: "2/5 - Chưa ổn lắm",
    3: "3/5 - Bình thường",
    4: "4/5 - Tốt / Vui vẻ",
    5: "5/5 - Tuyệt vời",
  };
  if (label) label.textContent = starTexts[selectedJournalStars] || `${selectedJournalStars}/5`;
}
window.setJournalStars = setJournalStars;

function filterJournalByMood(mood) {
  State.journalMoodFilter = mood;
  renderJournalScreen();
}
window.filterJournalByMood = filterJournalByMood;

function setJournalSearchQuery(query) {
  State.journalSearchQuery = String(query || "");
  renderJournalScreen();
}
window.setJournalSearchQuery = setJournalSearchQuery;

function filterJournalByDate(dateIso) {
  State.journalDateFilter = State.journalDateFilter === dateIso ? null : dateIso;
  renderJournalScreen();
}
window.filterJournalByDate = filterJournalByDate;

function filterJournalByTag(tag) {
  const q = String(tag || "").replace(/^#/, "");
  const inp = document.getElementById("journalSearchInput");
  State.journalSearchQuery = q;
  if (inp) inp.value = q;
  switchJournalSubtab("timeline");
  renderJournalScreen();
}
window.filterJournalByTag = filterJournalByTag;

function toggleJournalFlagFilter(flag) {
  if (flag === "photo") State.journalOnlyPhoto = !State.journalOnlyPhoto;
  else if (flag === "video") State.journalOnlyVideo = !State.journalOnlyVideo;
  else if (flag === "audio") State.journalOnlyAudio = !State.journalOnlyAudio;
  else if (flag === "trip") State.journalOnlyTrip = !State.journalOnlyTrip;
  else if (flag === "pinned") State.journalOnlyPinned = !State.journalOnlyPinned;
  renderJournalScreen();
}
window.toggleJournalFlagFilter = toggleJournalFlagFilter;

function resetAllJournalFilters() {
  State.journalMoodFilter = "all";
  State.journalDateFilter = null;
  State.journalSearchQuery = "";
  State.journalOnlyPhoto = false;
  State.journalOnlyVideo = false;
  State.journalOnlyAudio = false;
  State.journalOnlyTrip = false;
  State.journalOnlyPinned = false;
  const inp = document.getElementById("journalSearchInput");
  if (inp) inp.value = "";
  renderJournalScreen();
}
window.resetAllJournalFilters = resetAllJournalFilters;

async function toggleJournalPin(id) {
  const idx = (State.journals || []).findIndex((j) => j.id === id);
  if (idx === -1) return;
  State.journals[idx].pinned = !State.journals[idx].pinned;
  await DB.put("journals", State.journals[idx]);
  showToast(State.journals[idx].pinned ? "📌 Đã ghim kỷ niệm lên đầu" : "Đã bỏ ghim bài nhật ký");
  renderJournalScreen();
}
window.toggleJournalPin = toggleJournalPin;

function openJournalPhotoViewer(entryId, photoIndex = 0) {
  const entry = (State.journals || []).find((j) => j.id === entryId);
  const photos = getEntryPhotosList(entry);
  const src = photos[photoIndex] || photos[0];
  const box = document.getElementById("journalPhotoLightbox");
  const img = document.getElementById("journalPhotoLightboxImg");
  if (!src || !box || !img) return;
  if (box.parentElement !== document.body && document.body) document.body.appendChild(box);
  img.src = src;
  box.classList.add("active");
}
window.openJournalPhotoViewer = openJournalPhotoViewer;

function closeJournalPhotoViewer() {
  const box = document.getElementById("journalPhotoLightbox");
  const img = document.getElementById("journalPhotoLightboxImg");
  if (box) box.classList.remove("active");
  if (img) img.src = "";
}
window.closeJournalPhotoViewer = closeJournalPhotoViewer;

function awardPixelPalForJournal(entry) {
  if (!entry || entry.xpAwarded || (Number(entry.disciplineRating || entry.moodScore) || 0) < 4) return false;
  if (typeof getPixelPalConfig !== "function" || typeof savePixelPalConfig !== "function") return false;
  const cfg = getPixelPalConfig();
  if (!cfg.enabled) return false;
  cfg.xp += 2;
  savePixelPalConfig(cfg);
  entry.xpAwarded = true;
  if (typeof refreshAllPixelPals === "function") refreshAllPixelPals({ keepBubble: true });
  return true;
}

async function saveJournalEntry() {
  const editId = document.getElementById("journalEntryId")?.value.trim();
  const dateVal = document.getElementById("journalEntryDate")?.value || getTodayIsoSafe();
  const subject = document.getElementById("journalEntrySubject")?.value.trim();
  const content = document.getElementById("journalEntryContent")?.value.trim();
  const tagsRaw = document.getElementById("journalEntryTags")?.value.trim();
  const moodReason = (document.getElementById("journalEntryMoodReason")?.value || "").trim();
  const locEl = document.getElementById("journalEntryLocation");
  const locVal = (locEl?.value || "").trim();
  const rawLat = locEl?.dataset?.lat ? Number(locEl.dataset.lat) : null;
  const rawLng = locEl?.dataset?.lng ? Number(locEl.dataset.lng) : null;
  let finalLat = Number.isFinite(rawLat) ? rawLat : null;
  let finalLng = Number.isFinite(rawLng) ? rawLng : null;
  if (locVal && (finalLat == null || finalLng == null) && typeof window.resolveJournalCoordinates === "function") {
    const resolved = window.resolveJournalCoordinates({ location: { name: locVal }, content, subject, tripName });
    if (resolved) {
      finalLat = resolved.lat;
      finalLng = resolved.lng;
    }
  }
  const location = locVal
    ? {
        name: locVal,
        lat: finalLat,
        lng: finalLng,
        road: locEl?.dataset?.road || "",
        ward: locEl?.dataset?.ward || "",
        city: locEl?.dataset?.city || "",
      }
    : null;
  const people = (document.getElementById("journalEntryPeople")?.value || "")
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  const tripName = (document.getElementById("journalEntryTrip")?.value || "").trim();
  const pinned = Boolean(document.getElementById("journalPinEntryToggle")?.checked);
  const mood = normalizeJournalMood(selectedJournalMoodKey || "great");
  const rating = selectedJournalStars || 5;

  if (!subject) {
    showToast("Vui lòng nhập tiêu đề nhật ký!", true);
    return;
  }

  const tags = tagsRaw ? tagsRaw.split(",").map((t) => t.trim()).filter(Boolean) : [];
  const linkedTxIds = [...selectedJournalLinkedTxIds];
  const photos = [...tempJournalPhotos];
  const videos = [...tempJournalVideos];
  const audios = [...tempJournalAudios];
  let earnedXp = false;

  if (editId) {
    const idx = State.journals.findIndex((j) => j.id === editId);
    if (idx !== -1) {
      Object.assign(State.journals[idx], {
        date: dateVal,
        subject,
        content,
        tags,
        mood,
        moodScore: rating,
        disciplineRating: rating,
        moodReason,
        location,
        people,
        tripName,
        pinned,
        linkedTxIds,
        photos,
        photo: photos[0] || null,
        videos,
        audios,
        updatedAt: Date.now(),
      });
      earnedXp = awardPixelPalForJournal(State.journals[idx]);
      await DB.put("journals", State.journals[idx]);
      showToast(earnedXp ? "Đã cập nhật nhật ký (+2 XP Linh thú)!" : "Đã cập nhật trang nhật ký!");
    }
  } else {
    const newEntry = {
      id: "jrn_" + Date.now(),
      date: dateVal,
      subject,
      content,
      tags,
      mood,
      moodScore: rating,
      disciplineRating: rating,
      moodReason,
      location,
      people,
      tripName,
      pinned,
      linkedTxIds,
      photos,
      photo: photos[0] || null,
      videos,
      audios,
      xpAwarded: false,
      createdAt: Date.now(),
    };
    earnedXp = awardPixelPalForJournal(newEntry);
    await DB.put("journals", newEntry);
    State.journals.unshift(newEntry);
    clearJournalDraft();
    showToast(earnedXp ? "Đã lưu kỷ niệm (+2 XP Linh thú)!" : "Đã lưu trang nhật ký cá nhân!");
  }

  if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
  closeJournalModal();
  renderJournalScreen();
  if (typeof renderOverviewSubscreenWidgets === "function") renderOverviewSubscreenWidgets();
}
window.saveJournalEntry = saveJournalEntry;

async function deleteJournalEntry(id) {
  const entry = (State.journals || []).find((j) => j.id === id);
  if (!entry) return;

  showConfirmDialog(
    "Xóa kỷ niệm",
    `Chuyển bài "${entry.subject || "này"}" vào Thùng rác (có thể khôi phục trong 30 ngày)?`,
    async () => {
      if (typeof moveEntityToTrash === "function") {
        await moveEntityToTrash("journal", entry);
        State.journals = State.journals.filter((j) => j.id !== id);
        if (typeof SoundEngine !== "undefined") SoundEngine.play("delete");
        showToast("Đã chuyển vào Thùng rác 30 ngày!", false, () => {
          if (typeof openTrashBinModal === "function") openTrashBinModal();
        });
      } else {
        const entryBackup = { ...entry };
        await DB.delete("journals", id);
        State.journals = State.journals.filter((j) => j.id !== id);
        showToast("Đã xóa nhật ký!", false, async () => {
          await DB.put("journals", entryBackup);
          State.journals.unshift(entryBackup);
          renderJournalScreen();
        });
      }
      renderJournalScreen();
      if (typeof renderOverviewSubscreenWidgets === "function") renderOverviewSubscreenWidgets();
    },
  );
}
window.deleteJournalEntry = deleteJournalEntry;

/* --------------------------------------------------------------------------
   JOURNAL READER MODAL (#journalReaderModal) & INLINE JOURNEY MAP TAB
   -------------------------------------------------------------------------- */
function openJournalReaderModal(entryId) {
  const entry = (State.journals || []).find((j) => j.id === entryId);
  const modal = document.getElementById("journalReaderModal");
  if (!entry || !modal) return;
  if (typeof closeCurrentJournalSwipe === "function") closeCurrentJournalSwipe();

  const titleHdr = document.getElementById("journalReaderDateTitle");
  const pinBtn = document.getElementById("journalReaderPinBtn");
  const bodyEl = document.getElementById("journalReaderBody");
  const footerEl = document.getElementById("journalReaderFooter");

  const moodKey = normalizeJournalMood(entry.mood);
  const starsCount = Math.max(1, Math.min(5, Number(entry.disciplineRating || entry.moodScore) || 5));
  const starsStr = "★".repeat(starsCount) + "☆".repeat(5 - starsCount);
  const photos = getEntryPhotosList(entry);
  const videos = Array.isArray(entry.videos) ? entry.videos : [];
  const audios = Array.isArray(entry.audios) ? entry.audios : [];
  const locName = typeof entry.location === "object" ? entry.location?.name || "" : String(entry.location || "");
  const hasCoords = typeof resolveJournalCoordinates === "function" ? Boolean(resolveJournalCoordinates(entry)) : Boolean(locName);
  const peopleArr = Array.isArray(entry.people)
    ? entry.people
    : entry.people
      ? String(entry.people).split(",").map((x) => x.trim()).filter(Boolean)
      : [];
  const tagsArr = Array.isArray(entry.tags)
    ? entry.tags
    : entry.tags
      ? String(entry.tags).split(",").map((t) => t.trim()).filter(Boolean)
      : [];
  const txMap = new Map((State.transactions || []).map((t) => [t.id, t]));
  const catMap = typeof getCategoryMap === "function" ? getCategoryMap() : new Map();
  const masked = Boolean(State.isBalanceHidden);

  if (titleHdr) {
    titleHdr.textContent = typeof formatDateWithWeekday === "function" ? formatDateWithWeekday(entry.date) : entry.date;
  }
  if (pinBtn) {
    pinBtn.classList.toggle("is-active", Boolean(entry.pinned));
    pinBtn.innerHTML = `<span>📌</span><span>${entry.pinned ? "Đã ghim" : "Ghim"}</span>`;
    pinBtn.onclick = async () => {
      await toggleJournalPin(entry.id);
      const updated = (State.journals || []).find((j) => j.id === entry.id);
      if (updated) {
        pinBtn.classList.toggle("is-active", Boolean(updated.pinned));
        pinBtn.innerHTML = `<span>📌</span><span>${updated.pinned ? "Đã ghim" : "Ghim"}</span>`;
      }
    };
  }

  const photosHtml = photos.length > 0
    ? `<div class="jreader-photos-grid${photos.length === 1 ? " single" : ""}">${photos
        .map((src, idx) => `<img src="${src}" onclick="openJournalPhotoViewer('${escapeJournalHtml(entry.id)}', ${idx})" alt="Ảnh kỷ niệm" />`)
        .join("")}</div>`
    : "";
  const videosHtml = videos
    .map((vid) => `<div class="jcard-video-wrap"><video controls playsinline preload="metadata" data-jmedia-id="${escapeJournalHtml(vid.id || vid)}"></video></div>`)
    .join("");
  const audiosHtml = audios
    .map((aud) => `<div class="jcard-audio-box"><span>🎙️</span><audio controls preload="metadata" data-jmedia-id="${escapeJournalHtml(aud.id || aud)}"></audio></div>`)
    .join("");
  const linkedChipsHtml = (Array.isArray(entry.linkedTxIds) ? entry.linkedTxIds : [])
    .map((id) => txMap.get(id))
    .filter(Boolean)
    .map((tx) => {
      const cat = catMap.get(tx.categoryId);
      const sign = tx.type === "income" ? "+" : "-";
      const amtTxt = masked ? "••••" : `${sign}${formatShortVND(tx.amount)}`;
      return `<span class="jc-tx-chip">${cat?.icon || "💸"} ${escapeJournalHtml(tx.note || cat?.name || "Giao dịch")} · ${amtTxt}</span>`;
    })
    .join("");

  const metaPills = [];
  if (entry.tripName) metaPills.push(`<span class="jcard-meta-pill">✈️ ${escapeJournalHtml(entry.tripName)}</span>`);
  peopleArr.forEach((p) => {
    const cleanP = p.startsWith("@") ? p : `@${p}`;
    metaPills.push(`<span class="jcard-meta-pill">👤 ${escapeJournalHtml(cleanP)}</span>`);
  });
  tagsArr.forEach((t) => {
    const fullTag = t.startsWith("#") ? t : `#${t}`;
    metaPills.push(`<span class="jc-tag-pill">${escapeJournalHtml(fullTag)}</span>`);
  });

  if (bodyEl) {
    bodyEl.innerHTML = `
      <div class="jreader-header-meta">
        <span class="jc-mood-pill j-mood-${moodKey}">${JOURNAL_MOOD_META[moodKey].label}</span>
        <span class="jc-rating-chip" title="${starsCount}/5">${starsStr}</span>
        ${entry.pinned ? '<span class="jc-pin-tag">📌 Đã ghim</span>' : ""}
      </div>
      <div class="jreader-title">${escapeJournalHtml(entry.subject || "Trang nhật ký")}</div>
      ${entry.moodReason ? `<div class="jreader-reason-box">💬 ${escapeJournalHtml(entry.moodReason)}</div>` : ""}
      <div class="journal-md-body">${renderJournalMarkdownHtml(entry.content || "")}</div>
      ${photosHtml}
      ${videosHtml}
      ${audiosHtml}
      ${
        locName || hasCoords
          ? `<div class="jreader-loc-card">
               <div style="min-width:0;">
                 <div style="font-size:0.78rem;font-weight:800;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">📍 ${escapeJournalHtml(locName || "Vị trí kỷ niệm")}</div>
                 <div style="font-size:0.65rem;color:var(--text-muted);">${entry.location?.lat ? `GPS ${Number(entry.location.lat).toFixed(4)}, ${Number(entry.location.lng).toFixed(4)}` : "Đã định vị hành trình"}</div>
               </div>
               <button type="button" class="jc-act-btn is-active" onclick="closeJournalReaderModal(); openJournalLocationInMap('${escapeJournalHtml(entry.id)}')" style="flex-shrink:0;">
                 <span>🗺️ Xem bản đồ</span>
               </button>
             </div>`
          : ""
      }
      ${linkedChipsHtml ? `<div class="jc-tx-strip" style="margin-top:8px;">${linkedChipsHtml}</div>` : ""}
      ${metaPills.length > 0 ? `<div class="jcard-meta-badges" style="margin-top:10px;">${metaPills.join("")}</div>` : ""}
    `;
  }

  if (footerEl) {
    footerEl.innerHTML = `
      <div class="jreader-footer-bar">
        <button type="button" class="jc-act-btn danger" onclick="closeJournalReaderModal(); deleteJournalEntry('${escapeJournalHtml(entry.id)}')">
          <i data-lucide="trash-2" style="width:14px;height:14px;"></i>
          <span>Xóa</span>
        </button>
        <div style="display:inline-flex;gap:8px;">
          <button type="button" class="btn-cta-primary btn-cta-sm" onclick="closeJournalReaderModal(); openNewJournalModal('${escapeJournalHtml(entry.id)}')" style="height:36px;padding:0 16px;border-radius:99px;">
            <i data-lucide="edit-3" style="width:14px;height:14px;"></i>
            <span>Chỉnh sửa</span>
          </button>
        </div>
      </div>
    `;
  }

  if (typeof openModalSmooth === "function") openModalSmooth(modal);
  else modal.classList.add("active");
  hydrateJournalMediaElements();
  if (typeof lucide !== "undefined") lucide.createIcons();
}
window.openJournalReaderModal = openJournalReaderModal;

function closeJournalReaderModal() {
  const modal = document.getElementById("journalReaderModal");
  if (!modal) return;
  if (typeof closeModalSmooth === "function") closeModalSmooth(modal);
  else modal.classList.remove("active");
}
window.closeJournalReaderModal = closeJournalReaderModal;

let _journalEmbeddedMap = null;
let _journalEmbeddedLayer = null;
let _lastInlineMapData = { points: [], clusters: [] };

function setJournalInlineMapMode(mode = "memory") {
  State.journalInlineMapMode = mode || "memory";
  renderJournalInlineJourneyTab();
}
window.setJournalInlineMapMode = setJournalInlineMapMode;

function setJournalInlineMapSearch(query = "") {
  State.journalInlineMapSearch = String(query || "");
  renderJournalInlineJourneyTab();
}
window.setJournalInlineMapSearch = setJournalInlineMapSearch;

function setJournalInlineMapMonth(ym = "") {
  State.journalInlineMapMonth = String(ym || "");
  renderJournalInlineJourneyTab();
}
window.setJournalInlineMapMonth = setJournalInlineMapMonth;

function setJournalInlineMapMood(moodKey = "all") {
  State.journalInlineMapMood = moodKey || "all";
  renderJournalInlineJourneyTab();
}
window.setJournalInlineMapMood = setJournalInlineMapMood;

function selectInlineJourneyTrip(tripName = "all") {
  State.journalInlineMapTrip = tripName || "all";
  renderJournalInlineJourneyTab();
}
window.selectInlineJourneyTrip = selectInlineJourneyTrip;

function openJournalPlaceByClusterIdx(idx) {
  const cl = (_lastInlineMapData?.clusters || [])[Number(idx)];
  if (cl) openJournalPlaceModal(cl);
}
window.openJournalPlaceByClusterIdx = openJournalPlaceByClusterIdx;

function openJournalPlaceModal(clusterOrId) {
  const modal = document.getElementById("journalPlaceModal");
  if (!modal) return;
  let cl = clusterOrId && typeof clusterOrId === "object" ? clusterOrId : null;
  if (!cl) {
    const allPools = [
      ...(_lastInlineMapData?.clusters || []),
      ...(_lastCalendarMapClusters || []),
      ...(typeof getJournalJourneyPoints === "function" ? getJournalJourneyPoints({ period: "all" }).clusters || [] : []),
    ];
    cl = allPools.find((c) => c.id === clusterOrId || c.name === clusterOrId) || null;
  }
  if (!cl) return;

  const titleEl = document.getElementById("journalPlaceModalTitle");
  const subEl = document.getElementById("journalPlaceModalSubtitle");
  const bodyEl = document.getElementById("journalPlaceBody");
  const footerEl = document.getElementById("journalPlaceFooter");

  if (titleEl) titleEl.textContent = cl.name || "Địa điểm kỷ niệm";
  if (subEl) subEl.textContent = `${cl.count} kỷ niệm · Ghé thăm ${cl.visitDates.length} ngày`;

  const txMap = new Map((State.transactions || []).map((t) => [t.id, t]));
  const catMap = typeof getCategoryMap === "function" ? getCategoryMap() : new Map();
  const masked = Boolean(State.isBalanceHidden);

  const visitDatesHtml = cl.visitDates
    .slice(0, 12)
    .map((d) => `<span class="jc-date-chip">📅 ${escapeJournalHtml(typeof formatDateWithWeekday === "function" ? formatDateWithWeekday(d) : d)}</span>`)
    .join("");

  const moodSummaryHtml = Object.entries(cl.moodCounts || {})
    .filter(([, cnt]) => cnt > 0)
    .map(([k, cnt]) => {
      const mKey = normalizeJournalMood(k);
      return `<span class="jc-mood-pill j-mood-${mKey}">${JOURNAL_MOOD_META[mKey].label}${cnt > 1 ? ` ×${cnt}` : ""}</span>`;
    })
    .join("");

  const mediaPhotosHtml = cl.photos.length > 0
    ? `<div class="jreader-photos-grid${cl.photos.length === 1 ? " single" : ""}">${cl.photos
        .slice(0, 6)
        .map((p) => {
          const entry = (State.journals || []).find((j) => j.id === p.entryId);
          const list = entry ? getEntryPhotosList(entry) : [];
          const pIdx = Math.max(0, list.indexOf(p.src));
          return `<img src="${p.src}" onclick="openJournalPhotoViewer('${escapeJournalHtml(p.entryId)}', ${pIdx})" alt="Ảnh kỷ niệm" />`;
        })
        .join("")}</div>`
    : "";

  const mediaVideosHtml = cl.videos
    .slice(0, 3)
    .map((v) => `<div class="jcard-video-wrap"><video controls playsinline preload="metadata" data-jmedia-id="${escapeJournalHtml(v.vid)}"></video></div>`)
    .join("");

  const linkedTxs = cl.linkedTxIds.map((id) => txMap.get(id)).filter(Boolean);
  let totalSpent = 0;
  linkedTxs.forEach((t) => {
    if (t.type === "expense") totalSpent += Number(t.amount) || 0;
  });
  const linkedTxHtml = linkedTxs.length > 0
    ? `<div style="margin:10px 0;">
         <div style="font-size:0.72rem;font-weight:800;color:var(--text-secondary);margin-bottom:6px;">
           💳 Chi tiêu liên quan (${linkedTxs.length} GD${totalSpent > 0 ? ` · ${masked ? "••••" : formatVND(totalSpent)}` : ""})
         </div>
         <div class="jc-tx-strip">${linkedTxs
           .map((tx) => {
             const cat = catMap.get(tx.categoryId);
             const sign = tx.type === "income" ? "+" : "-";
             const amt = masked ? "••••" : `${sign}${formatShortVND(tx.amount)}`;
             return `<span class="jc-tx-chip">${cat?.icon || "💸"} ${escapeJournalHtml(tx.note || cat?.name || "Giao dịch")} · ${amt}</span>`;
           })
           .join("")}</div>
       </div>`
    : "";

  const entriesHtml = cl.entries
    .map((e) => {
      const mKey = normalizeJournalMood(e.mood);
      const stars = Math.max(1, Math.min(5, Number(e.disciplineRating || e.moodScore) || 5));
      const excerpt = stripJournalMarkdownPreview(e.content) || e.moodReason || "Chạm để đọc toàn văn";
      return `
        <div class="jplace-entry-row" onclick="closeJournalPlaceModal(); openJournalReaderModal('${escapeJournalHtml(e.id)}')">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:5px;">
            <span class="jc-mood-pill j-mood-${mKey}">${JOURNAL_MOOD_META[mKey].label}</span>
            <div style="display:inline-flex;align-items:center;gap:6px;">
              <span class="jc-rating-chip">★ ${stars}</span>
              <span class="jc-date-chip">${escapeJournalHtml(e.date)}</span>
            </div>
          </div>
          <div style="font-size:0.86rem;font-weight:800;color:var(--text-primary);margin-bottom:3px;">${escapeJournalHtml(e.subject || "Trang nhật ký")}</div>
          <div style="font-size:0.74rem;color:var(--text-secondary);line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${escapeJournalHtml(excerpt)}</div>
        </div>
      `;
    })
    .join("");

  if (bodyEl) {
    bodyEl.innerHTML = `
      <div style="font-size:0.7rem;font-weight:800;color:var(--text-secondary);margin-bottom:4px;">📅 Ngày từng ghé thăm</div>
      <div class="jplace-visits-strip">${visitDatesHtml}</div>

      <div style="font-size:0.7rem;font-weight:800;color:var(--text-secondary);margin-bottom:5px;">🎭 Cảm xúc tại địa điểm này</div>
      <div class="jcard-meta-badges" style="margin-bottom:10px;">${moodSummaryHtml}</div>

      ${mediaPhotosHtml}
      ${mediaVideosHtml}
      ${linkedTxHtml}

      <div style="font-size:0.72rem;font-weight:800;color:var(--text-secondary);margin:10px 0 6px;">📖 Toàn bộ nhật ký tại địa điểm (${cl.count})</div>
      <div>${entriesHtml}</div>
    `;
  }

  const encodedName = escapeJournalHtml(cl.name || "");
  if (footerEl) {
    footerEl.innerHTML = `
      <div class="jreader-footer-bar">
        <a class="jc-act-btn" href="https://www.google.com/maps/dir/?api=1&destination=${cl.lat},${cl.lng}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;height:34px;">
          <i data-lucide="navigation" style="width:13px;height:13px;"></i>
          <span>Chỉ đường</span>
        </a>
        <button type="button" class="btn-cta-primary btn-cta-sm" onclick="closeJournalPlaceModal(); viewAllJournalsAtPlace('${encodedName}')" style="height:34px;padding:0 14px;border-radius:99px;">
          <span>Xem tất cả tại đây (${cl.count}) →</span>
        </button>
      </div>
    `;
  }

  if (typeof openModalSmooth === "function") openModalSmooth(modal);
  else modal.classList.add("active");
  hydrateJournalMediaElements();
  if (typeof lucide !== "undefined") lucide.createIcons();
}
window.openJournalPlaceModal = openJournalPlaceModal;

function closeJournalPlaceModal() {
  const modal = document.getElementById("journalPlaceModal");
  if (!modal) return;
  if (typeof closeModalSmooth === "function") closeModalSmooth(modal);
  else modal.classList.remove("active");
}
window.closeJournalPlaceModal = closeJournalPlaceModal;

function viewAllJournalsAtPlace(placeName) {
  const q = String(placeName || "").trim();
  const inp = document.getElementById("journalSearchInput");
  if (inp) inp.value = q;
  State.journalSearchQuery = q;
  switchJournalSubtab("timeline");
  renderJournalScreen();
}
window.viewAllJournalsAtPlace = viewAllJournalsAtPlace;

function renderJournalInlineJourneyTab() {
  const statsEl = document.getElementById("journalInlineMapStatsText");
  const tripBar = document.getElementById("journalInlineTripBar");
  const canvasEl = document.getElementById("journalInlineMapCanvas");
  const stopsListEl = document.getElementById("journalInlineStopsList");
  const headingEl = document.getElementById("journalInlineStopsHeading");
  const hintEl = document.getElementById("journalInlineStopsHint");
  const monthSel = document.getElementById("journalMapMonthSelect");
  const moodStrip = document.getElementById("journalMapMoodSummaryStrip");
  if (!canvasEl && !stopsListEl) return;

  const mode = State.journalInlineMapMode || "memory";
  const activeTrip = State.journalInlineMapTrip || "all";
  const activeMood = State.journalInlineMapMood || "all";
  const activeMonth = State.journalInlineMapMonth || "";
  const activeSearch = State.journalInlineMapSearch || "";

  document.querySelectorAll("#journalMapModeBar .jmap-mode-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.jmapMode === mode);
  });
  document.querySelectorAll("#journalMapMoodFilterRow .jmap-mood-chip").forEach((b) => {
    b.classList.toggle("active", b.dataset.jmoodFilter === activeMood);
  });

  const data = typeof getJournalJourneyPoints === "function"
    ? getJournalJourneyPoints({
        period: "all",
        month: activeMonth,
        mood: activeMood,
        search: activeSearch,
        tripFilter: activeTrip,
      })
    : { points: [], clusters: [], unlocatedEntries: [], unlocatedCount: 0, uniquePlacesCount: 0, memoriesCount: 0, tripsCount: 0, allTrips: [], availableMonths: [], moodStats: {}, totalRouteKm: 0 };

  _lastInlineMapData = data;
  const { points, clusters, unlocatedEntries, unlocatedCount, uniquePlacesCount, memoriesCount, tripsCount, allTrips, availableMonths, moodStats, totalRouteKm } = data;

  const kpiPlaces = document.getElementById("jmapKpiPlacesCount");
  const kpiMem = document.getElementById("jmapKpiMemoriesCount");
  const kpiTrips = document.getElementById("jmapKpiTripsCount");
  if (kpiPlaces) kpiPlaces.textContent = String(uniquePlacesCount || 0);
  if (kpiMem) kpiMem.textContent = String(memoriesCount || 0);
  if (kpiTrips) kpiTrips.textContent = String(tripsCount || 0);

  if (monthSel) {
    const prevVal = monthSel.value;
    const opts = ['<option value="">Tất cả tháng</option>'];
    (availableMonths || []).forEach((ym) => {
      const [yy, mm] = ym.split("-");
      opts.push(`<option value="${escapeJournalHtml(ym)}">T${mm}/${yy}</option>`);
    });
    monthSel.innerHTML = opts.join("");
    monthSel.value = activeMonth || (availableMonths?.includes(prevVal) ? prevVal : "");
  }

  if (statsEl) {
    if (mode === "journey") {
      const kmTxt = totalRouteKm > 0 ? `~${totalRouteKm.toFixed(1)} km` : `${points.length} chặng`;
      statsEl.textContent = `🧭 Tuyến hành trình: ${points.length} chặng · ${tripsCount} chuyến đi · ${kmTxt}${unlocatedCount > 0 ? ` (${unlocatedCount} bài chưa có vị trí)` : ""}`;
    } else if (mode === "mood") {
      statsEl.textContent = `🎭 Mood Map: ${clusters.length} địa điểm · ${points.length} kỷ niệm theo cảm xúc`;
    } else {
      statsEl.textContent = `📸 Memory Map: ${clusters.length} địa điểm đã lưu · ${points.length} kỷ niệm${unlocatedCount > 0 ? ` (${unlocatedCount} bài chưa có vị trí)` : ""}`;
    }
  }

  if (tripBar) {
    const allPill = `<button type="button" class="jmap-trip-pill ${activeTrip === "all" ? "active" : ""}" onclick="selectInlineJourneyTrip('all')"><span>🗺️ Tất cả</span></button>`;
    const tripPills = (allTrips || [])
      .map((t) => `<button type="button" class="jmap-trip-pill ${activeTrip === t ? "active" : ""}" onclick="selectInlineJourneyTrip('${escapeJournalHtml(t)}')"><span>✈️ ${escapeJournalHtml(t)}</span></button>`)
      .join("");
    tripBar.innerHTML = allPill + tripPills;
  }

  if (moodStrip) {
    if (mode === "mood") {
      moodStrip.style.display = "flex";
      moodStrip.innerHTML = Object.entries(moodStats || {})
        .filter(([, cnt]) => cnt > 0)
        .map(([k, cnt]) => {
          const mk = normalizeJournalMood(k);
          return `<button type="button" class="jc-mood-pill j-mood-${mk}" onclick="setJournalInlineMapMood('${activeMood === mk ? "all" : mk}')" style="border:none;cursor:pointer;">${JOURNAL_MOOD_META[mk].label} (${cnt})</button>`;
        })
        .join("") || '<span style="font-size:0.68rem;color:var(--text-muted);">Chưa có dữ liệu cảm xúc có tọa độ.</span>';
    } else {
      moodStrip.style.display = "none";
      moodStrip.innerHTML = "";
    }
  }

  const moodBg = { great: "#047857", happy: "#1d4ed8", neutral: "#475569", sad: "#b45309", tired: "#b91c1c" };

  if (canvasEl && typeof L !== "undefined") {
    try {
      if (!_journalEmbeddedMap) {
        _journalEmbeddedMap = L.map(canvasEl, { zoomControl: false, attributionControl: false }).setView([10.7769, 106.7009], 12);
        L.tileLayer("https://mt{s}.google.com/vt/lyrs=m&hl=vi&x={x}&y={y}&z={z}", {
          subdomains: ["0", "1", "2", "3"],
          maxZoom: 20,
        }).addTo(_journalEmbeddedMap);
        _journalEmbeddedLayer = L.layerGroup().addTo(_journalEmbeddedMap);
      }
      _journalEmbeddedLayer.clearLayers();
      const bounds = [];

      if (mode === "journey") {
        if (points.length >= 2) {
          const latLngs = points.map((p) => [p.coords.lat, p.coords.lng]);
          L.polyline(latLngs, { color: "#ffffff", weight: 5, opacity: 0.45 }).addTo(_journalEmbeddedLayer);
          L.polyline(latLngs, { color: "#1d4ed8", weight: 3, opacity: 0.9, dashArray: "7, 7" }).addTo(_journalEmbeddedLayer);
        }
        points.forEach(({ entry, coords }, idx) => {
          bounds.push([coords.lat, coords.lng]);
          const mk = normalizeJournalMood(entry.mood);
          const emoji = (JOURNAL_MOOD_META[mk]?.label || "😄").split(" ")[0];
          const pinHtml = `<div class="journal-map-pin" style="background:${moodBg[mk] || "#047857"};color:#ffffff;"><span class="jmap-pin-leg">#${idx + 1}</span><span>${emoji}</span><span class="jmap-pin-title">${escapeJournalHtml((entry.subject || coords.address).slice(0, 12))}</span></div>`;
          const icon = L.divIcon({ className: "journal-pin-wrapper", html: pinHtml, iconSize: null, iconAnchor: [24, 24] });
          const marker = L.marker([coords.lat, coords.lng], { icon }).addTo(_journalEmbeddedLayer);
          marker.on("click", () => openJournalReaderModal(entry.id));
        });
      } else {
        (clusters || []).forEach((cl, cIdx) => {
          bounds.push([cl.lat, cl.lng]);
          const bgCol = mode === "mood" ? (moodBg[cl.dominantMood] || "#047857") : "#1e293b";
          const emoji = (JOURNAL_MOOD_META[cl.dominantMood]?.label || "📍").split(" ")[0];
          const photoHtml = mode === "memory" && cl.photos[0]
            ? `<img class="jpin-photo-ring" src="${cl.photos[0].src}" alt="" />`
            : `<span>${emoji}</span>`;
          const badgeHtml = cl.count > 1 ? `<span class="jpin-count-badge">${cl.count}</span>` : "";
          const pinHtml = `<div class="journal-cluster-pin" style="background:${bgCol};">${photoHtml}<span>${escapeJournalHtml(cl.name.slice(0, 13))}</span>${badgeHtml}</div>`;
          const icon = L.divIcon({ className: "journal-pin-wrapper", html: pinHtml, iconSize: null, iconAnchor: [24, 20] });
          const marker = L.marker([cl.lat, cl.lng], { icon }).addTo(_journalEmbeddedLayer);
          marker.on("click", () => openJournalPlaceByClusterIdx(cIdx));
        });
      }

      setTimeout(() => {
        if (!_journalEmbeddedMap) return;
        _journalEmbeddedMap.invalidateSize();
        if (bounds.length === 1) _journalEmbeddedMap.setView(bounds[0], 13);
        else if (bounds.length > 1) _journalEmbeddedMap.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
      }, 120);
    } catch {}
  }

  if (headingEl) {
    headingEl.textContent = mode === "journey" ? "Hành trình theo ngày" : "Địa điểm gần đây";
  }
  if (hintEl) {
    hintEl.textContent = mode === "journey" ? "Chạm để đọc nhật ký" : "Chạm để xem toàn bộ nhật ký tại điểm";
  }

  if (stopsListEl) {
    if (points.length === 0) {
      stopsListEl.innerHTML = `
        <div class="editorial-card" style="text-align:center;padding:22px 16px;">
          <div style="font-size:1.6rem;margin-bottom:6px;">🗺️</div>
          <div style="font-size:0.88rem;font-weight:800;color:var(--text-primary);">Chưa có địa điểm kỷ niệm phù hợp</div>
          <div style="font-size:0.72rem;color:var(--text-muted);margin:4px 0 12px;">Thử đổi bộ lọc hoặc viết nhật ký mới kèm GPS để lưu lại địa điểm kỷ niệm.</div>
          <button type="button" class="btn-cta-primary btn-cta-sm" onclick="openNewJournalModal()">+ Viết nhật ký mới</button>
        </div>
      `;
    } else if (mode === "journey") {
      stopsListEl.innerHTML = points
        .map(({ entry, coords }, idx) => {
          const mk = normalizeJournalMood(entry.mood);
          const prev = idx > 0 ? points[idx - 1].coords : null;
          const legKm = prev && typeof getDistanceKm === "function" ? getDistanceKm(prev.lat, prev.lng, coords.lat, coords.lng) : 0;
          const kmInfo = legKm > 0.05 ? ` · +${legKm.toFixed(1)} km` : "";
          return `
            <div class="jmap-inline-stop-card" onclick="openJournalReaderModal('${escapeJournalHtml(entry.id)}')">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                <div class="jmap-inline-stop-num" style="background:${moodBg[mk] || "#047857"};">#${idx + 1}</div>
                <div style="min-width:0;">
                  <div style="font-size:0.84rem;font-weight:800;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeJournalHtml(entry.subject || "Kỷ niệm")}</div>
                  <div style="font-size:0.68rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">📍 ${escapeJournalHtml(coords.address)} · ${escapeJournalHtml(entry.date)}${kmInfo}</div>
                </div>
              </div>
              <button type="button" class="jc-act-btn" onclick="event.stopPropagation(); openJournalLocationInMap('${escapeJournalHtml(entry.id)}')" title="Phóng to trên Bản đồ">
                <i data-lucide="navigation" style="width:12px;height:12px;"></i>
              </button>
            </div>
          `;
        })
        .join("");
    } else {
      stopsListEl.innerHTML = clusters
        .map((cl, idx) => {
          const mMeta = JOURNAL_MOOD_META[normalizeJournalMood(cl.dominantMood)];
          const bgCol = moodBg[cl.dominantMood] || "#047857";
          const thumbHtml = cl.photos[0]
            ? `<img src="${cl.photos[0].src}" style="width:42px;height:42px;border-radius:11px;object-fit:cover;flex-shrink:0;border:1px solid var(--border-card);" alt="Ảnh" />`
            : `<div class="jmap-inline-stop-num" style="width:38px;height:38px;border-radius:11px;background:${bgCol};font-size:1rem;">${(mMeta?.label || "📍").split(" ")[0]}</div>`;
          const extra = [
            `${cl.count} kỷ niệm`,
            cl.visitDates[0] ? `Gần nhất ${cl.visitDates[0]}` : "",
            cl.linkedTxIds.length > 0 ? `💳 ${cl.linkedTxIds.length} GD` : "",
          ]
            .filter(Boolean)
            .join(" · ");
          return `
            <div class="jmap-inline-stop-card" onclick="openJournalPlaceByClusterIdx(${idx})">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                ${thumbHtml}
                <div style="min-width:0;">
                  <div style="font-size:0.84rem;font-weight:800;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">📍 ${escapeJournalHtml(cl.name)}</div>
                  <div style="font-size:0.68rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeJournalHtml(extra)}</div>
                </div>
              </div>
              <span class="jc-mood-pill j-mood-${normalizeJournalMood(cl.dominantMood)}" style="flex-shrink:0;">${mMeta.label}</span>
            </div>
          `;
        })
        .join("");
    }

    if (unlocatedEntries.length > 0) {
      stopsListEl.innerHTML += `
        <div style="padding:10px 12px;border-radius:12px;border:1px dashed var(--border-card);display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;">
          <span style="font-size:0.72rem;font-weight:700;color:var(--text-secondary);">${unlocatedEntries.length} nhật ký chưa gắn vị trí</span>
          <button type="button" class="jc-act-btn is-active" onclick="openNewJournalModal('${escapeJournalHtml(unlocatedEntries[0].id)}')">Gắn vị trí</button>
        </div>
      `;
    }
    if (typeof lucide !== "undefined") lucide.createIcons();
  }
}
window.renderJournalInlineJourneyTab = renderJournalInlineJourneyTab;
