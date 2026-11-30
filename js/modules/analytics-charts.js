      /* ==========================================================================
       8. SCREEN 3: PHÂN TÍCH & LỊCH TÀI CHÍNH (ANALYTICS & CALENDAR)
       ========================================================================== */
      let currentAnalyticsTab = "category";

      function switchAnalyticsTab(tabKey) {
        currentAnalyticsTab = tabKey;
        const tabs = [
          {
            key: "category",
            btn: document.getElementById("tabAnalyticsCategoryBtn"),
            pane: document.getElementById("paneAnalyticsCategory"),
          },
          {
            key: "trend",
            btn: document.getElementById("tabAnalyticsTrendBtn"),
            pane: document.getElementById("paneAnalyticsTrend"),
          },
          {
            key: "heatmap",
            btn: document.getElementById("tabAnalyticsHeatmapBtn"),
            pane: document.getElementById("paneAnalyticsHeatmap"),
          },
        ];

        tabs.forEach((t) => {
          if (t.btn) t.btn.classList.toggle("active", t.key === tabKey);
          if (t.pane) {
            t.pane.classList.toggle("active", t.key === tabKey);
            t.pane.style.display = t.key === tabKey ? "block" : "none";
          }
        });

        const { startStr, endStr } = getDateRangeFilter(
          State.analyticsPeriod,
          State.analyticsStartDate,
          State.analyticsEndDate,
        );
        const dStart = new Date(startStr);
        const dEnd = new Date(endStr);
        const diffDays = Math.max(
          Math.ceil(Math.abs(dEnd - dStart) / (1000 * 60 * 60 * 24)) + 1,
          1,
        );

        if (tabKey === "trend") {
          renderAnalyticsTrendChart(startStr, endStr, diffDays);
        } else if (tabKey === "category") {
          const totalExp = State.transactions
            .filter(
              (t) =>
                t.type === "expense" && t.date >= startStr && t.date <= endStr,
            )
            .reduce((s, t) => s + (Number(t.amount) || 0), 0);
          renderAnalyticsCategoryDonutChart(startStr, endStr, totalExp);
        }

        lucide.createIcons();
      }

      function renderAnalyticsScreen() {
        if (State.analyticsViewMode === "calendar") {
          renderFinancialCalendar();
          return;
        }

        const { startStr, endStr } = getDateRangeFilter(
          State.analyticsPeriod,
          State.analyticsStartDate,
          State.analyticsEndDate,
        );
        const filtered = State.transactions.filter(
          (t) =>
            t.date >= startStr && t.date <= endStr && t.type !== "transfer",
        );

        let totalInc = 0;
        let totalExp = 0;
        const dayTotals = {};

        filtered.forEach((t) => {
          const amt = Number(t.amount) || 0;
          if (t.type === "income") totalInc += amt;
          else if (t.type === "expense") {
            totalExp += amt;
            dayTotals[t.date] = (dayTotals[t.date] || 0) + amt;
          }
        });

        const net = totalInc - totalExp;

        // 1. Cập nhật thanh tiêu đề hiển thị thời gian & nhãn nút
        const periodLabels = {
          today: "Hôm nay",
          "7d": "7 ngày gần nhất",
          "30d": "30 ngày gần nhất",
          this_month: "Tháng này",
          last_month: "Tháng trước",
          this_year: "Năm nay",
          all: "Toàn bộ thời gian",
        };

        const rangeDisplayEl = document.getElementById(
          "analyticsPeriodRangeDisplay",
        );
        if (rangeDisplayEl) {
          if (State.analyticsPeriod === "custom") {
            rangeDisplayEl.textContent = `${formatDateDisplay(startStr)} - ${formatDateDisplay(endStr)}`;
          } else if (State.analyticsPeriod === "this_month") {
            const now = new Date();
            rangeDisplayEl.textContent = `Tháng ${now.getMonth() + 1}/${now.getFullYear()}`;
          } else {
            rangeDisplayEl.textContent =
              periodLabels[State.analyticsPeriod] || "Tháng này";
          }
        }

        const btnLabelEl = document.getElementById("analyticsPeriodBtnLabel");
        if (btnLabelEl) {
          if (State.analyticsPeriod === "this_month")
            btnLabelEl.textContent = "Tháng này";
          else if (State.analyticsPeriod === "7d")
            btnLabelEl.textContent = "7N";
          else if (State.analyticsPeriod === "30d")
            btnLabelEl.textContent = "30N";
          else if (State.analyticsPeriod === "last_month")
            btnLabelEl.textContent = "Tháng trước";
          else if (State.analyticsPeriod === "this_year")
            btnLabelEl.textContent = "Năm nay";
          else if (State.analyticsPeriod === "all")
            btnLabelEl.textContent = "Tất cả";
          else btnLabelEl.textContent = "Tùy chọn";
        }

        // 2. Cập nhật Thẻ Trung Tâm Hero: Dòng tiền ròng & Thu vs Chi
        const netEl = document.getElementById("kpiNetIncome");
        if (netEl) netEl.textContent = (net >= 0 ? "+" : "") + formatVND(net);

        const totalIncEl = document.getElementById("kpiTotalIncome");
        if (totalIncEl) totalIncEl.textContent = "+" + formatVND(totalInc);

        const totalExpEl = document.getElementById("kpiTotalExpense");
        if (totalExpEl) totalExpEl.textContent = "-" + formatVND(totalExp);

        // Thanh tỷ lệ Thu vs Chi
        const totalFlow = totalInc + totalExp;
        const incPct =
          totalFlow > 0 ? Math.round((totalInc / totalFlow) * 100) : 50;
        const expPct = totalFlow > 0 ? 100 - incPct : 50;

        const incRatioBar = document.getElementById("kpiIncomeRatioBar");
        const expRatioBar = document.getElementById("kpiExpenseRatioBar");
        const incPctLabel = document.getElementById("kpiIncomePercentLabel");
        const expPctLabel = document.getElementById("kpiExpensePercentLabel");

        if (incRatioBar) incRatioBar.style.width = `${incPct}%`;
        if (expRatioBar) expRatioBar.style.width = `${expPct}%`;
        if (incPctLabel) incPctLabel.textContent = `Thu vào: ${incPct}%`;
        if (expPctLabel) expPctLabel.textContent = `Chi ra: ${expPct}%`;

        // Badge đánh giá sức khỏe tài chính
        const healthBadge = document.getElementById("kpiHealthStatusBadge");
        if (healthBadge) {
          if (totalInc === 0 && totalExp === 0) {
            healthBadge.textContent = "Chưa có dữ liệu";
            healthBadge.style.background = "rgba(255, 255, 255, 0.18)";
            healthBadge.style.color = "#FFFFFF";
          } else if (net >= 0 && totalInc > 0 && net / totalInc >= 0.25) {
            const savePct = Math.round((net / totalInc) * 100);
            healthBadge.textContent = `✓ Tiết kiệm tốt (+${savePct}%)`;
            healthBadge.style.background = "rgba(52, 211, 153, 0.28)";
            healthBadge.style.color = "#A7F3D0";
          } else if (net >= 0) {
            healthBadge.textContent = "✓ Dòng tiền cân bằng";
            healthBadge.style.background = "rgba(52, 211, 153, 0.22)";
            healthBadge.style.color = "#D1FAE5";
          } else {
            healthBadge.textContent = `⚠️ Bội chi (-${formatNumberOnly(Math.abs(net))} ₫)`;
            healthBadge.style.background = "rgba(248, 113, 113, 0.3)";
            healthBadge.style.color = "#FECACA";
          }
        }

        // Period duration in days
        const dStart = new Date(startStr);
        const dEnd = new Date(endStr);
        const diffTime = Math.abs(dEnd - dStart);
        const diffDays = Math.max(
          Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1,
          1,
        );

        // Chi tiêu TB / ngày
        const dailyAvg = Math.round(totalExp / diffDays);
        const dailyAvgEl = document.getElementById("kpiDailyAvg");
        if (dailyAvgEl) dailyAvgEl.textContent = formatVND(dailyAvg);

        // Số giao dịch
        const totalTxEl = document.getElementById("kpiTotalTx");
        if (totalTxEl) totalTxEl.textContent = `${filtered.length} GD`;

        // Ngày chi nhiều nhất (Peak Day)
        let peakDay = "Chưa có";
        let peakAmt = 0;
        Object.entries(dayTotals).forEach(([day, amt]) => {
          if (amt > peakAmt) {
            peakAmt = amt;
            peakDay = `${formatDateDisplay(day)} (${formatVND(amt)})`;
          }
        });
        const peakDayEl = document.getElementById("kpiPeakDay");
        if (peakDayEl) peakDayEl.textContent = peakDay;

        // Initial & End Balances placeholders
        const initBal = Number(State.settings.initial_balance) || 0;
        const startBalEl = document.getElementById("kpiStartBalance");
        const endBalEl = document.getElementById("kpiEndBalance");
        if (startBalEl) startBalEl.textContent = formatVND(initBal);
        if (endBalEl) endBalEl.textContent = formatVND(initBal + net);

        // 3. So Sánh Với Kỳ Liền Kề Trước
        renderPeriodComparison(startStr, endStr, diffDays, totalExp);

        // 4. Vẽ biểu đồ các tab
        renderAnalyticsCategoryDonutChart(startStr, endStr, totalExp);
        renderAnalyticsTrendChart(startStr, endStr, diffDays);
        renderAdaptiveCalendarHeatmap(startStr, endStr);

        lucide.createIcons();
      }

      /* Month-over-Month / Period Comparison Analysis */
      function renderPeriodComparison(
        startStr,
        endStr,
        durationDays,
        currentExpense,
      ) {
        const prevEnd = new Date(startStr);
        prevEnd.setDate(prevEnd.getDate() - 1);
        const prevStart = new Date(prevEnd);
        prevStart.setDate(prevStart.getDate() - durationDays + 1);

        const prevStartStr = prevStart.toISOString().split("T")[0];
        const prevEndStr = prevEnd.toISOString().split("T")[0];

        let prevExpense = 0;
        const prevCatTotals = {};
        const currCatTotals = {};

        State.transactions
          .filter(
            (t) =>
              t.type === "expense" &&
              t.date >= prevStartStr &&
              t.date <= prevEndStr,
          )
          .forEach((t) => {
            const amt = Number(t.amount) || 0;
            prevExpense += amt;
            prevCatTotals[t.categoryId] =
              (prevCatTotals[t.categoryId] || 0) + amt;
          });

        State.transactions
          .filter(
            (t) =>
              t.type === "expense" && t.date >= startStr && t.date <= endStr,
          )
          .forEach((t) => {
            const amt = Number(t.amount) || 0;
            currCatTotals[t.categoryId] =
              (currCatTotals[t.categoryId] || 0) + amt;
          });

        const badge = document.getElementById("kpiPeriodCompareBadge");
        const detail = document.getElementById("kpiPeriodCompareDetail");

        if (badge && detail) {
          if (prevExpense === 0) {
            badge.textContent = "Chưa có dữ liệu";
            badge.style.background = "var(--bg-card-subtle)";
            badge.style.color = "var(--text-secondary)";
            detail.textContent = `Kỳ này: ${formatVND(currentExpense)}`;
            detail.title = `Kỳ này: ${formatVND(currentExpense)}`;
          } else {
            const diffAmt = currentExpense - prevExpense;
            const diffPct = ((diffAmt / prevExpense) * 100).toFixed(1);

            if (diffAmt > 0) {
              badge.textContent = `+${diffPct}%`;
              badge.style.background = "var(--expense-bg)";
              badge.style.color = "var(--expense)";
              detail.textContent = `Tăng ${formatVND(diffAmt)} vs kỳ trước`;
              detail.title = `Chi tiêu tăng ${formatVND(diffAmt)} so với kỳ trước (${formatVND(prevExpense)}).`;
            } else {
              badge.textContent = `${diffPct}%`;
              badge.style.background = "var(--income-bg)";
              badge.style.color = "var(--income)";
              detail.textContent = `Giảm ${formatVND(Math.abs(diffAmt))} vs kỳ trước`;
              detail.title = `Tiết kiệm được ${formatVND(Math.abs(diffAmt))} so với kỳ trước (${formatVND(prevExpense)}).`;
            }
          }
        }

        // Find top increased and decreased categories
        let maxIncreaseCat = null;
        let maxIncreaseAmt = 0;
        let maxDecreaseCat = null;
        let maxDecreaseAmt = 0;

        const allCatIds = new Set([
          ...Object.keys(prevCatTotals),
          ...Object.keys(currCatTotals),
        ]);
        allCatIds.forEach((id) => {
          const cur = currCatTotals[id] || 0;
          const prev = prevCatTotals[id] || 0;
          const diff = cur - prev;
          if (diff > maxIncreaseAmt) {
            maxIncreaseAmt = diff;
            maxIncreaseCat =
              State.categories.find((c) => c.id === id)?.name || id;
          }
          if (diff < maxDecreaseAmt) {
            maxDecreaseAmt = diff;
            maxDecreaseCat =
              State.categories.find((c) => c.id === id)?.name || id;
          }
        });

        const incCatEl = document.getElementById("kpiTopIncreaseCat");
        const saveCatEl = document.getElementById("kpiTopSaveCat");
        if (incCatEl) {
          const fullIncText = maxIncreaseCat
            ? `${maxIncreaseCat} (+${formatNumberOnly(maxIncreaseAmt)} ₫)`
            : "Không";
          incCatEl.textContent = fullIncText;
          incCatEl.title = fullIncText;
        }
        if (saveCatEl) {
          const fullSaveText = maxDecreaseCat
            ? `${maxDecreaseCat} (-${formatNumberOnly(Math.abs(maxDecreaseAmt))} ₫)`
            : "Không";
          saveCatEl.textContent = fullSaveText;
          saveCatEl.title = fullSaveText;
        }
      }

      /* Biểu Đồ Tròn Donut & Danh Sách Top Danh Mục Chi Tiêu */
      function renderAnalyticsCategoryDonutChart(startStr, endStr, totalExp) {
        const canvas = document.getElementById("analyticsCategoryDonutChart");
        const rankContainer = document.getElementById(
          "analyticsCategoryRankList",
        );
        const centerTotalEl = document.getElementById("analyticsDonutCenterTotal");
        const topMoversEl = document.getElementById("analyticsTopMoversGrid");
        if (centerTotalEl) centerTotalEl.textContent = formatVND(totalExp);
        if (!canvas || !rankContainer) return;

        if (analyticsCategoryDonutChartInstance) {
          analyticsCategoryDonutChartInstance.destroy();
          analyticsCategoryDonutChartInstance = null;
        }

        const catTotals = {};
        const catCounts = {};
        State.transactions
          .filter(
            (t) =>
              t.type === "expense" && t.date >= startStr && t.date <= endStr,
          )
          .forEach((t) => {
            const amt = Number(t.amount) || 0;
            catTotals[t.categoryId] = (catTotals[t.categoryId] || 0) + amt;
            catCounts[t.categoryId] = (catCounts[t.categoryId] || 0) + 1;
          });

        const catIds = Object.keys(catTotals).sort(
          (a, b) => catTotals[b] - catTotals[a],
        );

        if (topMoversEl) {
          if (catIds.length === 0 || totalExp === 0) {
            topMoversEl.innerHTML = "";
          } else {
            const moverPastels = [
              "rgba(139, 92, 246, 0.13)",
              "rgba(245, 158, 11, 0.14)",
              "rgba(16, 185, 129, 0.13)",
            ];
            topMoversEl.innerHTML = catIds
              .slice(0, 3)
              .map((id, idx) => {
                const c = State.categories.find((x) => x.id === id) || { name: "Khác", color: "#2db892" };
                const amt = catTotals[id];
                const cnt = catCounts[id] || 0;
                const pct = ((amt / totalExp) * 100).toFixed(0);
                const shortAmt = typeof formatShortVND === "function" ? formatShortVND(amt) : formatVND(amt);
                return `
                  <div class="top-mover-card" style="background: ${moverPastels[idx % 3]};">
                    <div>
                      <div class="top-mover-name">${c.name}</div>
                      <div style="font-size:0.56rem;color:var(--text-muted);font-weight:700;">${cnt} GD</div>
                    </div>
                    <svg viewBox="0 0 60 18" style="width:100%;height:16px;margin:4px 0 2px;opacity:0.65;">
                      <path d="M2 14 Q 15 ${idx === 1 ? 12 : 4}, 28 9 T 58 ${idx === 2 ? 12 : 3}" fill="none" stroke="${c.color || "var(--primary)"}" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:2px;">
                      <span class="top-mover-amt privacy-sensitive">${shortAmt}</span>
                      <span class="top-mover-pct">${pct}%</span>
                    </div>
                  </div>
                `;
              })
              .join("");
          }
        }

        if (catIds.length === 0 || totalExp === 0) {
          rankContainer.innerHTML =
            '<div style="font-size: 0.8rem; color: var(--text-secondary); text-align: center; padding: 24px 0;">Chưa có khoản chi tiêu nào trong khoảng thời gian này.</div>';
          const ctx = canvas.getContext("2d");
          analyticsCategoryDonutChartInstance = new Chart(ctx, {
            type: "doughnut",
            data: {
              labels: ["Chưa có dữ liệu"],
              datasets: [
                {
                  data: [1],
                  backgroundColor: ["#E2E8F0"],
                  borderWidth: 0,
                },
              ],
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              cutout: "72%",
              plugins: {
                legend: { display: false },
                tooltip: { enabled: false },
              },
            },
          });
          return;
        }

        const labels = [];
        const data = [];
        const colors = [];

        rankContainer.innerHTML = "";

        catIds.forEach((id) => {
          const cat = State.categories.find((c) => c.id === id) || {
            name: "Khác",
            color: "#BFE8D5",
            icon: "tag",
          };
          const amt = catTotals[id];
          const pct = ((amt / totalExp) * 100).toFixed(1);

          labels.push(cat.name);
          data.push(amt);
          colors.push(cat.color || "#2DA87B");

          const item = document.createElement("div");
          item.className = "cat-rank-item";
          item.innerHTML = `
          <div style="display: flex; align-items: center; justify-content: space-between; width: 100%;">
            <div style="display: flex; align-items: center; gap: 8px; min-width: 0;">
              <div style="width: 26px; height: 26px; border-radius: 8px; background: ${cat.color || "#2DA87B"}18; color: ${cat.color || "#2DA87B"}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <i data-lucide="${cat.icon || "tag"}" style="width: 14px; height: 14px;"></i>
              </div>
              <span style="font-size: 0.82rem; font-weight: 700; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${cat.name}</span>
            </div>
            <div style="text-align: right; flex-shrink: 0;">
              <span style="font-size: 0.82rem; font-weight: 800; color: var(--text-primary);">${formatVND(amt)}</span>
              <span style="font-size: 0.7rem; font-weight: 700; color: var(--text-secondary); margin-left: 4px;">(${pct}%)</span>
            </div>
          </div>
          <div class="cat-rank-bar-bg">
            <div class="cat-rank-bar-fill" style="width: ${pct}%; background: ${cat.color || "#2DA87B"};"></div>
          </div>
        `;
          rankContainer.appendChild(item);
        });

        const cTheme = typeof getChartThemeColors === "function" ? getChartThemeColors() : { bgCard: "#FFFFFF" };
        const ctx = canvas.getContext("2d");
        analyticsCategoryDonutChartInstance = new Chart(ctx, {
          type: "doughnut",
          data: {
            labels: labels,
            datasets: [
              {
                data: data,
                backgroundColor: colors,
                borderWidth: 2,
                borderColor: cTheme.bgCard,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "72%",
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: function (context) {
                    const val = context.parsed || 0;
                    const p =
                      totalExp > 0 ? ((val / totalExp) * 100).toFixed(1) : 0;
                    return ` ${context.label}: ${formatVND(val)} (${p}%)`;
                  },
                },
              },
            },
          },
        });

        lucide.createIcons();
      }

      /* Auto-Grouping Trend Line Chart (<45d day, 45-180d week, >180d month) */
      function renderAnalyticsTrendChart(startStr, endStr, durationDays) {
        const canvas = document.getElementById("analyticsTrendChart");
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (analyticsTrendChartInstance) analyticsTrendChartInstance.destroy();

        const badge = document.getElementById("analyticsGroupingBadge");
        const labels = [];
        const expenseData = [];
        const incomeData = [];

        if (durationDays <= 45) {
          badge.textContent = "Gom nhóm theo ngày";
          const cur = new Date(startStr);
          const end = new Date(endStr);
          while (cur <= end) {
            const dStr = cur.toISOString().split("T")[0];
            labels.push(`${cur.getDate()}/${cur.getMonth() + 1}`);

            let inc = 0,
              exp = 0;
            State.transactions
              .filter((t) => t.date === dStr && t.type !== "transfer")
              .forEach((t) => {
                if (t.type === "income") inc += Number(t.amount) || 0;
                else if (t.type === "expense") exp += Number(t.amount) || 0;
              });
            incomeData.push(inc);
            expenseData.push(exp);
            cur.setDate(cur.getDate() + 1);
          }
        } else if (durationDays <= 180) {
          badge.textContent = "Gom nhóm theo tuần";
          const cur = new Date(startStr);
          const end = new Date(endStr);
          let weekIdx = 1;
          while (cur <= end) {
            const wStart = new Date(cur);
            const wEnd = new Date(cur);
            wEnd.setDate(wEnd.getDate() + 6);
            if (wEnd > end) wEnd.setTime(end.getTime());

            const wStartStr = wStart.toISOString().split("T")[0];
            const wEndStr = wEnd.toISOString().split("T")[0];

            labels.push(
              `W${weekIdx} (${wStart.getDate()}/${wStart.getMonth() + 1})`,
            );

            let inc = 0,
              exp = 0;
            State.transactions
              .filter(
                (t) =>
                  t.date >= wStartStr &&
                  t.date <= wEndStr &&
                  t.type !== "transfer",
              )
              .forEach((t) => {
                if (t.type === "income") inc += Number(t.amount) || 0;
                else if (t.type === "expense") exp += Number(t.amount) || 0;
              });
            incomeData.push(inc);
            expenseData.push(exp);

            cur.setDate(cur.getDate() + 7);
            weekIdx++;
          }
        } else {
          badge.textContent = "Gom nhóm theo tháng";
          const cur = new Date(startStr);
          const end = new Date(endStr);
          while (cur <= end) {
            const y = cur.getFullYear();
            const m = cur.getMonth();
            const monthKey = `${y}-${String(m + 1).padStart(2, "0")}`;
            labels.push(`T${m + 1}/${y}`);

            let inc = 0,
              exp = 0;
            State.transactions
              .filter(
                (t) =>
                  t.date &&
                  t.date.startsWith(monthKey) &&
                  t.type !== "transfer",
              )
              .forEach((t) => {
                if (t.type === "income") inc += Number(t.amount) || 0;
                else if (t.type === "expense") exp += Number(t.amount) || 0;
              });
            incomeData.push(inc);
            expenseData.push(exp);

            cur.setMonth(cur.getMonth() + 1);
            cur.setDate(1);
          }
        }

        const cTheme = typeof getChartThemeColors === "function" ? getChartThemeColors() : { gridColor: "rgba(0,0,0,0.03)", textMuted: "#7e928d" };
        analyticsTrendChartInstance = new Chart(ctx, {
          type: "line",
          data: {
            labels: labels,
            datasets: [
              {
                label: "Chi tiêu",
                data: expenseData,
                borderColor: "#E75A4D",
                backgroundColor: "rgba(231, 90, 77, 0.08)",
                borderWidth: 2,
                fill: true,
                tension: 0.35,
                pointRadius: labels.length <= 14 ? 3 : 0,
              },
              {
                label: "Thu nhập",
                data: incomeData,
                borderColor: "#28A76B",
                backgroundColor: "rgba(40, 167, 107, 0.08)",
                borderWidth: 2,
                fill: true,
                tension: 0.35,
                pointRadius: labels.length <= 14 ? 3 : 0,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              x: { grid: { display: false }, ticks: { font: { size: 10 }, color: cTheme.textMuted } },
              y: {
                grid: { color: cTheme.gridColor },
                ticks: {
                  color: cTheme.textMuted,
                  font: { size: 10 },
                  callback: (v) =>
                    v >= 1000000
                      ? (v / 1000000).toFixed(1) + "M"
                      : v >= 1000
                        ? (v / 1000).toFixed(0) + "k"
                        : v,
                },
              },
            },
          },
        });
      }

      /* Adaptive Calendar Heatmap for Selected Date Range */
      function renderAdaptiveCalendarHeatmap(startStr, endStr) {
        const container = document.getElementById("analyticsHeatmapGrid");
        if (!container) return;
        container.innerHTML = "";

        const descEl = document.getElementById("heatmapPeriodDesc");
        if (descEl)
          descEl.textContent = `Cường độ chi tiêu từ ${formatDateDisplay(startStr)} đến ${formatDateDisplay(endStr)}`;

        const daySpendMap = {};
        let maxSpend = 0;

        State.transactions
          .filter(
            (t) =>
              t.type === "expense" && t.date >= startStr && t.date <= endStr,
          )
          .forEach((t) => {
            const amt = Number(t.amount) || 0;
            daySpendMap[t.date] = (daySpendMap[t.date] || 0) + amt;
            if (daySpendMap[t.date] > maxSpend) maxSpend = daySpendMap[t.date];
          });

        const cur = new Date(startStr);
        const end = new Date(endStr);
        const cells = [];

        while (cur <= end) {
          cells.push(cur.toISOString().split("T")[0]);
          cur.setDate(cur.getDate() + 1);
        }

        cells.forEach((dStr) => {
          const amt = daySpendMap[dStr] || 0;
          const cell = document.createElement("div");
          cell.className = "heatmap-day-cell";
          cell.style.height = "34px";

          let bg = "var(--bg-card-subtle)";
          if (amt > 0 && maxSpend > 0) {
            const ratio = amt / maxSpend;
            if (ratio > 0.75) bg = "#E75A4D";
            else if (ratio > 0.5) bg = "#FB923C";
            else if (ratio > 0.25) bg = "#FBBF24";
            else bg = "#BFE8D5";
          }

          cell.style.backgroundColor = bg;
          if (bg === "#E75A4D" || bg === "#FB923C")
            cell.style.color = "#FFFFFF";

          const dNum = parseInt(dStr.split("-")[2], 10);
          cell.textContent = dNum;
          cell.title = `${formatDateDisplay(dStr)}: ${formatVND(amt)}`;

          cell.onclick = () => {
            showToast(`${formatDateDisplay(dStr)}: Chi ${formatVND(amt)}`);
          };

          container.appendChild(cell);
        });
      }

