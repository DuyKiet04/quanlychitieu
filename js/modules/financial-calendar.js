      function formatShortK(num) {
        const val = Math.abs(Number(num) || 0);
        if (val >= 1000000)
          return (val / 1000000).toFixed(1).replace(".0", "") + "M";
        if (val >= 1000) return Math.round(val / 1000) + "k";
        return String(val);
      }

      /* Financial Calendar Sub-View (Arka Style) */
      function renderFinancialCalendar() {
        const calDate = State.financialCalendarDate;
        const y = calDate.getFullYear();
        const m = calDate.getMonth();

        // 1. Tiêu đề tháng & năm
        const monthTitleEl = document.getElementById("calCurrentMonthTitle");
        if (monthTitleEl) {
          monthTitleEl.textContent = `Tháng ${m + 1}, ${y}`;
        }

        // 2. Thống kê toàn diện dòng tiền tháng đang hiển thị
        const monthPrefix = `${y}-${String(m + 1).padStart(2, "0")}`;
        const monthTxs = State.transactions.filter(
          (t) => t.date && t.date.startsWith(monthPrefix),
        );

        let monthIncome = 0;
        let monthExpense = 0;
        monthTxs.forEach((t) => {
          if (t.type === "income") monthIncome += Number(t.amount) || 0;
          else if (t.type === "expense") monthExpense += Number(t.amount) || 0;
        });
        const monthNet = monthIncome - monthExpense;

        const mIncEl = document.getElementById("calMonthIncomeText");
        if (mIncEl) mIncEl.textContent = "+" + formatVND(monthIncome);

        const mExpEl = document.getElementById("calMonthExpenseText");
        if (mExpEl) mExpEl.textContent = "-" + formatVND(monthExpense);

        const mNetEl = document.getElementById("calMonthNetText");
        if (mNetEl) {
          mNetEl.textContent = (monthNet >= 0 ? "+" : "") + formatVND(monthNet);
          mNetEl.className = `cal-metric-val ${monthNet >= 0 ? "income-text" : "expense-text"}`;
        }

        const mCountEl = document.getElementById("calCurrentMonthTxCount");
        if (mCountEl) {
          mCountEl.textContent = `${monthTxs.length} giao dịch`;
        }

        // 3. Xây dựng ô ngày trong lưới lịch
        const grid = document.getElementById("financialCalendarGrid");
        if (!grid) return;
        grid.innerHTML = "";

        const firstDayOfMonth = new Date(y, m, 1);
        const lastDayOfMonth = new Date(y, m + 1, 0);

        // Sunday is 0 -> Đổi để Thứ Hai là 0, Chủ Nhật là 6
        let startDayOfWeek = firstDayOfMonth.getDay() - 1;
        if (startDayOfWeek === -1) startDayOfWeek = 6;

        const totalDays = lastDayOfMonth.getDate();
        const prevMonthLastDay = new Date(y, m, 0).getDate();

        // Các ngày mờ của tháng trước
        for (let i = startDayOfWeek - 1; i >= 0; i--) {
          const prevDay = prevMonthLastDay - i;
          const cell = document.createElement("div");
          cell.className = "cal-day-cell other-month";
          cell.innerHTML = `<span class="cal-day-num">${prevDay}</span>`;
          grid.appendChild(cell);
        }

        const todayStr = getTodayString();
        let selectedDayStr = State.selectedCalDay;
        if (!selectedDayStr || !selectedDayStr.startsWith(monthPrefix)) {
          selectedDayStr = todayStr.startsWith(monthPrefix)
            ? todayStr
            : `${monthPrefix}-01`;
          State.selectedCalDay = selectedDayStr;
        }

        // Xây dựng map lịch định kỳ dự kiến cho tháng (y, m)
        const recurringDueMap = {};
        if (Array.isArray(State.recurring)) {
          State.recurring.forEach((r) => {
            if (!r || r.active === false) return;
            const dom = Math.min(
              totalDays,
              Math.max(1, Number(r.dayOfMonth) || (r.startDate ? parseInt(String(r.startDate).split("-")[2], 10) : 1) || 1)
            );
            const dueDateStr = `${monthPrefix}-${String(dom).padStart(2, "0")}`;
            if (dueDateStr >= todayStr && r.lastExecutedDate !== dueDateStr) {
              if (!recurringDueMap[dueDateStr]) recurringDueMap[dueDateStr] = [];
              recurringDueMap[dueDateStr].push(r);
            }
          });
        }

        // Tính trung bình chi mỗi ngày phát sinh trong tháng cho Heatmap intensity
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

        // Vẽ các ngày chính thức của tháng
        for (let d = 1; d <= totalDays; d++) {
          const curDateStr = `${monthPrefix}-${String(d).padStart(2, "0")}`;
          const cell = document.createElement("div");
          cell.className = "cal-day-cell";
          cell.dataset.date = curDateStr;
          if (curDateStr === todayStr) cell.classList.add("is-today");
          if (curDateStr === selectedDayStr)
            cell.classList.add("active-selected");

          // Thống kê thu chi ngày này
          const dayTxs = State.transactions.filter(
            (t) => t.date === curDateStr,
          );
          let dayInc = 0;
          let dayExp = 0;
          let hasPhoto = false;

          dayTxs.forEach((t) => {
            if (t.type === "income") dayInc += Number(t.amount) || 0;
            else if (t.type === "expense") dayExp += Number(t.amount) || 0;
            if (t.receipt) hasPhoto = true;
          });

          const dueRecs = recurringDueMap[curDateStr] || [];
          const recTotalAmt = dueRecs.reduce((s, r) => s + (Number(r.amount) || 0), 0);

          // 5-tier Spending Intensity Heatmap (tương ứng GitHub / Apple Fitness rings)
          if (dayExp > 0 && avgDailyExp > 0) {
            const ratio = dayExp / avgDailyExp;
            if (ratio >= 1.8) cell.classList.add("cal-heat-4", "high-spending");
            else if (ratio >= 1.2) cell.classList.add("cal-heat-3");
            else if (ratio >= 0.7) cell.classList.add("cal-heat-2");
            else cell.classList.add("cal-heat-1");
          } else if (dayExp >= 500000) {
            cell.classList.add("cal-heat-4", "high-spending");
          }

          let chipsHtml = "";
          if (dayExp > 0) {
            chipsHtml += `<span class="cal-amt-chip expense">-${formatShortK(dayExp)}</span>`;
          }
          if (dayInc > 0) {
            chipsHtml += `<span class="cal-amt-chip income">+${formatShortK(dayInc)}</span>`;
          }
          if (dueRecs.length > 0) {
            chipsHtml += `<span class="cal-amt-chip recurring" title="Đến hạn định kỳ (${dueRecs.length})">↻${formatShortK(recTotalAmt)}</span>`;
          }

          let dotIconsHtml = "";
          if (hasPhoto) {
            dotIconsHtml += `<i data-lucide="paperclip" class="cal-chip-icon" style="width: 9px; height: 9px;"></i>`;
          }
          if (dueRecs.length > 0) {
            dotIconsHtml += `<i data-lucide="repeat" class="cal-chip-icon cal-rec-icon" style="width: 9px; height: 9px;"></i>`;
          }

          cell.innerHTML = `
            <div class="cal-cell-top">
              <span class="cal-day-num">${d}</span>
              ${dotIconsHtml}
            </div>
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

          grid.appendChild(cell);
        }

        bindCalendarRangeGestures(grid);
        clearCalendarRangeCompare(false);
        lucide.createIcons();
        renderSelectedDayDetail(selectedDayStr);
      }

      function computeCalendarRangeSummary(startStr, endStr) {
        const a = startStr <= endStr ? startStr : endStr;
        const b = startStr <= endStr ? endStr : startStr;
        const txs = (State.transactions || []).filter(
          (t) => t.date >= a && t.date <= b && t.type !== "transfer",
        );
        let inc = 0;
        let exp = 0;
        txs.forEach((t) => {
          const v = Number(t.amount) || 0;
          if (t.type === "income") inc += v;
          else if (t.type === "expense") exp += v;
        });
        const dA = new Date(`${a}T00:00:00`);
        const dB = new Date(`${b}T00:00:00`);
        const daysCount = Math.max(1, Math.round((dB - dA) / 86400000) + 1);
        return { startStr: a, endStr: b, daysCount, txCount: txs.length, income: inc, expense: exp, net: inc - exp };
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
        banner.style.display = "block";
        banner.innerHTML = `
          <div class="crcb-head">
            <span>📅 ${fmtD(sum.startStr)} → ${fmtD(sum.endStr)} (${sum.daysCount} ngày · ${sum.txCount} GD)</span>
            <button type="button" class="crcb-close" onclick="clearCalendarRangeCompare(true)">✕ Đóng</button>
          </div>
          <div class="crcb-metrics privacy-sensitive">
            <span style="color:var(--income)">Thu +${typeof formatShortVND === "function" ? formatShortVND(sum.income) : formatVND(sum.income)}</span>
            <span style="color:var(--expense)">Chi -${typeof formatShortVND === "function" ? formatShortVND(sum.expense) : formatVND(sum.expense)}</span>
            <span style="color:var(--text-primary)">Ròng ${sum.net >= 0 ? "+" : ""}${typeof formatShortVND === "function" ? formatShortVND(sum.net) : formatVND(sum.net)}</span>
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

      function renderSelectedDayDetail(dateStr) {
        if (!dateStr) dateStr = getTodayString();

        // Format tiêu đề ngày thân thiện tiếng Việt
        const parts = dateStr.split("-").map(Number);
        const dObj = new Date(parts[0], parts[1] - 1, parts[2]);
        const weekdays = [
          "Chủ Nhật",
          "Thứ Hai",
          "Thứ Ba",
          "Thứ Tư",
          "Thứ Năm",
          "Thứ Sáu",
          "Thứ Bảy",
        ];
        const dayTitle = `${weekdays[dObj.getDay()]}, ${parts[2]} thg ${parts[1]}`;

        const titleEl = document.getElementById("calSelectedDayTitle");
        if (titleEl) titleEl.textContent = dayTitle;

        const dayTxs = State.transactions.filter((t) => t.date === dateStr);
        let dayInc = 0;
        let dayExp = 0;

        dayTxs.forEach((t) => {
          if (t.type === "income") dayInc += Number(t.amount) || 0;
          else if (t.type === "expense") dayExp += Number(t.amount) || 0;
        });

        const dayNet = dayInc - dayExp;

        const daySubEl = document.getElementById("calSelectedDaySub");
        if (daySubEl) {
          daySubEl.textContent =
            dayTxs.length > 0
              ? `${dayTxs.length} giao dịch phát sinh`
              : "Không có giao dịch";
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

        const listContainer = document.getElementById("calDayTxList");
        if (!listContainer) return;
        listContainer.innerHTML = "";

        // Show upcoming/due recurring items on this calendar date
        const todayStr = getTodayString();
        const dueDayNum = parts[2];
        const dueRecsForDay = (State.recurring || []).filter((r) => {
          if (!r || r.active === false) return false;
          const rDom = Number(r.dayOfMonth) || (r.startDate ? parseInt(String(r.startDate).split("-")[2], 10) : 1) || 1;
          return rDom === dueDayNum && dateStr >= todayStr && r.lastExecutedDate !== dateStr;
        });

        dueRecsForDay.forEach((r) => {
          const isInc = r.type === "income";
          const recCard = document.createElement("div");
          recCard.className = "cal-recurring-due-card";
          recCard.innerHTML = `
            <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
              <div style="width:30px;height:30px;border-radius:10px;background:rgba(245,158,11,0.14);color:#d97706;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                <i data-lucide="repeat" style="width:14px;height:14px;"></i>
              </div>
              <div style="min-width:0;">
                <div style="font-size:0.78rem;font-weight:800;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${r.title || r.note || "Định kỳ"}</div>
                <div style="font-size:0.65rem;color:var(--text-secondary);">Dự kiến đến hạn · ${isInc ? "+" : "-"}${formatVND(r.amount)}</div>
              </div>
            </div>
            <button type="button" class="cal-empty-add-btn" style="padding:5px 10px;font-size:0.68rem;flex-shrink:0;" onclick="applyRecurringNow('${r.id}')">Ghi ngay</button>
          `;
          listContainer.appendChild(recCard);
        });

        if (dayTxs.length === 0 && dueRecsForDay.length === 0) {
          listContainer.innerHTML = `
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
          lucide.createIcons();
          return;
        }

        dayTxs.forEach((tx) => {
          listContainer.appendChild(createTransactionCardElement(tx));
        });
        lucide.createIcons();
      }

