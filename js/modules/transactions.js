      /* ==========================================================================
       7. SCREEN 2: GIAO DỊCH (TIMELINE UI CONTROLLER)
       ========================================================================== */
      function renderTransactionsScreen() {
        // Render Wallets Snapshot chips
        const walletChipsContainer =
          document.getElementById("walletTabChipsList");
        if (walletChipsContainer) {
          walletChipsContainer.innerHTML = "";
          const { walletBalances } = calculateFinancialBalances();
          State.wallets.forEach((w) => {
            const bal =
              walletBalances[w.id] !== undefined ? walletBalances[w.id] : 0;
            const chip = document.createElement("div");
            chip.style.cssText =
              "padding: 6px 12px; border-radius: var(--radius-sm); background: var(--bg-card-subtle); border: 1px solid var(--border-card); display: flex; align-items: center; gap: 8px; flex-shrink: 0;";
            chip.innerHTML = `
            <div style="width: 8px; height: 8px; border-radius: 50%; background-color: ${w.color || "#34D399"};"></div>
            <div>
              <div style="font-size: 0.7rem; color: var(--text-secondary); font-weight: 600;">${w.name}</div>
              <div style="font-size: 0.82rem; font-weight: 800; color: var(--text-primary);">${formatVND(bal)}</div>
            </div>
          `;
            walletChipsContainer.appendChild(chip);
          });
        }

        // Calculate active criteria count
        const cfg = State.txFilterConfig || {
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

        let activeCount = 0;
        if (cfg.type && cfg.type !== "all") activeCount++;
        if (cfg.categoryId && cfg.categoryId !== "all") activeCount++;
        if (cfg.walletId && cfg.walletId !== "all") activeCount++;
        if (cfg.period && cfg.period !== "all") activeCount++;
        if (
          (cfg.minAmount && cfg.minAmount > 0) ||
          (cfg.maxAmount && cfg.maxAmount > 0)
        )
          activeCount++;
        if (cfg.hasReceipt) activeCount++;
        if (cfg.hasLocation) activeCount++;
        if (cfg.sort && cfg.sort !== "date_desc") activeCount++;

        // Update filter count badge on toolbar
        const badge = document.getElementById("txActiveFilterBadge");
        if (badge) {
          if (activeCount > 0) {
            badge.style.display = "flex";
            badge.textContent = activeCount;
          } else {
            badge.style.display = "none";
          }
        }

        // Render Active Filter Tags Bar
        const tagsBar = document.getElementById("txActiveFilterTagsBar");
        if (tagsBar) {
          if (activeCount > 0) {
            tagsBar.style.display = "flex";
            tagsBar.innerHTML = "";

            if (cfg.type && cfg.type !== "all") {
              const typeLabels = {
                expense: "Chi tiêu",
                income: "Thu nhập",
                transfer: "Chuyển ví",
                work: "Đi làm",
                future: "Dự kiến",
              };
              tagsBar.innerHTML += `<div class="active-filter-tag" onclick="removeTxFilterCriterion('type')">Loại: ${typeLabels[cfg.type] || cfg.type} <i data-lucide="x" style="width: 12px; height: 12px;"></i></div>`;
            }
            if (cfg.categoryId && cfg.categoryId !== "all") {
              const catObj = State.categories.find(
                (c) => c.id === cfg.categoryId,
              );
              tagsBar.innerHTML += `<div class="active-filter-tag" onclick="removeTxFilterCriterion('categoryId')">DM: ${catObj ? catObj.name : "Danh mục"} <i data-lucide="x" style="width: 12px; height: 12px;"></i></div>`;
            }
            if (cfg.walletId && cfg.walletId !== "all") {
              const wObj = State.wallets.find((w) => w.id === cfg.walletId);
              tagsBar.innerHTML += `<div class="active-filter-tag" onclick="removeTxFilterCriterion('walletId')">Ví: ${wObj ? wObj.name : "Ví"} <i data-lucide="x" style="width: 12px; height: 12px;"></i></div>`;
            }
            if (cfg.period && cfg.period !== "all") {
              const periodLabels = {
                today: "Hôm nay",
                "7d": "7 ngày",
                this_month: "Tháng này",
                last_month: "Tháng trước",
                custom: "Tùy chỉnh",
              };
              tagsBar.innerHTML += `<div class="active-filter-tag" onclick="removeTxFilterCriterion('period')">Kỳ: ${periodLabels[cfg.period] || cfg.period} <i data-lucide="x" style="width: 12px; height: 12px;"></i></div>`;
            }
            if (
              (cfg.minAmount && cfg.minAmount > 0) ||
              (cfg.maxAmount && cfg.maxAmount > 0)
            ) {
              const amtLabel =
                (cfg.minAmount ? `>${formatNumberOnly(cfg.minAmount)}` : "") +
                (cfg.maxAmount ? ` <${formatNumberOnly(cfg.maxAmount)}` : "");
              tagsBar.innerHTML += `<div class="active-filter-tag" onclick="removeTxFilterCriterion('amount')">Tiền: ${amtLabel} <i data-lucide="x" style="width: 12px; height: 12px;"></i></div>`;
            }
            if (cfg.hasReceipt) {
              tagsBar.innerHTML += `<div class="active-filter-tag" onclick="removeTxFilterCriterion('hasReceipt')">Có hóa đơn <i data-lucide="x" style="width: 12px; height: 12px;"></i></div>`;
            }
            if (cfg.hasLocation) {
              tagsBar.innerHTML += `<div class="active-filter-tag" onclick="removeTxFilterCriterion('hasLocation')">Có GPS <i data-lucide="x" style="width: 12px; height: 12px;"></i></div>`;
            }
            if (cfg.sort && cfg.sort !== "date_desc") {
              const sortLabels = {
                date_asc: "Cũ nhất",
                amount_desc: "Tiền lớn ↓",
                amount_asc: "Tiền nhỏ ↑",
              };
              tagsBar.innerHTML += `<div class="active-filter-tag" onclick="removeTxFilterCriterion('sort')">Xếp: ${sortLabels[cfg.sort]} <i data-lucide="x" style="width: 12px; height: 12px;"></i></div>`;
            }
            tagsBar.innerHTML += `<div class="active-filter-tag" style="background: rgba(239, 68, 68, 0.1); color: var(--expense); border-color: rgba(239, 68, 68, 0.25);" onclick="removeTxFilterCriterion('all')">Xóa tất cả</div>`;
          } else {
            tagsBar.style.display = "none";
          }
        }

        const container = document.getElementById(
          "transactionsTimelineContainer",
        );
        if (window._txFeedObserver) {
          try { window._txFeedObserver.disconnect(); } catch (_) {}
          window._txFeedObserver = null;
        }
        container.innerHTML = "";

        let list = getFilteredTxMatches(cfg);

        // Filtered Summary KPI Strip
        const summaryStrip = document.getElementById("txFilteredSummaryStrip");
        if (summaryStrip) {
          if (list.length === 0) {
            summaryStrip.style.display = "none";
          } else {
            let sumIn = 0;
            let sumOut = 0;
            for (let i = 0; i < list.length; i++) {
              const t = list[i];
              const a = Number(t.amount) || 0;
              if (t.type === "income") sumIn += a;
              else if (t.type === "expense") sumOut += a;
            }
            const net = sumIn - sumOut;
            summaryStrip.style.display = "grid";
            const inEl = document.getElementById("txSummaryIn");
            const outEl = document.getElementById("txSummaryOut");
            const netEl = document.getElementById("txSummaryNet");
            const cntEl = document.getElementById("txSummaryCount");
            if (inEl) inEl.textContent = `+${formatVND(sumIn)}`;
            if (outEl) outEl.textContent = `-${formatVND(sumOut)}`;
            if (cntEl) cntEl.textContent = String(list.length);
            if (netEl) {
              netEl.textContent = `${net >= 0 ? "+" : ""}${formatVND(net)}`;
              netEl.style.color = net >= 0 ? "var(--income)" : "var(--expense)";
            }
          }
        }

        if (list.length === 0) {
          container.innerHTML = getKitbitzEmptySvg("tx");
          refreshIcons(container);
          return;
        }

        const catMap = typeof getCategoryMap === "function" ? getCategoryMap() : null;
        const walletMap = typeof getWalletMap === "function" ? getWalletMap() : null;

        // Chunked Virtualization (45 tx per batch for smooth scrolling at 100k+ records)
        const CHUNK_SIZE = 45;
        let cursor = 0;
        const groupMap = new Map();

        function renderNextChunk() {
          if (cursor >= list.length) {
            const oldSentinel = document.getElementById("txLoadMoreSentinel");
            if (oldSentinel) oldSentinel.remove();
            return;
          }
          const end = Math.min(cursor + CHUNK_SIZE, list.length);
          const frag = document.createDocumentFragment();
          const touchedGroups = new Set();

          for (let i = cursor; i < end; i++) {
            const tx = list[i];
            let entry = groupMap.get(tx.date);
            if (!entry) {
              const groupDiv = document.createElement("div");
              groupDiv.className = "tx-timeline-group";
              const headerDiv = document.createElement("div");
              headerDiv.className = "tx-group-header";
              groupDiv.appendChild(headerDiv);
              entry = { groupDiv, headerDiv, dateKey: tx.date, inc: 0, exp: 0, appended: false };
              groupMap.set(tx.date, entry);
            }
            if (tx.type === "income") entry.inc += Number(tx.amount) || 0;
            else if (tx.type === "expense") entry.exp += Number(tx.amount) || 0;
            entry.groupDiv.appendChild(createTransactionCardElement(tx, catMap, walletMap));
            touchedGroups.add(entry);
            if (!entry.appended) {
              entry.appended = true;
              frag.appendChild(entry.groupDiv);
            }
          }

          touchedGroups.forEach((entry) => {
            entry.headerDiv.innerHTML = `
              <span>${formatDateWithWeekday(entry.dateKey)}</span>
              <span style="font-size: 0.72rem;" class="privacy-sensitive">
                ${entry.inc > 0 ? `<span class="income-text">+${formatVND(entry.inc)}</span> ` : ""}
                ${entry.exp > 0 ? `<span class="expense-text">-${formatVND(entry.exp)}</span>` : ""}
              </span>
            `;
          });

          const existingSentinel = document.getElementById("txLoadMoreSentinel");
          if (existingSentinel) existingSentinel.remove();
          container.appendChild(frag);
          refreshIcons(container);
          cursor = end;

          if (cursor < list.length) {
            const sentinel = document.createElement("div");
            sentinel.id = "txLoadMoreSentinel";
            sentinel.style.cssText = "text-align:center;padding:12px 0;font-size:0.72rem;font-weight:700;color:var(--text-muted);cursor:pointer;";
            sentinel.textContent = `Đang hiển thị ${cursor}/${list.length} · Chạm để tải thêm`;
            sentinel.onclick = renderNextChunk;
            container.appendChild(sentinel);

            if ("IntersectionObserver" in window) {
              if (window._txFeedObserver) window._txFeedObserver.disconnect();
              window._txFeedObserver = new IntersectionObserver(
                (entries) => {
                  if (entries[0] && entries[0].isIntersecting) {
                    renderNextChunk();
                  }
                },
                { rootMargin: "220px" },
              );
              window._txFeedObserver.observe(sentinel);
            }
          }
        }

        renderNextChunk();
      }

