      /* ==========================================================================
       TRANSACTION FILTER & SORT MODAL CONTROLLER
       ========================================================================== */
      let tempTxFilterConfig = {
        sort: "date_desc",
        type: "all",
        categoryId: "all",
        walletId: "all",
        period: "all",
        customStart: null,
        customEnd: null,
        minAmount: null,
        maxAmount: null,
        hasReceipt: false,
        hasLocation: false,
      };

      function openTxFilterModal() {
        const modal = document.getElementById("txFilterModal");
        if (!modal) return;

        tempTxFilterConfig = { ...(State.txFilterConfig || {}) };

        // Populate Category dropdown
        const catSelect = document.getElementById("modalTxCategorySelect");
        if (catSelect) {
          catSelect.innerHTML = '<option value="all">Tất cả danh mục</option>';
          State.categories.forEach((c) => {
            const opt = document.createElement("option");
            opt.value = c.id;
            opt.textContent = `${c.type === "expense" ? "🔻" : "🔺"} ${c.name}`;
            catSelect.appendChild(opt);
          });
          catSelect.value = tempTxFilterConfig.categoryId || "all";
        }

        // Populate Wallet dropdown
        const walletSelect = document.getElementById("modalTxWalletSelect");
        if (walletSelect) {
          walletSelect.innerHTML = '<option value="all">Tất cả các ví</option>';
          State.wallets.forEach((w) => {
            const opt = document.createElement("option");
            opt.value = w.id;
            opt.textContent = w.name;
            walletSelect.appendChild(opt);
          });
          walletSelect.value = tempTxFilterConfig.walletId || "all";
        }

        // Sync Sort buttons
        document
          .querySelectorAll("#modalTxSortBtns .modal-period-pill-btn")
          .forEach((btn) => {
            btn.classList.toggle(
              "active",
              btn.dataset.txsort === tempTxFilterConfig.sort,
            );
          });

        // Sync Type buttons
        document
          .querySelectorAll("#modalTxTypeBtns .filter-pill-chip")
          .forEach((btn) => {
            btn.classList.toggle(
              "active",
              btn.dataset.txtype === tempTxFilterConfig.type,
            );
          });

        // Sync Period buttons & Date Inputs
        document
          .querySelectorAll("#modalTxPeriodBtns .modal-period-pill-btn")
          .forEach((btn) => {
            btn.classList.toggle(
              "active",
              btn.dataset.txperiod === tempTxFilterConfig.period,
            );
          });

        const sInput = document.getElementById("modalTxFilterStartDate");
        const eInput = document.getElementById("modalTxFilterEndDate");
        if (sInput) sInput.value = tempTxFilterConfig.customStart || "";
        if (eInput) eInput.value = tempTxFilterConfig.customEnd || "";

        // Sync Min/Max amount
        const minInput = document.getElementById("modalTxFilterMinAmount");
        const maxInput = document.getElementById("modalTxFilterMaxAmount");
        if (minInput)
          minInput.value =
            tempTxFilterConfig.minAmount !== null &&
            tempTxFilterConfig.minAmount !== undefined
              ? tempTxFilterConfig.minAmount
              : "";
        if (maxInput)
          maxInput.value =
            tempTxFilterConfig.maxAmount !== null &&
            tempTxFilterConfig.maxAmount !== undefined
              ? tempTxFilterConfig.maxAmount
              : "";

        // Sync Checkboxes
        const rCheck = document.getElementById("modalTxHasReceiptCheckbox");
        const lCheck = document.getElementById("modalTxHasLocationCheckbox");
        if (rCheck) rCheck.checked = Boolean(tempTxFilterConfig.hasReceipt);
        if (lCheck) lCheck.checked = Boolean(tempTxFilterConfig.hasLocation);

        onTxFilterChangeLiveCount();

        modal.classList.add("active");
        lucide.createIcons();
      }

      function closeTxFilterModal() {
        const modal = document.getElementById("txFilterModal");
        if (modal) modal.classList.remove("active");
      }

      function setTxFilterSort(sortKey) {
        tempTxFilterConfig.sort = sortKey;
        document
          .querySelectorAll("#modalTxSortBtns .modal-period-pill-btn")
          .forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.txsort === sortKey);
          });
        onTxFilterChangeLiveCount();
      }

      function setTxFilterType(typeKey) {
        tempTxFilterConfig.type = typeKey;
        document
          .querySelectorAll("#modalTxTypeBtns .filter-pill-chip")
          .forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.txtype === typeKey);
          });
        onTxFilterChangeLiveCount();
      }

      function setTxFilterPeriod(periodKey) {
        tempTxFilterConfig.period = periodKey;
        document
          .querySelectorAll("#modalTxPeriodBtns .modal-period-pill-btn")
          .forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.txperiod === periodKey);
          });

        const sInput = document.getElementById("modalTxFilterStartDate");
        const eInput = document.getElementById("modalTxFilterEndDate");
        if (periodKey === "all") {
          if (sInput) sInput.value = "";
          if (eInput) eInput.value = "";
          tempTxFilterConfig.customStart = null;
          tempTxFilterConfig.customEnd = null;
        } else {
          const { startStr, endStr } = getDateRangeFilter(periodKey);
          if (sInput) sInput.value = startStr;
          if (eInput) eInput.value = endStr;
          tempTxFilterConfig.customStart = startStr;
          tempTxFilterConfig.customEnd = endStr;
        }
        onTxFilterChangeLiveCount();
      }

      function onTxFilterCustomDateChange() {
        const sInput = document.getElementById("modalTxFilterStartDate");
        const eInput = document.getElementById("modalTxFilterEndDate");
        if (sInput && eInput && sInput.value && eInput.value) {
          tempTxFilterConfig.period = "custom";
          tempTxFilterConfig.customStart = sInput.value;
          tempTxFilterConfig.customEnd = eInput.value;
          document
            .querySelectorAll("#modalTxPeriodBtns .modal-period-pill-btn")
            .forEach((btn) => {
              btn.classList.remove("active");
            });
          onTxFilterChangeLiveCount();
        }
      }

      function setTxAmountShortcut(min, max) {
        const minInput = document.getElementById("modalTxFilterMinAmount");
        const maxInput = document.getElementById("modalTxFilterMaxAmount");
        if (minInput) minInput.value = min > 0 ? min : "";
        if (maxInput) maxInput.value = max > 0 ? max : "";
        onTxFilterChangeLiveCount();
      }

      function getFilteredTxMatches(cfg) {
        const todayStr = getTodayString();
        let list = [...State.transactions];

        // 1. Search Query
        if (State.txSearch) {
          const q = State.txSearch.toLowerCase();
          list = list.filter((t) => {
            const cat =
              State.categories
                .find((c) => c.id === t.categoryId)
                ?.name.toLowerCase() || "";
            const note = (t.note || "").toLowerCase();
            const amt = String(t.amount);
            return cat.includes(q) || note.includes(q) || amt.includes(q);
          });
        }

        // 2. Type Filter
        if (cfg.type === "expense")
          list = list.filter((t) => t.type === "expense");
        else if (cfg.type === "income")
          list = list.filter((t) => t.type === "income");
        else if (cfg.type === "transfer")
          list = list.filter((t) => t.type === "transfer");
        else if (cfg.type === "work") list = list.filter((t) => t.isWork);
        else if (cfg.type === "debt") list = list.filter((t) => Boolean(t.isDebt));
        else if (cfg.type === "future")
          list = list.filter((t) => t.date > todayStr);

        // 3. Category Filter
        if (cfg.categoryId && cfg.categoryId !== "all") {
          list = list.filter((t) => t.categoryId === cfg.categoryId);
        }

        // 4. Wallet Filter
        if (cfg.walletId && cfg.walletId !== "all") {
          list = list.filter(
            (t) =>
              t.walletId === cfg.walletId ||
              t.fromWalletId === cfg.walletId ||
              t.toWalletId === cfg.walletId,
          );
        }

        // 5. Period Filter
        if (cfg.period && cfg.period !== "all") {
          const { startStr, endStr } = getDateRangeFilter(
            cfg.period,
            cfg.customStart,
            cfg.customEnd,
          );
          list = list.filter((t) => t.date >= startStr && t.date <= endStr);
        }

        // 6. Min & Max Amount Filter
        if (
          cfg.minAmount !== null &&
          cfg.minAmount !== undefined &&
          cfg.minAmount > 0
        ) {
          list = list.filter((t) => Number(t.amount) >= cfg.minAmount);
        }
        if (
          cfg.maxAmount !== null &&
          cfg.maxAmount !== undefined &&
          cfg.maxAmount > 0
        ) {
          list = list.filter((t) => Number(t.amount) <= cfg.maxAmount);
        }

        // 7. Special flags
        if (cfg.hasReceipt) {
          list = list.filter((t) =>
            Boolean(t.receipt || t.receiptBlob || t.receiptDataUrl),
          );
        }
        if (cfg.hasLocation) {
          list = list.filter((t) =>
            Boolean(t.location && (t.location.lat || t.location.address)),
          );
        }

        // 8. Sort
        list.sort((a, b) => {
          const amtA = Number(a.amount) || 0;
          const amtB = Number(b.amount) || 0;
          if (cfg.sort === "date_asc")
            return a.date.localeCompare(b.date) || a.createdAt - b.createdAt;
          if (cfg.sort === "amount_desc")
            return amtB - amtA || b.date.localeCompare(a.date);
          if (cfg.sort === "amount_asc")
            return amtA - amtB || b.date.localeCompare(a.date);
          return b.date.localeCompare(a.date) || b.createdAt - a.createdAt; // date_desc default
        });

        return list;
      }

      function onTxFilterChangeLiveCount() {
        const catVal =
          document.getElementById("modalTxCategorySelect")?.value || "all";
        const walletVal =
          document.getElementById("modalTxWalletSelect")?.value || "all";
        const minVal = document.getElementById("modalTxFilterMinAmount")?.value;
        const maxVal = document.getElementById("modalTxFilterMaxAmount")?.value;
        const rCheck =
          document.getElementById("modalTxHasReceiptCheckbox")?.checked ||
          false;
        const lCheck =
          document.getElementById("modalTxHasLocationCheckbox")?.checked ||
          false;

        tempTxFilterConfig.categoryId = catVal;
        tempTxFilterConfig.walletId = walletVal;
        tempTxFilterConfig.minAmount = minVal ? Number(minVal) : null;
        tempTxFilterConfig.maxAmount = maxVal ? Number(maxVal) : null;
        tempTxFilterConfig.hasReceipt = rCheck;
        tempTxFilterConfig.hasLocation = lCheck;

        const matches = getFilteredTxMatches(tempTxFilterConfig);
        const countEl = document.getElementById("modalTxLiveMatchCount");
        if (countEl) countEl.textContent = matches.length;
      }

      function resetTxFilterForm() {
        tempTxFilterConfig = {
          sort: "date_desc",
          type: "all",
          categoryId: "all",
          walletId: "all",
          period: "all",
          customStart: null,
          customEnd: null,
          minAmount: null,
          maxAmount: null,
          hasReceipt: false,
          hasLocation: false,
        };

        if (document.getElementById("modalTxCategorySelect"))
          document.getElementById("modalTxCategorySelect").value = "all";
        if (document.getElementById("modalTxWalletSelect"))
          document.getElementById("modalTxWalletSelect").value = "all";
        if (document.getElementById("modalTxFilterStartDate"))
          document.getElementById("modalTxFilterStartDate").value = "";
        if (document.getElementById("modalTxFilterEndDate"))
          document.getElementById("modalTxFilterEndDate").value = "";
        if (document.getElementById("modalTxFilterMinAmount"))
          document.getElementById("modalTxFilterMinAmount").value = "";
        if (document.getElementById("modalTxFilterMaxAmount"))
          document.getElementById("modalTxFilterMaxAmount").value = "";
        if (document.getElementById("modalTxHasReceiptCheckbox"))
          document.getElementById("modalTxHasReceiptCheckbox").checked = false;
        if (document.getElementById("modalTxHasLocationCheckbox"))
          document.getElementById("modalTxHasLocationCheckbox").checked = false;

        document
          .querySelectorAll("#modalTxSortBtns .modal-period-pill-btn")
          .forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.txsort === "date_desc");
          });
        document
          .querySelectorAll("#modalTxTypeBtns .filter-pill-chip")
          .forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.txtype === "all");
          });
        document
          .querySelectorAll("#modalTxPeriodBtns .modal-period-pill-btn")
          .forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.txperiod === "all");
          });

        onTxFilterChangeLiveCount();
        showToast("Đã đặt lại các tiêu chí lọc!");
      }

      function applyTxFilterForm() {
        onTxFilterChangeLiveCount();
        State.txFilterConfig = { ...tempTxFilterConfig };
        closeTxFilterModal();
        renderTransactionsScreen();
        showToast("Đã áp dụng bộ lọc giao dịch!");
      }

      function removeTxFilterCriterion(key) {
        if (!State.txFilterConfig) return;
        if (key === "type") State.txFilterConfig.type = "all";
        else if (key === "categoryId") State.txFilterConfig.categoryId = "all";
        else if (key === "walletId") State.txFilterConfig.walletId = "all";
        else if (key === "period") {
          State.txFilterConfig.period = "all";
          State.txFilterConfig.customStart = null;
          State.txFilterConfig.customEnd = null;
        } else if (key === "amount") {
          State.txFilterConfig.minAmount = null;
          State.txFilterConfig.maxAmount = null;
        } else if (key === "hasReceipt")
          State.txFilterConfig.hasReceipt = false;
        else if (key === "hasLocation")
          State.txFilterConfig.hasLocation = false;
        else if (key === "sort") State.txFilterConfig.sort = "date_desc";
        else if (key === "all") {
          State.txFilterConfig = {
            sort: "date_desc",
            type: "all",
            categoryId: "all",
            walletId: "all",
            period: "all",
            customStart: null,
            customEnd: null,
            minAmount: null,
            maxAmount: null,
            hasReceipt: false,
            hasLocation: false,
          };
        }
        renderTransactionsScreen();
      }

