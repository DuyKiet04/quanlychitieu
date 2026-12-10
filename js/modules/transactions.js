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
                debt: "Cho mượn",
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
          const rail = document.getElementById("txMonthScrubberRail");
          if (rail) { rail.innerHTML = ""; rail.style.display = "none"; }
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
              if (tx.date) {
                groupDiv.dataset.date = tx.date;
                groupDiv.dataset.month = String(tx.date).slice(0, 7);
              }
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

        renderDebtSummaryBanner();
        renderNextChunk();
        renderTxMonthScrubberRail(list, () => cursor < list.length && renderNextChunk());
      }

      function renderTxMonthScrubberRail(list, loadMoreFn) {
        const rail = document.getElementById("txMonthScrubberRail");
        const bubble = document.getElementById("txScrubberBubble");
        if (!rail) return;

        const months = [];
        const seen = new Set();
        for (let i = 0; i < list.length; i++) {
          const mKey = String(list[i]?.date || "").slice(0, 7);
          if (mKey && !seen.has(mKey)) {
            seen.add(mKey);
            months.push(mKey);
          }
          if (months.length >= 12) break;
        }

        if (months.length < 2) {
          rail.innerHTML = "";
          rail.style.display = "none";
          return;
        }

        rail.style.display = "flex";
        rail.innerHTML = months
          .map((m) => `<button type="button" class="tx-scrub-tick" data-month="${m}" aria-label="Tháng ${m}">T${Number(m.split("-")[1]) || m.slice(5)}</button>`)
          .join("");

        const jumpToMonth = (mKey, showBubble = true) => {
          if (!mKey) return;
          let target = document.querySelector(`.tx-timeline-group[data-month="${mKey}"]`);
          let safety = 0;
          while (!target && typeof loadMoreFn === "function" && safety < 24) {
            loadMoreFn();
            target = document.querySelector(`.tx-timeline-group[data-month="${mKey}"]`);
            safety++;
          }
          if (target) {
            target.scrollIntoView?.({ behavior: "smooth", block: "start" });
          }
          rail.querySelectorAll(".tx-scrub-tick").forEach((el) => {
            el.classList.toggle("active", el.dataset.month === mKey);
          });
          if (bubble && showBubble) {
            const [yr, mo] = mKey.split("-");
            bubble.textContent = `Thg ${Number(mo)}/${yr}`;
            bubble.classList.add("visible");
            clearTimeout(bubble._hideTimer);
            bubble._hideTimer = setTimeout(() => bubble.classList.remove("visible"), 900);
          }
        };

        let lastScrubMonth = "";
        const scrubByClientY = (clientY) => {
          const rect = rail.getBoundingClientRect?.();
          if (!rect || rect.height <= 0) return;
          const ratio = Math.max(0, Math.min(0.999, (clientY - rect.top) / rect.height));
          const idx = Math.floor(ratio * months.length);
          const mKey = months[idx];
          if (mKey && mKey !== lastScrubMonth) {
            lastScrubMonth = mKey;
            if (typeof triggerHaptic === "function") triggerHaptic("light");
            jumpToMonth(mKey, true);
          }
        };

        if (!rail._scrubBound) {
          rail._scrubBound = true;
          rail.addEventListener("pointerdown", (e) => {
            rail.classList.add("is-scrubbing");
            try { rail.setPointerCapture?.(e.pointerId); } catch {}
            scrubByClientY(e.clientY);
          });
          rail.addEventListener("pointermove", (e) => {
            if (rail.classList.contains("is-scrubbing")) scrubByClientY(e.clientY);
          });
          const endScrub = () => {
            rail.classList.remove("is-scrubbing");
            lastScrubMonth = "";
          };
          rail.addEventListener("pointerup", endScrub);
          rail.addEventListener("pointercancel", endScrub);
        }
      }

      window.duplicateTransactionById = async (txId) => {
        const src = (State.transactions || []).find((t) => t.id === txId);
        if (!src || src.type === "transfer") {
          showToast("Không thể nhân bản giao dịch chuyển ví!", true);
          return;
        }
        const now = Date.now();
        const copyTx = {
          ...src,
          id: `tx_dup_${now}_${Math.floor(Math.random() * 999)}`,
          date: getTodayString(),
          debtSettled: false,
          createdAt: now,
          updatedAt: now,
        };
        await DB.put("transactions", copyTx);
        State.transactions.unshift(copyTx);
        if (typeof triggerHaptic === "function") triggerHaptic("success");
        if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
        showToast(`✓ Đã nhân bản: ${copyTx.note || "Giao dịch"} (${formatVND(copyTx.amount)})`, false, async () => {
          await DB.delete("transactions", copyTx.id);
          State.transactions = State.transactions.filter((t) => t.id !== copyTx.id);
          renderAllScreens();
          showToast("Đã hoàn tác nhân bản!");
        });
        renderAllScreens();
      };

      function renderDebtSummaryBanner() {
        const banner = document.getElementById("txDebtSummaryBanner");
        if (!banner) return;
        const openDebts = (State.transactions || []).filter(
          (t) => t.isDebt && !t.debtSettled && t.type === "expense",
        );
        if (openDebts.length === 0) {
          banner.style.display = "none";
          banner.innerHTML = "";
          return;
        }
        const totalOpen = openDebts.reduce((s, t) => s + (Number(t.amount) || 0), 0);
        const topItems = openDebts.slice(0, 3);
        banner.style.display = "block";
        banner.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
            <div style="display:flex;align-items:center;gap:6px;font-size:0.74rem;font-weight:800;color:var(--warning)">
              <i data-lucide="hand-coins" style="width:14px;height:14px;color:var(--warning)"></i>
              <span>Đang cho mượn (${openDebts.length})</span>
            </div>
            <span class="privacy-sensitive" style="font-size:0.82rem;font-weight:800;color:var(--warning)">${formatVND(totalOpen)}</span>
          </div>
          <div style="display:flex;gap:6px;overflow-x:auto;scrollbar-width:none">
            ${topItems
              .map((t) => {
                const who = t.debtorName || t.note || "Bạn bè";
                return `<button type="button" class="tx-debt-settle-chip" onclick="settleDebtTransaction('${t.id}')" title="Chạm để xác nhận đã thu hồi khoản này">
                  <span>✓ ${who} (${typeof formatShortVND === "function" ? formatShortVND(t.amount) : formatVND(t.amount)})</span>
                </button>`;
              })
              .join("")}
          </div>
        `;
        if (typeof refreshIcons === "function") refreshIcons(banner);
      }
      window.renderDebtSummaryBanner = renderDebtSummaryBanner;

      async function settleDebtTransaction(txId) {
        const orig = (State.transactions || []).find((t) => t.id === txId);
        if (!orig || orig.debtSettled) return;
        const prevOrig = { ...orig };
        const incCat =
          (State.categories || []).find((c) => c.type === "income" && /hoàn|thu|khác/i.test(c.name)) ||
          (State.categories || []).find((c) => c.type === "income") ||
          { id: "c_other_inc" };
        const label = orig.debtorName ? `Thu hồi tiền cho ${orig.debtorName} mượn` : `Thu hồi: ${orig.note || "Khoản cho mượn"}`;
        const settleTx = {
          id: "tx_settle_" + Date.now(),
          amount: Number(orig.amount) || 0,
          type: "income",
          categoryId: incCat.id,
          walletId: orig.walletId || "w_cash",
          date: getTodayString(),
          note: label,
          isWork: Boolean(orig.isWork),
          settledFromDebtId: orig.id,
          createdAt: Date.now(),
        };
        orig.debtSettled = true;
        orig.debtSettledAt = Date.now();
        orig.debtSettlementTxId = settleTx.id;
        await DB.put("transactions", orig);
        await DB.put("transactions", settleTx);
        State.transactions.unshift(settleTx);

        if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
        if (typeof triggerHaptic === "function") triggerHaptic("success");
        if (typeof launchConfetti === "function") launchConfetti();

        showToast(`✓ Đã thu hồi ${formatVND(settleTx.amount)}!`, false, async () => {
          await DB.delete("transactions", settleTx.id);
          State.transactions = State.transactions.filter((t) => t.id !== settleTx.id);
          const idx = State.transactions.findIndex((t) => t.id === prevOrig.id);
          if (idx !== -1) State.transactions[idx] = prevOrig;
          await DB.put("transactions", prevOrig);
          renderAllScreens();
          showToast("Đã hoàn tác thu hồi nợ!");
        });
        renderAllScreens();
      }
      window.settleDebtTransaction = settleDebtTransaction;

      /* ---------- Bulk Multi-Select Actions on Transactions Timeline ---------- */
      window.txBulkMode = false;
      window.selectedTxIds = new Set();

      function syncTxBulkToolbarUI() {
        const bar = document.getElementById("txBulkToolbar");
        const btn = document.getElementById("txBulkModeBtn");
        const countEl = document.getElementById("txBulkCountText");
        const container = document.getElementById("transactionsTimelineContainer");
        if (btn) btn.classList.toggle("active", Boolean(window.txBulkMode));
        if (container) container.classList.toggle("is-bulk-mode", Boolean(window.txBulkMode));
        if (bar) bar.style.display = window.txBulkMode ? "block" : "none";
        if (countEl) countEl.textContent = `Đã chọn ${window.selectedTxIds.size} GD`;
        if (window.txBulkMode) {
          const wSel = document.getElementById("txBulkWalletSelect");
          const cSel = document.getElementById("txBulkCategorySelect");
          if (wSel && wSel.options.length === 0) {
            wSel.innerHTML = (State.wallets || []).map((w) => `<option value="${w.id}">${w.name}</option>`).join("");
          }
          if (cSel && cSel.options.length === 0) {
            cSel.innerHTML = (State.categories || []).map((c) => `<option value="${c.id}">${c.name}</option>`).join("");
          }
        }
      }

      window.toggleTxBulkMode = (forceState = null) => {
        const next = forceState !== null ? Boolean(forceState) : !window.txBulkMode;
        window.txBulkMode = next;
        if (!next) {
          window.selectedTxIds.clear();
          document.querySelectorAll(".tx-swipe-wrapper.is-bulk-selected").forEach((el) => el.classList.remove("is-bulk-selected"));
        }
        if (typeof triggerHaptic === "function") triggerHaptic("medium");
        syncTxBulkToolbarUI();
      };

      window.toggleTxBulkSelect = (txId) => {
        if (!txId) return;
        if (window.selectedTxIds.has(txId)) window.selectedTxIds.delete(txId);
        else window.selectedTxIds.add(txId);
        const cardWrap = document.getElementById(`txSwipe_${txId}`);
        if (cardWrap) cardWrap.classList.toggle("is-bulk-selected", window.selectedTxIds.has(txId));
        if (typeof triggerHaptic === "function") triggerHaptic("selection");
        syncTxBulkToolbarUI();
      };

      window.selectAllVisibleTxs = () => {
        const list = typeof getFilteredTxMatches === "function" ? getFilteredTxMatches(State.txFilterConfig || {}) : State.transactions;
        list.slice(0, 120).forEach((t) => {
          window.selectedTxIds.add(t.id);
          const el = document.getElementById(`txSwipe_${t.id}`);
          if (el) el.classList.add("is-bulk-selected");
        });
        syncTxBulkToolbarUI();
      };

      window.bulkDeleteSelectedTxs = () => {
        const ids = [...window.selectedTxIds];
        if (ids.length === 0) { showToast("Chưa chọn giao dịch nào!", true); return; }
        const snapshots = State.transactions.filter((t) => ids.includes(t.id)).map((t) => ({ ...t }));
        showConfirmDialog(
          `Xóa ${ids.length} giao dịch`,
          `Bạn có chắc chắn muốn xóa ${ids.length} giao dịch đã chọn không? (Có thể hoàn tác trong 5 giây).`,
          async () => {
            for (const id of ids) await DB.delete("transactions", id);
            State.transactions = State.transactions.filter((t) => !ids.includes(t.id));
            window.toggleTxBulkMode(false);
            renderAllScreens();
            showToast(`Đã xóa ${snapshots.length} giao dịch!`, false, async () => {
              for (const snap of snapshots) {
                await DB.put("transactions", snap);
                State.transactions.unshift(snap);
              }
              renderAllScreens();
              showToast(`Đã khôi phục ${snapshots.length} giao dịch!`);
            });
          },
        );
      };

      window.bulkMoveWalletSelectedTxs = async () => {
        const ids = [...window.selectedTxIds];
        const walletId = document.getElementById("txBulkWalletSelect")?.value;
        if (!ids.length || !walletId) return;
        let updated = 0;
        for (const tx of State.transactions) {
          if (ids.includes(tx.id) && tx.type !== "transfer") {
            tx.walletId = walletId;
            await DB.put("transactions", tx);
            updated++;
          }
        }
        window.toggleTxBulkMode(false);
        renderAllScreens();
        showToast(`✓ Đã chuyển ví cho ${updated} giao dịch!`);
      };

      window.bulkMoveCategorySelectedTxs = async () => {
        const ids = [...window.selectedTxIds];
        const catId = document.getElementById("txBulkCategorySelect")?.value;
        if (!ids.length || !catId) return;
        let updated = 0;
        for (const tx of State.transactions) {
          if (ids.includes(tx.id) && tx.type !== "transfer") {
            tx.categoryId = catId;
            await DB.put("transactions", tx);
            updated++;
          }
        }
        window.toggleTxBulkMode(false);
        renderAllScreens();
        showToast(`✓ Đã đổi danh mục cho ${updated} giao dịch!`);
      };

      window.bulkToggleWorkSelectedTxs = async () => {
        const ids = [...window.selectedTxIds];
        if (!ids.length) return;
        const targets = State.transactions.filter((t) => ids.includes(t.id) && t.type !== "transfer");
        const nextVal = !targets.every((t) => t.isWork);
        for (const tx of targets) {
          tx.isWork = nextVal;
          await DB.put("transactions", tx);
        }
        window.toggleTxBulkMode(false);
        renderAllScreens();
        showToast(`✓ Đã ${nextVal ? "gắn" : "bỏ"} nhãn Đi làm cho ${targets.length} GD!`);
      };

