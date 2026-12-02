      /* Transaction Detail Bottom Sheet */
      function openTxDetailModal(tx) {
        const modal = document.getElementById("txDetailModal");
        const body = document.getElementById("txDetailBody");
        const cat = State.categories.find((c) => c.id === tx.categoryId) || {
          name: "Khác",
          color: "#BFE8D5",
        };
        const wallet = State.wallets.find((w) => w.id === tx.walletId) || {
          name: "Tiền mặt",
        };
        const isInc = tx.type === "income";
        const isTransfer = tx.type === "transfer";

        body.innerHTML = `
        <div style="text-align: center; margin-bottom: 20px;">
          <div style="font-size: 2.2rem; font-weight: 800; color: ${isTransfer ? "#6D28D9" : isInc ? "var(--income)" : "var(--expense)"};">
            ${isInc ? "+" : isTransfer ? "" : "-"}${formatVND(tx.amount)}
          </div>
          <div style="font-size: 0.95rem; font-weight: 700; color: var(--text-secondary); margin-top: 4px;">
            ${isTransfer ? "Chuyển tiền nội bộ" : cat.name}
          </div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 12px; font-size: 0.88rem; margin-bottom: 24px;">
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary);">Ngày giao dịch</span>
            <span style="font-weight: 700;">${formatDateWithWeekday(tx.date)}</span>
          </div>
          ${
            tx.location && tx.location.address
              ? `
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;">
              <span style="color: var(--text-secondary); display: flex; align-items: center; gap: 4px; flex-shrink: 0;">
                <i data-lucide="map-pin" style="width: 14px; height: 14px; color: var(--mint);"></i> Vị trí
              </span>
              <div style="text-align: right; max-width: 65%;">
                <span style="font-weight: 700; color: var(--text-primary); display: block;">${tx.location.address}</span>
                ${
                  tx.location.lat && tx.location.lng
                    ? `
                  <a href="https://www.google.com/maps?q=${tx.location.lat},${tx.location.lng}" target="_blank" rel="noopener noreferrer" style="font-size: 0.74rem; font-weight: 700; color: var(--mint); text-decoration: underline; display: inline-flex; align-items: center; gap: 3px; margin-top: 2px;">
                    <i data-lucide="external-link" style="width: 11px; height: 11px;"></i> Mở Google Maps
                  </a>
                `
                    : ""
                }
              </div>
            </div>
          `
              : ""
          }
          ${
            !isTransfer
              ? `
            <div style="display: flex; justify-content: space-between;">
              <span style="color: var(--text-secondary);">Ví tài khoản</span>
              <span style="font-weight: 700;">${wallet.name}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: var(--text-secondary);">Thuộc công việc</span>
              <span style="font-weight: 700;">${tx.isWork ? "Có (Work Finance)" : "Không"}</span>
            </div>
          `
              : `
            <div style="display: flex; justify-content: space-between;">
              <span style="color: var(--text-secondary);">Từ ví</span>
              <span style="font-weight: 700;">${State.wallets.find((w) => w.id === tx.fromWalletId)?.name || "Ví nguồn"}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: var(--text-secondary);">Đến ví</span>
              <span style="font-weight: 700;">${State.wallets.find((w) => w.id === tx.toWalletId)?.name || "Ví nhận"}</span>
            </div>
          `
          }
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary);">Ghi chú</span>
            <span style="font-weight: 700; text-align: right; max-width: 60%;">${tx.note || "Không có ghi chú"}</span>
          </div>
          ${
            tx.isDebt && !isTransfer
              ? `<div style="display: flex; justify-content: space-between; align-items: center;">
                  <span style="color: var(--text-secondary);">Cho mượn / IOU</span>
                  <span style="font-weight: 800; color: ${tx.debtSettled ? "var(--income)" : "#d97706"};">
                    ${tx.debtSettled ? "✓ Đã thu hồi" : (tx.debtorName ? `Đang cho ${tx.debtorName} mượn` : "Đang cho mượn")}
                  </span>
                </div>`
              : ""
          }
          ${
            tx.receipt
              ? `
            <div style="margin-top: 10px;">
              <span style="font-size: 0.78rem; font-weight: 700; color: var(--text-secondary); display: block; margin-bottom: 6px;">Ảnh hóa đơn đính kèm:</span>
              <img src="${tx.receipt}" style="width: 100%; max-height: 260px; object-fit: contain; border-radius: var(--radius-md); border: 1px solid var(--border-card);" alt="Hóa đơn">
            </div>
          `
              : ""
          }
        </div>

        <div style="display: flex; gap: 7px; margin-bottom: 12px;">
          <button id="copyTxInfoBtn" type="button" class="btn-cta-secondary" style="flex: 1; height: 36px; font-size: 0.74rem; gap: 5px;" title="Sao chép thông tin">
            <i data-lucide="copy" style="width: 14px; height: 14px;"></i>
            <span>Sao chép</span>
          </button>
          ${
            !isTransfer
              ? `
            <button id="duplicateTxBtn" type="button" class="btn-cta-secondary" style="flex: 1; height: 36px; font-size: 0.74rem; gap: 5px; background: var(--primary-glow); color: var(--primary);" title="Nhân bản giao dịch">
              <i data-lucide="copy-plus" style="width: 14px; height: 14px;"></i>
              <span>Nhân bản</span>
            </button>
          `
              : ""
          }
        </div>
        ${
          tx.isDebt && !tx.debtSettled && !isTransfer
            ? `<div class="swipe-container compact" id="swipeTxSettleDebt" data-no-sheet-drag="true" style="margin-bottom: 10px;">
                <div class="swipe-track-fill"></div>
                <div class="swipe-text">Trượt phải · Đã thu hồi ${formatVND(tx.amount)}</div>
                <div class="swipe-thumb">
                  <i data-lucide="hand-coins" style="width: 17px; height: 17px"></i>
                </div>
              </div>`
            : ""
        }
        <div class="swipe-container compact dual-swipe-container" id="swipeTxDetailDual"
          data-left-tone="${!isTransfer ? "danger" : "neutral"}"
          data-right-tone="${!isTransfer ? "primary" : "danger"}"
          data-no-sheet-drag="true">
          <div class="dual-swipe-fill-left"></div>
          <div class="dual-swipe-fill-right"></div>
          <div class="dual-swipe-labels">
            <span class="dual-swipe-lbl left"><i data-lucide="${!isTransfer ? "trash-2" : "x"}" style="width:13px;height:13px"></i><span data-dual-text>${!isTransfer ? "Xóa GD" : "Đóng"}</span></span>
            <span class="dual-swipe-lbl right"><span data-dual-text>${!isTransfer ? "Chỉnh sửa" : "Xóa GD"}</span><i data-lucide="${!isTransfer ? "pencil" : "trash-2"}" style="width:13px;height:13px"></i></span>
          </div>
          <div class="dual-swipe-status"></div>
          <div class="swipe-thumb dual-swipe-thumb">
            <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
          </div>
        </div>
      `;

        if (typeof openModalSmooth === "function") {
          openModalSmooth(modal);
        } else {
          modal.classList.add("active");
        }
        refreshIcons(modal);

        document
          .getElementById("copyTxInfoBtn")
          ?.addEventListener("click", () => {
            const copyText = `${isTransfer ? "Chuyển tiền" : cat.name}: ${isInc ? "+" : "-"}${formatVND(tx.amount)} (${formatDateDisplay(tx.date)}) - Ví: ${wallet.name}${tx.note ? " - " + tx.note : ""}`;
            navigator.clipboard
              .writeText(copyText)
              .then(() => {
                triggerHaptic("success");
                showToast("Đã sao chép thông tin giao dịch!");
              })
              .catch(() => {
                showToast("Không thể sao chép!", true);
              });
          });

        const dupBtn = document.getElementById("duplicateTxBtn");
        if (dupBtn) {
          dupBtn.onclick = () => {
            if (typeof closeModalSmooth === "function") closeModalSmooth(modal);
            else modal.classList.remove("active");
            openTransactionWizard(null, false, {
              step: 3,
              type: tx.type,
              categoryId: tx.categoryId,
              walletId: tx.walletId,
              note: tx.note || "",
              isWork: Boolean(tx.isWork),
              date: getTodayString(),
            });
            State.wizardAmountRaw = String(tx.amount || 0);
            updateWizardAmountDisplay();
            showToast("Đã nhân bản sang phiếu mới!");
          };
        }

        const triggerDeleteTx = () => {
          showConfirmDialog(
            "Xóa giao dịch",
            "Bạn có chắc chắn muốn xóa vĩnh viễn giao dịch này không?",
            async () => {
              await DB.delete("transactions", tx.id);
              State.transactions = State.transactions.filter(
                (t) => t.id !== tx.id,
              );
              if (typeof closeModalSmooth === "function") closeModalSmooth(modal);
              else modal.classList.remove("active");
              showToast("Đã xóa giao dịch!");
              renderAllScreens();
            },
          );
        };

        const swipeSettleDebt = document.getElementById("swipeTxSettleDebt");
        if (swipeSettleDebt && typeof window.attachSlideToConfirm === "function") {
          window.attachSlideToConfirm(swipeSettleDebt, {
            text: `Trượt phải · Đã thu hồi ${formatVND(tx.amount)}`,
            confirmText: "Thả để tạo phiếu thu hồi...",
            doneText: "Đang tất toán...",
            thumbIcon: "hand-coins",
            onConfirm: async () => {
              if (typeof closeModalSmooth === "function") closeModalSmooth(modal);
              else modal.classList.remove("active");
              if (typeof settleDebtTransaction === "function") {
                await settleDebtTransaction(tx.id);
              }
            },
          });
        }

        const swipeTxDual = document.getElementById("swipeTxDetailDual");
        if (swipeTxDual && typeof window.attachDualSlideAction === "function") {
          window.attachDualSlideAction(swipeTxDual, !isTransfer
            ? {
                leftLabel: "Xóa GD",
                leftConfirmText: "Thả để xóa...",
                rightLabel: "Chỉnh sửa",
                rightConfirmText: "Thả để sửa...",
                leftTone: "danger",
                rightTone: "primary",
                onLeft: triggerDeleteTx,
                onRight: () => {
                  if (typeof closeModalSmooth === "function") closeModalSmooth(modal);
                  else modal.classList.remove("active");
                  openTransactionWizard(tx.id, false);
                },
              }
            : {
                leftLabel: "Đóng",
                leftConfirmText: "Thả để đóng",
                rightLabel: "Xóa GD",
                rightConfirmText: "Thả để xóa...",
                leftTone: "neutral",
                rightTone: "danger",
                onLeft: () => {
                  if (typeof closeModalSmooth === "function") closeModalSmooth(modal);
                  else modal.classList.remove("active");
                },
                onRight: triggerDeleteTx,
              }
          );
        }
      }


