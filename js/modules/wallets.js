      /* ==========================================================================
       SCREEN 2A: VÍ TÀI KHOẢN CHUYÊN BIỆT (WALLETS MANAGEMENT CONTROLLER)
       ========================================================================== */
      function renderWalletsScreen() {
        const { currentAvailableBalance, walletBalances } =
          calculateFinancialBalances();

        // 0. Interactive Apple-Wallet Stacked Card Deck + Focused Insights
        const stackedDeck = document.getElementById("walletsStackedDeck");
        const heroCard = document.querySelector(".wallets-stacked-deck .wallet-hero-card");
        const focusedPanel = document.getElementById("walletFocusedInsightsPanel");
        const walletsList = State.wallets || [];
        if (walletsList.length > 0 && !walletsList.some((w) => w.id === State.selectedDeckWalletId)) {
          State.selectedDeckWalletId = walletsList[0].id;
        }
        const selectedDeckWallet = walletsList.find((w) => w.id === State.selectedDeckWalletId) || walletsList[0] || null;

        if (heroCard && selectedDeckWallet) {
          heroCard.style?.setProperty?.("--wallet-accent", selectedDeckWallet.color || "var(--primary)");
        }

        if (stackedDeck) {
          const fallbackColors = ["#7c69ef", "#6fb7d6", "#eab308"];
          const layers = walletsList.slice(0, 4);
          if (layers.length <= 1) {
            stackedDeck.innerHTML = "";
          } else {
            stackedDeck.innerHTML = layers
              .map((w, idx) => {
                const bg = w.color || fallbackColors[idx % fallbackColors.length];
                const inset = (layers.length - 1 - idx) * 5 + 6;
                const bal = walletBalances[w.id] || 0;
                const balTxt = State.isBalanceHidden
                  ? "•••"
                  : (typeof formatShortVND === "function" ? formatShortVND(bal) : formatVND(bal));
                const isFocused = w.id === selectedDeckWallet?.id;
                return `<div class="wallet-deck-tab ${isFocused ? "is-deck-focused" : ""}" data-wallet-id="${w.id}" onclick="selectWalletDeckCard('${w.id}')" style="background:${bg};margin:0 ${inset}px ${isFocused ? "-3px" : "-7px"};z-index:${isFocused ? layers.length + 2 : idx + 1};">
                  <span>${w.name}</span>
                  <span class="privacy-sensitive">${balTxt}</span>
                </div>`;
              })
              .join("");
          }
        }

        if (focusedPanel) {
          if (!selectedDeckWallet) {
            focusedPanel.style.display = "none";
            focusedPanel.innerHTML = "";
          } else {
            focusedPanel.style.display = "block";
            const wBal = walletBalances[selectedDeckWallet.id] || 0;
            const d7 = new Date();
            d7.setDate(d7.getDate() - 6);
            const d7Str = d7.toISOString().split("T")[0];
            let recentIn = 0;
            let recentOut = 0;
            const wTxs = (State.transactions || [])
              .filter((t) => t.walletId === selectedDeckWallet.id || t.fromWalletId === selectedDeckWallet.id || t.toWalletId === selectedDeckWallet.id)
              .sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.createdAt || 0) - (a.createdAt || 0));
            wTxs.forEach((t) => {
              if (t.date >= d7Str && t.type !== "transfer") {
                if (t.type === "income") recentIn += Number(t.amount) || 0;
                else if (t.type === "expense") recentOut += Number(t.amount) || 0;
              }
            });
            const latestRows = wTxs.slice(0, 2).map((t) => {
              const amtTxt = State.isBalanceHidden ? "••••" : (typeof formatShortVND === "function" ? formatShortVND(t.amount) : formatVND(t.amount));
              const sign = t.type === "income" ? "+" : t.type === "expense" ? "-" : "⇄";
              const col = t.type === "income" ? "var(--income)" : t.type === "expense" ? "var(--expense)" : "var(--primary)";
              return `<div class="wfp-mini-tx"><span>${t.note || "Giao dịch"}</span><span class="privacy-sensitive" style="font-weight:800;color:${col}">${sign}${amtTxt}</span></div>`;
            }).join("");

            focusedPanel.innerHTML = `
              <div class="wfp-head">
                <div class="wfp-title">
                  <span class="wfp-dot" style="background:${selectedDeckWallet.color || "var(--primary)"}"></span>
                  <span>${selectedDeckWallet.name}</span>
                </div>
                <span class="wfp-bal privacy-sensitive">${State.isBalanceHidden ? "•••••• ₫" : formatVND(wBal)}</span>
              </div>
              <div class="wfp-metrics">
                <span>7 ngày: <strong class="privacy-sensitive" style="color:var(--income)">+${typeof formatShortVND === "function" ? formatShortVND(recentIn) : formatVND(recentIn)}</strong> / <strong class="privacy-sensitive" style="color:var(--expense)">-${typeof formatShortVND === "function" ? formatShortVND(recentOut) : formatVND(recentOut)}</strong></span>
                <div class="wfp-actions">
                  <button type="button" class="wfp-chip-btn" onclick="openTransactionWizard(null, false, { type: 'expense', walletId: '${selectedDeckWallet.id}' })">+ Chi ví này</button>
                  <button type="button" class="wfp-chip-btn" onclick="openTransferModal('${selectedDeckWallet.id}')">⇄ Chuyển</button>
                </div>
              </div>
              ${latestRows ? `<div class="wfp-tx-list">${latestRows}</div>` : ""}
            `;
          }
        }

        // 1. Tổng tài sản các ví
        const totalAssetsEl = document.getElementById(
          "walletsTotalAssetsAmount",
        );
        if (totalAssetsEl) {
          if (State.isBalanceHidden) {
            totalAssetsEl.textContent = "•••••• ₫";
          } else {
            totalAssetsEl.textContent = formatVND(currentAvailableBalance);
          }
        }

        // 2. Số lượng ví
        const countBadge = document.getElementById("walletsCountBadge");
        if (countBadge) countBadge.textContent = State.wallets.length;

        // 3. Phân bổ tài sản Allocation Bar
        const allocationBar = document.getElementById("walletsAllocationBar");
        if (allocationBar) {
          allocationBar.innerHTML = "";
          const positiveTotal = State.wallets.reduce((sum, w) => {
            const bal = walletBalances[w.id] || 0;
            return sum + (bal > 0 ? bal : 0);
          }, 0);

          if (positiveTotal > 0) {
            State.wallets.forEach((w) => {
              const bal = walletBalances[w.id] || 0;
              if (bal > 0) {
                const pct = ((bal / positiveTotal) * 100).toFixed(1);
                const segment = document.createElement("div");
                segment.style.width = `${pct}%`;
                segment.style.height = "100%";
                segment.style.backgroundColor = w.color || "#34D399";
                segment.title = `${w.name}: ${pct}% (${formatVND(bal)})`;
                allocationBar.appendChild(segment);
              }
            });
          } else {
            allocationBar.innerHTML =
              '<div style="width: 100%; height: 100%; background: rgba(255,255,255,0.2);"></div>';
          }
        }

        // 4. Danh sách các thẻ ví (Wallets Cards Container - Hỗ trợ Vuốt sang trái để Hiện to dần nút Sửa/Xóa)
        const cardsContainer = document.getElementById("walletsCardsContainer");
        if (cardsContainer) {
          cardsContainer.innerHTML = "";
          if (State.wallets.length === 0) {
            cardsContainer.innerHTML = `
            <div class="editorial-card" style="text-align: center; padding: 32px 16px;">
              <div style="font-size: 0.92rem; font-weight: 800; color: var(--text-primary); margin-bottom: 4px;">Chưa có ví tài khoản nào</div>
              <div style="font-size: 0.78rem; color: var(--text-secondary); max-width: 260px; margin: 0 auto 14px;">Bấm nút + ở thanh điều hướng để thêm ví tiền mặt hoặc tài khoản ngân hàng.</div>
              <button class="btn-cta-primary btn-cta-sm" onclick="openAddWalletModal()">+ Thêm ví mới</button>
            </div>
          `;
          } else {
            State.wallets.forEach((w) => {
              const bal = walletBalances[w.id] || 0;
              const pctOfTotal =
                currentAvailableBalance > 0
                  ? Math.max(
                      0,
                      Math.round((bal / currentAvailableBalance) * 100),
                    )
                  : 0;
              cardsContainer.appendChild(
                createWalletCardElement(
                  w,
                  bal,
                  pctOfTotal,
                  currentAvailableBalance,
                ),
              );
            });
          }
        }

        // 5. Lịch sử chuyển tiền nội bộ giữa các ví
        const transferHistoryContainer = document.getElementById(
          "walletsTransferHistoryList",
        );
        if (transferHistoryContainer) {
          transferHistoryContainer.innerHTML = "";
          const transfers = State.transactions
            .filter((t) => t.type === "transfer")
            .sort(
              (a, b) =>
                b.date.localeCompare(a.date) || b.createdAt - a.createdAt,
            )
            .slice(0, 5);

          if (transfers.length === 0) {
            transferHistoryContainer.innerHTML =
              '<div class="surface-inset-box" style="font-size: 0.8rem; color: var(--text-secondary); text-align: center; padding: 18px 0; border-style: dashed;">Chưa có lịch sử chuyển tiền giữa các ví.</div>';
          } else {
            transfers.forEach((tx) => {
              transferHistoryContainer.appendChild(
                createTransactionCardElement(tx),
              );
            });
          }
        }

        lucide.createIcons();
      }

      window.selectWalletDeckCard = (walletId) => {
        if (!walletId) return;
        State.selectedDeckWalletId = walletId;
        if (typeof triggerHaptic === "function") triggerHaptic("selection");
        renderWalletsScreen();
      };


