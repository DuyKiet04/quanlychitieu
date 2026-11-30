      /* ==========================================================================
       SCREEN 2A: VÍ TÀI KHOẢN CHUYÊN BIỆT (WALLETS MANAGEMENT CONTROLLER)
       ========================================================================== */
      function renderWalletsScreen() {
        const { currentAvailableBalance, walletBalances } =
          calculateFinancialBalances();

        // 0. Stacked Pastel Wallet Deck Layers (matching reference stacked cards)
        const stackedDeck = document.getElementById("walletsStackedDeck");
        if (stackedDeck) {
          const fallbackColors = ["#7c69ef", "#6fb7d6", "#eab308"];
          const layers = (State.wallets || []).slice(0, 3);
          if (layers.length <= 1) {
            stackedDeck.innerHTML = "";
          } else {
            stackedDeck.innerHTML = layers
              .map((w, idx) => {
                const bg = w.color || fallbackColors[idx % fallbackColors.length];
                const inset = (layers.length - 1 - idx) * 6 + 6;
                const bal = walletBalances[w.id] || 0;
                const balTxt = State.isBalanceHidden
                  ? "•••"
                  : (typeof formatShortVND === "function" ? formatShortVND(bal) : formatVND(bal));
                return `<div class="wallet-deck-tab" style="background:${bg};margin:0 ${inset}px -7px;z-index:${idx + 1};">
                  <span>${w.name}</span>
                  <span class="privacy-sensitive">${balTxt}</span>
                </div>`;
              })
              .join("");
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
            <div style="text-align: center; padding: 32px 16px; background: var(--bg-card-subtle); border-radius: var(--radius-md); border: 1px dashed var(--border-card);">
              <div style="font-size: 0.92rem; font-weight: 800; color: var(--text-primary); margin-bottom: 4px;">Chưa có ví tài khoản nào</div>
              <div style="font-size: 0.78rem; color: var(--text-secondary); max-width: 260px; margin: 0 auto 14px;">Bấm nút + ở thanh điều hướng để thêm ví tiền mặt hoặc tài khoản ngân hàng.</div>
              <button onclick="openAddWalletModal()" style="padding: 8px 18px; border-radius: var(--radius-full); background: var(--primary); color: #fff; border: none; font-size: 0.8rem; font-weight: 700; cursor: pointer;">+ Thêm ví mới</button>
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
              '<div style="font-size: 0.8rem; color: var(--text-secondary); text-align: center; padding: 18px 0; background: var(--bg-card-subtle); border-radius: var(--radius-md); border: 1px dashed var(--border-card);">Chưa có lịch sử chuyển tiền giữa các ví.</div>';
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


