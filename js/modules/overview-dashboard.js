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
          netIncome >= 0 ? "#ffffff" : "#ffe4e6";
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
        if (typeof renderSmartChatbotUi === "function") {
          renderSmartChatbotUi();
        }
        if (typeof renderOverviewSubscreenWidgets === "function") {
          renderOverviewSubscreenWidgets();
        }
        if (typeof applyOverviewBentoOrder === "function") {
          applyOverviewBentoOrder();
        }
        if (typeof applyOverviewBlockSizes === "function") {
          applyOverviewBlockSizes();
        }
        if (typeof applyOverviewSectionVisibility === "function") {
          applyOverviewSectionVisibility();
        }
        if (typeof initOverviewLongPressCustomizer === "function") {
          initOverviewLongPressCustomizer();
        }
        if (typeof updateHeaderDynamicPill === "function") {
          updateHeaderDynamicPill();
        }
        if (typeof refreshAllPixelPals === "function") {
          refreshAllPixelPals();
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
                nEl.style.color = netVal >= 0 ? "#ffffff" : "#ffe4e6";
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
        if (!container) return;
        container.innerHTML = "";

        const szMap = typeof getOverviewSizesMap === "function" ? getOverviewSizesMap() : {};
        const recentSize = szMap["bento-recent"] || "wide";
        const limit = recentSize === "compact" ? 3 : recentSize === "large" ? 8 : 5;

        const recent = [...State.transactions]
          .sort(
            (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt,
          )
          .slice(0, limit);

        if (recent.length === 0) {
          if (typeof getKitbitzEmptySvg === "function") {
            container.innerHTML = getKitbitzEmptySvg("tx");
          }
          return;
        }

        if (typeof createTransactionCardElement === "function") {
          recent.forEach((tx) => {
            container.appendChild(createTransactionCardElement(tx));
          });
        }
        if (typeof lucide !== "undefined") lucide.createIcons();
      }

      /* ==========================================================================
         CUSTOMIZE HOME SCREEN (HIDE/SHOW SECTIONS + LIVE SUBSCREEN WIDGETS)
         ========================================================================== */
      const OVERVIEW_HOME_ITEMS = [
        {
          key: "bento-top",
          group: "core",
          icon: "wallet",
          title: "Số dư & Ngân sách tháng",
          desc: "Thẻ tổng quan tài sản, ví nguồn và hạn mức chi tiêu",
          defaultOn: true,
        },
        {
          key: "bento-chart",
          group: "core",
          icon: "bar-chart-3",
          title: "Biểu đồ dòng tiền & Phân bổ",
          desc: "Biểu đồ xu hướng Thu/Chi và tỷ trọng danh mục",
          defaultOn: true,
        },
        {
          key: "bento-smart",
          group: "core",
          icon: "zap",
          title: "Ghi nhanh AI & Chi tiêu hôm nay",
          desc: "Ô nhập nhanh ngôn ngữ tự nhiên, thói quen và danh mục chi mạnh",
          defaultOn: true,
        },
        {
          key: "bento-upcoming",
          group: "core",
          icon: "bell-ring",
          title: "Hóa đơn & Hạn sắp tới",
          desc: "Thanh nhắc kỳ trả góp, nợ đến hạn và giao dịch định kỳ",
          defaultOn: true,
        },
        {
          key: "bento-mid",
          group: "core",
          icon: "activity",
          title: "Sức khỏe Tài chính & Radar bản đồ",
          desc: "Điểm tài chính thời gian thực và bản đồ chi tiêu thu gọn",
          defaultOn: true,
        },
        {
          key: "bento-recent",
          group: "core",
          icon: "clock",
          title: "Giao dịch gần đây",
          desc: "5 khoản thu chi phát sinh mới nhất",
          defaultOn: true,
        },
        {
          key: "widget-installments",
          group: "widget",
          icon: "credit-card",
          title: "Mua Trả Góp",
          desc: "Tổng dư góp còn lại, kỳ sắp đóng & thanh tiến độ tháng",
          targetScreen: "installments",
          defaultOn: true,
        },
        {
          key: "widget-loans",
          group: "widget",
          icon: "handshake",
          title: "Sổ Cho Vay & Đi Vay",
          desc: "Tổng tiền đang cho mượn, đang nợ và cảnh báo quá hạn",
          targetScreen: "loans",
          defaultOn: true,
        },
        {
          key: "widget-savings",
          group: "widget",
          icon: "piggy-bank",
          title: "Mục tiêu Tiết kiệm",
          desc: "Tiến độ tích lũy tổng & mục tiêu ưu tiên",
          targetScreen: "savings",
          defaultOn: true,
        },
        {
          key: "widget-cashflow30",
          group: "widget",
          icon: "trending-up",
          title: "Dự báo Dòng tiền 30 ngày",
          desc: "Ước tính số dư đáy sau các kỳ định kỳ, nợ & trả góp",
          targetScreen: "analytics",
          defaultOn: true,
        },
        {
          key: "widget-driver",
          group: "widget",
          icon: "bike",
          title: "Tài Xế Công Nghệ",
          desc: "Ca chạy hôm nay, lãi ròng, tiến độ thưởng & tổng ví app",
          targetScreen: "driver",
          defaultOn: false,
        },
        {
          key: "widget-work",
          group: "widget",
          icon: "briefcase",
          title: "Thu Chi Đi Làm tháng này",
          desc: "Tổng thu từ việc làm, chi phí đi làm & tỷ lệ giữ lại",
          targetScreen: "work",
          defaultOn: false,
        },
        {
          key: "widget-pet",
          group: "widget",
          icon: "sparkles",
          title: "Linh thú đồng hành",
          desc: "Thú cưng phản ánh tâm trạng ví tiền & câu nhắc trực tiếp",
          targetScreen: "settings",
          defaultOn: true,
        },
        {
          key: "widget-journal",
          group: "widget",
          icon: "book-open",
          title: "Nhật ký & Tâm trạng",
          desc: "Chuỗi kỷ luật viết nhật ký, tâm trạng nổi bật & check-in nhanh",
          targetScreen: "journal",
          defaultOn: false,
        },
      ];

      function getOverviewVisibilityMap() {
        const defaults = {};
        OVERVIEW_HOME_ITEMS.forEach((item) => {
          defaults[item.key] = Boolean(item.defaultOn);
        });
        let saved = {};
        if (
          State.settings &&
          State.settings.overview_visibility &&
          typeof State.settings.overview_visibility === "object"
        ) {
          saved = State.settings.overview_visibility;
        } else {
          try {
            const raw = localStorage.getItem("finmaster_overview_visibility");
            if (raw) {
              const parsed = JSON.parse(raw);
              if (parsed && typeof parsed === "object") saved = parsed;
            }
          } catch {}
        }
        return { ...defaults, ...saved };
      }
      window.getOverviewVisibilityMap = getOverviewVisibilityMap;

      function saveOverviewVisibilityMap(nextMap) {
        const cleanMap = { ...nextMap };
        if (!State.settings) State.settings = {};
        State.settings.overview_visibility = cleanMap;
        try {
          localStorage.setItem(
            "finmaster_overview_visibility",
            JSON.stringify(cleanMap),
          );
        } catch {}
        if (typeof DB !== "undefined" && typeof DB.put === "function") {
          DB.put("settings", {
            key: "overview_visibility",
            value: cleanMap,
          }).catch(() => {});
        }
      }

      function applyOverviewSectionVisibility() {
        const map = getOverviewVisibilityMap();
        const deck = document.getElementById("overviewBentoDeck");
        if (deck) {
          OVERVIEW_HOME_ITEMS.filter((i) => i.group === "core").forEach((item) => {
            const el = deck.querySelector?.(`[data-bento-key="${item.key}"]`);
            if (!el) return;
            const visible = map[item.key] !== false;
            el.classList.toggle("overview-block-hidden", !visible);
          });

          const widgetsZone = document.getElementById("overviewSubscreenWidgetsZone");
          if (widgetsZone) {
            const palEnabled = typeof getPixelPalConfig !== "function" || Boolean(getPixelPalConfig().enabled);
            const anyWidgetOn = OVERVIEW_HOME_ITEMS.filter((i) => i.group === "widget").some(
              (w) => Boolean(map[w.key]) && (w.key !== "widget-pet" || palEnabled),
            );
            widgetsZone.classList.toggle("overview-block-hidden", !anyWidgetOn);
          }
        }

        const badge = document.getElementById("overviewCustomizeActiveBadge");
        if (badge) {
          const enabledCount = OVERVIEW_HOME_ITEMS.filter((i) => Boolean(map[i.key])).length;
          badge.textContent = `${enabledCount}/${OVERVIEW_HOME_ITEMS.length} đang bật`;
        }
      }
      window.applyOverviewSectionVisibility = applyOverviewSectionVisibility;

      function getSubscreenWidgetSnapshot(key) {
        const maskAmt = (v) => (State.isBalanceHidden ? "•••• ₫" : formatVND(v));
        const maskShort = (v) =>
          State.isBalanceHidden ? "•••" : typeof formatShortVND === "function" ? formatShortVND(v) : formatVND(v);

        if (key === "widget-installments") {
          const active = (State.installments || [])
            .map((inst) => ({
              inst,
              math: typeof computeInstallmentMath === "function" ? computeInstallmentMath(inst) : null,
            }))
            .filter((x) => x.math && !x.math.isSettled);
          if (active.length === 0) {
            return {
              badge: "0 hợp đồng",
              badgeTone: "neutral",
              mainVal: "Chưa có trả góp",
              subText: "Chạm để thêm máy, xe hoặc thẻ tín dụng trả góp",
              pct: 0,
            };
          }
          const remainTotal = active.reduce((s, x) => s + x.math.remaining, 0);
          active.sort((a, b) => (a.math.daysUntilDue ?? 999) - (b.math.daysUntilDue ?? 999));
          const top = active[0];
          const days = top.math.daysUntilDue;
          const badge = top.math.isOverdue
            ? `Quá hạn ${top.math.overdueDays}n`
            : days === 0
              ? "Đóng hôm nay"
              : `Còn ${days} ngày`;
          return {
            badge,
            badgeTone: top.math.isOverdue || days <= 1 ? "danger" : days <= 5 ? "warn" : "primary",
            mainVal: maskAmt(remainTotal),
            subText: `${active.length} khoản · Gần nhất: ${top.inst.itemName} (${maskShort(top.math.monthlyPayment)}/th)`,
            pct: top.math.progressPct,
            extraRows: active.slice(0, 2).map((x) => ({
              label: `${x.inst.itemName} (${x.math.paidMonths}/${x.math.totalMonths})`,
              value: `${maskShort(x.math.monthlyPayment)}/th`,
              tone: x.math.isOverdue ? "danger" : "neutral",
            })),
          };
        }

        if (key === "widget-loans") {
          const all = typeof getCombinedLoanRecords === "function" ? getCombinedLoanRecords() : State.loans || [];
          const open = all
            .map((l) => ({
              loan: l,
              math: typeof computeLoanMath === "function" ? computeLoanMath(l) : null,
            }))
            .filter((x) => x.math && !x.math.isSettled);
          let lendTotal = 0;
          let borrowTotal = 0;
          let overdueCount = 0;
          open.forEach(({ loan, math }) => {
            if (loan.direction === "borrow") borrowTotal += math.remaining;
            else lendTotal += math.remaining;
            if (math.isOverdue) overdueCount += 1;
          });
          return {
            badge: overdueCount > 0 ? `${overdueCount} quá hạn` : `${open.length} đang mở`,
            badgeTone: overdueCount > 0 ? "danger" : open.length > 0 ? "primary" : "neutral",
            mainVal: State.isGuestDecoyMode
              ? "Ẩn bảo mật"
              : open.length === 0
                ? "Sạch sổ nợ"
                : `Cho vay ${maskShort(lendTotal)} · Nợ ${maskShort(borrowTotal)}`,
            subText:
              open.length === 0
                ? "Theo dõi người mượn & lịch trả nợ nhắc hạn"
                : `${open.length} khoản chưa tất toán · Chạm xem chi tiết`,
            pct: open.length > 0 ? Math.min(100, Math.round((lendTotal / Math.max(1, lendTotal + borrowTotal)) * 100)) : 0,
            extraRows: State.isGuestDecoyMode
              ? []
              : [
                  { label: "Người khác nợ tôi", value: `+${maskShort(lendTotal)}`, tone: "income" },
                  { label: "Tôi đang đi vay", value: `-${maskShort(borrowTotal)}`, tone: borrowTotal > 0 ? "danger" : "neutral" },
                ],
          };
        }

        if (key === "widget-savings") {
          const goals = State.savingsGoals || [];
          if (goals.length === 0) {
            return {
              badge: "0 mục tiêu",
              badgeTone: "neutral",
              mainVal: "Chưa đặt hũ",
              subText: "Chạm để tạo hũ tiết kiệm hoặc quỹ dự phòng",
              pct: 0,
              extraRows: [],
            };
          }
          const totalCurrent = goals.reduce((s, g) => s + (Number(g.currentAmount) || 0), 0);
          const totalTarget = goals.reduce((s, g) => s + (Number(g.targetAmount) || 0), 0);
          const pct = totalTarget > 0 ? Math.min(100, Math.round((totalCurrent / totalTarget) * 100)) : 0;
          const sortedGoals = [...goals].sort((a, b) => (Number(b.targetAmount) || 0) - (Number(a.targetAmount) || 0));
          const topGoal = sortedGoals[0];
          return {
            badge: `${pct}% đạt`,
            badgeTone: pct >= 80 ? "income" : "primary",
            mainVal: maskAmt(totalCurrent),
            subText: `${goals.length} hũ · Đích ${maskShort(totalTarget)}${topGoal ? ` (${topGoal.name})` : ""}`,
            pct,
            extraRows: sortedGoals.slice(0, 2).map((g) => ({
              label: g.name || "Mục tiêu",
              value: `${maskShort(g.currentAmount || 0)} / ${maskShort(g.targetAmount || 0)}`,
              tone: "income",
            })),
          };
        }

        if (key === "widget-cashflow30") {
          const proj = typeof compute30DayCashflowProjection === "function" ? compute30DayCashflowProjection(30) : null;
          if (!proj) {
            return {
              badge: "30 ngày",
              badgeTone: "neutral",
              mainVal: maskAmt(0),
              subText: "Đang đồng bộ dòng tiền",
              pct: 50,
              extraRows: [],
            };
          }
          return {
            badge: proj.riskNegative ? "Nguy cơ hụt quỹ" : `${proj.timeline.length} sự kiện`,
            badgeTone: proj.riskNegative ? "danger" : "income",
            mainVal: maskAmt(proj.endBalance),
            subText: proj.timeline.length > 0
              ? `Đáy thấp nhất ${maskShort(proj.lowestBalance)} · Tiếp: ${proj.timeline[0].title}`
              : "Không có khoản định kỳ/nợ sắp trừ trong 30 ngày",
            pct: proj.riskNegative ? 18 : 82,
            extraRows: proj.timeline.slice(0, 2).map((ev) => ({
              label: `${ev.date.slice(5)} · ${ev.title}`,
              value: `${ev.delta >= 0 ? "+" : "-"}${maskShort(Math.abs(ev.delta))}`,
              tone: ev.delta >= 0 ? "income" : "danger",
            })),
          };
        }

        if (key === "widget-driver") {
          const active = State.activeDriverShift;
          const todayStr = typeof getTodayString === "function" ? getTodayString() : new Date().toISOString().slice(0, 10);
          const closedToday = (State.driverShifts || []).filter((s) => s && s.date === todayStr);
          const shift = active || closedToday[0] || { trips: [], fuelCost: 0 };
          const metrics = typeof computeShiftMetrics === "function" ? computeShiftMetrics(shift) : { netProfit: 0, tripCount: 0, perHour: 0 };
          const goal = Math.max(1, Number(shift?.rewardGoalCount ?? State.settings?.driver_reward_goal) || 20);
          const wMap = State.driverWalletBalances || {};
          const totalApp = ["grab", "be", "xanhsm", "shopeefood", "ahamove"].reduce((s, k) => s + (Number(wMap[k]) || 0), 0);
          const pct = Math.min(100, Math.round(((metrics.tripCount || 0) / goal) * 100));
          return {
            badge: active ? "Đang chạy ca" : `${closedToday.length} ca hôm nay`,
            badgeTone: active ? "income" : "neutral",
            mainVal: `${metrics.netProfit >= 0 ? "+" : ""}${maskShort(metrics.netProfit)}`,
            subText: `${metrics.tripCount || 0}/${goal} cuốc · Ví app ${maskShort(totalApp)}`,
            pct,
            extraRows: [
              { label: "Thu nhập theo giờ", value: `${maskShort(metrics.perHour || 0)}/giờ`, tone: "income" },
              { label: "COD đang cầm", value: maskShort(wMap.codHolding || 0), tone: "neutral" },
            ],
          };
        }

        if (key === "widget-pet") {
          const st = typeof computePixelPalStatus === "function" ? computePixelPalStatus() : null;
          return {
            badge: st ? `${st.moodMeta.icon} ${st.moodMeta.label}` : "Chill",
            badgeTone: st?.moodMeta?.badgeTone || "primary",
            mainVal: st ? st.pet.name : "Mèo Mochi",
            subText: st ? st.quote : "Chạm để trò chuyện với linh thú",
            pct: st ? st.bond.pct : 0,
            extraRows: [],
          };
        }

        if (key === "widget-journal") {
          const st = typeof computeJournalAnalytics === "function"
            ? computeJournalAnalytics(State.journals || [], State.transactions || [])
            : { totalCount: 0, avgRating: "5.0", streak: 0, positivePct: 100, dominantMood: "confident" };
          return {
            badge: `🔥 Chuỗi ${st.streak} ngày`,
            badgeTone: st.positivePct >= 65 ? "income" : "warn",
            mainVal: st.totalCount > 0 ? `${st.totalCount} bài viết` : "Chưa ghi",
            subText: `Kỷ luật TB ★ ${st.avgRating}/5 · ${st.positivePct}% tích cực`,
            pct: st.positivePct,
            extraRows: [],
          };
        }

        // widget-work
        const now = new Date();
        const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
        let wInc = 0;
        let wExp = 0;
        (State.transactions || []).forEach((t) => {
          if (!t || !t.isWork || t.type === "transfer" || !String(t.date || "").startsWith(ym)) return;
          if (t.type === "income") wInc += Number(t.amount) || 0;
          else if (t.type === "expense") wExp += Number(t.amount) || 0;
        });
        const net = wInc - wExp;
        const pct = wInc > 0 ? Math.min(100, Math.round((wExp / wInc) * 100)) : wExp > 0 ? 100 : 0;
        return {
          badge: wInc > 0 ? `Chi ${pct}%` : "Tháng này",
          badgeTone: net >= 0 ? "income" : "danger",
          mainVal: `${net >= 0 ? "+" : ""}${maskShort(net)}`,
          subText: `Thu ${maskShort(wInc)} · Tiêu đi làm ${maskShort(wExp)}`,
          pct,
          extraRows: [
            { label: "Tổng thu từ việc làm", value: `+${maskShort(wInc)}`, tone: "income" },
            { label: "Chi phí đi làm", value: `-${maskShort(wExp)}`, tone: "danger" },
          ],
        };
      }

      /* ==========================================================================
         IPHONE-STYLE CARD SIZES (SQUARE / WIDE / LARGE) + WIDGET ORDER + DRAG + 3S HOLD
         ========================================================================== */
      const DEFAULT_OVERVIEW_WIDGET_ORDER = [
        "widget-installments",
        "widget-loans",
        "widget-savings",
        "widget-pet",
        "widget-cashflow30",
        "widget-driver",
        "widget-work",
        "widget-journal",
      ];

      const DEFAULT_OVERVIEW_SIZES = {
        "bento-top": "wide",
        "bento-chart": "wide",
        "bento-smart": "wide",
        "bento-upcoming": "wide",
        "bento-mid": "wide",
        "bento-recent": "wide",
        "widget-installments": "square",
        "widget-loans": "square",
        "widget-savings": "square",
        "widget-pet": "wide",
        "widget-cashflow30": "square",
        "widget-driver": "wide",
        "widget-work": "wide",
        "widget-journal": "square",
      };

      /* ==========================================================================
         UNIVERSAL IPHONE-STYLE EDITING ACROSS ALL SCREENS + CLEAN IOS SHEET UI
         ========================================================================== */
      const SCREEN_LABELS_MAP = {
        overview: "Trang chủ",
        wallets: "Ví tài khoản",
        transactions: "Sổ giao dịch",
        analytics: "Báo cáo & Phân tích",
        calendar: "Lịch chi tiêu",
        work: "Thu chi Đi làm",
        settings: "Cài đặt",
        budgets: "Ngân sách",
        categories: "Danh mục",
        recurring: "Định kỳ",
        journal: "Nhật ký",
        savings: "Tiết kiệm",
        loans: "Sổ Cho Vay",
        driver: "Tài Xế Công Nghệ",
        installments: "Mua Trả Góp",
        appearance: "Studio Giao Diện",
        "nav-customizer": "Thanh Điều Hướng",
        map: "Bản đồ Chi tiêu",
      };

      const CORE_BENTO_SHORT_TITLES = {
        "bento-top": "Số dư & Ngân sách",
        "bento-chart": "Biểu đồ dòng tiền",
        "bento-smart": "Ghi nhanh AI",
        "bento-upcoming": "Hóa đơn & Hạn",
        "bento-mid": "Sức khỏe & Radar",
        "bento-widgets": "Nhóm Widget",
        "bento-recent": "Giao dịch gần đây",
      };

      let activeCustomizeTab = "overview";
      let isOverviewIosEditMode = false;
      let _suppressOverviewClickUntil = 0;
      let _longPressBound = false;

      function getSubscreenCustomStore() {
        if (State.settings?.subscreen_custom && typeof State.settings.subscreen_custom === "object") {
          return State.settings.subscreen_custom;
        }
        try {
          const raw = localStorage.getItem("finmaster_subscreen_custom_v1");
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === "object") return parsed;
          }
        } catch {}
        return {};
      }

      function saveSubscreenCustomStore(store) {
        const clean = { ...(store || {}) };
        if (!State.settings) State.settings = {};
        State.settings.subscreen_custom = clean;
        try {
          localStorage.setItem("finmaster_subscreen_custom_v1", JSON.stringify(clean));
        } catch {}
        if (typeof DB !== "undefined" && typeof DB.put === "function") {
          DB.put("settings", { key: "subscreen_custom", value: clean }).catch(() => {});
        }
      }

      function getScreenHostContainer(tabId) {
        if (tabId === "analytics") {
          return document.getElementById("analyticsChartsView") || document.getElementById("screen-analytics");
        }
        return document.getElementById(`screen-${tabId}`);
      }

      function inferSubscreenBlockMeta(el, idx) {
        const id = el.id || "";
        const knownById = {
          settingsProfileHeroCard: { title: "Hồ sơ tài khoản", icon: "user" },
          analyticsChartsView: { title: "Biểu đồ phân tích", icon: "pie-chart" },
          overviewUpcomingStrip: { title: "Hóa đơn sắp tới", icon: "bell" },
          driverShiftHeroCard: { title: "Ca chạy hiện tại", icon: "bike" },
          driverPlatformWalletsGrid: { title: "Ví tài xế các hãng", icon: "wallet" },
          driverTripsListContainer: { title: "Danh sách cuốc xe", icon: "list" },
          driverMaintenanceList: { title: "Bảo dưỡng ODO", icon: "wrench" },
          loansSummaryHero: { title: "Tổng quan Cho vay & Nợ", icon: "handshake" },
          loansListContainer: { title: "Danh sách khoản vay", icon: "list" },
          installmentsListContainer: { title: "Hợp đồng trả góp", icon: "credit-card" },
          savingsGoalsListContainer: { title: "Danh sách hũ tiết kiệm", icon: "piggy-bank" },
          budgetsListContainer: { title: "Danh sách ngân sách", icon: "target" },
          categoriesListContainer: { title: "Danh sách danh mục", icon: "tags" },
          recurringListContainer: { title: "Khoản định kỳ", icon: "repeat" },
          journalEntriesList: { title: "Dòng nhật ký", icon: "book-open" },
          txListContainer: { title: "Danh sách giao dịch", icon: "receipt" },
          txDebtSummaryBanner: { title: "Tổng hợp sổ nợ", icon: "handshake" },
          txFilteredSummaryStrip: { title: "Tóm tắt bộ lọc", icon: "filter" },
          walletsList: { title: "Danh sách ví", icon: "wallet" },
          financialCalendarGrid: { title: "Lịch tài chính tháng", icon: "calendar" },
          workCalendarGrid: { title: "Lịch chi tiêu đi làm", icon: "briefcase" },
        };
        if (id && knownById[id]) return knownById[id];

        const headingEl = el.querySelector?.(
          ".section-title, .setting-section-title, .work-card-title, h2, h3, .loans-hero-label, .dgh-title, .segment-btn.active",
        );
        let rawTitle = (headingEl?.textContent || "").replace(/\s+/g, " ").trim();
        if (!rawTitle) {
          const textSample = (el.textContent || "").replace(/\s+/g, " ").trim();
          rawTitle = textSample ? textSample.slice(0, 26) : `Mục ${idx + 1}`;
        }
        if (rawTitle.length > 26) rawTitle = `${rawTitle.slice(0, 25)}…`;

        const cls = el.className || "";
        let icon = "layers";
        if (/hero/i.test(cls) || /hero/i.test(id)) icon = "sparkles";
        else if (/search|filter|toolbar/i.test(cls + id)) icon = "search";
        else if (/chart|analytics/i.test(cls + id)) icon = "bar-chart-3";
        else if (/grid|list/i.test(cls + id)) icon = "list";
        else if (/setting/i.test(cls + id)) icon = "settings-2";
        return { title: rawTitle, icon };
      }

      function discoverSubscreenBlocks(tabId) {
        const host = getScreenHostContainer(tabId);
        if (!host) return [];
        const skipSelector =
          "script, style, .subpage-bar, .modal-overlay, .overview-hold-ring, .ios-edit-banner, #overviewReorderBar, .overview-footer-customize, .driver-cod-banner, .loan-insight-strip";
        const children = Array.from(host.children || []).filter(
          (el) => !el.matches?.(skipSelector) && el.style?.display !== "none",
        );
        return children.map((el, idx) => {
          const key = el.dataset.sbKey || el.id || `${tabId}_sec_${idx}`;
          el.dataset.sbKey = key;
          const meta = inferSubscreenBlockMeta(el, idx);
          return { el, key, title: meta.title, icon: meta.icon };
        });
      }

      function getSubscreenTabConfig(tabId) {
        const store = getSubscreenCustomStore();
        const cfg = store[tabId] && typeof store[tabId] === "object" ? store[tabId] : {};
        return {
          order: Array.isArray(cfg.order) ? [...cfg.order] : [],
          hidden: cfg.hidden && typeof cfg.hidden === "object" ? { ...cfg.hidden } : {},
          sizes: cfg.sizes && typeof cfg.sizes === "object" ? { ...cfg.sizes } : {},
        };
      }

      function updateSubscreenTabConfig(tabId, mutator) {
        const store = getSubscreenCustomStore();
        const next = getSubscreenTabConfig(tabId);
        mutator(next);
        store[tabId] = next;
        saveSubscreenCustomStore(store);
      }

      function mountIosCardCorners(cardEl, { onHide, onResize, onCycle, containerEl }) {
        if (!cardEl || typeof document.createElement !== "function") return;
        let minusBtn = cardEl.querySelector?.(":scope > .ios-corner-minus-btn");
        if (!minusBtn) {
          minusBtn = document.createElement("button");
          minusBtn.type = "button";
          minusBtn.className = "ios-corner-minus-btn";
          minusBtn.textContent = "−";
          minusBtn.title = "Ẩn khỏi trang";
          cardEl.appendChild(minusBtn);
        }
        minusBtn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (typeof onHide === "function") onHide();
        };

        let resizeHandle = cardEl.querySelector?.(":scope > .ios-corner-resize-handle");
        if (!resizeHandle) {
          resizeHandle = document.createElement("button");
          resizeHandle.type = "button";
          resizeHandle.className = "ios-corner-resize-handle";
          resizeHandle.setAttribute("data-no-sheet-drag", "true");
          resizeHandle.title = "Kéo để đổi cỡ Vuông / Chữ nhật / Lớn";
          resizeHandle.innerHTML = '<span class="ios-corner-resize-arc"></span>';
          cardEl.appendChild(resizeHandle);
        }

        if (!resizeHandle._cornerDragBound) {
          resizeHandle._cornerDragBound = true;
          resizeHandle.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
          });

          const startResizeSession = (startEvt, mode) => {
            if (resizeHandle._activeSession) return;
            if (startEvt.cancelable) startEvt.preventDefault();
            startEvt.stopPropagation();

            const pt = mode === "touch" && startEvt.touches?.[0] ? startEvt.touches[0] : startEvt;
            const touchId = pt.identifier ?? startEvt.pointerId ?? 0;
            const rect = cardEl.getBoundingClientRect();
            const hostRect = (containerEl || cardEl.parentElement)?.getBoundingClientRect?.() || { width: 370 };
            const hostW = Math.max(260, hostRect.width || 370);
            const sx = pt.clientX ?? rect.right;
            const sy = pt.clientY ?? rect.bottom;
            const isWidgetCard = cardEl.classList.contains("home-subwidget-card");
            const startSize =
              cardEl.classList.contains("size-square") || cardEl.classList.contains("sb-size-square") || cardEl.classList.contains("bento-size-square")
                ? "square"
                : cardEl.classList.contains("size-large") || cardEl.classList.contains("bento-size-large") || cardEl.classList.contains("sb-size-large")
                  ? "large"
                  : cardEl.classList.contains("bento-size-compact") || cardEl.classList.contains("sb-size-compact")
                    ? "compact"
                    : "wide";

            let movedPx = 0;
            let currentTargetSize = startSize;
            let lastSize = startSize;

            const ghost = document.createElement("div");
            ghost.className = "ios-resize-preview-ghost";
            const pill = document.createElement("span");
            pill.className = "ios-resize-size-pill";
            const sizeNames = { square: "1×1 Vuông", wide: "2×1 Chữ nhật", large: "2×2 Lớn", compact: "Gọn" };
            pill.textContent = sizeNames[currentTargetSize] || "2×1 Chữ nhật";
            ghost.appendChild(pill);
            ghost.style.left = `${rect.left}px`;
            ghost.style.top = `${rect.top}px`;
            ghost.style.width = `${rect.width}px`;
            ghost.style.height = `${rect.height}px`;
            document.body?.appendChild?.(ghost);
            resizeHandle._activeSession = mode;

            const computeSnapSize = (dx, dy) => {
              const targetW = Math.max(110, Math.min(hostW, rect.width + dx));
              const targetH = Math.max(72, Math.min(360, rect.height + dy));
              ghost.style.width = `${Math.round(targetW)}px`;
              ghost.style.height = `${Math.round(targetH)}px`;

              if (startSize === "square") {
                if (dx >= 30 && dy >= 34) return "large";
                if (dx >= 28) return "wide";
                if (dy >= 34) return "large";
                return "square";
              }
              if (startSize === "wide") {
                if (dx <= -28 && dy < 32) return "square";
                if (dy >= 30) return "large";
                if (dy <= -30) return isWidgetCard ? "square" : "compact";
                if (targetW < hostW * 0.64) return "square";
                return "wide";
              }
              if (startSize === "large") {
                if (dx <= -32 && dy < 20) return "square";
                if (dy <= -30) return "wide";
                return "large";
              }
              // compact
              if (dx <= -28) return "square";
              if (dy >= 68) return "large";
              if (dy >= 24) return "wide";
              return "compact";
            };

            const readCoords = (evt) => {
              if (mode === "touch") {
                const list = evt.changedTouches || evt.touches || [];
                for (let i = 0; i < list.length; i++) {
                  if (list[i].identifier === touchId) return list[i];
                }
                return list[0] || pt;
              }
              return evt;
            };

            const onMove = (mv) => {
              if (mode === "pointer" && mv.pointerId !== touchId) return;
              if (mv.cancelable) mv.preventDefault();
              const cur = readCoords(mv);
              const dx = (cur.clientX ?? sx) - sx;
              const dy = (cur.clientY ?? sy) - sy;
              movedPx = Math.max(movedPx, Math.hypot(dx, dy));
              if (movedPx >= 6) {
                currentTargetSize = computeSnapSize(dx, dy);
                if (currentTargetSize !== lastSize) {
                  lastSize = currentTargetSize;
                  pill.textContent = sizeNames[currentTargetSize] || currentTargetSize;
                  if (typeof triggerHaptic === "function") triggerHaptic("selection");
                }
              }
            };

            const finish = (up) => {
              if (up && mode === "pointer" && up.pointerId !== undefined && up.pointerId !== touchId) return;
              if (mode === "touch") {
                window.removeEventListener("touchmove", onMove);
                window.removeEventListener("touchend", finish);
                window.removeEventListener("touchcancel", finish);
              } else {
                window.removeEventListener("pointermove", onMove);
                window.removeEventListener("pointerup", finish);
                window.removeEventListener("pointercancel", finish);
              }
              resizeHandle._activeSession = null;
              ghost.remove?.();
              if (movedPx < 8) {
                if (typeof resizeHandle._onCycle === "function") resizeHandle._onCycle();
              } else if (typeof resizeHandle._onResize === "function") {
                resizeHandle._onResize(currentTargetSize);
              }
            };

            if (mode === "touch") {
              window.addEventListener("touchmove", onMove, { passive: false });
              window.addEventListener("touchend", finish);
              window.addEventListener("touchcancel", finish);
            } else {
              try { resizeHandle.setPointerCapture?.(touchId); } catch {}
              window.addEventListener("pointermove", onMove, { passive: false });
              window.addEventListener("pointerup", finish);
              window.addEventListener("pointercancel", finish);
            }
          };

          resizeHandle.addEventListener("touchstart", (e) => startResizeSession(e, "touch"), { passive: false });
          resizeHandle.addEventListener("pointerdown", (e) => {
            if (e.pointerType === "touch") return;
            startResizeSession(e, "pointer");
          });
        }
        resizeHandle._onResize = onResize;
        resizeHandle._onCycle = onCycle;
      }

      function ensureSubscreenEditHuds(tabId) {
        const host = getScreenHostContainer(tabId);
        const blocks = discoverSubscreenBlocks(tabId);
        blocks.forEach(({ el, key }) => {
          mountIosCardCorners(el, {
            containerEl: host,
            onHide: () => window.toggleSubscreenBlockVisibility(tabId, key, false),
            onResize: (sz) => window.setSubscreenBlockSize(tabId, key, sz),
            onCycle: () => window.cycleSubscreenBlockSize(tabId, key),
          });
        });
      }

      function bindLiveCardBodyDrag(containerEl, opts = {}) {
        if (!containerEl || containerEl._liveBodyDragBound) return;
        containerEl._liveBodyDragBound = true;

        const startBodyDragSession = (e, mode) => {
          if (!isOverviewIosEditMode) return;
          if (containerEl._activeBodyDrag) return;
          if (typeof opts.isActive === "function" && !opts.isActive()) return;
          if (mode === "pointer" && (e.isPrimary === false || (e.pointerType === "mouse" && e.button !== 0))) return;
          if (e.target?.closest?.(".ios-corner-minus-btn, .ios-corner-resize-handle, input, textarea, select")) return;
          if (containerEl.id === "overviewBentoDeck" && e.target?.closest?.(".home-subwidget-card")) return;

          const card = e.target?.closest?.(opts.cardSelector);
          if (!card || !containerEl.contains(card) || card.classList.contains("subpage-bar")) return;

          const pt = mode === "touch" && e.touches?.[0] ? e.touches[0] : e;
          const id = pt.identifier ?? e.pointerId ?? 0;
          const sx = pt.clientX || 0;
          const sy = pt.clientY || 0;
          const origRect = card.getBoundingClientRect();
          let dragStarted = false;
          let cancelled = false;
          let floatingClone = null;
          let lastSwapTs = 0;

          const beginDrag = () => {
            if (cancelled || dragStarted) return;
            dragStarted = true;
            containerEl._activeBodyDrag = mode;
            card.classList.add("ios-dragging-card", "ios-drag-slot-placeholder");
            if (typeof document.createElement === "function" && origRect.width > 0) {
              floatingClone = card.cloneNode(true);
              floatingClone.removeAttribute("id");
              floatingClone.querySelectorAll?.("[id]")?.forEach((el) => el.removeAttribute("id"));
              floatingClone.classList.remove("ios-drag-slot-placeholder");
              floatingClone.classList.add("ios-floating-drag-clone");
              floatingClone.style.position = "fixed";
              floatingClone.style.zIndex = "9999";
              floatingClone.style.pointerEvents = "none";
              floatingClone.style.margin = "0";
              floatingClone.style.left = `${origRect.left}px`;
              floatingClone.style.top = `${origRect.top}px`;
              floatingClone.style.width = `${origRect.width}px`;
              floatingClone.style.height = `${origRect.height}px`;
              floatingClone.style.transform = "scale(1.04)";
              document.body?.appendChild?.(floatingClone);
            }
            if (typeof triggerHaptic === "function") triggerHaptic("medium");
          };

          const holdTimer = mode === "touch" ? setTimeout(beginDrag, 105) : null;

          const readCoords = (evt) => {
            if (mode === "touch") {
              const list = evt.changedTouches || evt.touches || [];
              for (let i = 0; i < list.length; i++) {
                if (list[i].identifier === id) return list[i];
              }
              return list[0] || pt;
            }
            return evt;
          };

          const cleanup = () => {
            if (holdTimer) clearTimeout(holdTimer);
            containerEl._activeBodyDrag = null;
            if (mode === "touch") {
              window.removeEventListener("touchmove", onMove);
              window.removeEventListener("touchend", onUp);
              window.removeEventListener("touchcancel", onUp);
            } else {
              window.removeEventListener("pointermove", onMove);
              window.removeEventListener("pointerup", onUp);
              window.removeEventListener("pointercancel", onUp);
            }
            if (floatingClone) floatingClone.remove?.();
            floatingClone = null;
            card.classList.remove("ios-dragging-card", "ios-drag-slot-placeholder");
          };

          const onMove = (mv) => {
            if (mode === "pointer" && mv.pointerId !== id) return;
            const cur = readCoords(mv);
            const dx = (cur.clientX ?? sx) - sx;
            const dy = (cur.clientY ?? sy) - sy;
            const dist = Math.hypot(dx, dy);

            if (!dragStarted) {
              if (mode === "pointer") {
                if (dist >= 6) beginDrag();
                else return;
              } else {
                // Fast vertical scroll before 105ms yields to page scroll; horizontal or held touch grabs card immediately!
                if (Math.abs(dx) >= 8 && Math.abs(dx) >= Math.abs(dy) * 0.7) {
                  beginDrag();
                } else if (Math.abs(dy) > 32 && Math.abs(dy) > Math.abs(dx) * 1.9) {
                  cancelled = true;
                  cleanup();
                  return;
                } else {
                  return;
                }
              }
            }

            if (mv.cancelable) mv.preventDefault();
            if (floatingClone) {
              floatingClone.style.transform = `translate3d(${Math.round(dx)}px, ${Math.round(dy)}px, 0) scale(1.045)`;
            }

            const now = Date.now();
            if (now - lastSwapTs < 85) return;
            const siblings = opts.getCards(containerEl).filter((el) => el !== card && !el.classList.contains("overview-block-hidden"));
            const mx = cur.clientX ?? sx;
            const my = cur.clientY ?? sy;
            for (let i = 0; i < siblings.length; i++) {
              const sib = siblings[i];
              const r = sib.getBoundingClientRect();
              const is2D = Boolean(opts.twoDimensional);
              const hit = is2D
                ? mx >= r.left && mx <= r.right && my >= r.top && my <= r.bottom
                : my >= r.top && my <= r.bottom;
              if (hit) {
                lastSwapTs = now;
                opts.swapCards(containerEl, card, sib, mx, my, r);
                break;
              }
            }
          };

          const onUp = (up) => {
            if (up && mode === "pointer" && up.pointerId !== undefined && up.pointerId !== id) return;
            cleanup();
          };

          if (mode === "touch") {
            window.addEventListener("touchmove", onMove, { passive: false });
            window.addEventListener("touchend", onUp);
            window.addEventListener("touchcancel", onUp);
          } else {
            window.addEventListener("pointermove", onMove, { passive: false });
            window.addEventListener("pointerup", onUp);
            window.addEventListener("pointercancel", onUp);
          }
        };

        containerEl.addEventListener("touchstart", (e) => startBodyDragSession(e, "touch"), { passive: true });
        containerEl.addEventListener("pointerdown", (e) => {
          if (e.pointerType === "touch") return;
          startBodyDragSession(e, "pointer");
        });
      }

      function bindSubscreenLiveDrag(tabId) {
        const host = getScreenHostContainer(tabId);
        if (!host) return;
        bindLiveCardBodyDrag(host, {
          cardSelector: "[data-sb-key]",
          twoDimensional: true,
          isActive: () => State.activeTab === tabId,
          getCards: () =>
            discoverSubscreenBlocks(tabId)
              .map((b) => b.el)
              .sort((a, b) => (Number(a.style.order) || 99) - (Number(b.style.order) || 99)),
          swapCards: (_container, dragEl, targetEl, _mx, my, r) => {
            const sorted = discoverSubscreenBlocks(tabId)
              .map((b) => b.el)
              .filter((el) => !el.classList.contains("overview-block-hidden"))
              .sort((a, b) => (Number(a.style.order) || 99) - (Number(b.style.order) || 99));
            const curIdx = sorted.indexOf(dragEl);
            const tgtIdx = sorted.indexOf(targetEl);
            if (curIdx < 0 || tgtIdx < 0 || curIdx === tgtIdx) return;
            const next = [...sorted];
            next.splice(curIdx, 1);
            next.splice(tgtIdx, 0, dragEl);
            updateSubscreenTabConfig(tabId, (cfg) => { cfg.order = next.map((el) => el.dataset.sbKey); });
            applySubscreenCustomizations(tabId);
            if (typeof triggerHaptic === "function") triggerHaptic("selection");
          },
        });
      }

      function applySubscreenCustomizations(tabId) {
        if (!tabId || tabId === "overview") return;
        const host = getScreenHostContainer(tabId);
        if (!host) return;
        const blocks = discoverSubscreenBlocks(tabId);
        if (blocks.length === 0) return;

        const cfg = getSubscreenTabConfig(tabId);
        const keys = blocks.map((b) => b.key);
        const ordered = [
          ...cfg.order.filter((k) => keys.includes(k)),
          ...keys.filter((k) => !cfg.order.includes(k)),
        ];

        const hasCustomSizeOrOrder =
          cfg.order.length > 0 || Object.values(cfg.sizes).some((v) => v && v !== "wide");

        if (tabId !== "map") {
          host.classList.toggle("fm-grid-host", hasCustomSizeOrOrder || isOverviewIosEditMode);
        }

        blocks.forEach(({ el, key }) => {
          const isHidden = Boolean(cfg.hidden[key]);
          el.classList.toggle("overview-block-hidden", isHidden);
          const idx = ordered.indexOf(key);
          if (idx >= 0) el.style.order = String(idx + 1);
          const sz = cfg.sizes[key] || "wide";
          el.classList.remove("sb-size-square", "sb-size-wide", "sb-size-compact", "sb-size-large");
          el.classList.add(`sb-size-${sz}`);
        });

        if (isOverviewIosEditMode && State.activeTab === tabId) {
          ensureSubscreenEditHuds(tabId);
          bindSubscreenLiveDrag(tabId);
        }
      }

      function applyUniversalScreenCustomizations(tabId) {
        const target = tabId || State.activeTab || "overview";
        if (target === "overview") {
          if (typeof applyOverviewBentoOrder === "function") applyOverviewBentoOrder();
          if (typeof applyOverviewBlockSizes === "function") applyOverviewBlockSizes();
          if (typeof applyOverviewSectionVisibility === "function") applyOverviewSectionVisibility();
        } else {
          applySubscreenCustomizations(target);
        }
      }
      window.applyUniversalScreenCustomizations = applyUniversalScreenCustomizations;

      window.closeIosEditPopover = () => {
        const pop = document.getElementById("iosEditPopoverMenu");
        if (pop) pop.style.display = "none";
      };

      window.toggleIosEditPopover = () => {
        const pop = document.getElementById("iosEditPopoverMenu");
        if (!pop) return;
        const willOpen = pop.style.display === "none" || !pop.style.display;
        pop.style.display = willOpen ? "block" : "none";
        if (willOpen && typeof refreshIcons === "function") refreshIcons(pop);
        if (typeof triggerHaptic === "function") triggerHaptic("light");
      };

      window.setIosScreenEditMode = (enabled, targetTab = null) => {
        isOverviewIosEditMode = Boolean(enabled);
        const tabId = targetTab || (isOverviewIosEditMode ? State.activeTab || "overview" : null);
        if (isOverviewIosEditMode && tabId) activeCustomizeTab = tabId;
        if (!isOverviewIosEditMode) window.closeIosEditPopover();
        document.querySelectorAll(".screen-view").forEach((s) => {
          s.classList.toggle("ios-edit-mode", false);
        });
        if (isOverviewIosEditMode && tabId) {
          document.getElementById(`screen-${tabId}`)?.classList?.toggle?.("ios-edit-mode", true);
        }
        const banner = document.getElementById("overviewIosEditBanner");
        if (banner) banner.style.display = isOverviewIosEditMode ? "flex" : "none";
        if (tabId === "overview") {
          if (isOverviewIosEditMode) {
            ensureBentoEditHuds();
            bindOverviewDeckLiveDrag();
          }
          renderOverviewSubscreenWidgets();
        } else if (tabId) {
          applySubscreenCustomizations(tabId);
        }
        if (typeof triggerHaptic === "function") triggerHaptic(isOverviewIosEditMode ? "medium" : "light");
      };
      window.setOverviewIosEditMode = (enabled) => window.setIosScreenEditMode(enabled, "overview");

      function bindOverviewDeckLiveDrag() {
        const deck = document.getElementById("overviewBentoDeck");
        if (!deck) return;
        bindLiveCardBodyDrag(deck, {
          cardSelector: "[data-bento-key]",
          twoDimensional: true,
          isActive: () => State.activeTab === "overview",
          getCards: () =>
            Array.from(deck.querySelectorAll(":scope > [data-bento-key]"))
              .filter((el) => !el.classList.contains("overview-block-hidden"))
              .sort((a, b) => (Number(a.style.order) || 99) - (Number(b.style.order) || 99)),
          swapCards: (_container, dragEl, targetEl) => {
            const sorted = Array.from(deck.querySelectorAll(":scope > [data-bento-key]"))
              .filter((el) => !el.classList.contains("overview-block-hidden"))
              .sort((a, b) => (Number(a.style.order) || 99) - (Number(b.style.order) || 99));
            const curIdx = sorted.indexOf(dragEl);
            const tgtIdx = sorted.indexOf(targetEl);
            if (curIdx < 0 || tgtIdx < 0 || curIdx === tgtIdx) return;
            const next = [...sorted];
            next.splice(curIdx, 1);
            next.splice(tgtIdx, 0, dragEl);
            const fullOrder = next.map((el) => el.dataset.bentoKey);
            if (typeof normalizeOverviewBentoOrder === "function") {
              const clean = normalizeOverviewBentoOrder(fullOrder);
              try { localStorage.setItem("finmaster_overview_order", JSON.stringify(clean)); } catch {}
              if (typeof applyOverviewBentoOrder === "function") applyOverviewBentoOrder();
              if (typeof triggerHaptic === "function") triggerHaptic("selection");
            }
          },
        });
      }

      function initUniversalLongPressCustomizer() {
        if (_longPressBound || typeof document === "undefined") return;
        const scroller = document.querySelector(".main-scroll-view") || document.getElementById("screen-overview");
        if (!scroller) return;
        _longPressBound = true;

        const HOLD_TOTAL_MS = 2900;
        const RING_SHOW_DELAY_MS = 420;
        const MOVE_TOLERANCE_PX = 11;
        const CIRCUMFERENCE = 94.25;

        let holdTimer = null;
        let holdInterval = null;
        let activePointerId = null;
        let startX = 0;
        let startY = 0;
        let startTs = 0;
        let ringActive = false;

        const hideRing = () => {
          ringActive = false;
          const ring = document.getElementById("overviewHoldRing");
          const circle = document.getElementById("overviewHoldRingCircle");
          if (ring) ring.classList.remove("active");
          if (circle) circle.style.strokeDashoffset = String(CIRCUMFERENCE);
        };

        const cancelHold = () => {
          if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
          if (holdInterval) { clearInterval(holdInterval); holdInterval = null; }
          activePointerId = null;
          hideRing();
        };

        document.addEventListener(
          "click",
          (e) => {
            const pop = document.getElementById("iosEditPopoverMenu");
            if (
              pop &&
              pop.style.display === "block" &&
              !pop.contains(e.target) &&
              !e.target?.closest?.("#iosBannerEditMenuBtn")
            ) {
              pop.style.display = "none";
            }
            if (
              isOverviewIosEditMode &&
              e.target?.closest?.(".screen-view.active") &&
              !e.target?.closest?.(".ios-corner-minus-btn, .ios-corner-resize-handle, #overviewIosEditBanner, #iosEditPopoverMenu")
            ) {
              e.preventDefault();
              e.stopPropagation();
              return;
            }
            if (Date.now() < _suppressOverviewClickUntil && e.target?.closest?.(".screen-view.active")) {
              e.preventDefault();
              e.stopPropagation();
            }
          },
          true,
        );

        const attachTarget = (hostEl) => {
          if (!hostEl || hostEl._lpHostBound) return;
          hostEl._lpHostBound = true;

          hostEl.addEventListener("contextmenu", (e) => {
            if (activePointerId !== null && Date.now() - startTs > 350) {
              if (!e.target?.closest?.("input, textarea, select")) e.preventDefault();
            }
          });

          hostEl.addEventListener(
            "pointerdown",
            (e) => {
              if (isOverviewIosEditMode) return;
              const activeScr = e.target?.closest?.(".screen-view.active") || document.querySelector(".screen-view.active");
              if (!activeScr) return;
              if (e.isPrimary === false || (e.pointerType === "mouse" && e.button !== 0)) return;
              if (document.querySelector(".modal-overlay.active, .wizard-overlay.active, .app-sidebar-overlay.active")) return;
              if (
                e.target?.closest?.(
                  "input, textarea, select, [contenteditable], #overviewMiniMap, .overview-chart-wrap canvas, #overviewIosEditBanner, #iosEditPopoverMenu, .ios-corner-minus-btn, .ios-corner-resize-handle, #openOverviewCustomizeBtn, .leaflet-control-container",
                )
              ) {
                return;
              }

              cancelHold();
              activePointerId = e.pointerId;
              startX = e.clientX || 180;
              startY = e.clientY || 280;
              startTs = Date.now();
              const curTab = activeScr.id.replace("screen-", "") || State.activeTab || "overview";

              holdInterval = setInterval(() => {
                const elapsed = Date.now() - startTs;
                if (elapsed < RING_SHOW_DELAY_MS) return;
                const ring = document.getElementById("overviewHoldRing");
                const circle = document.getElementById("overviewHoldRingCircle");
                const ringTxt = document.getElementById("overviewHoldRingText");
                if (ringTxt) ringTxt.textContent = `Giữ im ~3s · Sửa ${SCREEN_LABELS_MAP[curTab] || "trang"}`;
                if (ring && !ringActive) {
                  ringActive = true;
                  const vw = typeof window !== "undefined" ? window.innerWidth || 390 : 390;
                  ring.style.left = `${Math.max(118, Math.min(vw - 118, startX))}px`;
                  ring.style.top = `${Math.max(92, startY - 26)}px`;
                  ring.classList.add("active");
                }
                if (circle) {
                  const ratio = Math.min(1, (elapsed - RING_SHOW_DELAY_MS) / (HOLD_TOTAL_MS - RING_SHOW_DELAY_MS));
                  circle.style.strokeDashoffset = (CIRCUMFERENCE * (1 - ratio)).toFixed(2);
                }
              }, 45);

              holdTimer = setTimeout(() => {
                cancelHold();
                _suppressOverviewClickUntil = Date.now() + 500;
                if (typeof triggerHaptic === "function") triggerHaptic("heavy");
                window.setIosScreenEditMode(true, curTab);
              }, HOLD_TOTAL_MS);
            },
            { passive: true },
          );

          hostEl.addEventListener(
            "pointermove",
            (e) => {
              if (activePointerId === null || e.pointerId !== activePointerId) return;
              const dx = (e.clientX || 0) - startX;
              const dy = (e.clientY || 0) - startY;
              if (Math.hypot(dx, dy) > MOVE_TOLERANCE_PX) cancelHold();
            },
            { passive: true },
          );

          hostEl.addEventListener("pointerup", cancelHold, { passive: true });
          hostEl.addEventListener("pointercancel", cancelHold, { passive: true });
          hostEl.addEventListener("scroll", cancelHold, { passive: true });
        };

        attachTarget(scroller);
        const mapScr = document.getElementById("screen-map");
        if (mapScr && mapScr !== scroller) attachTarget(mapScr);
      }
      window.initUniversalLongPressCustomizer = initUniversalLongPressCustomizer;
      window.initOverviewLongPressCustomizer = initUniversalLongPressCustomizer;

      window.toggleSubscreenBlockVisibility = (tabId, key, checked) => {
        updateSubscreenTabConfig(tabId, (cfg) => {
          cfg.hidden[key] = !checked;
        });
        applySubscreenCustomizations(tabId);
        if (document.getElementById("overviewCustomizeModal")?.classList.contains("active")) {
          renderScreenCustomizeModalBody(tabId);
        }
        if (typeof triggerHaptic === "function") triggerHaptic("selection");
      };

      window.setSubscreenBlockSize = (tabId, key, size) => {
        updateSubscreenTabConfig(tabId, (cfg) => {
          cfg.sizes[key] = size;
        });
        applySubscreenCustomizations(tabId);
        if (document.getElementById("overviewCustomizeModal")?.classList.contains("active")) {
          renderScreenCustomizeModalBody(tabId);
        }
        if (typeof triggerHaptic === "function") triggerHaptic("selection");
      };

      window.cycleSubscreenBlockSize = (tabId, key) => {
        const cfg = getSubscreenTabConfig(tabId);
        const cycle = ["wide", "square", "compact", "large"];
        const cur = cfg.sizes[key] || "wide";
        const next = cycle[(cycle.indexOf(cur) + 1) % cycle.length];
        window.setSubscreenBlockSize(tabId, key, next);
      };

      window.autoArrangeActiveScreenLayout = (mode = "smart") => {
        const tabId = activeCustomizeTab || State.activeTab || "overview";
        if (tabId === "overview") {
          window.autoArrangeOverviewLayout(mode);
          return;
        }
        const blocks = discoverSubscreenBlocks(tabId);
        updateSubscreenTabConfig(tabId, (cfg) => {
          const visible = blocks.filter((b) => !cfg.hidden[b.key]);
          if (mode === "minimal") {
            blocks.forEach((b, i) => {
              cfg.hidden[b.key] = i > 2;
              cfg.sizes[b.key] = i > 0 ? "compact" : "wide";
            });
          } else {
            visible.forEach((b, i) => {
              cfg.sizes[b.key] = mode === "iphone-mix" && i >= 1 && i <= 2 ? "square" : "wide";
            });
          }
        });
        applySubscreenCustomizations(tabId);
        renderScreenCustomizeModalBody(tabId);
        if (typeof triggerHaptic === "function") triggerHaptic("medium");
        showToast(`Đã tự sắp xếp trang ${SCREEN_LABELS_MAP[tabId] || ""}!`, "success");
      };

      window.resetActiveScreenCustomization = () => {
        const tabId = activeCustomizeTab || State.activeTab || "overview";
        if (tabId === "overview") {
          window.resetOverviewCustomization();
          return;
        }
        const store = getSubscreenCustomStore();
        delete store[tabId];
        saveSubscreenCustomStore(store);
        window.setIosScreenEditMode(false, tabId);
        applySubscreenCustomizations(tabId);
        renderScreenCustomizeModalBody(tabId);
        showToast(`Đã khôi phục bố cục ${SCREEN_LABELS_MAP[tabId] || "trang"} mặc định!`, "success");
      };

      function normalizeOverviewWidgetOrder(rawOrder) {
        const list = Array.isArray(rawOrder)
          ? rawOrder.filter((k) => DEFAULT_OVERVIEW_WIDGET_ORDER.includes(k))
          : [];
        DEFAULT_OVERVIEW_WIDGET_ORDER.forEach((k) => {
          if (!list.includes(k)) list.push(k);
        });
        return list;
      }

      function getOverviewWidgetOrder() {
        let saved = null;
        if (Array.isArray(State.settings?.overview_widget_order)) {
          saved = State.settings.overview_widget_order;
        } else {
          try {
            const raw = localStorage.getItem("finmaster_overview_widget_order");
            if (raw) saved = JSON.parse(raw);
          } catch {}
        }
        return normalizeOverviewWidgetOrder(saved);
      }
      window.getOverviewWidgetOrder = getOverviewWidgetOrder;

      function saveOverviewWidgetOrder(nextOrder) {
        const clean = normalizeOverviewWidgetOrder(nextOrder);
        if (!State.settings) State.settings = {};
        State.settings.overview_widget_order = clean;
        try {
          localStorage.setItem("finmaster_overview_widget_order", JSON.stringify(clean));
        } catch {}
        if (typeof DB !== "undefined" && typeof DB.put === "function") {
          DB.put("settings", { key: "overview_widget_order", value: clean }).catch(() => {});
        }
      }

      function getOverviewSizesMap() {
        let saved = {};
        if (State.settings?.overview_sizes && typeof State.settings.overview_sizes === "object") {
          saved = State.settings.overview_sizes;
        } else {
          try {
            const raw = localStorage.getItem("finmaster_overview_sizes");
            if (raw) {
              const parsed = JSON.parse(raw);
              if (parsed && typeof parsed === "object") saved = parsed;
            }
          } catch {}
        }
        return { ...DEFAULT_OVERVIEW_SIZES, ...saved };
      }
      window.getOverviewSizesMap = getOverviewSizesMap;

      function saveOverviewSizesMap(nextMap) {
        const clean = { ...DEFAULT_OVERVIEW_SIZES, ...(nextMap || {}) };
        if (!State.settings) State.settings = {};
        State.settings.overview_sizes = clean;
        try {
          localStorage.setItem("finmaster_overview_sizes", JSON.stringify(clean));
        } catch {}
        if (typeof DB !== "undefined" && typeof DB.put === "function") {
          DB.put("settings", { key: "overview_sizes", value: clean }).catch(() => {});
        }
      }

      const CORE_BLOCK_TITLES = {
        "bento-top": "Số dư & Ngân sách",
        "bento-chart": "Biểu đồ dòng tiền",
        "bento-smart": "Ghi nhanh AI",
        "bento-upcoming": "Hóa đơn & Hạn",
        "bento-mid": "Sức khỏe & Radar",
        "bento-recent": "Giao dịch gần đây",
      };

      const SIZE_LABELS = {
        square: "Vuông 1×1",
        compact: "Gọn",
        wide: "Chữ nhật 2×1",
        large: "Lớn",
      };

      function ensureBentoEditHuds() {
        const deck = document.getElementById("overviewBentoDeck");
        if (!deck) return;
        Object.keys(CORE_BLOCK_TITLES).forEach((key) => {
          const el = deck.querySelector?.(`[data-bento-key="${key}"]`);
          if (!el) return;
          mountIosCardCorners(el, {
            containerEl: deck,
            onHide: () => window.toggleOverviewSectionVisibility(key, false),
            onResize: (sz) => window.setOverviewItemSize(key, sz),
            onCycle: () => window.cycleOverviewItemSize(key),
          });
        });
      }

      function applyOverviewBlockSizes() {
        const deck = document.getElementById("overviewBentoDeck");
        if (!deck) return;
        const sizes = getOverviewSizesMap();
        Object.keys(CORE_BLOCK_TITLES).forEach((key) => {
          const el = deck.querySelector?.(`[data-bento-key="${key}"]`);
          if (!el) return;
          const sz = sizes[key] || "wide";
          el.classList?.remove?.("bento-size-square", "bento-size-compact", "bento-size-wide", "bento-size-large");
          el.classList?.add?.(`bento-size-${sz}`);
        });
        ensureBentoEditHuds();
      }
      window.applyOverviewBlockSizes = applyOverviewBlockSizes;

      window.setOverviewItemSize = (key, size) => {
        const sizes = getOverviewSizesMap();
        sizes[key] = size;
        saveOverviewSizesMap(sizes);
        applyOverviewBlockSizes();
        if (key === "bento-recent") renderOverviewRecentList();
        renderOverviewSubscreenWidgets();
        renderScreenCustomizeModalBody("overview");
        if (typeof triggerHaptic === "function") triggerHaptic("selection");
      };

      window.cycleOverviewItemSize = (key) => {
        const sizes = getOverviewSizesMap();
        const isWidget = key.startsWith("widget-");
        const cycle = isWidget ? ["square", "wide", "large"] : ["square", "wide", "large", "compact"];
        const cur = sizes[key] || (isWidget ? "square" : "wide");
        const next = cycle[(cycle.indexOf(cur) + 1) % cycle.length];
        window.setOverviewItemSize(key, next);
      };

      function attachPointerSortableList(containerEl, opts = {}) {
        if (!containerEl || containerEl._sortableBound) return;
        containerEl._sortableBound = true;

        const handleSel = opts.handleSelector || ".drag-grip-handle";
        const rowSel = opts.rowSelector || ".overview-drag-item";

        containerEl.addEventListener("pointerdown", (e) => {
          const handle = e.target?.closest?.(handleSel);
          if (!handle || !containerEl.contains(handle)) return;
          const row = handle.closest?.(rowSel);
          if (!row) return;
          e.preventDefault();
          e.stopPropagation();

          const pointerId = e.pointerId;
          row.classList.add("is-dragging", "ios-dragging-card");
          if (typeof triggerHaptic === "function") triggerHaptic("medium");
          try { handle.setPointerCapture?.(pointerId); } catch {}

          const onMove = (mv) => {
            if (mv.pointerId !== pointerId) return;
            const siblings = Array.from(containerEl.querySelectorAll(rowSel)).filter(
              (el) => el !== row && !el.classList.contains("overview-block-hidden"),
            );
            const y = mv.clientY;
            const x = mv.clientX;
            for (const sib of siblings) {
              const r = sib.getBoundingClientRect();
              const is2D = Boolean(opts.twoDimensional);
              const hit = is2D
                ? x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
                : y >= r.top && y <= r.bottom;
              if (hit) {
                const before = is2D
                  ? (y < r.top + r.height * 0.5 || x < r.left + r.width * 0.5)
                  : y < r.top + r.height * 0.5;
                if (before) {
                  if (sib.previousElementSibling !== row) {
                    containerEl.insertBefore(row, sib);
                    if (typeof triggerHaptic === "function") triggerHaptic("selection");
                  }
                } else if (sib.nextElementSibling !== row) {
                  containerEl.insertBefore(row, sib.nextElementSibling);
                  if (typeof triggerHaptic === "function") triggerHaptic("selection");
                }
                break;
              }
            }
          };

          const finish = (up) => {
            if (up && up.pointerId !== undefined && up.pointerId !== pointerId) return;
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", finish);
            window.removeEventListener("pointercancel", finish);
            row.classList.remove("is-dragging", "ios-dragging-card");
            const orderedKeys = Array.from(containerEl.querySelectorAll(rowSel))
              .map((el) => opts.getKey(el))
              .filter(Boolean);
            if (orderedKeys.length && typeof opts.onReorder === "function") {
              opts.onReorder(orderedKeys);
            }
          };

          window.addEventListener("pointermove", onMove, { passive: true });
          window.addEventListener("pointerup", finish);
          window.addEventListener("pointercancel", finish);
        });
      }

      // (Unified live edit handlers already mounted via bindOverviewDeckLiveDrag & initUniversalLongPressCustomizer above)

      window.autoArrangeOverviewLayout = (mode = "smart") => {
        const vis = getOverviewVisibilityMap();
        const sizes = getOverviewSizesMap();
        let wOrder = getOverviewWidgetOrder();

        if (mode === "minimal") {
          ["bento-top", "bento-smart", "bento-recent"].forEach((k) => { vis[k] = true; });
          ["bento-chart", "bento-upcoming", "bento-mid"].forEach((k) => { vis[k] = false; });
          OVERVIEW_HOME_ITEMS.filter((i) => i.group === "widget").forEach((w) => { vis[w.key] = false; });
          vis["widget-installments"] = true;
          vis["widget-cashflow30"] = true;
          sizes["widget-installments"] = "square";
          sizes["widget-cashflow30"] = "square";
          sizes["bento-recent"] = "compact";
          saveOverviewVisibilityMap(vis);
          saveOverviewSizesMap(sizes);
          if (typeof localStorage !== "undefined") {
            localStorage.setItem("finmaster_overview_order", JSON.stringify([
              "bento-top", "bento-smart", "bento-widgets", "bento-recent", "bento-upcoming", "bento-chart", "bento-mid",
            ]));
          }
        } else if (mode === "iphone-mix") {
          const activeWidgets = wOrder.filter((k) => Boolean(vis[k]));
          activeWidgets.forEach((k, idx) => {
            sizes[k] = idx < 2 ? "square" : idx === 2 ? "wide" : activeWidgets.length - idx === 1 ? "wide" : "square";
          });
          saveOverviewSizesMap(sizes);
          if (typeof localStorage !== "undefined") {
            localStorage.setItem("finmaster_overview_order", JSON.stringify([
              "bento-top", "bento-smart", "bento-widgets", "bento-upcoming", "bento-chart", "bento-mid", "bento-recent",
            ]));
          }
        } else {
          // Smart Auto-Pack: urgent widgets first + fill odd half-rows as wide
          const enabled = wOrder.filter((k) => Boolean(vis[k]));
          const disabled = wOrder.filter((k) => !vis[k]);
          const scored = enabled.map((k) => {
            const snap = getSubscreenWidgetSnapshot(k);
            const score = snap.badgeTone === "danger" ? 3 : snap.badgeTone === "warn" ? 2 : 1;
            return { k, score };
          });
          scored.sort((a, b) => b.score - a.score);
          wOrder = [...scored.map((x) => x.k), ...disabled];
          saveOverviewWidgetOrder(wOrder);

          // Pack 2-col grid cleanly: count trailing square span so zero orphan half-width card remains
          const activeList = scored.map((x) => x.k);
          let squareRun = 0;
          activeList.forEach((k) => {
            const sz = sizes[k] || "square";
            if (sz === "square") squareRun++;
            else {
              if (squareRun % 2 === 1) {
                const prevKey = activeList[activeList.indexOf(k) - 1];
                if (prevKey) sizes[prevKey] = "wide";
              }
              squareRun = 0;
            }
          });
          if (squareRun % 2 === 1 && activeList.length > 0) {
            sizes[activeList[activeList.length - 1]] = "wide";
          }
          saveOverviewSizesMap(sizes);
        }

        if (typeof applyOverviewBentoOrder === "function") applyOverviewBentoOrder();
        applyOverviewBlockSizes();
        renderOverviewRecentList();
        renderOverviewSubscreenWidgets();
        applyOverviewSectionVisibility();
        renderOverviewCustomizeModalBody();
        if (typeof triggerHaptic === "function") triggerHaptic("medium");
        showToast("Đã tự động sắp xếp bố cục gọn chuẩn iPhone!", "success");
      };

      function renderOverviewSubscreenWidgets() {
        const zone = document.getElementById("overviewSubscreenWidgetsZone");
        if (!zone) return;
        const map = getOverviewVisibilityMap();
        const sizes = getOverviewSizesMap();
        const widgetOrder = getOverviewWidgetOrder();
        const palEnabled = typeof getPixelPalConfig !== "function" || Boolean(getPixelPalConfig().enabled);
        const enabledWidgets = widgetOrder
          .map((k) => OVERVIEW_HOME_ITEMS.find((i) => i.key === k))
          .filter((i) => i && i.group === "widget" && Boolean(map[i.key]) && (i.key !== "widget-pet" || palEnabled));

        if (enabledWidgets.length === 0) {
          zone.innerHTML = "";
          zone.classList.add("overview-block-hidden");
          return;
        }

        zone.classList.remove("overview-block-hidden");
        const cardsHtml = enabledWidgets
          .map((w) => {
            const sz = sizes[w.key] || "square";
            if (w.key === "widget-pet") {
              const petClick = `if (!document.getElementById('screen-overview')?.classList.contains('ios-edit-mode')) petThePixelPal(this)`;
              return `
                <div class="editorial-card home-subwidget-card size-${sz} pet-widget-card" role="button" tabindex="0" data-widget-key="widget-pet" onclick="${petClick}">
                  <div class="pwc-dynamic-body"></div>
                </div>
              `;
            }
            const snap = getSubscreenWidgetSnapshot(w.key);
            const szText = sz === "square" ? "Vuông 1×1" : sz === "large" ? "Lớn" : "Chữ nhật 2×1";
            const escapedTitle = w.title.replace(/'/g, "");
            const extraHtml =
              sz === "large" && Array.isArray(snap.extraRows) && snap.extraRows.length > 0
                ? `<div class="hsw-extra-rows">${snap.extraRows
                    .map(
                      (r) =>
                        `<div class="hsw-extra-row"><span class="hsw-extra-lbl">${r.label}</span><span class="hsw-extra-val privacy-sensitive tone-${r.tone || "neutral"}">${r.value}</span></div>`,
                    )
                    .join("")}</div>`
                : "";
            const navAction = `if (!document.getElementById('screen-overview')?.classList.contains('ios-edit-mode')) switchActiveScreen('${w.targetScreen}')`;
            return `
              <div class="editorial-card home-subwidget-card size-${sz}" role="button" tabindex="0" data-widget-key="${w.key}" onclick="${navAction}">
                <div class="hsw-head">
                  <div class="hsw-title-wrap">
                    <span class="hsw-icon"><i data-lucide="${w.icon}" style="width:14px;height:14px"></i></span>
                    <span class="hsw-title">${escapedTitle}</span>
                  </div>
                  <span class="hsw-badge tone-${snap.badgeTone}">${snap.badge}</span>
                </div>
                <div class="hsw-value privacy-sensitive">${snap.mainVal}</div>
                <div class="hsw-sub">${snap.subText}</div>
                ${extraHtml}
                <div class="hsw-bar"><div class="hsw-bar-fill tone-${snap.badgeTone}" style="width:${snap.pct}%"></div></div>
              </div>
            `;
          })
          .join("");

        zone.innerHTML = `
          <div class="section-header" style="margin-top:2px;">
            <div class="section-title">
              <i data-lucide="layout-grid" style="width:14px;height:14px;color:var(--primary)"></i>
              <span>Bảng điều khiển chuyên sâu</span>
            </div>
            <span class="section-link" onclick="openOverviewCustomizeModal()">
              Tùy chỉnh
              <i data-lucide="sliders-horizontal" style="width:12px;height:12px"></i>
            </span>
          </div>
          <div class="overview-widgets-grid" id="overviewWidgetsSortableGrid">${cardsHtml}</div>
        `;
        const gridEl = document.getElementById("overviewWidgetsSortableGrid");
        if (gridEl && isOverviewIosEditMode) {
          Array.from(gridEl.querySelectorAll(".home-subwidget-card")).forEach((cardEl) => {
            const wKey = cardEl.dataset.widgetKey;
            if (!wKey) return;
            mountIosCardCorners(cardEl, {
              containerEl: gridEl,
              onHide: () => window.toggleOverviewSectionVisibility(wKey, false),
              onResize: (sz) => window.setOverviewItemSize(wKey, sz),
              onCycle: () => window.cycleOverviewItemSize(wKey),
            });
          });
          bindLiveCardBodyDrag(gridEl, {
            cardSelector: ".home-subwidget-card",
            twoDimensional: true,
            isActive: () => State.activeTab === "overview",
            getCards: () => Array.from(gridEl.querySelectorAll(".home-subwidget-card")),
            swapCards: (_container, dragEl, targetEl) => {
              const cards = Array.from(gridEl.querySelectorAll(".home-subwidget-card"));
              const curIdx = cards.indexOf(dragEl);
              const tgtIdx = cards.indexOf(targetEl);
              if (curIdx < 0 || tgtIdx < 0 || curIdx === tgtIdx) return;
              if (curIdx < tgtIdx) gridEl.insertBefore(dragEl, targetEl.nextElementSibling);
              else gridEl.insertBefore(dragEl, targetEl);
              const visibleKeys = Array.from(gridEl.querySelectorAll(".home-subwidget-card")).map((el) => el.dataset.widgetKey).filter(Boolean);
              const all = getOverviewWidgetOrder();
              const rest = all.filter((k) => !visibleKeys.includes(k));
              saveOverviewWidgetOrder([...visibleKeys, ...rest]);
              if (typeof triggerHaptic === "function") triggerHaptic("selection");
            },
          });
        }
        if (typeof refreshIcons === "function") refreshIcons(zone);
        else if (typeof lucide !== "undefined") lucide.createIcons();
        if (typeof refreshAllPixelPals === "function") refreshAllPixelPals();
      }
      window.renderOverviewSubscreenWidgets = renderOverviewSubscreenWidgets;

      function renderScreenCustomizeModalBody(tabId) {
        const body = document.getElementById("overviewCustomizeModalBody");
        if (!body) return;
        const targetTab = tabId || activeCustomizeTab || State.activeTab || "overview";
        activeCustomizeTab = targetTab;

        const titleEl = document.getElementById("overviewCustomizeModalTitle");
        if (titleEl) {
          titleEl.textContent = `Tùy chỉnh · ${SCREEN_LABELS_MAP[targetTab] || "Trang"}`;
        }

        if (targetTab !== "overview") {
          const blocks = discoverSubscreenBlocks(targetTab);
          const cfg = getSubscreenTabConfig(targetTab);
          const curKeys = blocks.map((b) => b.key);
          const orderedKeys = [
            ...cfg.order.filter((k) => curKeys.includes(k)),
            ...curKeys.filter((k) => !cfg.order.includes(k)),
          ];

          const rowsHtml = orderedKeys
            .map((key) => {
              const meta = blocks.find((b) => b.key === key);
              if (!meta) return "";
              const isChecked = !cfg.hidden[key];
              const curSz = cfg.sizes[key] || "wide";
              return `
                <div class="ios-sheet-row ${isChecked ? "" : "is-dimmed"}" data-sort-sb="${key}">
                  <div class="ios-sheet-row-left">
                    <div class="drag-grip-handle" data-no-sheet-drag="true" title="Kéo lên xuống">
                      <i data-lucide="grip-vertical" style="width:14px;height:14px"></i>
                    </div>
                    <div class="ios-sheet-icon">
                      <i data-lucide="${meta.icon}" style="width:14px;height:14px"></i>
                    </div>
                    <span class="ios-sheet-name">${meta.title}</span>
                  </div>
                  <div class="ios-sheet-row-right">
                    ${
                      isChecked && targetTab !== "map"
                        ? `<div class="ios-size-seg">
                            <button type="button" class="ios-size-seg-btn ${curSz === "square" ? "active" : ""}" onclick="setSubscreenBlockSize('${targetTab}', '${key}', 'square')">1×1</button>
                            <button type="button" class="ios-size-seg-btn ${curSz === "wide" ? "active" : ""}" onclick="setSubscreenBlockSize('${targetTab}', '${key}', 'wide')">2×1</button>
                            <button type="button" class="ios-size-seg-btn ${curSz === "compact" ? "active" : ""}" onclick="setSubscreenBlockSize('${targetTab}', '${key}', 'compact')">Gọn</button>
                          </div>`
                        : ""
                    }
                    <label class="switch switch-ios" aria-label="Bật tắt ${meta.title}">
                      <input type="checkbox" ${isChecked ? "checked" : ""} onchange="toggleSubscreenBlockVisibility('${targetTab}', '${key}', this.checked)" />
                      <span class="slider"></span>
                    </label>
                  </div>
                </div>
              `;
            })
            .join("");

          body.innerHTML = `
            <div class="ios-quick-toolbar">
              <button type="button" class="ios-quick-pill-btn" onclick="autoArrangeActiveScreenLayout('smart')">
                <i data-lucide="wand-sparkles" style="width:13px;height:13px"></i>
                <span>Tự xếp gọn</span>
              </button>
              <button type="button" class="ios-quick-pill-btn" onclick="autoArrangeActiveScreenLayout('iphone-mix')">
                <i data-lucide="layout-grid" style="width:13px;height:13px"></i>
                <span>Vuông + Rộng</span>
              </button>
              <button type="button" class="ios-quick-pill-btn accent" onclick="closeModalSmooth('overviewCustomizeModal'); setIosScreenEditMode(true, '${targetTab}');">
                <i data-lucide="move" style="width:13px;height:13px"></i>
                <span>Rung &amp; Kéo</span>
              </button>
            </div>

            <div class="ios-sheet-section-hdr">Thành phần trên trang · Kéo ⋮⋮ đổi vị trí</div>
            <div class="ios-sheet-group" id="subscreenSortList" data-no-sheet-drag="true">
              ${rowsHtml || `<div style="padding:14px;text-align:center;font-size:0.75rem;color:var(--text-muted);">Trang này không có khối để ẩn</div>`}
            </div>

            <button type="button" class="btn-cta-primary" style="width:100%;height:40px;border-radius:12px;font-size:0.82rem;" onclick="closeModalSmooth('overviewCustomizeModal')">
              Xong
            </button>
          `;

          const sList = document.getElementById("subscreenSortList");
          if (sList) {
            attachPointerSortableList(sList, {
              rowSelector: "[data-sort-sb]",
              handleSelector: ".drag-grip-handle",
              getKey: (el) => el.dataset.sortSb,
              onReorder: (keys) => {
                updateSubscreenTabConfig(targetTab, (cfg) => { cfg.order = keys; });
                applySubscreenCustomizations(targetTab);
              },
            });
          }

          if (typeof refreshIcons === "function") refreshIcons(body);
          else if (typeof lucide !== "undefined") lucide.createIcons();
          return;
        }

        // === OVERVIEW: COMPACT SLEEK IOS INSET GROUPED SHEET ===
        const map = getOverviewVisibilityMap();
        const sizes = getOverviewSizesMap();
        const widgetOrder = getOverviewWidgetOrder();
        const order = typeof normalizeOverviewBentoOrder === "function"
          ? normalizeOverviewBentoOrder(JSON.parse(localStorage.getItem("finmaster_overview_order") || "[]"))
          : [];

        const widgetRowsHtml = widgetOrder
          .map((key) => {
            const item = OVERVIEW_HOME_ITEMS.find((i) => i.key === key);
            if (!item) return "";
            const isChecked = map[item.key] !== false;
            const curSz = sizes[item.key] || "square";
            return `
              <div class="ios-sheet-row ${isChecked ? "" : "is-dimmed"}" data-sort-widget="${item.key}">
                <div class="ios-sheet-row-left">
                  <div class="drag-grip-handle" data-no-sheet-drag="true" title="Kéo lên xuống">
                    <i data-lucide="grip-vertical" style="width:14px;height:14px"></i>
                  </div>
                  <div class="ios-sheet-icon">
                    <i data-lucide="${item.icon}" style="width:14px;height:14px"></i>
                  </div>
                  <span class="ios-sheet-name">${item.title}</span>
                </div>
                <div class="ios-sheet-row-right">
                  ${
                    isChecked
                      ? `<div class="ios-size-seg">
                          <button type="button" class="ios-size-seg-btn ${curSz === "square" ? "active" : ""}" onclick="setOverviewItemSize('${item.key}', 'square')">1×1</button>
                          <button type="button" class="ios-size-seg-btn ${curSz === "wide" ? "active" : ""}" onclick="setOverviewItemSize('${item.key}', 'wide')">2×1</button>
                          <button type="button" class="ios-size-seg-btn ${curSz === "large" ? "active" : ""}" onclick="setOverviewItemSize('${item.key}', 'large')">Lớn</button>
                        </div>`
                      : ""
                  }
                  <label class="switch switch-ios" aria-label="Bật tắt ${item.title}">
                    <input type="checkbox" ${isChecked ? "checked" : ""} onchange="toggleOverviewSectionVisibility('${item.key}', this.checked)" />
                    <span class="slider"></span>
                  </label>
                </div>
              </div>
            `;
          })
          .join("");

        const bentoMeta = {
          "bento-top": { title: "Số dư & Ngân sách", icon: "wallet", opts: [["square", "1×1"], ["wide", "2×1"]] },
          "bento-chart": { title: "Biểu đồ dòng tiền", icon: "bar-chart-3", opts: [["square", "1×1"], ["wide", "2×1"]] },
          "bento-smart": { title: "Trợ lý Chatbot AI", icon: "bot", opts: [["compact", "Gọn"], ["wide", "2×1"]] },
          "bento-upcoming": { title: "Hóa đơn & Hạn", icon: "bell-ring", opts: null },
          "bento-mid": { title: "Sức khỏe & Radar", icon: "activity", opts: [["square", "1×1"], ["wide", "2×1"], ["large", "Lớn"]] },
          "bento-widgets": { title: "Nhóm Widget", icon: "layout-grid", opts: null },
          "bento-recent": { title: "Giao dịch gần đây", icon: "clock", opts: [["compact", "3"], ["wide", "5"], ["large", "8"]] },
        };

        const bentoRowsHtml = order
          .map((key) => {
            const meta = bentoMeta[key] || { title: key, icon: "layers", opts: null };
            const isCore = key !== "bento-widgets";
            const isChecked = isCore ? map[key] !== false : true;
            const curSz = sizes[key] || "wide";
            return `
              <div class="ios-sheet-row ${isChecked ? "" : "is-dimmed"}" data-sort-bento="${key}">
                <div class="ios-sheet-row-left">
                  <div class="drag-grip-handle" data-no-sheet-drag="true" title="Kéo lên xuống">
                    <i data-lucide="grip-vertical" style="width:14px;height:14px"></i>
                  </div>
                  <div class="ios-sheet-icon">
                    <i data-lucide="${meta.icon}" style="width:14px;height:14px"></i>
                  </div>
                  <span class="ios-sheet-name">${meta.title}</span>
                </div>
                <div class="ios-sheet-row-right">
                  ${
                    meta.opts && isChecked
                      ? `<div class="ios-size-seg">
                          ${meta.opts
                            .map(
                              ([val, lbl]) =>
                                `<button type="button" class="ios-size-seg-btn ${curSz === val ? "active" : ""}" onclick="setOverviewItemSize('${key}', '${val}')">${lbl}</button>`,
                            )
                            .join("")}
                        </div>`
                      : ""
                  }
                  ${
                    isCore
                      ? `<label class="switch switch-ios" aria-label="Bật tắt ${meta.title}">
                          <input type="checkbox" ${isChecked ? "checked" : ""} onchange="toggleOverviewSectionVisibility('${key}', this.checked)" />
                          <span class="slider"></span>
                        </label>`
                      : `<span class="ios-hdr-reset-btn" style="font-size:0.6rem;padding:2px 7px;height:auto;">Nhóm</span>`
                  }
                </div>
              </div>
            `;
          })
          .join("");

        body.innerHTML = `
          <div class="ios-quick-toolbar">
            <button type="button" class="ios-quick-pill-btn" onclick="autoArrangeOverviewLayout('smart')">
              <i data-lucide="wand-sparkles" style="width:13px;height:13px"></i>
              <span>Tự xếp gọn</span>
            </button>
            <button type="button" class="ios-quick-pill-btn" onclick="autoArrangeOverviewLayout('iphone-mix')">
              <i data-lucide="layout-dashboard" style="width:13px;height:13px"></i>
              <span>Kiểu iPhone</span>
            </button>
            <button type="button" class="ios-quick-pill-btn accent" onclick="closeModalSmooth('overviewCustomizeModal'); setIosScreenEditMode(true, 'overview');">
              <i data-lucide="move" style="width:13px;height:13px"></i>
              <span>Rung &amp; Kéo</span>
            </button>
          </div>

          <div class="ios-sheet-section-hdr">Widget chuyên sâu · Kéo ⋮⋮ &amp; Cỡ (Vuông 1×1 / Rộng 2×1)</div>
          <div class="ios-sheet-group" id="overviewWidgetDragList" data-no-sheet-drag="true">${widgetRowsHtml}</div>

          <div class="ios-sheet-section-hdr">Khối Trang chủ · Kéo ⋮⋮ đổi vị trí</div>
          <div class="ios-sheet-group" id="overviewOrderDragList" data-no-sheet-drag="true">${bentoRowsHtml}</div>

          <button type="button" class="btn-cta-primary" style="width:100%;height:40px;border-radius:12px;font-size:0.82rem;" onclick="closeModalSmooth('overviewCustomizeModal')">
            Xong
          </button>
        `;

        const wList = document.getElementById("overviewWidgetDragList");
        if (wList) {
          attachPointerSortableList(wList, {
            rowSelector: "[data-sort-widget]",
            handleSelector: ".drag-grip-handle",
            getKey: (el) => el.dataset.sortWidget,
            onReorder: (keys) => {
              saveOverviewWidgetOrder(keys);
              renderOverviewSubscreenWidgets();
            },
          });
        }

        const bList = document.getElementById("overviewOrderDragList");
        if (bList) {
          attachPointerSortableList(bList, {
            rowSelector: "[data-sort-bento]",
            handleSelector: ".drag-grip-handle",
            getKey: (el) => el.dataset.sortBento,
            onReorder: (keys) => {
              if (typeof normalizeOverviewBentoOrder === "function") {
                const clean = normalizeOverviewBentoOrder(keys);
                try { localStorage.setItem("finmaster_overview_order", JSON.stringify(clean)); } catch {}
                if (typeof applyOverviewBentoOrder === "function") applyOverviewBentoOrder();
              }
            },
          });
        }

        if (typeof refreshIcons === "function") refreshIcons(body);
        else if (typeof lucide !== "undefined") lucide.createIcons();
      }
      window.renderScreenCustomizeModalBody = renderScreenCustomizeModalBody;
      window.renderOverviewCustomizeModalBody = () => renderScreenCustomizeModalBody("overview");

      window.openScreenCustomizeModal = (tabId = null) => {
        const modal = document.getElementById("overviewCustomizeModal");
        if (!modal) return;
        const targetTab = tabId || State.activeTab || "overview";
        activeCustomizeTab = targetTab;
        renderScreenCustomizeModalBody(targetTab);
        if (typeof openModalSmooth === "function") openModalSmooth(modal);
        else modal.classList.add("active");
        if (typeof triggerHaptic === "function") triggerHaptic("light");
      };
      window.openOverviewCustomizeModal = () => window.openScreenCustomizeModal("overview");

      window.toggleOverviewSectionVisibility = (key, checked) => {
        const map = getOverviewVisibilityMap();
        map[key] = Boolean(checked);
        saveOverviewVisibilityMap(map);
        if (key === "widget-pet" && typeof syncOverviewWidgetToggleToPet === "function") {
          syncOverviewWidgetToggleToPet(Boolean(checked));
        }
        renderOverviewSubscreenWidgets();
        applyOverviewSectionVisibility();
        if (document.getElementById("overviewCustomizeModal")?.classList.contains("active")) {
          renderScreenCustomizeModalBody("overview");
        }
        if (typeof triggerHaptic === "function") triggerHaptic("selection");
      };

      window.resetOverviewCustomization = () => {
        const defaults = {};
        OVERVIEW_HOME_ITEMS.forEach((item) => {
          defaults[item.key] = Boolean(item.defaultOn);
        });
        saveOverviewVisibilityMap(defaults);
        saveOverviewSizesMap(DEFAULT_OVERVIEW_SIZES);
        saveOverviewWidgetOrder(DEFAULT_OVERVIEW_WIDGET_ORDER);
        if (typeof resetOverviewBentoOrder === "function") resetOverviewBentoOrder();
        window.setIosScreenEditMode(false, "overview");
        applyOverviewBlockSizes();
        renderOverviewRecentList();
        renderOverviewSubscreenWidgets();
        applyOverviewSectionVisibility();
        renderScreenCustomizeModalBody("overview");
        showToast("Đã khôi phục bố cục Trang chủ mặc định!", "success");
      };


