      function formatShortK(num) {
        const val = Math.abs(Number(num) || 0);
        if (val >= 1000000)
          return (val / 1000000).toFixed(1).replace(".0", "") + "M";
        if (val >= 1000) return Math.round(val / 1000) + "k";
        return String(val);
      }

      /* ---------- Offline Vietnamese Lunar Calendar (UTC+7 Astronomical) ---------- */
      function _jdFromDate(dd, mm, yy) {
        const a = Math.floor((14 - mm) / 12);
        const y = yy + 4800 - a;
        const m = mm + 12 * a - 3;
        let jd =
          dd +
          Math.floor((153 * m + 2) / 5) +
          365 * y +
          Math.floor(y / 4) -
          Math.floor(y / 100) +
          Math.floor(y / 400) -
          32045;
        if (jd < 2299161) {
          jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
        }
        return jd;
      }

      function _newMoon(k) {
        const T = k / 1236.85;
        const T2 = T * T;
        const T3 = T2 * T;
        const dr = Math.PI / 180;
        let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
        Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
        const M = (359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3) * dr;
        const Mpr = (306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3) * dr;
        const F = (21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3) * dr;
        let C1 = (0.1734 - 0.000393 * T) * Math.sin(M) + 0.0021 * Math.sin(2 * M);
        C1 -= 0.4068 * Math.sin(Mpr) + 0.0161 * Math.sin(2 * Mpr) - 0.0004 * Math.sin(3 * Mpr);
        C1 += 0.0104 * Math.sin(2 * F) - 0.0051 * Math.sin(M + Mpr) - 0.0074 * Math.sin(M - Mpr);
        C1 += 0.0004 * Math.sin(2 * F + M) - 0.0004 * Math.sin(2 * F - M) - 0.0006 * Math.sin(2 * F + Mpr);
        C1 += 0.0010 * Math.sin(2 * F - Mpr) + 0.0005 * Math.sin(M + 2 * Mpr);
        const deltat =
          T < -11
            ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
            : -0.000278 + 0.000265 * T + 0.000262 * T2;
        return Jd1 + C1 - deltat;
      }

      function _sunLongitude(jdn) {
        const T = (jdn - 2451545.0) / 36525;
        const T2 = T * T;
        const dr = Math.PI / 180;
        const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
        const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
        let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
        DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
        let L = (L0 + DL) * dr;
        L = L - Math.PI * 2 * Math.floor(L / (Math.PI * 2));
        return Math.floor((L / Math.PI) * 6);
      }

      function _getNewMoonDay(k, tz) {
        return Math.floor(_newMoon(k) + 0.5 + tz / 24);
      }

      function _getSunLongitude(dayNumber, tz) {
        return _sunLongitude(dayNumber - 0.5 - tz / 24);
      }

      function _getLunarMonth11(yy, tz) {
        const off = _jdFromDate(31, 12, yy) - 2415021;
        const k = Math.floor(off / 29.530588853);
        let nm = _getNewMoonDay(k, tz);
        if (_getSunLongitude(nm, tz) >= 9) nm = _getNewMoonDay(k - 1, tz);
        return nm;
      }

      function _getLeapMonthOffset(a11, tz) {
        const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
        let last = 0;
        let i = 1;
        let arc = _getSunLongitude(_getNewMoonDay(k + i, tz), tz);
        do {
          last = arc;
          i++;
          arc = _getSunLongitude(_getNewMoonDay(k + i, tz), tz);
        } while (arc !== last && i < 14);
        return i - 1;
      }

      function solarToLunarVN(dd, mm, yy) {
        const tz = 7.0;
        const dayNumber = _jdFromDate(dd, mm, yy);
        const k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
        let monthStart = _getNewMoonDay(k + 1, tz);
        if (monthStart > dayNumber) monthStart = _getNewMoonDay(k, tz);
        let a11 = _getLunarMonth11(yy, tz);
        let b11 = a11;
        let lunarYear;
        if (a11 >= monthStart) {
          lunarYear = yy;
          a11 = _getLunarMonth11(yy - 1, tz);
        } else {
          lunarYear = yy + 1;
          b11 = _getLunarMonth11(yy + 1, tz);
        }
        const lunarDay = dayNumber - monthStart + 1;
        const diff = Math.floor((monthStart - a11) / 29);
        let lunarLeap = 0;
        let lunarMonth = diff + 11;
        if (b11 - a11 > 365) {
          const leapMonthDiff = _getLeapMonthOffset(a11, tz);
          if (diff >= leapMonthDiff) {
            lunarMonth = diff + 10;
            if (diff === leapMonthDiff) lunarLeap = 1;
          }
        }
        if (lunarMonth > 12) lunarMonth -= 12;
        if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;

        let shortLabel = String(lunarDay);
        if (lunarDay === 1 && lunarMonth === 1) shortLabel = "Tết";
        else if (lunarDay === 1) shortLabel = `1/${lunarMonth}`;
        else if (lunarDay === 15) shortLabel = "Rằm";

        return {
          day: lunarDay,
          month: lunarMonth,
          year: lunarYear,
          leap: lunarLeap,
          label: shortLabel,
          isSpecial: lunarDay === 1 || lunarDay === 15,
        };
      }
      window.solarToLunarVN = solarToLunarVN;

      function _escCalHtml(str) {
        return String(str || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      }

      /* ---------- Obligations & Cross-Module Dataset ---------- */
      function getCalendarDayObligations(dateStr, refTodayStr = null) {
        const todayStr = refTodayStr || getTodayString();
        const parts = String(dateStr || todayStr).split("-").map(Number);
        const y = parts[0];
        const m = parts[1];
        const dayNum = parts[2];
        const totalDays = new Date(y, m, 0).getDate();
        const items = [];

        // 1. Active Recurring Transactions
        if (Array.isArray(State.recurring)) {
          State.recurring.forEach((r) => {
            if (!r || r.active === false) return;
            const rDom = Math.min(
              totalDays,
              Math.max(1, Number(r.dayOfMonth) || (r.startDate ? parseInt(String(r.startDate).split("-")[2], 10) : 1) || 1),
            );
            if (rDom === dayNum && dateStr >= todayStr && r.lastExecutedDate !== dateStr) {
              items.push({
                kind: "recurring",
                id: r.id,
                title: r.title || r.note || "Định kỳ",
                type: r.type === "income" ? "income" : "expense",
                amount: Number(r.amount) || 0,
                dueDate: dateStr,
                isOverdue: false,
                subtitle: "Định kỳ hàng tháng",
              });
            }
          });
        }

        // 2. Active Installments (nextDueDate exact match OR projected dueDay cycle for future months)
        if (Array.isArray(State.installments) && typeof computeInstallmentMath === "function") {
          State.installments.forEach((inst) => {
            if (!inst) return;
            const math = computeInstallmentMath(inst, todayStr);
            if (math.isSettled) return;
            const dueDay = Math.min(totalDays, Math.max(1, parseInt(inst.dueDay, 10) || 10));
            const matchesExact = math.nextDueDate === dateStr;
            const matchesProjected =
              dateStr > math.nextDueDate &&
              dueDay === dayNum &&
              math.nextDueDate.slice(0, 7) < dateStr.slice(0, 7);
            if (matchesExact || matchesProjected) {
              const periodNum = Math.min(math.totalMonths, (Number(inst.paidMonths) || 0) + 1);
              items.push({
                kind: "installment",
                id: inst.id,
                title: inst.itemName || "Trả góp",
                type: "expense",
                amount: math.monthlyPayment,
                dueDate: dateStr,
                isOverdue: matchesExact && math.overdueDays > 0,
                overdueDays: matchesExact ? math.overdueDays : 0,
                subtitle: `Trả góp kỳ ${periodNum}/${math.totalMonths}`,
                canQuickPay: matchesExact,
              });
            }
          });
        }

        // 3. Open Loans & Debts (Lend = collect, Borrow = pay)
        const loans = typeof getCombinedLoanRecords === "function"
          ? getCombinedLoanRecords()
          : (State.loans || []);
        loans.forEach((loan) => {
          if (!loan || !loan.dueDate || loan.dueDate !== dateStr) return;
          const math = typeof computeLoanMath === "function"
            ? computeLoanMath(loan, todayStr)
            : { remaining: Number(loan.principal) || 0, isSettled: Boolean(loan.settled), isOverdue: false, overdueDays: 0 };
          if (math.isSettled || math.remaining <= 0) return;
          const isBorrow = loan.direction === "borrow";
          items.push({
            kind: "loan",
            id: loan.id,
            _txId: loan._txId || "",
            _source: loan._source || "loans",
            direction: loan.direction || "lend",
            title: `${isBorrow ? "Trả nợ" : "Thu nợ"}: ${loan.personName || "Khách"}`,
            type: isBorrow ? "expense" : "income",
            amount: math.remaining,
            dueDate: dateStr,
            isOverdue: math.isOverdue,
            overdueDays: math.overdueDays || 0,
            subtitle: isBorrow ? "Khoản đi vay tới hạn" : "Khoản cho vay tới hẹn",
          });
        });

        return items;
      }
      window.getCalendarDayObligations = getCalendarDayObligations;

      function collectUpcomingAgendaEvents(refTodayStr = null, horizonDays = 45) {
        const todayStr = refTodayStr || getTodayString();
        const dBase = new Date(`${todayStr}T00:00:00`);
        const pad2 = (n) => String(n).padStart(2, "0");
        const toIso = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
        const events = [];
        const seenKeys = new Set();

        // Collect overdue installments & loans first
        if (Array.isArray(State.installments) && typeof computeInstallmentMath === "function") {
          State.installments.forEach((inst) => {
            const math = computeInstallmentMath(inst, todayStr);
            if (!math.isSettled && math.overdueDays > 0 && math.nextDueDate) {
              const key = `inst_${inst.id}_${math.nextDueDate}`;
              seenKeys.add(key);
              events.push({
                kind: "installment",
                id: inst.id,
                title: inst.itemName || "Trả góp",
                type: "expense",
                amount: math.monthlyPayment,
                dueDate: math.nextDueDate,
                isOverdue: true,
                overdueDays: math.overdueDays,
                subtitle: `Quá hạn ${math.overdueDays} ngày · Kỳ ${(Number(inst.paidMonths) || 0) + 1}/${math.totalMonths}`,
                canQuickPay: true,
              });
            }
          });
        }

        const loans = typeof getCombinedLoanRecords === "function" ? getCombinedLoanRecords() : (State.loans || []);
        loans.forEach((loan) => {
          if (!loan || !loan.dueDate) return;
          const math = typeof computeLoanMath === "function"
            ? computeLoanMath(loan, todayStr)
            : { remaining: Number(loan.principal) || 0, isSettled: Boolean(loan.settled), isOverdue: loan.dueDate < todayStr, overdueDays: 0 };
          if (!math.isSettled && math.isOverdue && math.remaining > 0) {
            const key = `loan_${loan.id}_${loan.dueDate}`;
            seenKeys.add(key);
            const isBorrow = loan.direction === "borrow";
            events.push({
              kind: "loan",
              id: loan.id,
              _txId: loan._txId || "",
              _source: loan._source || "loans",
              direction: loan.direction || "lend",
              title: `${isBorrow ? "Trả nợ" : "Thu nợ"}: ${loan.personName || "Khách"}`,
              type: isBorrow ? "expense" : "income",
              amount: math.remaining,
              dueDate: loan.dueDate,
              isOverdue: true,
              overdueDays: math.overdueDays || 1,
              subtitle: `Quá hạn ${math.overdueDays || 1} ngày`,
            });
          }
        });

        // Scan horizonDays forward
        for (let i = 0; i <= horizonDays; i++) {
          const dt = new Date(dBase.getFullYear(), dBase.getMonth(), dBase.getDate() + i);
          const ds = toIso(dt);
          const dayItems = getCalendarDayObligations(ds, todayStr);
          dayItems.forEach((ev) => {
            const key = `${ev.kind}_${ev.id}_${ds}`;
            if (seenKeys.has(key)) return;
            seenKeys.add(key);
            events.push(ev);
          });
        }

        events.sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)));
        let needPayTotal = 0;
        let expectedCollectTotal = 0;
        events.forEach((ev) => {
          if (ev.type === "income") expectedCollectTotal += Number(ev.amount) || 0;
          else needPayTotal += Number(ev.amount) || 0;
        });

        return { events, needPayTotal, expectedCollectTotal, todayStr };
      }
      window.collectUpcomingAgendaEvents = collectUpcomingAgendaEvents;

      /* ---------- Monthly Velocity, Safe-to-Spend & Projection ---------- */
      function computeCalendarMonthMetrics(y, m) {
        const monthPrefix = `${y}-${String(m + 1).padStart(2, "0")}`;
        const prevDate = new Date(y, m - 1, 1);
        const prevPrefix = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;
        const totalDays = new Date(y, m + 1, 0).getDate();
        const todayStr = getTodayString();
        const todayParts = todayStr.split("-").map(Number);
        const isCurrentMonth = y === todayParts[0] && m + 1 === todayParts[1];
        const cutoffDay = isCurrentMonth ? Math.min(totalDays, todayParts[2]) : totalDays;
        const remainingDays = isCurrentMonth ? Math.max(1, totalDays - todayParts[2] + 1) : 0;

        let monthIncome = 0;
        let monthExpense = 0;
        let mtdCurExp = 0;
        let mtdPrevExp = 0;
        const expDaysSet = new Set();

        (State.transactions || []).forEach((t) => {
          if (!t?.date) return;
          const amt = Number(t.amount) || 0;
          if (t.date.startsWith(monthPrefix)) {
            if (t.type === "income") monthIncome += amt;
            else if (t.type === "expense") {
              monthExpense += amt;
              expDaysSet.add(t.date);
              const dNum = parseInt(t.date.slice(8, 10), 10) || 1;
              if (dNum <= cutoffDay) mtdCurExp += amt;
            }
          } else if (t.date.startsWith(prevPrefix) && t.type === "expense") {
            const dNum = parseInt(t.date.slice(8, 10), 10) || 1;
            if (dNum <= cutoffDay) mtdPrevExp += amt;
          }
        });

        let noSpendDays = 0;
        for (let d = 1; d <= cutoffDay; d++) {
          const ds = `${monthPrefix}-${String(d).padStart(2, "0")}`;
          if (!expDaysSet.has(ds)) noSpendDays++;
        }

        let pendingObligationsAmt = 0;
        for (let d = 1; d <= totalDays; d++) {
          const ds = `${monthPrefix}-${String(d).padStart(2, "0")}`;
          if (ds < todayStr) continue;
          const obs = getCalendarDayObligations(ds, todayStr);
          obs.forEach((o) => {
            if (o.type === "expense") pendingObligationsAmt += Number(o.amount) || 0;
          });
        }

        const monthlyBudget = Math.max(0, Number(State.settings?.monthly_budget) || 0);
        const remainBudget = monthlyBudget > 0 ? monthlyBudget - monthExpense : 0;
        const safePerDay = monthlyBudget > 0 && remainingDays > 0 ? Math.max(0, Math.round(remainBudget / remainingDays)) : 0;
        const mtdPacePct = mtdPrevExp > 0 ? Math.round(((mtdCurExp - mtdPrevExp) / mtdPrevExp) * 100) : null;
        const projectedEom = monthExpense + pendingObligationsAmt;
        const budgetPct = monthlyBudget > 0 ? Math.min(100, Math.round((monthExpense / monthlyBudget) * 100)) : 0;

        return {
          monthPrefix,
          totalDays,
          isCurrentMonth,
          cutoffDay,
          remainingDays,
          monthIncome,
          monthExpense,
          monthNet: monthIncome - monthExpense,
          noSpendDays,
          pendingObligationsAmt,
          projectedEom,
          monthlyBudget,
          remainBudget,
          safePerDay,
          budgetPct,
          mtdPacePct,
        };
      }
      window.computeCalendarMonthMetrics = computeCalendarMonthMetrics;

      function renderCalendarVelocityBox(metrics) {
        const box = document.getElementById("calBudgetVelocityBox");
        const paceBadge = document.getElementById("calMonthPaceBadge");
        if (paceBadge) {
          if (metrics.mtdPacePct !== null) {
            paceBadge.classList.remove("hidden", "up", "down");
            paceBadge.classList.add(metrics.mtdPacePct > 0 ? "up" : "down");
            paceBadge.textContent = `${metrics.mtdPacePct > 0 ? `+${metrics.mtdPacePct}%` : `${metrics.mtdPacePct}%`} vs T.trước`;
          } else {
            paceBadge.classList.add("hidden");
          }
        }
        if (!box) return;

        const fmtShort = (v) => (typeof formatShortVND === "function" ? formatShortVND(v) : formatShortK(v));
        const safeLabel = metrics.monthlyBudget > 0
          ? metrics.isCurrentMonth
            ? (metrics.remainBudget >= 0 ? `${fmtShort(metrics.safePerDay)}/ng` : `Vượt ${fmtShort(Math.abs(metrics.remainBudget))}`)
            : `${fmtShort(Math.round(metrics.monthExpense / Math.max(1, metrics.totalDays)))}/ng`
          : `${fmtShort(Math.round(metrics.monthExpense / Math.max(1, metrics.cutoffDay)))}/ng`;
        const safeSub = metrics.monthlyBudget > 0 && metrics.isCurrentMonth ? "An toàn/ngày" : "TB chi/ngày";
        const barColor = metrics.budgetPct >= 95 ? "var(--expense)" : metrics.budgetPct >= 75 ? "#f59e0b" : "var(--income)";
        const budgetTrackHtml = metrics.monthlyBudget > 0
          ? `<div class="cbv-budget-row">
              <div class="cbv-budget-head">
                <span>Ngân sách tháng: ${metrics.budgetPct}%</span>
                <span>${fmtShort(metrics.monthExpense)} / ${fmtShort(metrics.monthlyBudget)}</span>
              </div>
              <div class="cbv-track"><div class="cbv-fill" style="width:${metrics.budgetPct}%;background:${barColor};"></div></div>
            </div>`
          : "";

        box.innerHTML = `
          ${budgetTrackHtml}
          <div class="cbv-pills-grid">
            <div class="cbv-pill-card">
              <span class="cbv-lbl">🛡️ ${safeSub}</span>
              <strong class="privacy-sensitive">${safeLabel}</strong>
            </div>
            <div class="cbv-pill-card">
              <span class="cbv-lbl">🔥 Không chi</span>
              <strong>${metrics.noSpendDays} ngày</strong>
            </div>
            <div class="cbv-pill-card">
              <span class="cbv-lbl">🔮 Dự kiến T.${parseInt(metrics.monthPrefix.slice(5, 7), 10)}</span>
              <strong class="privacy-sensitive">-${fmtShort(metrics.projectedEom)}</strong>
            </div>
          </div>
        `;
      }

      /* ---------- Month / Year Picker Popover with Year Mini Dots ---------- */
      let _calPickerYear = null;

      function renderCalendarMonthYearPopover() {
        const pop = document.getElementById("calMonthYearPopover");
        const yrLbl = document.getElementById("calPickerYearLabel");
        const grid = document.getElementById("calPickerMonthsGrid");
        if (!pop || !yrLbl || !grid) return;

        const activeCal = State.financialCalendarDate || new Date();
        if (!_calPickerYear) _calPickerYear = activeCal.getFullYear();
        const yr = _calPickerYear;
        yrLbl.textContent = String(yr);

        const activeY = activeCal.getFullYear();
        const activeM = activeCal.getMonth();
        const now = new Date();

        grid.innerHTML = Array.from({ length: 12 }, (_, mIdx) => {
          const prefix = `${yr}-${String(mIdx + 1).padStart(2, "0")}`;
          let exp = 0;
          let inc = 0;
          (State.transactions || []).forEach((t) => {
            if (t?.date && t.date.startsWith(prefix)) {
              if (t.type === "expense") exp += Number(t.amount) || 0;
              else if (t.type === "income") inc += Number(t.amount) || 0;
            }
          });
          const isCur = yr === activeY && mIdx === activeM;
          const isThisRealMonth = yr === now.getFullYear() && mIdx === now.getMonth();
          const dotTone = exp >= 10000000 ? "high" : exp > 0 ? "med" : inc > 0 ? "inc" : "none";
          return `
            <button type="button" class="cmyp-month-tile ${isCur ? "active" : ""} ${isThisRealMonth ? "is-real-now" : ""}" onclick="selectCalendarPickerMonth(${yr}, ${mIdx})">
              <span class="cmyp-m-name">Thg ${mIdx + 1}</span>
              <span class="cmyp-m-sub">${exp > 0 ? `-${formatShortK(exp)}` : inc > 0 ? `+${formatShortK(inc)}` : "Trống"}</span>
              <i class="cmyp-m-dot tone-${dotTone}"></i>
            </button>
          `;
        }).join("");
      }

      window.toggleCalendarMonthPicker = (forceState = null) => {
        const pop = document.getElementById("calMonthYearPopover");
        if (!pop) return;
        const willOpen = forceState !== null ? Boolean(forceState) : pop.classList.contains("hidden");
        if (willOpen) {
          _calPickerYear = (State.financialCalendarDate || new Date()).getFullYear();
          renderCalendarMonthYearPopover();
          pop.classList.remove("hidden");
        } else {
          pop.classList.add("hidden");
        }
      };

      window.stepCalendarPickerYear = (delta = 1) => {
        const curY = _calPickerYear || (State.financialCalendarDate || new Date()).getFullYear();
        _calPickerYear = curY + Number(delta);
        renderCalendarMonthYearPopover();
      };

      window.selectCalendarPickerMonth = (year, monthIdx) => {
        State.financialCalendarDate = new Date(Number(year), Number(monthIdx), 1);
        const prefix = `${year}-${String(Number(monthIdx) + 1).padStart(2, "0")}`;
        const todayStr = getTodayString();
        State.selectedCalDay = todayStr.startsWith(prefix) ? todayStr : `${prefix}-01`;
        window.toggleCalendarMonthPicker(false);
        renderFinancialCalendar();
      };

      /* ---------- Weekday Rhythm Insights (T2..CN) ---------- */
      function renderCalendarWeekdayInsights(monthTxs) {
        const box = document.getElementById("calWeekdayInsightsCard");
        if (!box) return;
        const expByWd = [0, 0, 0, 0, 0, 0, 0]; // 0=T2..6=CN
        let totalExp = 0;
        (monthTxs || []).forEach((t) => {
          if (!t || t.type !== "expense" || !t.date) return;
          const d = new Date(`${t.date}T12:00:00`);
          if (Number.isNaN(d.getTime())) return;
          const wd = (d.getDay() + 6) % 7;
          const amt = Number(t.amount) || 0;
          expByWd[wd] += amt;
          totalExp += amt;
        });

        if (totalExp <= 0) {
          box.style.display = "none";
          box.innerHTML = "";
          return;
        }

        const labels = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
        const fullNames = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ Nhật"];
        let maxVal = 0;
        let peakIdx = 0;
        expByWd.forEach((v, i) => {
          if (v > maxVal) {
            maxVal = v;
            peakIdx = i;
          }
        });
        const weekendPct = Math.round(((expByWd[5] + expByWd[6]) / totalExp) * 100);

        box.style.display = "block";
        box.innerHTML = `
          <div class="cwi-head">
            <span class="cwi-title">📊 Nhịp chi tiêu trong tuần</span>
            <span class="cwi-badge">${fullNames[peakIdx]} cao nhất · Cuối tuần ${weekendPct}%</span>
          </div>
          <div class="cwi-bars-grid">
            ${expByWd
              .map((val, idx) => {
                const hPct = maxVal > 0 ? Math.max(8, Math.round((val / maxVal) * 100)) : 8;
                const isPeak = idx === peakIdx;
                return `
                  <div class="cwi-col">
                    <span class="cwi-amt">${val > 0 ? formatShortK(val) : "-"}</span>
                    <div class="cwi-track">
                      <div class="cwi-bar ${isPeak ? "peak" : ""}" style="height:${val > 0 ? hPct : 4}%;"></div>
                    </div>
                    <span class="cwi-lbl ${idx >= 5 ? "weekend" : ""}">${labels[idx]}</span>
                  </div>
                `;
              })
              .join("")}
          </div>
        `;
      }

      /* ---------- Shared Day Cell Builder (Month Grid & Week Strip) ---------- */
      function buildCalendarDayCellElement({ curDateStr, dayNum, avgDailyExp, todayStr, selectedDayStr, grid, filterMode }) {
        const cell = document.createElement("div");
        cell.className = "cal-day-cell";
        cell.dataset.date = curDateStr;
        if (curDateStr === todayStr) cell.classList.add("is-today");
        if (curDateStr === selectedDayStr) cell.classList.add("active-selected");

        const dayTxs = (State.transactions || []).filter((t) => t.date === curDateStr);
        let dayInc = 0;
        let dayExp = 0;
        let hasPhoto = false;
        dayTxs.forEach((t) => {
          if (t.type === "income") dayInc += Number(t.amount) || 0;
          else if (t.type === "expense") dayExp += Number(t.amount) || 0;
          if (t.receipt) hasPhoto = true;
        });

        const obligations = getCalendarDayObligations(curDateStr, todayStr);
        const expObAmt = obligations.filter((o) => o.type === "expense").reduce((s, o) => s + o.amount, 0);
        const dayJournals = (State.journals || []).filter((j) => j && !j.deletedAt && j.date === curDateStr);

        // Apply filter visibility gracefully
        const showExp = filterMode === "all" || filterMode === "expense";
        const showInc = filterMode === "all" || filterMode === "income";
        const showObs = filterMode === "all" || filterMode === "obligations";
        const showJr = filterMode === "all" || filterMode === "journal";

        if (filterMode === "all" || filterMode === "expense") {
          if (dayExp > 0 && avgDailyExp > 0) {
            const ratio = dayExp / avgDailyExp;
            if (ratio >= 1.8) cell.classList.add("cal-heat-4", "high-spending");
            else if (ratio >= 1.2) cell.classList.add("cal-heat-3");
            else if (ratio >= 0.7) cell.classList.add("cal-heat-2");
            else cell.classList.add("cal-heat-1");
          } else if (dayExp >= 500000) {
            cell.classList.add("cal-heat-4", "high-spending");
          }
        }

        // Dim unrelated days smoothly when an explicit filter is active
        const hasFilteredMatch =
          filterMode === "all" ||
          (filterMode === "expense" && dayExp > 0) ||
          (filterMode === "income" && dayInc > 0) ||
          (filterMode === "obligations" && obligations.length > 0) ||
          (filterMode === "journal" && dayJournals.length > 0);
        if (!hasFilteredMatch) cell.classList.add("cal-filtered-dim");

        let chipsHtml = "";
        if (showExp && dayExp > 0) {
          chipsHtml += `<span class="cal-amt-chip expense">-${formatShortK(dayExp)}</span>`;
        }
        if (showInc && dayInc > 0) {
          chipsHtml += `<span class="cal-amt-chip income">+${formatShortK(dayInc)}</span>`;
        }
        if (showObs && obligations.length > 0) {
          const obLabel = expObAmt > 0 ? `↻${formatShortK(expObAmt)}` : `${obligations.length} hẹn`;
          chipsHtml += `<span class="cal-amt-chip recurring" title="${obligations.length} nghĩa vụ tài chính">${obLabel}</span>`;
        }
        if (filterMode === "journal" && dayJournals.length > 0) {
          const mEmoji = dayJournals[0]?.mood === "sad" ? "😔" : dayJournals[0]?.mood === "tired" ? "😫" : dayJournals[0]?.mood === "neutral" ? "😐" : "😄";
          chipsHtml += `<span class="cal-amt-chip journal-tag">${mEmoji} ${dayJournals.length} bài</span>`;
        }

        let dotIconsHtml = "";
        if (hasPhoto) {
          dotIconsHtml += `<i data-lucide="paperclip" class="cal-chip-icon" style="width: 9px; height: 9px;"></i>`;
        }
        if (showJr && dayJournals.length > 0 && filterMode !== "journal") {
          dotIconsHtml += `<span class="cal-journal-dot" title="Có nhật ký"></span>`;
        }

        let lunarHtml = "";
        if (State.calendarShowLunar !== false) {
          const parts = curDateStr.split("-").map(Number);
          const lun = solarToLunarVN(parts[2], parts[1], parts[0]);
          lunarHtml = `<span class="cal-lunar-num ${lun.isSpecial ? "special" : ""}">${lun.label}</span>`;
        }

        cell.innerHTML = `
          <div class="cal-cell-top">
            <span class="cal-day-num">${dayNum}</span>
            ${dotIconsHtml}
          </div>
          ${lunarHtml}
          <div class="cal-cell-chips">
            ${chipsHtml}
          </div>
        `;

        cell.onclick = () => {
          if (grid._suppressNextCellClick) return;
          clearCalendarRangeCompare(false);
          State.selectedCalDay = curDateStr;
          document
            .querySelectorAll(".cal-day-cell")
            .forEach((c) => c.classList.remove("active-selected"));
          cell.classList.add("active-selected");
          if (typeof triggerHaptic === "function") triggerHaptic("light");
          renderSelectedDayDetail(curDateStr);
        };

        return cell;
      }

      /* ---------- Agenda View Renderer ---------- */
      function renderCalendarAgendaView(todayStr) {
        const container = document.getElementById("calAgendaListContainer");
        if (!container) return;
        const { events, needPayTotal, expectedCollectTotal } = collectUpcomingAgendaEvents(todayStr, 45);
        const fmtShort = (v) => (typeof formatShortVND === "function" ? formatShortVND(v) : formatVND(v));

        const summaryHtml = `
          <div class="cal-agenda-summary">
            <div class="cas-box">
              <span>Phải chi (45 ngày tới)</span>
              <strong style="color:var(--expense);">-${fmtShort(needPayTotal)}</strong>
            </div>
            <div class="cas-box">
              <span>Sắp thu về</span>
              <strong style="color:var(--income);">+${fmtShort(expectedCollectTotal)}</strong>
            </div>
          </div>
        `;

        if (!events.length) {
          container.innerHTML = `${summaryHtml}<div class="cal-empty-day-state" style="margin-top:8px;"><div class="cal-empty-text">Chưa có kỳ trả góp, khoản nợ hay lịch định kỳ nào trong 45 ngày tới.</div></div>`;
          return;
        }

        const groups = {
          overdue: { label: "⚠️ Quá hạn cần xử lý", list: [] },
          today: { label: "📌 Hôm nay", list: [] },
          week: { label: "⏳ 7 ngày tới", list: [] },
          later: { label: "🗓️ Sắp tới sau đó", list: [] },
        };
        const dToday = new Date(`${todayStr}T00:00:00`);
        events.forEach((ev) => {
          if (ev.isOverdue) {
            groups.overdue.list.push(ev);
            return;
          }
          const diff = Math.round((new Date(`${ev.dueDate}T00:00:00`) - dToday) / 86400000);
          if (diff === 0) groups.today.list.push(ev);
          else if (diff <= 7) groups.week.list.push(ev);
          else groups.later.list.push(ev);
        });

        const html = Object.values(groups)
          .filter((g) => g.list.length > 0)
          .map((g) => `
            <div class="cal-agenda-group-title">${g.label}</div>
            ${g.list.map((ev) => buildObligationCardHtml(ev)).join("")}
          `)
          .join("");

        container.innerHTML = summaryHtml + html;
      }

      function buildObligationCardHtml(ev) {
        const isInc = ev.type === "income";
        const amtStr = `${isInc ? "+" : "-"}${formatVND(ev.amount)}`;
        const iconName = ev.kind === "installment" ? "credit-card" : ev.kind === "loan" ? "hand-coins" : "repeat";
        const tone = ev.isOverdue ? "danger" : isInc ? "income" : "warn";
        const dateBadge = ev.dueDate ? `${ev.dueDate.slice(8, 10)}/${ev.dueDate.slice(5, 7)}` : "";

        let actionBtnHtml = "";
        if (ev.kind === "recurring") {
          actionBtnHtml = `<button type="button" class="cal-ob-act-btn" onclick="event.stopPropagation(); applyRecurringNow('${ev.id}')">Ghi ngay</button>`;
        } else if (ev.kind === "installment") {
          actionBtnHtml = ev.canQuickPay
            ? `<button type="button" class="cal-ob-act-btn" onclick="event.stopPropagation(); payNextInstallmentPeriod('${ev.id}')">Đóng kỳ</button>`
            : `<button type="button" class="cal-ob-act-btn subtle" onclick="event.stopPropagation(); switchActiveScreen('installments')">Mở Góp</button>`;
        } else if (ev.kind === "loan") {
          actionBtnHtml = ev._source === "legacy_tx" && ev._txId
            ? `<button type="button" class="cal-ob-act-btn" onclick="event.stopPropagation(); settleDebtTransaction('${ev._txId}')">Thu đủ</button>`
            : `<button type="button" class="cal-ob-act-btn" onclick="event.stopPropagation(); openLoanRepayModal('${ev.id}')">${isInc ? "Thu nợ" : "Trả nợ"}</button>`;
        }

        return `
          <div class="cal-recurring-due-card tone-${tone}" onclick="selectCalendarDateFromAgenda('${ev.dueDate}')">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
              <div class="cal-ob-icon-wrap tone-${tone}">
                <i data-lucide="${iconName}" style="width:14px;height:14px;"></i>
              </div>
              <div style="min-width:0;">
                <div class="cal-ob-title">${_escCalHtml(ev.title)}</div>
                <div class="cal-ob-sub">${dateBadge ? `${dateBadge} · ` : ""}${_escCalHtml(ev.subtitle)} · <strong class="privacy-sensitive">${amtStr}</strong></div>
              </div>
            </div>
            ${actionBtnHtml}
          </div>
        `;
      }

      window.selectCalendarDateFromAgenda = (dateStr) => {
        if (!dateStr) return;
        const parts = dateStr.split("-").map(Number);
        if (parts.length === 3) {
          State.financialCalendarDate = new Date(parts[0], parts[1] - 1, 1);
          State.selectedCalDay = dateStr;
        }
        renderSelectedDayDetail(dateStr);
      };

      /* ---------- Public Controls & Main Calendar Renderer ---------- */
      window.setCalendarViewMode = (mode = "month") => {
        State.calendarViewMode = ["month", "week", "agenda"].includes(mode) ? mode : "month";
        renderFinancialCalendar();
      };

      window.setCalendarFilter = (filter = "all") => {
        State.calendarFilter = State.calendarFilter === filter && filter !== "all" ? "all" : filter || "all";
        renderFinancialCalendar();
      };

      window.toggleCalendarLunar = () => {
        State.calendarShowLunar = State.calendarShowLunar === false;
        renderFinancialCalendar();
        showToast(State.calendarShowLunar ? "🌙 Đã bật hiển thị Âm lịch" : "Đã tắt Âm lịch trên ô lịch");
      };

      window.stepCalendarPeriod = (delta = 1) => {
        const mode = State.calendarViewMode || "month";
        if (mode === "week") {
          const baseStr = State.selectedCalDay || getTodayString();
          const p = baseStr.split("-").map(Number);
          const nextD = new Date(p[0], p[1] - 1, p[2] + Number(delta) * 7);
          const pad2 = (n) => String(n).padStart(2, "0");
          State.selectedCalDay = `${nextD.getFullYear()}-${pad2(nextD.getMonth() + 1)}-${pad2(nextD.getDate())}`;
          State.financialCalendarDate = new Date(nextD.getFullYear(), nextD.getMonth(), 1);
        } else {
          const cur = State.financialCalendarDate || new Date();
          State.financialCalendarDate = new Date(cur.getFullYear(), cur.getMonth() + Number(delta), 1);
        }
        renderFinancialCalendar();
      };

      window.jumpCalendarToToday = () => {
        const todayStr = getTodayString();
        const p = todayStr.split("-").map(Number);
        State.financialCalendarDate = new Date(p[0], p[1] - 1, 1);
        State.selectedCalDay = todayStr;
        if (State.calendarViewMode === "agenda") State.calendarViewMode = "month";
        if (typeof triggerHaptic === "function") triggerHaptic("light");
        renderFinancialCalendar();
        showToast("📅 Đã chuyển về Hôm nay!");
      };

      function syncCalendarControlStates() {
        const mode = State.calendarViewMode || "month";
        const filter = State.calendarFilter || "all";
        document.querySelectorAll("#calViewModeBar .cal-view-btn").forEach((btn) => {
          btn.classList.toggle("active", btn.dataset.calView === mode);
        });
        document.querySelectorAll("#calTypeFilterBar .cal-filter-pill").forEach((btn) => {
          btn.classList.toggle("active", btn.dataset.calFilter === filter);
        });
        const lunarBtn = document.getElementById("calToggleLunarBtn");
        if (lunarBtn) lunarBtn.classList.toggle("active", State.calendarShowLunar !== false);

        const gridWrap = document.getElementById("calGridWrap");
        const agendaWrap = document.getElementById("calAgendaWrap");
        if (gridWrap) gridWrap.classList.toggle("hidden", mode === "agenda");
        if (agendaWrap) agendaWrap.classList.toggle("hidden", mode !== "agenda");
      }

      /* Financial Calendar V2 Renderer */
      function renderFinancialCalendar() {
        const calDate = State.financialCalendarDate || new Date();
        const y = calDate.getFullYear();
        const m = calDate.getMonth();
        const todayStr = getTodayString();
        const viewMode = State.calendarViewMode || "month";
        const filterMode = State.calendarFilter || "all";

        syncCalendarControlStates();

        const monthTitleEl = document.getElementById("calCurrentMonthTitle");
        if (monthTitleEl) monthTitleEl.textContent = `Tháng ${m + 1}, ${y}`;

        const monthPrefix = `${y}-${String(m + 1).padStart(2, "0")}`;
        const monthTxs = (State.transactions || []).filter((t) => t.date && t.date.startsWith(monthPrefix));
        const metrics = computeCalendarMonthMetrics(y, m);

        const mIncEl = document.getElementById("calMonthIncomeText");
        if (mIncEl) mIncEl.textContent = "+" + formatVND(metrics.monthIncome);
        const mExpEl = document.getElementById("calMonthExpenseText");
        if (mExpEl) mExpEl.textContent = "-" + formatVND(metrics.monthExpense);
        const mNetEl = document.getElementById("calMonthNetText");
        if (mNetEl) {
          mNetEl.textContent = (metrics.monthNet >= 0 ? "+" : "") + formatVND(metrics.monthNet);
          mNetEl.className = `cal-metric-val ${metrics.monthNet >= 0 ? "income-text" : "expense-text"}`;
        }
        const mCountEl = document.getElementById("calCurrentMonthTxCount");
        if (mCountEl) mCountEl.textContent = `${monthTxs.length} giao dịch`;

        renderCalendarVelocityBox(metrics);
        renderCalendarWeekdayInsights(monthTxs);

        let selectedDayStr = State.selectedCalDay;
        if (!selectedDayStr || (viewMode !== "week" && !selectedDayStr.startsWith(monthPrefix))) {
          selectedDayStr = todayStr.startsWith(monthPrefix) ? todayStr : `${monthPrefix}-01`;
          State.selectedCalDay = selectedDayStr;
        }

        if (viewMode === "agenda") {
          renderCalendarAgendaView(todayStr);
          clearCalendarRangeCompare(false);
          if (typeof lucide !== "undefined") lucide.createIcons();
          renderSelectedDayDetail(selectedDayStr);
          return;
        }

        const grid = document.getElementById("financialCalendarGrid");
        if (!grid) return;
        grid.innerHTML = "";

        const dayExpMap = {};
        let totalExpSum = 0;
        let activeExpDays = 0;
        monthTxs.forEach((t) => {
          if (t.type === "expense" && t.date) {
            dayExpMap[t.date] = (dayExpMap[t.date] || 0) + (Number(t.amount) || 0);
          }
        });
        Object.values(dayExpMap).forEach((v) => {
          if (v > 0) {
            totalExpSum += v;
            activeExpDays++;
          }
        });
        const avgDailyExp = activeExpDays > 0 ? totalExpSum / activeExpDays : 0;

        if (viewMode === "week") {
          const sp = selectedDayStr.split("-").map(Number);
          const selDateObj = new Date(sp[0], sp[1] - 1, sp[2]);
          const wdFromMon = (selDateObj.getDay() + 6) % 7;
          const monday = new Date(sp[0], sp[1] - 1, sp[2] - wdFromMon);
          const pad2 = (n) => String(n).padStart(2, "0");

          for (let i = 0; i < 7; i++) {
            const wdDate = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
            const curDateStr = `${wdDate.getFullYear()}-${pad2(wdDate.getMonth() + 1)}-${pad2(wdDate.getDate())}`;
            grid.appendChild(
              buildCalendarDayCellElement({
                curDateStr,
                dayNum: wdDate.getDate(),
                avgDailyExp,
                todayStr,
                selectedDayStr,
                grid,
                filterMode,
              }),
            );
          }
        } else {
          const firstDayOfMonth = new Date(y, m, 1);
          const lastDayOfMonth = new Date(y, m + 1, 0);
          let startDayOfWeek = firstDayOfMonth.getDay() - 1;
          if (startDayOfWeek === -1) startDayOfWeek = 6;
          const totalDays = lastDayOfMonth.getDate();
          const prevMonthLastDay = new Date(y, m, 0).getDate();

          for (let i = startDayOfWeek - 1; i >= 0; i--) {
            const prevDay = prevMonthLastDay - i;
            const cell = document.createElement("div");
            cell.className = "cal-day-cell other-month";
            cell.innerHTML = `<span class="cal-day-num">${prevDay}</span>`;
            grid.appendChild(cell);
          }

          for (let d = 1; d <= totalDays; d++) {
            const curDateStr = `${monthPrefix}-${String(d).padStart(2, "0")}`;
            grid.appendChild(
              buildCalendarDayCellElement({
                curDateStr,
                dayNum: d,
                avgDailyExp,
                todayStr,
                selectedDayStr,
                grid,
                filterMode,
              }),
            );
          }
        }

        bindCalendarRangeGestures(grid);
        clearCalendarRangeCompare(false);
        if (typeof lucide !== "undefined") lucide.createIcons();
        renderSelectedDayDetail(selectedDayStr);
      }

      /* ---------- Multi-Day Drag Range Compare V2 ---------- */
      function computeCalendarRangeSummary(startStr, endStr) {
        const a = startStr <= endStr ? startStr : endStr;
        const b = startStr <= endStr ? endStr : startStr;
        const txs = (State.transactions || []).filter(
          (t) => t.date >= a && t.date <= b && t.type !== "transfer",
        );
        let inc = 0;
        let exp = 0;
        const catExp = new Map();
        txs.forEach((t) => {
          const v = Number(t.amount) || 0;
          if (t.type === "income") inc += v;
          else if (t.type === "expense") {
            exp += v;
            if (t.categoryId) catExp.set(t.categoryId, (catExp.get(t.categoryId) || 0) + v);
          }
        });
        const dA = new Date(`${a}T00:00:00`);
        const dB = new Date(`${b}T00:00:00`);
        const daysCount = Math.max(1, Math.round((dB - dA) / 86400000) + 1);
        const topCatEntry = [...catExp.entries()].sort((x, y) => y[1] - x[1])[0];
        const topCatObj = topCatEntry ? (State.categories || []).find((c) => c.id === topCatEntry[0]) : null;
        return {
          startStr: a,
          endStr: b,
          daysCount,
          txCount: txs.length,
          income: inc,
          expense: exp,
          net: inc - exp,
          avgExpPerDay: Math.round(exp / daysCount),
          topCatName: topCatObj?.name || "",
          topCatAmt: topCatEntry?.[1] || 0,
        };
      }
      window.computeCalendarRangeSummary = computeCalendarRangeSummary;

      function applyCalendarRangeHighlight(startStr, endStr) {
        const a = startStr <= endStr ? startStr : endStr;
        const b = startStr <= endStr ? endStr : startStr;
        document.querySelectorAll("#financialCalendarGrid .cal-day-cell[data-date]").forEach((c) => {
          const ds = c.dataset.date;
          c.classList.remove("cal-range-start", "cal-range-mid", "cal-range-end");
          if (ds === a) c.classList.add("cal-range-start");
          if (ds === b) c.classList.add("cal-range-end");
          if (ds > a && ds < b) c.classList.add("cal-range-mid");
        });
        const banner = document.getElementById("calRangeCompareBanner");
        if (!banner) return;
        const sum = computeCalendarRangeSummary(a, b);
        const fmtD = (s) => `${s.slice(8, 10)}/${s.slice(5, 7)}`;
        const fmtS = (v) => (typeof formatShortVND === "function" ? formatShortVND(v) : formatVND(v));
        banner.style.display = "block";
        banner.innerHTML = `
          <div class="crcb-head">
            <span>📅 ${fmtD(sum.startStr)} → ${fmtD(sum.endStr)} (${sum.daysCount} ngày · ${sum.txCount} GD)</span>
            <button type="button" class="crcb-close" onclick="clearCalendarRangeCompare(true)">✕ Đóng</button>
          </div>
          <div class="crcb-metrics privacy-sensitive">
            <span style="color:var(--income)">Thu +${fmtS(sum.income)}</span>
            <span style="color:var(--expense)">Chi -${fmtS(sum.expense)}</span>
            <span style="color:var(--text-primary)">Ròng ${sum.net >= 0 ? "+" : ""}${fmtS(sum.net)}</span>
          </div>
          <div class="crcb-sub-insight">
            <span>TB chi: <strong>-${fmtS(sum.avgExpPerDay)}/ngày</strong></span>
            ${sum.topCatName ? `<span>· Nhiều nhất: <strong>${_escCalHtml(sum.topCatName)}</strong> (-${fmtS(sum.topCatAmt)})</span>` : ""}
          </div>
        `;
      }

      window.clearCalendarRangeCompare = (haptic = false) => {
        document.querySelectorAll("#financialCalendarGrid .cal-day-cell[data-date]").forEach((c) => {
          c.classList.remove("cal-range-start", "cal-range-mid", "cal-range-end");
        });
        const banner = document.getElementById("calRangeCompareBanner");
        if (banner) {
          banner.style.display = "none";
          banner.innerHTML = "";
        }
        if (haptic && typeof triggerHaptic === "function") triggerHaptic("light");
      };

      function bindCalendarRangeGestures(grid) {
        if (!grid || grid._rangeBound) return;
        grid._rangeBound = true;
        let anchorDate = null;
        let lastHoverDate = null;
        let draggedRange = false;

        const pickDateFromPoint = (x, y) => {
          if (typeof document.elementFromPoint !== "function") return null;
          const el = document.elementFromPoint(x, y)?.closest?.(".cal-day-cell[data-date]");
          return el?.dataset?.date || null;
        };

        grid.addEventListener("pointerdown", (e) => {
          const cell = e.target?.closest?.(".cal-day-cell[data-date]");
          if (!cell) return;
          anchorDate = cell.dataset.date;
          lastHoverDate = anchorDate;
          draggedRange = false;
        });

        grid.addEventListener("pointermove", (e) => {
          if (!anchorDate || (e.buttons === 0 && e.pointerType === "mouse")) return;
          const hoverDate = pickDateFromPoint(e.clientX, e.clientY);
          if (hoverDate && hoverDate !== lastHoverDate) {
            lastHoverDate = hoverDate;
            draggedRange = hoverDate !== anchorDate || draggedRange;
            if (draggedRange) {
              applyCalendarRangeHighlight(anchorDate, hoverDate);
              if (typeof triggerHaptic === "function") triggerHaptic("selection");
            }
          }
        });

        const endDrag = () => {
          if (draggedRange) {
            grid._suppressNextCellClick = true;
            setTimeout(() => { grid._suppressNextCellClick = false; }, 120);
          }
          anchorDate = null;
          lastHoverDate = null;
          draggedRange = false;
        };
        grid.addEventListener("pointerup", endDrag);
        grid.addEventListener("pointercancel", endDrag);
      }

      /* ---------- Selected Day Inspector V2 ---------- */
      function renderSelectedDayDetail(dateStr) {
        if (!dateStr) dateStr = getTodayString();

        const parts = dateStr.split("-").map(Number);
        const dObj = new Date(parts[0], parts[1] - 1, parts[2]);
        const weekdays = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
        const lun = solarToLunarVN(parts[2], parts[1], parts[0]);
        const dayTitle = `${weekdays[dObj.getDay()]}, ${parts[2]} thg ${parts[1]} (${lun.day}/${lun.month} ÂL)`;

        const titleEl = document.getElementById("calSelectedDayTitle");
        if (titleEl) titleEl.textContent = dayTitle;

        const dayTxs = (State.transactions || []).filter((t) => t.date === dateStr);
        let dayInc = 0;
        let dayExp = 0;
        const catBreakdown = new Map();

        dayTxs.forEach((t) => {
          const amt = Number(t.amount) || 0;
          if (t.type === "income") dayInc += amt;
          else if (t.type === "expense") {
            dayExp += amt;
            if (t.categoryId) catBreakdown.set(t.categoryId, (catBreakdown.get(t.categoryId) || 0) + amt);
          }
        });
        const dayNet = dayInc - dayExp;

        const obligations = getCalendarDayObligations(dateStr, getTodayString());
        const dayJournals = (State.journals || []).filter((j) => j && !j.deletedAt && j.date === dateStr);
        const dayDriverShifts = [
          ...(Array.isArray(State.driverShifts) ? State.driverShifts : []),
          ...(State.activeDriverShift && State.activeDriverShift.date === dateStr ? [State.activeDriverShift] : []),
        ].filter((s) => s && s.date === dateStr);

        const daySubEl = document.getElementById("calSelectedDaySub");
        if (daySubEl) {
          const segs = [];
          if (dayTxs.length > 0) segs.push(`${dayTxs.length} giao dịch`);
          if (obligations.length > 0) segs.push(`${obligations.length} nghĩa vụ`);
          if (dayJournals.length > 0) segs.push(`${dayJournals.length} nhật ký`);
          daySubEl.textContent = segs.length > 0 ? segs.join(" · ") : "Không có giao dịch";
        }

        const dIncEl = document.getElementById("calDayIncomeText");
        if (dIncEl) dIncEl.textContent = "+" + formatVND(dayInc);
        const dExpEl = document.getElementById("calDayExpenseText");
        if (dExpEl) dExpEl.textContent = "-" + formatVND(dayExp);
        const dNetEl = document.getElementById("calDayNetText");
        if (dNetEl) {
          dNetEl.textContent = (dayNet >= 0 ? "+" : "") + formatVND(dayNet);
          dNetEl.className = `val ${dayNet >= 0 ? "income-text" : "expense-text"}`;
        }

        const catSumEl = document.getElementById("calDayCatSummary");
        if (catSumEl) {
          const topCats = [...catBreakdown.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
          if (topCats.length > 0) {
            catSumEl.style.display = "flex";
            catSumEl.innerHTML = topCats
              .map(([cid, val]) => {
                const c = (State.categories || []).find((x) => x.id === cid) || { name: "Khác", color: "var(--primary)" };
                const pct = dayExp > 0 ? Math.round((val / dayExp) * 100) : 0;
                return `<span class="cal-day-cat-pill"><i class="cdcp-dot" style="background:${c.color || "var(--primary)"}"></i>${_escCalHtml(c.name)} ${pct}%</span>`;
              })
              .join("");
          } else {
            catSumEl.style.display = "none";
            catSumEl.innerHTML = "";
          }
        }

        const listContainer = document.getElementById("calDayTxList");
        if (!listContainer) return;
        listContainer.innerHTML = "";

        if (obligations.length > 0) {
          const obWrap = document.createElement("div");
          obWrap.className = "cal-day-section-block";
          obWrap.innerHTML = `<div class="cal-day-sec-lbl">🔔 Nghĩa vụ đến hạn ngày này</div>${obligations.map(buildObligationCardHtml).join("")}`;
          listContainer.appendChild(obWrap);
        }

        if (dayJournals.length > 0 || dayDriverShifts.length > 0) {
          const ecoWrap = document.createElement("div");
          ecoWrap.className = "cal-day-section-block";
          let ecoHtml = `<div class="cal-day-sec-lbl">✨ Nhật ký &amp; Ca chạy xe</div>`;
          dayJournals.forEach((j) => {
            const moodMap = { great: "😄", happy: "🙂", neutral: "😐", sad: "😔", tired: "😫" };
            const emoji = moodMap[j.mood] || "📓";
            const excerpt = String(j.content || "").replace(/[#>*_`\[\]]/g, "").trim().slice(0, 72);
            ecoHtml += `
              <div class="cal-day-eco-card" onclick="if(typeof openJournalReaderModal==='function')openJournalReaderModal('${_escCalHtml(j.id)}');else if(typeof openNewJournalModal==='function')openNewJournalModal('${_escCalHtml(j.id)}');">
                <div class="cdec-icon">${emoji}</div>
                <div class="cdec-body">
                  <div class="cdec-title">${_escCalHtml(j.subject || "Nhật ký cá nhân")}</div>
                  <div class="cdec-sub">${_escCalHtml(excerpt || "Chạm để đọc lại kỷ niệm")}</div>
                </div>
                <span class="cdec-link">Đọc &nearr;</span>
              </div>
            `;
          });
          dayDriverShifts.forEach((sh) => {
            const sm = typeof computeShiftMetrics === "function" ? computeShiftMetrics(sh) : { tripCount: sh.trips?.length || 0, netProfit: 0 };
            ecoHtml += `
              <div class="cal-day-eco-card" onclick="switchActiveScreen('driver')">
                <div class="cdec-icon">🏍️</div>
                <div class="cdec-body">
                  <div class="cdec-title">Ca chạy xe · ${sm.tripCount} cuốc</div>
                  <div class="cdec-sub">Lãi ròng: <strong style="color:var(--income);">+${formatVND(sm.netProfit)}</strong></div>
                </div>
                <span class="cdec-link">Mở ca &nearr;</span>
              </div>
            `;
          });
          ecoWrap.innerHTML = ecoHtml;
          listContainer.appendChild(ecoWrap);
        }

        if (dayTxs.length === 0 && obligations.length === 0 && dayJournals.length === 0 && dayDriverShifts.length === 0) {
          const empty = document.createElement("div");
          empty.innerHTML = `
            <div class="cal-empty-day-state">
              <div class="cal-empty-icon-box">
                <i data-lucide="coffee" style="width: 20px; height: 20px;"></i>
              </div>
              <div class="cal-empty-text">Ngày này không có chi tiêu nào</div>
              <button class="cal-empty-add-btn" type="button" onclick="openTransactionWizard(null, false, { date: '${dateStr}' })">
                <i data-lucide="plus" style="width: 14px; height: 14px;"></i>
                <span>Ghi chép cho ngày này</span>
              </button>
            </div>
          `;
          listContainer.appendChild(empty.firstElementChild);
          if (typeof lucide !== "undefined") lucide.createIcons();
          return;
        }

        dayTxs.forEach((tx) => {
          listContainer.appendChild(createTransactionCardElement(tx));
        });
        if (typeof lucide !== "undefined") lucide.createIcons();
      }
