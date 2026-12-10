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
            healthBadge.style.background = "rgba(10, 22, 34, 0.42)";
            healthBadge.style.color = "#FFFFFF";
          } else if (net >= 0 && totalInc > 0 && net / totalInc >= 0.25) {
            const savePct = Math.round((net / totalInc) * 100);
            healthBadge.textContent = `✓ Tiết kiệm tốt (+${savePct}%)`;
            healthBadge.style.background = "rgba(6, 40, 30, 0.62)";
            healthBadge.style.color = "#ecfdf5";
          } else if (net >= 0) {
            healthBadge.textContent = "✓ Dòng tiền cân bằng";
            healthBadge.style.background = "rgba(6, 40, 30, 0.62)";
            healthBadge.style.color = "#ecfdf5";
          } else {
            healthBadge.textContent = `⚠️ Bội chi (-${formatNumberOnly(Math.abs(net))} ₫)`;
            healthBadge.style.background = "rgba(69, 10, 15, 0.68)";
            healthBadge.style.color = "#fff1f2";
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

        // Burn-Rate & Runway Forecast Strip
        const runwayBar = document.getElementById("kpiRunwayForecastBar");
        if (runwayBar && typeof calculateSpendableAndRunway === "function") {
          const rw = calculateSpendableAndRunway();
          const projStr = formatVND(rw.projectedMonthEndExpense);
          const delta = rw.projectedBudgetDelta;
          const runwayText =
            rw.balanceRunwayDays !== null
              ? `${rw.balanceRunwayDays} ngày`
              : "Ổn định";
          runwayBar.innerHTML = `
            <span>⏳ Trụ ví: <strong style="color:#ecfdf5">${runwayText}</strong> · Sau định kỳ: <strong>${formatVND(rw.spendableBalance)}</strong></span>
            <span style="color:${delta >= 0 ? "#ecfdf5" : "#ffe4e6"}">${delta >= 0 ? `Dự kiến dư ${formatVND(delta)}` : `Dự vượt ${formatVND(Math.abs(delta))} (${projStr})`}</span>
          `;
        }

        // 3. So Sánh Với Kỳ Liền Kề Trước
        renderPeriodComparison(startStr, endStr, diffDays, totalExp);

        // 4. Vẽ biểu đồ các tab + Sankey Flow
        renderAnalyticsCategoryDonutChart(startStr, endStr, totalExp);
        renderAnalyticsTrendChart(startStr, endStr, diffDays);
        renderAdaptiveCalendarHeatmap(startStr, endStr);
        renderAnalyticsSankeyFlow(startStr, endStr);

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
        const prevCatTotals = {};
        const dStartObj = new Date(`${startStr}T00:00:00`);
        const dEndObj = new Date(`${endStr}T00:00:00`);
        const spanDays = Math.max(1, Math.round((dEndObj - dStartObj) / 86400000) + 1);
        const prevEndObj = new Date(dStartObj.getTime() - 86400000);
        const prevStartObj = new Date(prevEndObj.getTime() - (spanDays - 1) * 86400000);
        const fmtIsoLocal = (d) =>
          `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        const prevStartStr = fmtIsoLocal(prevStartObj);
        const prevEndStr = fmtIsoLocal(prevEndObj);
        let hasPrevPeriodData = false;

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

        State.transactions
          .filter(
            (t) =>
              t.type === "expense" && t.date >= prevStartStr && t.date <= prevEndStr,
          )
          .forEach((t) => {
            hasPrevPeriodData = true;
            const amt = Number(t.amount) || 0;
            prevCatTotals[t.categoryId] = (prevCatTotals[t.categoryId] || 0) + amt;
          });

        const catIds = Object.keys(catTotals).sort(
          (a, b) => catTotals[b] - catTotals[a],
        );

        if (topMoversEl) {
          if (catIds.length === 0 || totalExp === 0) {
            topMoversEl.innerHTML = "";
          } else {
            topMoversEl.innerHTML = catIds
              .slice(0, 3)
              .map((id, idx) => {
                const c = State.categories.find((x) => x.id === id) || { name: "Khác", color: "#2db892" };
                const amt = catTotals[id];
                const cnt = catCounts[id] || 0;
                const pct = ((amt / totalExp) * 100).toFixed(0);
                const shortAmt = typeof formatShortVND === "function" ? formatShortVND(amt) : formatVND(amt);
                return `
                  <div class="top-mover-card mover-tone-${idx % 3}">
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
          const prevAmt = prevCatTotals[id] || 0;
          const pct = ((amt / totalExp) * 100).toFixed(1);
          let deltaBadge = "";
          if (hasPrevPeriodData) {
            if (prevAmt > 0) {
              const delta = Math.round(((amt - prevAmt) / prevAmt) * 100);
              const sign = delta > 0 ? "+" : "";
              const col = delta > 0 ? "var(--expense)" : delta < 0 ? "var(--income)" : "var(--text-muted)";
              deltaBadge = `<span style="font-size: 0.65rem; font-weight: 800; color: ${col}; margin-left: 5px;">${sign}${delta}%</span>`;
            } else if (amt > 0) {
              deltaBadge = `<span style="font-size: 0.65rem; font-weight: 800; color: var(--primary); margin-left: 5px;">Mới</span>`;
            }
          }

          labels.push(cat.name);
          data.push(amt);
          colors.push(cat.color || "#2DA87B");

          const item = document.createElement("div");
          item.className = "cat-rank-item";
          item.dataset.catId = id;
          if (State.selectedAnalyticsCatId) {
            if (State.selectedAnalyticsCatId === id) item.classList.add("is-focused");
            else item.classList.add("is-dimmed");
          }
          item.onclick = () => toggleAnalyticsCategoryDrilldown(id, startStr, endStr, cat, pct, deltaBadge);
          item.innerHTML = `
          <div style="display: flex; align-items: center; justify-content: space-between; width: 100%;">
            <div style="display: flex; align-items: center; gap: 8px; min-width: 0;">
              <div class="adaptive-icon-tint" style="--item-color: ${cat.color || "#2DA87B"}; width: 26px; height: 26px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <i data-lucide="${cat.icon || "tag"}" style="width: 14px; height: 14px;"></i>
              </div>
              <span style="font-size: 0.82rem; font-weight: 700; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${cat.name}</span>
            </div>
            <div style="text-align: right; flex-shrink: 0;">
              <span style="font-size: 0.82rem; font-weight: 800; color: var(--text-primary);">${formatVND(amt)}</span>
              <span style="font-size: 0.7rem; font-weight: 700; color: var(--text-secondary); margin-left: 4px;">(${pct}%)</span>
              ${deltaBadge}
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
            onClick: (_, elements) => {
              if (!elements || !elements.length) return;
              const sliceIdx = elements[0].index;
              const targetId = catIds[sliceIdx];
              const targetCat = State.categories.find((c) => c.id === targetId) || { name: "Khác", color: "#2DA87B" };
              const slicePct = totalExp > 0 ? ((catTotals[targetId] / totalExp) * 100).toFixed(1) : "0.0";
              toggleAnalyticsCategoryDrilldown(targetId, startStr, endStr, targetCat, slicePct, "");
            },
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

        renderAnalyticsCategoryDrilldownBox(startStr, endStr);
        lucide.createIcons();
      }

      function toggleAnalyticsCategoryDrilldown(catId, startStr, endStr) {
        State.selectedAnalyticsCatId = State.selectedAnalyticsCatId === catId ? null : catId;
        if (typeof triggerHaptic === "function") triggerHaptic("selection");
        document.querySelectorAll("#analyticsCategoryRankList .cat-rank-item").forEach((el) => {
          const cid = el.dataset.catId;
          el.classList.toggle("is-focused", State.selectedAnalyticsCatId === cid);
          el.classList.toggle("is-dimmed", Boolean(State.selectedAnalyticsCatId) && State.selectedAnalyticsCatId !== cid);
        });
        renderAnalyticsCategoryDrilldownBox(startStr, endStr);
      }

      function renderAnalyticsCategoryDrilldownBox(startStr, endStr) {
        const box = document.getElementById("analyticsCategoryDrilldown");
        if (!box) return;
        const catId = State.selectedAnalyticsCatId;
        if (!catId) {
          box.style.display = "none";
          box.innerHTML = "";
          return;
        }
        const cat = State.categories.find((c) => c.id === catId) || { name: "Khác", color: "#2DA87B" };
        const txs = (State.transactions || [])
          .filter((t) => t.type === "expense" && t.categoryId === catId && t.date >= startStr && t.date <= endStr)
          .sort((a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0));
        if (txs.length === 0) {
          box.style.display = "none";
          box.innerHTML = "";
          return;
        }
        const catSum = txs.reduce((s, t) => s + (Number(t.amount) || 0), 0);
        box.style.display = "block";
        box.innerHTML = `
          <div class="cdd-head">
            <span><strong class="adaptive-text-tint" style="--item-color:${cat.color || "#047857"}">${cat.name}</strong> · ${txs.length} GD · ${formatVND(catSum)}</span>
            <button type="button" class="cdd-close" onclick="State.selectedAnalyticsCatId = null; document.getElementById('analyticsCategoryDrilldown').style.display='none'; document.querySelectorAll('#analyticsCategoryRankList .cat-rank-item').forEach(x=>x.classList.remove('is-focused','is-dimmed'));">Đóng</button>
          </div>
          <div class="cdd-list">
            ${txs
              .slice(0, 4)
              .map(
                (t) => `<div class="cdd-row" onclick="openTxDetailModalById('${t.id}')">
                  <span class="cdd-note">${t.note || cat.name} <small style="opacity:0.65">${formatDateDisplay(t.date)}</small></span>
                  <span class="cdd-amt privacy-sensitive">-${formatVND(t.amount)}</span>
                </div>`,
              )
              .join("")}
          </div>
        `;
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

        if (typeof attachChartScrubber === "function") {
          attachChartScrubber("analyticsTrendChart", () => analyticsTrendChartInstance);
        }
      }

      /* Sankey Money Flow SVG Diagram (Pure String SVG for Offline + Test Parity) */
      function computeSankeyFlowSummary(startStr, endStr) {
        const txs = (State.transactions || []).filter(
          (t) => t.date >= startStr && t.date <= endStr && t.type !== "transfer",
        );
        let inc = 0;
        let exp = 0;
        let debt = 0;
        txs.forEach((t) => {
          const v = Number(t.amount) || 0;
          if (t.type === "income") inc += v;
          else if (t.type === "expense") {
            if (t.isDebt && !t.debtSettled) debt += v;
            else exp += v;
          }
        });
        const saved = Math.max(0, inc - exp - debt);
        const topWallet = (State.wallets || [])[0]?.name || "Ví chính";
        return { income: inc, expense: exp, debt, saved, topWallet };
      }
      window.computeSankeyFlowSummary = computeSankeyFlowSummary;

      function renderAnalyticsSankeyFlow(startStr, endStr) {
        const wrap = document.getElementById("analyticsSankeySvgWrap");
        const hint = document.getElementById("analyticsSankeyHint");
        if (!wrap) return;
        const s = computeSankeyFlowSummary(startStr, endStr);
        const totalOut = Math.max(1, s.expense + s.saved + s.debt);
        const wExp = Math.max(4, Math.min(34, (s.expense / totalOut) * 38));
        const wSav = Math.max(3, Math.min(26, (s.saved / totalOut) * 32));
        const wDeb = Math.max(2, Math.min(18, (s.debt / totalOut) * 24));
        const fmt = (v) =>
          State.isBalanceHidden
            ? "••••"
            : typeof formatShortVND === "function"
              ? formatShortVND(v)
              : formatVND(v);

        wrap.innerHTML = `
          <svg viewBox="0 0 340 148" class="sankey-flow-svg" role="img" aria-label="Biểu đồ dòng chảy tiền">
            <path class="sankey-ribbon inc" data-sankey="inc" d="M 84 74 C 122 74, 122 74, 154 74" stroke="rgba(40,167,107,0.45)" stroke-width="26" fill="none" stroke-linecap="round"/>
            <path class="sankey-ribbon exp" data-sankey="exp" d="M 186 68 C 220 68, 224 30, 256 30" stroke="rgba(231,90,77,0.42)" stroke-width="${wExp.toFixed(1)}" fill="none" stroke-linecap="round"/>
            <path class="sankey-ribbon sav" data-sankey="sav" d="M 186 76 C 222 76, 224 76, 256 76" stroke="rgba(45,168,123,0.42)" stroke-width="${wSav.toFixed(1)}" fill="none" stroke-linecap="round"/>
            <path class="sankey-ribbon deb" data-sankey="deb" d="M 186 84 C 220 84, 224 120, 256 120" stroke="rgba(217,119,6,0.42)" stroke-width="${wDeb.toFixed(1)}" fill="none" stroke-linecap="round"/>

            <g class="sankey-node" onclick="document.getElementById('analyticsSankeyHint').textContent='Tổng thu: ${fmt(s.income)}'">
              <rect x="6" y="48" width="78" height="52" rx="12" fill="rgba(40,167,107,0.16)" stroke="#28a76b" stroke-width="1.5"/>
              <text x="45" y="70" text-anchor="middle" font-size="10" font-weight="700" fill="var(--text-secondary)">Nguồn Thu</text>
              <text x="45" y="87" text-anchor="middle" font-size="11" font-weight="800" fill="#16a34a">${fmt(s.income)}</text>
            </g>

            <g class="sankey-node" onclick="document.getElementById('analyticsSankeyHint').textContent='Quỹ trung tâm: ${(s.topWallet || "Các ví").replace(/'/g, "")}'">
              <rect x="148" y="46" width="44" height="56" rx="12" fill="var(--primary-light)" stroke="var(--primary)" stroke-width="1.5"/>
              <text x="170" y="71" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--primary)">Ví</text>
              <text x="170" y="85" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--text-secondary)">${State.wallets?.length || 1} ví</text>
            </g>

            <g class="sankey-node" onclick="document.getElementById('analyticsSankeyHint').textContent='Chi tiêu: ${fmt(s.expense)}'">
              <rect x="252" y="10" width="82" height="38" rx="11" fill="rgba(231,90,77,0.14)" stroke="#e75a4d" stroke-width="1.4"/>
              <text x="293" y="26" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--text-secondary)">Chi tiêu</text>
              <text x="293" y="41" text-anchor="middle" font-size="10.5" font-weight="800" fill="#e75a4d">-${fmt(s.expense)}</text>
            </g>

            <g class="sankey-node" onclick="document.getElementById('analyticsSankeyHint').textContent='Giữ lại / Tiết kiệm: ${fmt(s.saved)}'">
              <rect x="252" y="56" width="82" height="38" rx="11" fill="rgba(45,168,123,0.14)" stroke="#2da87b" stroke-width="1.4"/>
              <text x="293" y="72" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--text-secondary)">Giữ lại</text>
              <text x="293" y="87" text-anchor="middle" font-size="10.5" font-weight="800" fill="#2da87b">+${fmt(s.saved)}</text>
            </g>

            <g class="sankey-node" onclick="document.getElementById('analyticsSankeyHint').textContent='Cho mượn chưa thu: ${fmt(s.debt)}'">
              <rect x="252" y="102" width="82" height="38" rx="11" fill="rgba(217,119,6,0.14)" stroke="#d97706" stroke-width="1.4"/>
              <text x="293" y="118" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--text-secondary)">Cho mượn</text>
              <text x="293" y="133" text-anchor="middle" font-size="10.5" font-weight="800" fill="#d97706">${fmt(s.debt)}</text>
            </g>
          </svg>
        `;
        if (hint && !hint.textContent) hint.textContent = "Chạm từng khối để soi";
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

      /* ---------- Export Offline Analytics PNG Summary Card ---------- */
      function exportAnalyticsSummaryImage() {
        const { startStr, endStr } = getDateRangeFilter(
          State.analyticsPeriod,
          State.analyticsStartDate,
          State.analyticsEndDate,
        );
        const filtered = (State.transactions || []).filter(
          (t) => t && t.date >= startStr && t.date <= endStr && t.type !== "transfer",
        );

        let totalInc = 0;
        let totalExp = 0;
        const catTotals = {};
        filtered.forEach((t) => {
          const amt = Number(t.amount) || 0;
          if (t.type === "income") {
            totalInc += amt;
          } else if (t.type === "expense") {
            totalExp += amt;
            catTotals[t.categoryId] = (catTotals[t.categoryId] || 0) + amt;
          }
        });
        const net = totalInc - totalExp;
        const sortedCats = Object.entries(catTotals)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6);

        const cTheme =
          typeof getChartThemeColors === "function"
            ? getChartThemeColors()
            : { bgCard: "#ffffff", textPrimary: "#0f172a", textMuted: "#64748b", primary: "#10b981", borderCard: "#e2e8f0" };

        const canvas = document.createElement("canvas");
        canvas.width = 760;
        canvas.height = 920;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Background
        ctx.fillStyle = cTheme.bgCard || "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Header banner
        const grad = ctx.createLinearGradient(0, 0, canvas.width, 160);
        grad.addColorStop(0, cTheme.primary || "#0f766e");
        grad.addColorStop(1, "#0b4f4a");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, 152);

        ctx.fillStyle = "#ffffff";
        ctx.font = "800 30px system-ui, -apple-system, sans-serif";
        ctx.fillText("FinMaster Pro · Báo cáo Tài chính", 40, 62);

        const periodText =
          document.getElementById("analyticsPeriodRangeDisplay")?.textContent ||
          `${startStr} → ${endStr}`;
        ctx.font = "600 18px system-ui, -apple-system, sans-serif";
        ctx.fillStyle = "rgba(255,255,255,0.88)";
        ctx.fillText(`Kỳ báo cáo: ${periodText} · Xuất ngày ${getTodayString()}`, 40, 102);

        // KPI Summary boxes
        const drawBox = (x, y, w, h, label, value, color) => {
          ctx.fillStyle = "rgba(128,128,128,0.08)";
          ctx.strokeStyle = cTheme.borderCard || "rgba(128,128,128,0.18)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(x, y, w, h, 16);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = cTheme.textMuted || "#64748b";
          ctx.font = "700 16px system-ui, -apple-system, sans-serif";
          ctx.fillText(label, x + 18, y + 36);

          ctx.fillStyle = color;
          ctx.font = "800 24px system-ui, -apple-system, sans-serif";
          ctx.fillText(value, x + 18, y + 76);
        };

        drawBox(40, 180, 214, 102, "THU NHẬP", "+" + formatVND(totalInc), "#10B981");
        drawBox(272, 180, 214, 102, "CHI TIÊU", "-" + formatVND(totalExp), "#EF4444");
        drawBox(
          504,
          180,
          216,
          102,
          "DÒNG TIỀN RÒNG",
          (net >= 0 ? "+" : "") + formatVND(net),
          net >= 0 ? cTheme.primary || "#0f766e" : "#EF4444",
        );

        // Top categories section
        ctx.fillStyle = cTheme.textPrimary || "#0f172a";
        ctx.font = "800 22px system-ui, -apple-system, sans-serif";
        ctx.fillText("Cơ cấu chi tiêu nổi bật", 40, 338);

        let rowY = 376;
        if (sortedCats.length === 0) {
          ctx.fillStyle = cTheme.textMuted || "#64748b";
          ctx.font = "600 17px system-ui, -apple-system, sans-serif";
          ctx.fillText("Chưa có dữ liệu chi tiêu trong kỳ này.", 40, rowY + 20);
        } else {
          sortedCats.forEach(([catId, amt]) => {
            const cat = (State.categories || []).find((c) => c.id === catId) || {
              name: "Khác",
              color: cTheme.primary || "#2DA87B",
            };
            const ratio = totalExp > 0 ? amt / totalExp : 0;
            const pct = (ratio * 100).toFixed(1);

            ctx.fillStyle = cTheme.textPrimary || "#0f172a";
            ctx.font = "700 18px system-ui, -apple-system, sans-serif";
            ctx.fillText(cat.name, 40, rowY);

            const amtLabel = `${formatVND(amt)} (${pct}%)`;
            const tw = ctx.measureText(amtLabel).width;
            ctx.fillText(amtLabel, 720 - tw, rowY);

            ctx.fillStyle = "rgba(128,128,128,0.16)";
            ctx.beginPath();
            ctx.roundRect(40, rowY + 12, 680, 12, 6);
            ctx.fill();

            ctx.fillStyle = cat.color || cTheme.primary || "#2DA87B";
            ctx.beginPath();
            ctx.roundRect(40, rowY + 12, Math.max(12, 680 * ratio), 12, 6);
            ctx.fill();

            rowY += 72;
          });
        }

        // Footer
        ctx.fillStyle = cTheme.textMuted || "#64748b";
        ctx.font = "600 14px system-ui, -apple-system, sans-serif";
        ctx.fillText(
          `FinMaster Pro · 100% Offline Privacy · ${filtered.length} giao dịch được tổng hợp`,
          40,
          878,
        );

        canvas.toBlob((blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `FinMaster_BaoCao_${getTodayString()}.png`;
          document.body.appendChild(a);
          a.click();
          setTimeout(() => {
            URL.revokeObjectURL(url);
            a.remove();
          }, 500);
          if (typeof triggerHaptic === "function") triggerHaptic("success");
          showToast("Đã xuất ảnh PNG báo cáo tài chính!");
        }, "image/png");
      }
      window.exportAnalyticsSummaryImage = exportAnalyticsSummaryImage;

