/* ==========================================================================
   FINMASTER PRO — SMART NOTIFICATION CENTER & OFFLINE .ICS REMINDERS
   Zero external dependencies — 100% local IndexedDB + iOS PWA Badge + Web Push API
   ========================================================================== */

let _computedNotifications = [];
let _backupModalResolve = null;

function getDismissedNotifSet() {
  try {
    const raw = localStorage.getItem("finmaster_dismissed_notifs");
    const parsed = raw ? JSON.parse(raw) : {};
    const cutoff = Date.now() - 32 * 86400000;
    const cleaned = {};
    Object.keys(parsed || {}).forEach((k) => {
      if (Number(parsed[k]) > cutoff) cleaned[k] = parsed[k];
    });
    return cleaned;
  } catch {
    return {};
  }
}

function saveDismissedNotifSet(map) {
  try {
    localStorage.setItem("finmaster_dismissed_notifs", JSON.stringify(map || {}));
  } catch {}
}

function getNotifPushedMap() {
  try {
    const raw = localStorage.getItem("finmaster_pushed_notifs");
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveNotifPushedMap(map) {
  try {
    localStorage.setItem("finmaster_pushed_notifs", JSON.stringify(map || {}));
  } catch {}
}

function escapeNotifHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function computeSmartNotifications() {
  const dismissed = getDismissedNotifSet();
  const items = [];
  const todayStr =
    typeof getTodayString === "function"
      ? getTodayString()
      : new Date().toISOString().slice(0, 10);
  const monthKey = todayStr.slice(0, 7);

  const allowBudgetAlerts = State.settings?.notif_budget_alert !== false;
  const allowRecurringRemind = State.settings?.notif_recurring_remind !== false;

  // 1. Cảnh báo vượt hạn mức (80% & 100%)
  if (allowBudgetAlerts) {
    const monthExpenses = (State.transactions || []).filter(
      (t) => t && t.type === "expense" && String(t.date || "").startsWith(monthKey),
    );
    const totalMonthSpent = monthExpenses.reduce(
      (s, t) => s + (Number(t.amount) || 0),
      0,
    );
    const monthlyBudget = Number(State.settings?.monthly_budget) || 0;
    if (monthlyBudget > 0) {
      const pct = Math.round((totalMonthSpent / monthlyBudget) * 100);
      if (pct >= 80) {
        const tier = pct >= 100 ? "100" : "80";
        const id = `budget_monthly_${monthKey}_${tier}`;
        if (!dismissed[id]) {
          items.push({
            id,
            category: "budget",
            severity: pct >= 100 ? "critical" : "warning",
            icon: pct >= 100 ? "alert-octagon" : "alert-triangle",
            title:
              pct >= 100
                ? `Vượt ngân sách tháng (${pct}%)`
                : `Ngân sách tháng đã đạt ${pct}%`,
            message: `Đã chi ${formatVND(totalMonthSpent)} / hạn mức ${formatVND(monthlyBudget)}.`,
            actionLabel: "Xem ngân sách",
            actionType: "screen",
            actionPayload: "budgets",
          });
        }
      }
    }

    const catMap = {};
    monthExpenses.forEach((t) => {
      catMap[t.categoryId] = (catMap[t.categoryId] || 0) + (Number(t.amount) || 0);
    });
    const budgetsObj = State.categoryBudgets || {};
    Object.keys(budgetsObj).forEach((catId) => {
      const limit = Number(budgetsObj[catId]) || 0;
      if (limit <= 0) return;
      const spent = catMap[catId] || 0;
      const pct = Math.round((spent / limit) * 100);
      if (pct >= 80) {
        const cat = (State.categories || []).find((c) => c.id === catId);
        const catName = cat ? cat.name : "Danh mục";
        const tier = pct >= 100 ? "100" : "80";
        const id = `budget_cat_${catId}_${monthKey}_${tier}`;
        if (!dismissed[id]) {
          items.push({
            id,
            category: "budget",
            severity: pct >= 100 ? "critical" : "warning",
            icon: pct >= 100 ? "flame" : "gauge",
            title:
              pct >= 100
                ? `${catName}: Đã vượt ${pct}%`
                : `${catName}: Đạt ${pct}% hạn mức`,
            message: `${formatVND(spent)} / ${formatVND(limit)} trong tháng này.`,
            actionLabel: "Kiểm tra",
            actionType: "screen",
            actionPayload: "budgets",
          });
        }
      }
    });
  }

  // 2. Khoản định kỳ sắp đến hạn (0–3 ngày) & thói quen ghi sổ buổi tối
  if (allowRecurringRemind) {
    const todayDate = new Date(`${todayStr}T00:00:00`);
    (State.recurring || []).forEach((r) => {
      if (!r || r.active === false) return;
      const dayOfMonth =
        Number(r.dayOfMonth) ||
        (r.startDate ? parseInt(String(r.startDate).split("-")[2], 10) : 1) ||
        1;
      const baseDate = r.lastExecutedDate || r.startDate || todayStr;
      const nextDue =
        typeof calculateNextMonthlyDate === "function"
          ? calculateNextMonthlyDate(baseDate, dayOfMonth)
          : baseDate;
      const dueDate = new Date(`${nextDue}T00:00:00`);
      const diffDays = Math.round((dueDate - todayDate) / 86400000);
      if (diffDays >= 0 && diffDays <= 3) {
        const id = `rec_due_${r.id}_${nextDue}`;
        if (!dismissed[id]) {
          const whenLabel =
            diffDays === 0
              ? "Hôm nay đến hạn"
              : diffDays === 1
                ? "Ngày mai đến hạn"
                : `Còn ${diffDays} ngày`;
          items.push({
            id,
            category: "recurring",
            severity: diffDays === 0 ? "warning" : "info",
            icon: "repeat",
            title: `${r.title} (${whenLabel})`,
            message: `${r.type === "income" ? "+" : "-"}${formatVND(Number(r.amount) || 0)} · Kỳ ${typeof formatDateDisplay === "function" ? formatDateDisplay(nextDue) : nextDue}`,
            actionLabel: "Ghi 1 chạm",
            actionType: "record_recurring",
            actionPayload: { recId: r.id, dueDate: nextDue },
          });
        }
      }
    });

    const todayTxCount = (State.transactions || []).filter(
      (t) => t && t.date === todayStr,
    ).length;
    if (todayTxCount === 0 && new Date().getHours() >= 19) {
      const id = `daily_habit_${todayStr}`;
      if (!dismissed[id]) {
        items.push({
          id,
          category: "habit",
          severity: "info",
          icon: "sparkles",
          title: "Nhắc ghi chép cuối ngày",
          message: "Hôm nay bạn chưa ghi khoản thu/chi nào. Chạm để ghi nhanh chỉ 5 giây.",
          actionLabel: "Ghi nhanh",
          actionType: "quick_add",
          actionPayload: null,
        });
      }
    }
  }

  // 3. Cột mốc mục tiêu tiết kiệm (>= 50% / 100%)
  (State.savingsGoals || []).forEach((g) => {
    if (!g) return;
    const target = Number(g.targetAmount) || 0;
    const current = Number(g.currentAmount) || 0;
    if (target <= 0) return;
    const pct = Math.round((current / target) * 100);
    if (pct >= 100) {
      const id = `savings_goal_${g.id}_100`;
      if (!dismissed[id]) {
        items.push({
          id,
          category: "savings",
          severity: "success",
          icon: "trophy",
          title: `Hoàn thành mục tiêu "${g.name}"!`,
          message: `Bạn đã tích lũy đủ ${formatVND(current)} / ${formatVND(target)}.`,
          actionLabel: "Mở tiết kiệm",
          actionType: "screen",
          actionPayload: "savings",
        });
      }
    } else if (pct >= 50) {
      const id = `savings_goal_${g.id}_50`;
      if (!dismissed[id]) {
        items.push({
          id,
          category: "savings",
          severity: "success",
          icon: "piggy-bank",
          title: `"${g.name}" đạt ${pct}% chặng đường`,
          message: `Hiện có ${formatVND(current)} / mục tiêu ${formatVND(target)}.`,
          actionLabel: "Xem tiến độ",
          actionType: "screen",
          actionPayload: "savings",
        });
      }
    }
  });

  // 4. Nhắc sao lưu dữ liệu offline định kỳ (> 14 ngày)
  const txCount = (State.transactions || []).length;
  const lastBackupAt = Number(State.settings?.last_backup_at) || 0;
  const needsBackup =
    (lastBackupAt > 0 && Date.now() - lastBackupAt > 14 * 86400000 && txCount >= 3) ||
    (!lastBackupAt && txCount >= 12);
  if (needsBackup) {
    const id = `backup_health_${monthKey}`;
    if (!dismissed[id]) {
      items.push({
        id,
        category: "backup",
        severity: "info",
        icon: "shield-check",
        title: "Nên sao lưu dữ liệu định kỳ",
        message: "Dữ liệu lưu offline trên máy. Xuất 1 bản JSON để an toàn tuyệt đối.",
        actionLabel: "Đi sao lưu",
        actionType: "screen",
        actionPayload: "settings",
      });
    }
  }

  const severityOrder = { critical: 0, warning: 1, success: 2, info: 3 };
  items.sort((a, b) => (severityOrder[a.severity] ?? 9) - (severityOrder[b.severity] ?? 9));
  return items;
}

function updateNotificationBadges(count) {
  const badge = document.getElementById("notifUnreadBadge");
  if (badge) {
    if (count > 0) {
      badge.textContent = count > 9 ? "9+" : String(count);
      badge.style.display = "inline-block";
      badge.classList.add("visible");
    } else {
      badge.textContent = "0";
      badge.style.display = "none";
      badge.classList.remove("visible");
    }
  }

  const pill = document.getElementById("notifUnreadHeaderPill");
  if (pill) {
    pill.textContent = count > 0 ? `${count} mới` : "Đã đọc hết";
  }

  try {
    if (typeof navigator !== "undefined") {
      if (count > 0 && typeof navigator.setAppBadge === "function") {
        navigator.setAppBadge(count).catch(() => {});
      } else if (count === 0 && typeof navigator.clearAppBadge === "function") {
        navigator.clearAppBadge().catch(() => {});
      }
    }
  } catch {}
}

function maybeDispatchSystemNotification(items) {
  if (!State.settings?.notif_system) return;
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;

  const urgent = (items || []).filter(
    (n) => n.severity === "critical" || n.severity === "warning",
  );
  if (urgent.length === 0) return;

  const pushed = getNotifPushedMap();
  const unpushed = urgent.filter((n) => !pushed[n.id]);
  if (unpushed.length === 0) return;

  const top = unpushed[0];
  pushed[top.id] = Date.now();
  saveNotifPushedMap(pushed);

  const body =
    unpushed.length > 1
      ? `${top.message} (+${unpushed.length - 1} nhắc nhở khác)`
      : top.message;

  try {
    if (navigator.serviceWorker?.controller) {
      navigator.serviceWorker.ready
        .then((reg) =>
          reg.showNotification(top.title, {
            body,
            icon: "./icons/icon-192.png",
            badge: "./icons/icon-192.png",
            tag: top.id,
          }),
        )
        .catch(() => new Notification(top.title, { body }));
    } else {
      new Notification(top.title, { body });
    }
  } catch {}
}

function refreshNotificationsCenter(allowPush = true) {
  _computedNotifications = computeSmartNotifications();
  updateNotificationBadges(_computedNotifications.length);
  renderNotificationCenterList();
  if (allowPush) {
    maybeDispatchSystemNotification(_computedNotifications);
  }
  return _computedNotifications;
}
window.refreshNotificationsCenter = refreshNotificationsCenter;

function getNotifColorVar(severity) {
  if (severity === "critical") return "var(--expense)";
  if (severity === "warning") return "#F59E0B";
  if (severity === "success") return "var(--income)";
  return "var(--primary)";
}

function renderNotificationCenterList() {
  const container = document.getElementById("notificationCenterList");
  if (!container) return;

  const items = _computedNotifications || [];
  if (items.length === 0) {
    container.innerHTML = `
      <div class="editorial-card" style="text-align: center; padding: 32px 16px;">
        <div style="width: 48px; height: 48px; border-radius: 50%; background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; margin: 0 auto 10px;">
          <i data-lucide="bell-check" style="width: 22px; height: 22px;"></i>
        </div>
        <div style="font-size: 0.9rem; font-weight: 800; color: var(--text-primary);">Mọi thứ đều ổn định</div>
        <div style="font-size: 0.74rem; color: var(--text-secondary); margin-top: 4px;">
          Chưa có cảnh báo vượt ngân sách hay hóa đơn định kỳ sắp đến hạn.
        </div>
      </div>
    `;
    if (typeof refreshIcons === "function") refreshIcons(container);
    return;
  }

  container.innerHTML = items
    .map((item) => {
      const accent = getNotifColorVar(item.severity);
      return `
        <div class="editorial-card" style="padding: 12px 14px; margin-bottom: 10px; border-left: 3px solid ${accent};">
          <div style="display: flex; align-items: flex-start; gap: 11px;">
            <div style="width: 36px; height: 36px; border-radius: 11px; background: var(--primary-light); color: ${accent}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              <i data-lucide="${item.icon || "bell"}" style="width: 18px; height: 18px;"></i>
            </div>
            <div style="flex: 1; min-width: 0;">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
                <div style="font-size: 0.84rem; font-weight: 800; color: var(--text-primary); line-height: 1.3;">
                  ${escapeNotifHtml(item.title)}
                </div>
                <button type="button" class="btn-icon-subtle" onclick="dismissNotificationItem('${escapeNotifHtml(item.id)}')" title="Đã đọc" style="width: 26px; height: 26px; flex-shrink: 0;">
                  <i data-lucide="check" style="width: 14px; height: 14px;"></i>
                </button>
              </div>
              <div style="font-size: 0.74rem; color: var(--text-secondary); margin-top: 3px; line-height: 1.4;">
                ${escapeNotifHtml(item.message)}
              </div>
              <div style="margin-top: 8px; display: flex; align-items: center; gap: 8px;">
                <button type="button" class="btn-cta-secondary btn-cta-sm" onclick="handleNotificationAction('${escapeNotifHtml(item.id)}')" style="height: 30px; padding: 0 11px; font-size: 0.72rem; color: ${accent};">
                  ${escapeNotifHtml(item.actionLabel || "Mở")}
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  if (typeof refreshIcons === "function") refreshIcons(container);
}

function openNotificationCenterModal() {
  if (typeof triggerHaptic === "function") triggerHaptic("light");
  refreshNotificationsCenter(false);
  if (typeof openModalSmooth === "function") {
    openModalSmooth("notificationCenterModal");
  } else {
    document.getElementById("notificationCenterModal")?.classList.add("active");
  }
}
window.openNotificationCenterModal = openNotificationCenterModal;

function closeNotificationCenterModal() {
  if (typeof closeModalSmooth === "function") {
    closeModalSmooth("notificationCenterModal");
  } else {
    document.getElementById("notificationCenterModal")?.classList.remove("active");
    document.body.classList.remove("sheet-depth-active");
  }
}
window.closeNotificationCenterModal = closeNotificationCenterModal;

function dismissNotificationItem(notifId) {
  if (!notifId) return;
  if (typeof triggerHaptic === "function") triggerHaptic("light");
  const dismissed = getDismissedNotifSet();
  dismissed[notifId] = Date.now();
  saveDismissedNotifSet(dismissed);
  refreshNotificationsCenter(false);
}
window.dismissNotificationItem = dismissNotificationItem;

function markAllNotificationsRead() {
  if (typeof triggerHaptic === "function") triggerHaptic("medium");
  const dismissed = getDismissedNotifSet();
  (_computedNotifications || []).forEach((n) => {
    dismissed[n.id] = Date.now();
  });
  saveDismissedNotifSet(dismissed);
  refreshNotificationsCenter(false);
  showToast("Đã đánh dấu đọc toàn bộ thông báo");
}
window.markAllNotificationsRead = markAllNotificationsRead;

async function handleNotificationAction(notifId) {
  const item = (_computedNotifications || []).find((n) => n.id === notifId);
  if (!item) return;

  if (item.actionType === "record_recurring" && item.actionPayload) {
    await recordRecurringFromNotification(
      item.actionPayload.recId,
      item.actionPayload.dueDate,
      notifId,
    );
    return;
  }

  closeNotificationCenterModal();

  if (item.actionType === "quick_add") {
    setTimeout(() => {
      const inp = document.getElementById("smartQuickAddInput");
      if (inp) {
        inp.focus();
        inp.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 180);
    return;
  }

  if (item.actionType === "screen" && item.actionPayload) {
    if (typeof navigateToScreen === "function") {
      navigateToScreen(item.actionPayload);
    } else if (typeof switchTab === "function") {
      switchTab(item.actionPayload);
    }
  }
}
window.handleNotificationAction = handleNotificationAction;

async function recordRecurringFromNotification(recId, dueDate, notifId = null) {
  const item = (State.recurring || []).find((r) => r.id === recId);
  if (!item) return;

  const targetDate = dueDate || getTodayString();
  const txId = `tx_rec_${item.id}_${targetDate.replace(/-/g, "")}`;
  const exists = (State.transactions || []).some(
    (t) =>
      t.id === txId ||
      (t.date === targetDate && t.note === `Định kỳ: ${item.title}`),
  );

  if (!exists) {
    const txRecord = {
      id: txId,
      amount: Number(item.amount) || 0,
      type: item.type || "expense",
      categoryId: item.categoryId,
      walletId: item.walletId || "w_bank",
      date: targetDate,
      note: `Định kỳ: ${item.title}`,
      isWork: Boolean(item.isWork),
      createdAt: Date.now(),
    };
    await DB.put("transactions", txRecord);
    State.transactions.unshift(txRecord);
  }

  item.lastExecutedDate = targetDate;
  await DB.put("recurring", item);

  if (notifId) dismissNotificationItem(notifId);
  if (typeof triggerHaptic === "function") triggerHaptic("success");
  if (typeof renderAllScreens === "function") renderAllScreens();
  showToast(`Đã ghi nhận "${item.title}"`);
}
window.recordRecurringFromNotification = recordRecurringFromNotification;

/* ---------- Notification Preferences & Web Notification API ---------- */
function updateNotificationSettingsUI() {
  const sysSw = document.getElementById("notifSystemSwitch");
  const budgetSw = document.getElementById("notifBudgetAlertSwitch");
  const recSw = document.getElementById("notifRecurringRemindSwitch");
  const statusEl = document.getElementById("notifPermissionStatusText");
  const encryptSw = document.getElementById("encryptBackupSwitch");

  if (sysSw) sysSw.checked = Boolean(State.settings?.notif_system);
  if (budgetSw) budgetSw.checked = State.settings?.notif_budget_alert !== false;
  if (recSw) recSw.checked = State.settings?.notif_recurring_remind !== false;
  if (encryptSw) encryptSw.checked = Boolean(State.settings?.encrypt_backup);

  if (statusEl) {
    if (typeof Notification === "undefined") {
      statusEl.textContent = "Trình duyệt chưa hỗ trợ Web Notification (vẫn dùng tốt trong app & .ics)";
    } else if (Notification.permission === "granted") {
      statusEl.textContent = State.settings?.notif_system
        ? "✓ Đã cấp quyền thông báo & huy hiệu PWA"
        : "Đã cấp quyền — Bật công tắc để nhận thông báo đẩy";
    } else if (Notification.permission === "denied") {
      statusEl.textContent = "Đã chặn quyền thông báo (có thể dùng lịch iPhone .ics 100% offline)";
    } else {
      statusEl.textContent = "Cảnh báo trên màn hình khóa & huy hiệu icon";
    }
  }
}
window.updateNotificationSettingsUI = updateNotificationSettingsUI;

async function toggleSystemNotificationsSetting(enabled) {
  if (enabled) {
    if (typeof Notification === "undefined") {
      State.settings.notif_system = false;
      await DB.put("settings", { key: "notif_system", value: false });
      updateNotificationSettingsUI();
      showToast("iOS Safari cần thêm vào Màn hình chính hoặc xuất lịch .ics");
      return;
    }
    let perm = Notification.permission;
    if (perm === "default") {
      try {
        perm = await Notification.requestPermission();
      } catch {
        perm = "denied";
      }
    }
    if (perm !== "granted") {
      State.settings.notif_system = false;
      await DB.put("settings", { key: "notif_system", value: false });
      updateNotificationSettingsUI();
      showToast("Bạn cần cho phép quyền thông báo trong Cài đặt iPhone/trình duyệt");
      return;
    }
    State.settings.notif_system = true;
    await DB.put("settings", { key: "notif_system", value: true });
    showToast("Đã bật thông báo đẩy PWA!");
  } else {
    State.settings.notif_system = false;
    await DB.put("settings", { key: "notif_system", value: false });
    showToast("Đã tắt thông báo đẩy");
  }
  updateNotificationSettingsUI();
}
window.toggleSystemNotificationsSetting = toggleSystemNotificationsSetting;

async function saveNotificationSettings() {
  const budgetAlert = document.getElementById("notifBudgetAlertSwitch")?.checked !== false;
  const recurringRemind = document.getElementById("notifRecurringRemindSwitch")?.checked !== false;
  State.settings.notif_budget_alert = budgetAlert;
  State.settings.notif_recurring_remind = recurringRemind;
  await DB.put("settings", { key: "notif_budget_alert", value: budgetAlert });
  await DB.put("settings", { key: "notif_recurring_remind", value: recurringRemind });
  refreshNotificationsCenter(false);
}
window.saveNotificationSettings = saveNotificationSettings;

async function toggleEncryptBackupSetting(enabled) {
  State.settings.encrypt_backup = Boolean(enabled);
  await DB.put("settings", { key: "encrypt_backup", value: Boolean(enabled) });
  showToast(
    enabled
      ? "Đã bật mã hóa AES-256 khi xuất file sao lưu JSON"
      : "Đã chuyển sang xuất JSON tiêu chuẩn",
  );
}
window.toggleEncryptBackupSetting = toggleEncryptBackupSetting;

/* ---------- Export Offline iPhone Calendar (.ics) ---------- */
function exportRecurringIcsCalendar() {
  const activeRecurring = (State.recurring || []).filter((r) => r && r.active !== false);
  if (activeRecurring.length === 0) {
    showToast("Chưa có khoản định kỳ nào đang hoạt động để xuất lịch");
    return;
  }

  const pad2 = (n) => String(n).padStart(2, "0");
  const now = new Date();
  const dtStamp = `${now.getUTCFullYear()}${pad2(now.getUTCMonth() + 1)}${pad2(now.getUTCDate())}T${pad2(now.getUTCHours())}${pad2(now.getUTCMinutes())}${pad2(now.getUTCSeconds())}Z`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FinMaster Pro//Recurring Bills//VI",
    "CALSCALE:GREGORIAN",
    "X-WR-CALNAME:FinMaster Định kỳ",
  ];

  activeRecurring.forEach((item) => {
    const dayOfMonth =
      Number(item.dayOfMonth) ||
      (item.startDate ? parseInt(String(item.startDate).split("-")[2], 10) : 1) ||
      1;
    const baseDate = item.lastExecutedDate || item.startDate || getTodayString();
    const nextDue =
      typeof calculateNextMonthlyDate === "function"
        ? calculateNextMonthlyDate(baseDate, dayOfMonth)
        : baseDate;
    const ymd = String(nextDue).replace(/-/g, "");
    const safeTitle = String(item.title || "Khoản định kỳ").replace(/[\r\n,;]/g, " ");
    const amountLabel = formatVND(Number(item.amount) || 0);
    const kindLabel = item.type === "income" ? "Thu nhập định kỳ" : "Hóa đơn cần thanh toán";

    lines.push("BEGIN:VEVENT");
    lines.push(`UID:finmaster-rec-${item.id}@finmaster.local`);
    lines.push(`DTSTAMP:${dtStamp}`);
    lines.push(`DTSTART;TZID=Asia/Ho_Chi_Minh:${ymd}T090000`);
    lines.push(`SUMMARY:[FinMaster] ${safeTitle} (${amountLabel})`);
    lines.push(`DESCRIPTION:${kindLabel} · Số tiền: ${amountLabel}`);
    lines.push(`RRULE:FREQ=MONTHLY;BYMONTHDAY=${Math.min(Math.max(dayOfMonth, 1), 28)}`);
    lines.push("BEGIN:VALARM");
    lines.push("ACTION:DISPLAY");
    lines.push(`DESCRIPTION:Nhắc lịch ${safeTitle} (${amountLabel})`);
    lines.push("TRIGGER:-PT1H");
    lines.push("END:VALARM");
    lines.push("END:VEVENT");
  });

  lines.push("END:VCALENDAR");

  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `finmaster-nhac-lich-${getTodayString()}.ics`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    a.remove();
  }, 500);

  if (typeof triggerHaptic === "function") triggerHaptic("success");
  showToast(`Đã xuất ${activeRecurring.length} lịch nhắc vào Tệp/Calendar (.ics)`);
}
window.exportRecurringIcsCalendar = exportRecurringIcsCalendar;

/* ---------- Themed Backup Password Modal Helper ---------- */
function promptBackupPasswordModal(options = {}) {
  const modal = document.getElementById("backupPasswordModal");
  const titleEl = document.getElementById("backupPasswordTitle");
  const descEl = document.getElementById("backupPasswordDesc");
  const inputEl = document.getElementById("backupPasswordInput");
  const rightDualTxt = document.querySelector("#swipeBackupPwdDual .dual-swipe-lbl.right [data-dual-text]");
  const swipeDualEl = document.getElementById("swipeBackupPwdDual");

  if (!modal || !inputEl) return Promise.resolve(null);

  if (titleEl) titleEl.textContent = options.title || "Mật khẩu sao lưu AES-256";
  if (descEl) {
    descEl.textContent =
      options.description || "Nhập mật khẩu để bảo vệ file sao lưu của bạn.";
  }
  if (rightDualTxt) rightDualTxt.textContent = options.confirmText || "Xác nhận";
  if (swipeDualEl && typeof window.attachDualSlideAction === "function") {
    window.attachDualSlideAction(swipeDualEl, {
      leftLabel: "Hủy",
      leftConfirmText: "Thả để hủy",
      rightLabel: options.confirmText || "Xác nhận",
      rightConfirmText: `Thả để ${(options.confirmText || "xác nhận").toLowerCase()}`,
      leftTone: "neutral",
      rightTone: "primary",
      onLeft: () => resolveBackupPasswordModal(false),
      onRight: () => resolveBackupPasswordModal(true),
    });
  }
  inputEl.value = "";

  modal.classList.add("active");
  if (typeof refreshIcons === "function") refreshIcons(modal);
  setTimeout(() => inputEl.focus(), 120);

  return new Promise((resolve) => {
    _backupModalResolve = resolve;
  });
}
window.promptBackupPasswordModal = promptBackupPasswordModal;

function resolveBackupPasswordModal(confirmed) {
  const modal = document.getElementById("backupPasswordModal");
  const inputEl = document.getElementById("backupPasswordInput");
  const value = confirmed ? String(inputEl?.value || "") : null;
  if (confirmed && !value) {
    showToast("Vui lòng nhập mật khẩu hoặc bấm Hủy");
    return;
  }
  if (modal) modal.classList.remove("active");
  if (_backupModalResolve) {
    const fn = _backupModalResolve;
    _backupModalResolve = null;
    fn(value);
  }
}
window.resolveBackupPasswordModal = resolveBackupPasswordModal;
