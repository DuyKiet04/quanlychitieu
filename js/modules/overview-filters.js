      /* ==========================================================================
       6. OVERVIEW DATE FILTER CONTROLLER & LIVE FINANCIAL PULSE
       ========================================================================== */
      let tempOverviewPeriod = "30d";
      let tempOverviewStart = null;
      let tempOverviewEnd = null;

      function openOverviewDateFilterModal() {
        const modal = document.getElementById("overviewDateFilterModal");
        if (!modal) return;

        tempOverviewPeriod = State.overviewPeriod || "30d";
        if (tempOverviewPeriod === "this_month") tempOverviewPeriod = "30d";
        tempOverviewStart = State.overviewCustomStart;
        tempOverviewEnd = State.overviewCustomEnd;

        const { startStr, endStr } = getDateRangeFilter(
          tempOverviewPeriod,
          tempOverviewStart,
          tempOverviewEnd,
        );

        const startInput = document.getElementById("modalFilterStartDate");
        const endInput = document.getElementById("modalFilterEndDate");
        if (startInput)
          startInput.value =
            tempOverviewPeriod === "all" ? "2020-01-01" : startStr;
        if (endInput)
          endInput.value =
            tempOverviewPeriod === "all" ? getTodayString() : endStr;

        // Highlight active pill button (7N, 30N, 6T, 12T)
        document
          .querySelectorAll("#modalPresetBtns .modal-period-pill-btn")
          .forEach((btn) => {
            btn.classList.toggle(
              "active",
              btn.dataset.preset === tempOverviewPeriod,
            );
          });

        updateOverviewDateFilterLivePreview(
          startInput?.value || startStr,
          endInput?.value || endStr,
        );

        modal.classList.add("active");
        lucide.createIcons();
      }

      function closeOverviewDateFilterModal() {
        const modal = document.getElementById("overviewDateFilterModal");
        if (modal) modal.classList.remove("active");
      }

      function selectOverviewPreset(presetKey) {
        tempOverviewPeriod = presetKey;
        tempOverviewStart = null;
        tempOverviewEnd = null;

        const { startStr, endStr } = getDateRangeFilter(presetKey);

        const startInput = document.getElementById("modalFilterStartDate");
        const endInput = document.getElementById("modalFilterEndDate");
        if (startInput)
          startInput.value = presetKey === "all" ? "2020-01-01" : startStr;
        if (endInput)
          endInput.value = presetKey === "all" ? getTodayString() : endStr;

        document
          .querySelectorAll("#modalPresetBtns .modal-period-pill-btn")
          .forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.preset === presetKey);
          });

        updateOverviewDateFilterLivePreview(
          startInput ? startInput.value : startStr,
          endInput ? endInput.value : endStr,
        );
      }

      function onModalCustomDateChange() {
        const startInput = document.getElementById("modalFilterStartDate");
        const endInput = document.getElementById("modalFilterEndDate");
        if (!startInput || !endInput) return;

        const sVal = startInput.value;
        const eVal = endInput.value;

        if (sVal && eVal) {
          if (sVal > eVal) {
            showToast("Ngày bắt đầu không được lớn hơn ngày kết thúc!", true);
            return;
          }
          tempOverviewPeriod = "custom";
          tempOverviewStart = sVal;
          tempOverviewEnd = eVal;

          // Bỏ chọn các nút preset
          document
            .querySelectorAll("#modalPresetBtns .modal-period-pill-btn")
            .forEach((btn) => {
              btn.classList.remove("active");
            });

          updateOverviewDateFilterLivePreview(sVal, eVal);
        }
      }

      function updateOverviewDateFilterLivePreview(startStr, endStr) {
        if (!startStr || !endStr) return;

        const filtered = State.transactions.filter(
          (t) =>
            t.type !== "transfer" && t.date >= startStr && t.date <= endStr,
        );

        let inc = 0;
        let exp = 0;
        const catTotals = {};

        filtered.forEach((t) => {
          const amt = Number(t.amount) || 0;
          if (t.type === "income") {
            inc += amt;
          } else if (t.type === "expense") {
            exp += amt;
            catTotals[t.categoryId] = (catTotals[t.categoryId] || 0) + amt;
          }
        });

        const net = inc - exp;

        // Tính số ngày
        let diffDays = 1;
        try {
          const dStart = new Date(startStr);
          const dEnd = new Date(endStr);
          const diffTime = Math.abs(dEnd - dStart);
          diffDays = Math.max(
            1,
            Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1,
          );
        } catch (e) {
          diffDays = 1;
        }

        // Tốc độ chi tiêu trung bình / ngày (Daily burn rate)
        const dailyBurn = Math.round(exp / diffDays);

        // Tìm danh mục chi nhiều nhất
        let topCatName = "Chưa có chi tiêu";
        const catIds = Object.keys(catTotals);
        if (catIds.length > 0 && exp > 0) {
          catIds.sort((a, b) => catTotals[b] - catTotals[a]);
          const topId = catIds[0];
          const topCatAmt = catTotals[topId];
          const topCatPct = Math.round((topCatAmt / exp) * 100);
          const catObj = State.categories.find((c) => c.id === topId);
          topCatName = `${catObj ? catObj.name : "Khác"} (${topCatPct}%)`;
        }

        // Cập nhật DOM trong modal
        const daysCountEl = document.getElementById("modalPreviewDaysCount");
        if (daysCountEl) daysCountEl.textContent = `${diffDays} ngày`;

        const incEl = document.getElementById("modalPreviewIncome");
        if (incEl) incEl.textContent = `+${formatNumberOnly(inc)} ₫`;

        const expEl = document.getElementById("modalPreviewExpense");
        if (expEl) expEl.textContent = `-${formatNumberOnly(exp)} ₫`;

        const netEl = document.getElementById("modalPreviewNet");
        if (netEl) {
          netEl.textContent =
            (net >= 0 ? "+" : "") + formatNumberOnly(net) + " ₫";
          netEl.style.color = net >= 0 ? "var(--mint)" : "var(--expense)";
        }

        const burnRateEl = document.getElementById("modalPreviewBurnRate");
        if (burnRateEl) {
          burnRateEl.textContent = `${formatNumberOnly(dailyBurn)} ₫ / ngày`;
        }

        const topCatEl = document.getElementById("modalPreviewTopCategory");
        if (topCatEl) {
          topCatEl.textContent = topCatName;
        }

        const healthBadge = document.getElementById("modalPreviewHealthBadge");
        if (healthBadge) {
          if (exp === 0 && inc === 0) {
            healthBadge.textContent = "Chưa có số liệu";
            healthBadge.style.background = "rgba(100, 116, 139, 0.12)";
            healthBadge.style.color = "#64748B";
          } else if (net >= 0 && inc > 0 && net / inc >= 0.25) {
            healthBadge.textContent = `Thặng dư tốt (+${Math.round((net / inc) * 100)}%)`;
            healthBadge.style.background = "rgba(16, 185, 129, 0.12)";
            healthBadge.style.color = "#059669";
          } else if (net >= 0) {
            healthBadge.textContent = "Dòng tiền an toàn";
            healthBadge.style.background = "rgba(16, 185, 129, 0.12)";
            healthBadge.style.color = "#059669";
          } else {
            healthBadge.textContent = `Thâm hụt (-${formatNumberOnly(Math.abs(net))} ₫)`;
            healthBadge.style.background = "rgba(239, 68, 68, 0.12)";
            healthBadge.style.color = "#DC2626";
          }
        }
      }

      function applyOverviewDateFilter() {
        const startInput = document.getElementById("modalFilterStartDate");
        const endInput = document.getElementById("modalFilterEndDate");

        if (tempOverviewPeriod === "custom") {
          if (
            !startInput ||
            !endInput ||
            !startInput.value ||
            !endInput.value
          ) {
            showToast("Vui lòng chọn đầy đủ ngày bắt đầu và kết thúc!", true);
            return;
          }
          if (startInput.value > endInput.value) {
            showToast("Ngày bắt đầu không được lớn hơn ngày kết thúc!", true);
            return;
          }
          State.overviewPeriod = "custom";
          State.overviewCustomStart = startInput.value;
          State.overviewCustomEnd = endInput.value;
        } else {
          State.overviewPeriod = tempOverviewPeriod;
          State.overviewCustomStart = null;
          State.overviewCustomEnd = null;
        }

        closeOverviewDateFilterModal();
        renderOverviewScreen();
        showToast("Đã áp dụng khoảng thời gian phân tích!");
      }

      function resetOverviewDateFilterToDefault() {
        tempOverviewPeriod = "30d";
        tempOverviewStart = null;
        tempOverviewEnd = null;
        State.overviewPeriod = "30d";
        State.overviewCustomStart = null;
        State.overviewCustomEnd = null;

        closeOverviewDateFilterModal();
        renderOverviewScreen();
        showToast("Đã đặt lại về 30 ngày (30N)!");
      }

      /* ==========================================================================
       6B. ANALYTICS DATE FILTER MODAL CONTROLLER
       ========================================================================== */
      let tempAnalyticsPeriod = "this_month";
      let tempAnalyticsStart = null;
      let tempAnalyticsEnd = null;

      function openAnalyticsDateModal() {
        const modal = document.getElementById("analyticsDateModal");
        if (!modal) return;

        tempAnalyticsPeriod = State.analyticsPeriod || "this_month";
        tempAnalyticsStart = State.analyticsStartDate;
        tempAnalyticsEnd = State.analyticsEndDate;

        const { startStr, endStr } = getDateRangeFilter(
          tempAnalyticsPeriod,
          tempAnalyticsStart,
          tempAnalyticsEnd,
        );

        const startInput = document.getElementById("analyticsModalStartDate");
        const endInput = document.getElementById("analyticsModalEndDate");
        if (startInput)
          startInput.value =
            tempAnalyticsPeriod === "all" ? "2020-01-01" : startStr;
        if (endInput)
          endInput.value =
            tempAnalyticsPeriod === "all" ? getTodayString() : endStr;

        // Highlight active preset button (7N, 30N, Tháng này, Tháng trước, Năm nay, Tất cả)
        document
          .querySelectorAll("#analyticsModalPresetBtns .modal-period-pill-btn")
          .forEach((btn) => {
            btn.classList.toggle(
              "active",
              btn.dataset.preset === tempAnalyticsPeriod,
            );
          });

        updateAnalyticsModalLivePreview(
          startInput?.value || startStr,
          endInput?.value || endStr,
        );

        modal.classList.add("active");
        lucide.createIcons();
      }

      function closeAnalyticsDateModal() {
        const modal = document.getElementById("analyticsDateModal");
        if (modal) modal.classList.remove("active");
      }

      function selectAnalyticsPreset(presetKey) {
        tempAnalyticsPeriod = presetKey;
        tempAnalyticsStart = null;
        tempAnalyticsEnd = null;

        const { startStr, endStr } = getDateRangeFilter(presetKey);

        const startInput = document.getElementById("analyticsModalStartDate");
        const endInput = document.getElementById("analyticsModalEndDate");
        if (startInput)
          startInput.value = presetKey === "all" ? "2020-01-01" : startStr;
        if (endInput)
          endInput.value = presetKey === "all" ? getTodayString() : endStr;

        document
          .querySelectorAll("#analyticsModalPresetBtns .modal-period-pill-btn")
          .forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.preset === presetKey);
          });

        updateAnalyticsModalLivePreview(
          startInput ? startInput.value : startStr,
          endInput ? endInput.value : endStr,
        );
      }

      function onAnalyticsModalCustomDateChange() {
        const startInput = document.getElementById("analyticsModalStartDate");
        const endInput = document.getElementById("analyticsModalEndDate");
        if (!startInput || !endInput) return;

        const sVal = startInput.value;
        const eVal = endInput.value;

        if (sVal && eVal) {
          if (sVal > eVal) {
            showToast("Ngày bắt đầu không được lớn hơn ngày kết thúc!", true);
            return;
          }
          tempAnalyticsPeriod = "custom";
          tempAnalyticsStart = sVal;
          tempAnalyticsEnd = eVal;

          document
            .querySelectorAll(
              "#analyticsModalPresetBtns .modal-period-pill-btn",
            )
            .forEach((btn) => {
              btn.classList.remove("active");
            });

          updateAnalyticsModalLivePreview(sVal, eVal);
        }
      }

      function updateAnalyticsModalLivePreview(startStr, endStr) {
        if (!startStr || !endStr) return;

        const filtered = State.transactions.filter(
          (t) =>
            t.type !== "transfer" && t.date >= startStr && t.date <= endStr,
        );

        let inc = 0;
        let exp = 0;
        filtered.forEach((t) => {
          const amt = Number(t.amount) || 0;
          if (t.type === "income") inc += amt;
          else if (t.type === "expense") exp += amt;
        });

        const net = inc - exp;

        let diffDays = 1;
        try {
          const dStart = new Date(startStr);
          const dEnd = new Date(endStr);
          const diffTime = Math.abs(dEnd - dStart);
          diffDays = Math.max(
            1,
            Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1,
          );
        } catch (e) {
          diffDays = 1;
        }

        const daysCountEl = document.getElementById("analyticsModalDaysCount");
        if (daysCountEl) {
          if (tempAnalyticsPeriod === "this_month")
            daysCountEl.textContent = "Tháng này";
          else if (tempAnalyticsPeriod === "last_month")
            daysCountEl.textContent = "Tháng trước";
          else if (tempAnalyticsPeriod === "this_year")
            daysCountEl.textContent = "Năm nay";
          else if (tempAnalyticsPeriod === "all")
            daysCountEl.textContent = "Toàn bộ";
          else daysCountEl.textContent = `${diffDays} ngày`;
        }

        const incEl = document.getElementById("analyticsModalPreviewIncome");
        if (incEl) incEl.textContent = `+${formatNumberOnly(inc)} ₫`;

        const expEl = document.getElementById("analyticsModalPreviewExpense");
        if (expEl) expEl.textContent = `-${formatNumberOnly(exp)} ₫`;

        const netEl = document.getElementById("analyticsModalPreviewNet");
        if (netEl) {
          netEl.textContent =
            (net >= 0 ? "+" : "") + formatNumberOnly(net) + " ₫";
          netEl.style.color = net >= 0 ? "var(--mint)" : "var(--expense)";
        }
      }

      function applyAnalyticsDateModal() {
        const startInput = document.getElementById("analyticsModalStartDate");
        const endInput = document.getElementById("analyticsModalEndDate");

        if (tempAnalyticsPeriod === "custom") {
          if (
            !startInput ||
            !endInput ||
            !startInput.value ||
            !endInput.value
          ) {
            showToast("Vui lòng chọn đầy đủ ngày bắt đầu và kết thúc!", true);
            return;
          }
          if (startInput.value > endInput.value) {
            showToast("Ngày bắt đầu không được lớn hơn ngày kết thúc!", true);
            return;
          }
          State.analyticsPeriod = "custom";
          State.analyticsStartDate = startInput.value;
          State.analyticsEndDate = endInput.value;
        } else {
          State.analyticsPeriod = tempAnalyticsPeriod;
          State.analyticsStartDate = null;
          State.analyticsEndDate = null;
        }

        closeAnalyticsDateModal();
        renderAnalyticsScreen();
        showToast("Đã áp dụng thời gian xem báo cáo!");
      }

      function resetAnalyticsDateModal() {
        tempAnalyticsPeriod = "this_month";
        tempAnalyticsStart = null;
        tempAnalyticsEnd = null;
        State.analyticsPeriod = "this_month";
        State.analyticsStartDate = null;
        State.analyticsEndDate = null;

        closeAnalyticsDateModal();
        renderAnalyticsScreen();
        showToast("Đã đặt lại về Tháng này!");
      }

