      /* ==========================================================================
       6. SCREEN 1: TỔNG QUAN (OVERVIEW CONTROLLER)
       ========================================================================== */
      function renderOverviewScreen() {
        const { currentAvailableBalance, walletBalances } =
          calculateFinancialBalances();

        // Hero Balance Display
        const balanceEl = document.getElementById("overviewBalance");
        if (State.isBalanceHidden) {
          balanceEl.innerHTML =
            '<span class="num">••••••</span><span class="currency">₫</span>';
        } else {
          if (balanceEl.querySelector(".num")) {
            animateCountUp(balanceEl, currentAvailableBalance);
          } else {
            balanceEl.innerHTML = `<span class="num">${formatNumberOnly(currentAvailableBalance)}</span><span class="currency">₫</span>`;
          }
        }

        // Spendable Balance after Upcoming Recurring Bills
        const spendSubEl = document.getElementById("overviewSpendableSub");
        if (spendSubEl && typeof calculateSpendableAndRunway === "function") {
          const runway = calculateSpendableAndRunway();
          if (State.isBalanceHidden) {
            spendSubEl.style.display = runway.upcomingRecurringExpense > 0 ? "block" : "none";
            spendSubEl.innerHTML = `Khả dụng sau định kỳ: <strong>•••••• ₫</strong>`;
          } else if (runway.upcomingRecurringExpense > 0) {
            spendSubEl.style.display = "block";
            spendSubEl.innerHTML = `Khả dụng sau định kỳ (${runway.upcomingRecurringCount}): <strong style="color:${runway.spendableBalance >= 0 ? "var(--income)" : "var(--expense)"}">${formatVND(runway.spendableBalance)}</strong>`;
          } else {
            spendSubEl.style.display = "none";
          }
        }

        // Filter transactions for selected overview period
        const { startStr, endStr } = getDateRangeFilter(
          State.overviewPeriod,
          State.overviewCustomStart,
          State.overviewCustomEnd,
        );
        const filteredTxs = State.transactions.filter(
          (t) =>
            t.date >= startStr && t.date <= endStr && t.type !== "transfer",
        );

        let periodIncome = 0;
        let periodExpense = 0;
        let periodWorkExpense = 0;

        filteredTxs.forEach((t) => {
          const amt = Number(t.amount) || 0;
          if (t.type === "income") periodIncome += amt;
          else if (t.type === "expense") {
            periodExpense += amt;
            if (t.isWork) periodWorkExpense += amt;
          }
        });

        const netIncome = periodIncome - periodExpense;
        document.getElementById("overviewNetIncome").textContent =
          (netIncome >= 0 ? "+" : "") + formatVND(netIncome);
        document.getElementById("overviewNetIncome").style.color =
          netIncome >= 0 ? "var(--mint-accent)" : "#FEB2B2";
        document.getElementById("overviewWorkExpense").textContent =
          formatVND(periodWorkExpense);

        animateCountUp(
          document.getElementById("overviewTotalIncome"),
          periodIncome,
          "+",
        );
        animateCountUp(
          document.getElementById("overviewTotalExpense"),
          periodExpense,
          "-",
        );

        // Cập nhật nhãn nút Tùy chọn & Badge khoảng ngày trong thẻ Phân tích tài chính
        const filterLabelEl = document.getElementById("overviewPeriodBtnLabel");
        const filterBadgeEl = document.getElementById(
          "overviewPeriodBadgeRange",
        );
        if (filterLabelEl) {
          let labelText = "30N";
          if (State.overviewPeriod === "7d") labelText = "7N";
          else if (
            State.overviewPeriod === "30d" ||
            State.overviewPeriod === "this_month"
          )
            labelText = "30N";
          else if (State.overviewPeriod === "6m") labelText = "6T";
          else if (
            State.overviewPeriod === "12m" ||
            State.overviewPeriod === "this_year"
          )
            labelText = "12T";
          else if (State.overviewPeriod === "today") labelText = "Hôm nay";
          else if (State.overviewPeriod === "all") labelText = "Tất cả";
          else if (State.overviewPeriod === "custom") labelText = "Tùy chỉnh";
          filterLabelEl.textContent = labelText;
        }
        if (filterBadgeEl) {
          if (State.overviewPeriod === "all") {
            filterBadgeEl.textContent = "Tất cả";
          } else {
            try {
              const sParts = startStr.split("-");
              const eParts = endStr.split("-");
              filterBadgeEl.textContent = `${sParts[2]}/${sParts[1]} - ${eParts[2]}/${eParts[1]}`;
            } catch (e) {
              filterBadgeEl.textContent = `${startStr} - ${endStr}`;
            }
          }
        }

        // Budget Progress calculation for Current Month
        renderOverviewBudgetBanner();
        renderTodaySpendingPulse();

        // Charts
        const isCatActive = document
          .getElementById("overviewCategoryPane")
          ?.classList.contains("active");
        if (isCatActive) {
          renderOverviewCategoryChart();
        } else {
          renderOverviewCashflowChart();
        }

        // Recent Transactions (Limit 6)
        renderOverviewRecentList();

        // Mini Map Live Preview on Overview Card
        renderOverviewMiniMap();

        // Realtime Financial Health Score, Upcoming Bills, Habit Chips & Budget Alert
        renderFinancialHealthCard();
        renderBudgetAlertBanner();
        if (typeof renderOverviewUpcomingBills === "function") {
          renderOverviewUpcomingBills();
        }
        if (typeof renderSmartQuickChips === "function") {
          renderSmartQuickChips();
        }
        if (typeof applyOverviewBentoOrder === "function") {
          applyOverviewBentoOrder();
        }
        if (typeof updateHeaderDynamicPill === "function") {
          updateHeaderDynamicPill();
        }
      }

      function renderOverviewBudgetBanner() {
        const now = new Date();
        const thisMonthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
        const lastDay = new Date(
          now.getFullYear(),
          now.getMonth() + 1,
          0,
        ).getDate();
        const thisMonthEnd = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

        let monthSpent = 0;
        State.transactions
          .filter(
            (t) =>
              t.type === "expense" &&
              t.date >= thisMonthStart &&
              t.date <= thisMonthEnd,
          )
          .forEach((t) => {
            monthSpent += Number(t.amount) || 0;
          });

        const monthlyBudget = Number(State.settings.monthly_budget) || 15000000;
        const remaining = monthlyBudget - monthSpent;
        const pct =
          monthlyBudget > 0
            ? Math.min(Math.round((monthSpent / monthlyBudget) * 100), 100)
            : 0;
        const rawPct =
          monthlyBudget > 0 ? (monthSpent / monthlyBudget) * 100 : 0;

        document.getElementById("budgetProgressSubtext").textContent =
          `Đã chi ${formatVND(monthSpent)} / Hạn mức ${formatVND(monthlyBudget)}`;
        document.getElementById("budgetRemainingAmount").textContent =
          formatVND(remaining);
        document.getElementById("budgetRemainingAmount").style.color =
          remaining >= 0 ? "var(--mint)" : "var(--expense)";

        const bar = document.getElementById("overviewProgressBar");
        bar.style.width = `${pct}%`;
        bar.className =
          "budget-bar" +
          (rawPct >= 100 ? " danger" : rawPct >= 80 ? " warning" : "");

        const badge = document.getElementById("budgetStatusBadge");
        if (rawPct >= 100) {
          badge.textContent = "Vượt hạn mức";
          badge.style.background = "var(--expense-bg)";
          badge.style.color = "var(--expense)";
        } else if (rawPct >= 80) {
          badge.textContent = "Cảnh báo 80%";
          badge.style.background = "var(--warning-bg)";
          badge.style.color = "var(--warning)";
        } else {
          badge.textContent = "An toàn";
          badge.style.background = "var(--income-bg)";
          badge.style.color = "var(--income)";
        }

        document.getElementById("budgetPercentLabel").textContent =
          `Đã dùng ${rawPct.toFixed(1)}%`;
        const daysLeft = lastDay - now.getDate();
        document.getElementById("budgetDaysLeftLabel").textContent =
          `Còn ${daysLeft} ngày`;
        const safePill = document.getElementById("budgetSafeDailyPill");
        const runwayBadge = document.getElementById("budgetRunwayForecastBadge");
        const runwayData =
          typeof calculateSpendableAndRunway === "function"
            ? calculateSpendableAndRunway()
            : null;
        if (safePill) {
          const upcomingFixedExp = runwayData ? runwayData.upcomingRecurringExpense : 0;
          const disposableRemaining = remaining - upcomingFixedExp;
          const safeDaily =
            disposableRemaining > 0
              ? Math.round(disposableRemaining / Math.max(1, daysLeft + 1))
              : 0;
          if (disposableRemaining > 0) {
            safePill.style.display = "inline-flex";
            safePill.textContent = `~${typeof formatShortVND === "function" ? formatShortVND(safeDaily) : formatVND(safeDaily)}/ng`;
            safePill.title =
              upcomingFixedExp > 0
                ? `Hạn mức an toàn mỗi ngày (đã trừ ${formatVND(upcomingFixedExp)} khoản định kỳ sắp tới)`
                : "Mức chi an toàn mỗi ngày còn lại trong tháng";
          } else if (remaining > 0 && upcomingFixedExp > 0) {
            safePill.style.display = "inline-flex";
            safePill.textContent = "Chờ định kỳ";
            safePill.title = `Còn ${formatVND(upcomingFixedExp)} khoản định kỳ sắp tới tháng này`;
          } else {
            safePill.style.display = "none";
          }
        }
        if (runwayBadge && runwayData) {
          if (runwayData.burnDailyRate > 0 && runwayData.monthSpent > 0) {
            runwayBadge.style.display = "inline-flex";
            const delta = runwayData.projectedBudgetDelta;
            const shortDelta =
              typeof formatShortVND === "function"
                ? formatShortVND(Math.abs(delta))
                : formatVND(Math.abs(delta));
            if (delta >= 0) {
              runwayBadge.textContent = `Dự kiến dư ${shortDelta}`;
              runwayBadge.style.background = "var(--income-bg)";
              runwayBadge.style.color = "var(--income)";
            } else {
              const rDays = runwayData.budgetRunwayDays;
              runwayBadge.textContent =
                rDays !== null && rDays < runwayData.daysLeftInMonth
                  ? `Còn ~${rDays}ng`
                  : `Dự vượt ${shortDelta}`;
              runwayBadge.style.background = "var(--expense-bg)";
              runwayBadge.style.color = "var(--expense)";
            }
          } else {
            runwayBadge.style.display = "none";
          }
        }
      }

      function renderOverviewCashflowChart() {
        const ctx = document
          .getElementById("overviewCashflowChart")
          .getContext("2d");
        if (overviewCashflowChartInstance)
          overviewCashflowChartInstance.destroy();

        let range = State.overviewPeriod;
        if (range === "this_month" || !range) range = "30d";
        if (range === "today") range = "7d";
        if (range === "this_year" || range === "all") range = "12m";
        if (range === "custom") {
          const { startStr, endStr } = getDateRangeFilter(
            "custom",
            State.overviewCustomStart,
            State.overviewCustomEnd,
          );
          const diffDays = Math.max(
            1,
            Math.round(
              Math.abs(new Date(endStr) - new Date(startStr)) /
                (1000 * 60 * 60 * 24),
            ) + 1,
          );
          range =
            diffDays <= 14
              ? "7d"
              : diffDays <= 45
                ? "30d"
                : diffDays <= 200
                  ? "6m"
                  : "12m";
        }
        State.cashflowRange = range;

        const labels = [];
        const incomeData = [];
        const expenseData = [];

        const today = new Date();

        if (range === "7d" || range === "30d") {
          const daysCount = range === "7d" ? 7 : 30;
          for (let i = daysCount - 1; i >= 0; i--) {
            const d = new Date();
            d.setDate(today.getDate() - i);
            const dateStr = d.toISOString().split("T")[0];
            labels.push(`${d.getDate()}/${d.getMonth() + 1}`);

            let inc = 0,
              exp = 0;
            State.transactions
              .filter((t) => t.date === dateStr && t.type !== "transfer")
              .forEach((t) => {
                if (t.type === "income") inc += Number(t.amount) || 0;
                else if (t.type === "expense") exp += Number(t.amount) || 0;
              });
            incomeData.push(inc);
            expenseData.push(exp);
          }
        } else if (range === "6m" || range === "12m") {
          const monthsCount = range === "6m" ? 6 : 12;
          for (let i = monthsCount - 1; i >= 0; i--) {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, "0");
            labels.push(`T${d.getMonth() + 1}`);

            let inc = 0,
              exp = 0;
            State.transactions
              .filter(
                (t) =>
                  t.date &&
                  t.date.startsWith(`${y}-${m}`) &&
                  t.type !== "transfer",
              )
              .forEach((t) => {
                if (t.type === "income") inc += Number(t.amount) || 0;
                else if (t.type === "expense") exp += Number(t.amount) || 0;
              });
            incomeData.push(inc);
            expenseData.push(exp);
          }
        }

        overviewCashflowChartInstance = new Chart(ctx, {
          type: "line",
          data: {
            labels: labels,
            datasets: [
              {
                label: "Thu nhập",
                data: incomeData,
                borderColor: "#6ee7b7",
                backgroundColor: "rgba(110, 231, 183, 0.16)",
                borderWidth: 2.2,
                fill: true,
                tension: 0.38,
                pointRadius: labels.length <= 7 ? 3 : 0,
                pointBackgroundColor: "#6ee7b7",
              },
              {
                label: "Chi tiêu",
                data: expenseData,
                borderColor: "#fda4af",
                backgroundColor: "rgba(253, 164, 175, 0.14)",
                borderWidth: 2.2,
                fill: true,
                tension: 0.38,
                pointRadius: labels.length <= 7 ? 3 : 0,
                pointBackgroundColor: "#fda4af",
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              x: { grid: { display: false }, ticks: { font: { size: 9 }, color: "rgba(255,255,255,0.68)" } },
              y: {
                grid: { color: "rgba(255,255,255,0.08)" },
                ticks: {
                  color: "rgba(255,255,255,0.68)",
                  font: { size: 9 },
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
          attachChartScrubber("overviewCashflowChart", () => overviewCashflowChartInstance, {
            onStart: () => {
              const iEl = document.getElementById("overviewTotalIncome");
              const eEl = document.getElementById("overviewTotalExpense");
              const nEl = document.getElementById("overviewNetIncome");
              return {
                inc: iEl ? iEl.textContent : "",
                exp: eEl ? eEl.textContent : "",
                net: nEl ? nEl.textContent : "",
                netColor: nEl ? nEl.style.color : "",
              };
            },
            onIndex: ({ income, expense }) => {
              if (State.isBalanceHidden) return;
              const iEl = document.getElementById("overviewTotalIncome");
              const eEl = document.getElementById("overviewTotalExpense");
              const nEl = document.getElementById("overviewNetIncome");
              const netVal = income - expense;
              if (iEl) iEl.textContent = `+${formatVND(income)}`;
              if (eEl) eEl.textContent = `-${formatVND(expense)}`;
              if (nEl) {
                nEl.textContent = `${netVal >= 0 ? "+" : ""}${formatVND(netVal)}`;
                nEl.style.color = netVal >= 0 ? "var(--mint-accent)" : "#FEB2B2";
              }
            },
            onEnd: (snap) => {
              const iEl = document.getElementById("overviewTotalIncome");
              const eEl = document.getElementById("overviewTotalExpense");
              const nEl = document.getElementById("overviewNetIncome");
              if (iEl && snap.inc !== undefined) iEl.textContent = snap.inc;
              if (eEl && snap.exp !== undefined) eEl.textContent = snap.exp;
              if (nEl && snap.net !== undefined) {
                nEl.textContent = snap.net;
                nEl.style.color = snap.netColor || "";
              }
            },
          });
        }
      }

      function renderOverviewCategoryChart() {
        const ctx = document
          .getElementById("overviewCategoryChart")
          .getContext("2d");
        const legend = document.getElementById("overviewCategoryLegend");
        legend.innerHTML = "";
        if (overviewCategoryChartInstance)
          overviewCategoryChartInstance.destroy();

        const { startStr, endStr } = getDateRangeFilter(
          State.overviewPeriod,
          State.overviewCustomStart,
          State.overviewCustomEnd,
        );
        const catTotals = {};
        let grandExpense = 0;

        State.transactions
          .filter(
            (t) =>
              t.type === "expense" && t.date >= startStr && t.date <= endStr,
          )
          .forEach((tx) => {
            const amt = Number(tx.amount) || 0;
            grandExpense += amt;
            catTotals[tx.categoryId] = (catTotals[tx.categoryId] || 0) + amt;
          });

        const catIds = Object.keys(catTotals);
        if (catIds.length === 0 || grandExpense === 0) {
          overviewCategoryChartInstance = new Chart(ctx, {
            type: "doughnut",
            data: {
              labels: ["Chưa có"],
              datasets: [{ data: [1], backgroundColor: ["#E5ECE9"] }],
            },
            options: {
              responsive: true,
              cutout: "74%",
              plugins: { legend: { display: false } },
            },
          });
          legend.innerHTML =
            '<span style="font-size: 0.74rem; color: rgba(255,255,255,0.72); margin: auto;">Chưa có chi tiêu kỳ này</span>';
          return;
        }

        catIds.sort((a, b) => catTotals[b] - catTotals[a]);
        const labels = [];
        const data = [];
        const bgColors = [];

        catIds.slice(0, 5).forEach((id) => {
          const cat = State.categories.find((c) => c.id === id) || {
            name: "Khác",
            color: "#BFE8D5",
          };
          const amount = catTotals[id];
          const percent = ((amount / grandExpense) * 100).toFixed(1);

          labels.push(cat.name);
          data.push(amount);
          bgColors.push(cat.color || "#BFE8D5");

          const row = document.createElement("div");
          row.style.display = "flex";
          row.style.alignItems = "center";
          row.style.justifyContent = "space-between";
          row.style.fontSize = "0.72rem";
          row.style.color = "#ffffff";
          row.style.cursor = "pointer";
          row.onclick = () => {
            State.txFilter = "expense";
            State.txSearch = cat.name;
            document
              .querySelector('.nav-item[data-tab="transactions"]')
              .click();
            document.getElementById("txSearchInput").value = cat.name;
          };

          row.innerHTML = `
          <div style="display: flex; align-items: center; gap: 6px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            <span style="width: 8px; height: 8px; border-radius: 50%; background-color: ${cat.color}; flex-shrink: 0;"></span>
            <span style="font-weight: 700; color: rgba(255,255,255,0.92);">${cat.name}</span>
          </div>
          <span style="font-weight: 800; margin-left: 8px; color: #ffffff;">${percent}%</span>
        `;
          legend.appendChild(row);
        });

        overviewCategoryChartInstance = new Chart(ctx, {
          type: "doughnut",
          data: {
            labels: labels,
            datasets: [
              {
                data: data,
                backgroundColor: bgColors,
                borderWidth: 2,
                borderColor: "rgba(255,255,255,0.22)",
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "72%",
            plugins: { legend: { display: false } },
          },
        });
      }

      function renderOverviewRecentList() {
        const container = document.getElementById("overviewRecentList");
        container.innerHTML = "";

        const recent = [...State.transactions]
          .sort(
            (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt,
          )
          .slice(0, 5);

        if (recent.length === 0) {
          container.innerHTML = getKitbitzEmptySvg("tx");
          return;
        }

        recent.forEach((tx) => {
          container.appendChild(createTransactionCardElement(tx));
        });
        lucide.createIcons();
      }


