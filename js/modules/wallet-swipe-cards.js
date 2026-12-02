      /* ==========================================================================
       WALLET SWIPE ACTION CONTROLLER (SWIPE LEFT TO REVEAL EDIT & DELETE)
       Cử chỉ: Kéo thẻ ví từ phải sang trái -> 2 nút Sửa & Xóa hiện to dần (scale 0 -> 1)
       Khi đóng: 2 nút thu nhỏ dần về 0 (scale 1 -> 0)
       ========================================================================== */
      let currentlyOpenWalletSwipeWrapper = null;

      function closeCurrentWalletSwipe() {
        if (!currentlyOpenWalletSwipeWrapper) return;
        const card =
          currentlyOpenWalletSwipeWrapper.querySelector(".wallet-card-item");
        const editBtn = currentlyOpenWalletSwipeWrapper.querySelector(
          ".wallet-action-btn.edit-btn",
        );
        const deleteBtn = currentlyOpenWalletSwipeWrapper.querySelector(
          ".wallet-action-btn.delete-btn",
        );
        if (card) card.style.transform = "translateX(0px)";
        if (editBtn) {
          editBtn.style.transform = "scale(0)";
          editBtn.style.opacity = "0";
        }
        if (deleteBtn) {
          deleteBtn.style.transform = "scale(0)";
          deleteBtn.style.opacity = "0";
        }
        currentlyOpenWalletSwipeWrapper.classList.remove("swiped-open");
        currentlyOpenWalletSwipeWrapper = null;
      }

      function createWalletCardElement(
        w,
        bal,
        pctOfTotal,
        currentAvailableBalance,
      ) {
        const wrapper = document.createElement("div");
        wrapper.className = "wallet-swipe-wrapper";

        wrapper.innerHTML = `
        <div class="wallet-swipe-actions">
          <button class="wallet-action-btn edit-btn" title="Chỉnh sửa ví">
            <i data-lucide="pencil" style="width: 17px; height: 17px;"></i>
            <span>Sửa</span>
          </button>
          <button class="wallet-action-btn delete-btn" title="Xóa ví">
            <i data-lucide="trash-2" style="width: 17px; height: 17px;"></i>
            <span>Xóa</span>
          </button>
        </div>

        <div class="wallet-card-item" style="border-left: 4px solid ${w.color || "#34D399"};">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1;">
              <div style="width: 40px; height: 40px; border-radius: 11px; background: ${w.color || "#34D399"}20; color: ${w.color || "#34D399"}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <i data-lucide="${w.icon || "wallet"}" style="width: 20px; height: 20px;"></i>
              </div>
              <div style="min-width: 0; flex: 1;">
                <div style="display: flex; align-items: center; gap: 5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                  <span style="font-size: 0.9rem; font-weight: 800; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${w.name}</span>
                  ${w.isDefault ? '<span class="tx-badge" style="background: rgba(45,212,191,0.14); color: var(--mint); font-size: 0.62rem; flex-shrink: 0;">Mặc định</span>' : ""}
                </div>
                <div style="font-size: 0.68rem; color: var(--text-secondary); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                  ${
                    w.type === "credit" && w.creditLimit > 0
                      ? `Tín dụng · Còn ${formatVND(Math.max(0, w.creditLimit + bal))} / ${formatVND(w.creditLimit)} · Chốt ng.${w.statementDay || 20}`
                      : (w.type === "asset" && w.assetQty > 0
                          ? `Tích sản · ${w.assetQty} ${w.assetUnitName || "đv"} × ${formatVND(w.assetUnitRate || 0)}`
                          : (currentAvailableBalance > 0 ? `Chiếm ${pctOfTotal}% tài sản` : "Ví hoạt động"))
                  }
                </div>
              </div>
            </div>
            <div style="text-align: right; flex-shrink: 0; white-space: nowrap;">
              <div style="font-size: 1.05rem; font-weight: 800; color: var(--text-primary); letter-spacing: -0.01em;">
                ${State.isBalanceHidden ? "•••••• ₫" : formatVND(bal)}
              </div>
            </div>
          </div>

          <div style="display: flex; gap: 8px; border-top: 1px solid var(--border-subtle); padding-top: 10px; margin-top: 4px;">
            <button type="button" class="btn-cta-secondary btn-wallet-transfer" style="flex: 1; padding: 7px 10px; font-size: 0.74rem; display: flex; align-items: center; justify-content: center; gap: 5px;">
              <i data-lucide="arrow-left-right" style="width: 13px; height: 13px; color: var(--primary);"></i>
              Chuyển tiền
            </button>
            <button type="button" class="btn-cta-secondary btn-wallet-txs" style="flex: 1; padding: 7px 10px; font-size: 0.74rem; display: flex; align-items: center; justify-content: center; gap: 5px;">
              <i data-lucide="receipt" style="width: 13px; height: 13px; color: var(--mint);"></i>
              Sổ giao dịch
            </button>
          </div>
        </div>
      `;

        const card = wrapper.querySelector(".wallet-card-item");
        const editBtn = wrapper.querySelector(".wallet-action-btn.edit-btn");
        const deleteBtn = wrapper.querySelector(
          ".wallet-action-btn.delete-btn",
        );
        const transferBtn = wrapper.querySelector(".btn-wallet-transfer");
        const txsBtn = wrapper.querySelector(".btn-wallet-txs");

        // Các nút thao tác trong card
        transferBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          openTransferModal();
          setTimeout(() => {
            const sel = document.getElementById("transferFromWalletSelect");
            if (sel) sel.value = w.id;
          }, 50);
        });

        txsBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          State.txFilter = "all";
          State.txSearch = w.name;
          switchActiveScreen("transactions");
          const searchInput = document.getElementById("txSearchInput");
          if (searchInput) searchInput.value = w.name;
        });

        // Cài đặt cử chỉ Pointer Drag Vuốt từ phải sang trái
        let isPointerDown = false;
        let startX = 0;
        let startY = 0;
        let currentOffsetX = 0;
        let isSwiping = false;
        let hasDragged = false;
        const snapWidth = -116; // Chiều rộng vừa khớp 2 nút tròn

        const updateScale = (progress) => {
          // Phóng to dần 2 nút từ 0 lên 1 khi kéo từ phải sang trái
          const p = Math.min(Math.max(progress, 0), 1);
          const scaleVal = 0.05 + 0.95 * p;
          editBtn.style.transform = `scale(${scaleVal})`;
          editBtn.style.opacity = `${p}`;
          deleteBtn.style.transform = `scale(${scaleVal})`;
          deleteBtn.style.opacity = `${p}`;
        };

        card.addEventListener("pointerdown", (e) => {
          if (e.target.closest("button")) return;
          if (e.button !== 0 && e.pointerType === "mouse") return;
          if (
            currentlyOpenWalletSwipeWrapper &&
            currentlyOpenWalletSwipeWrapper !== wrapper
          ) {
            closeCurrentWalletSwipe();
          }
          isPointerDown = true;
          hasDragged = false;
          isSwiping = false;
          startX = e.clientX;
          startY = e.clientY;
          currentOffsetX = wrapper.classList.contains("swiped-open")
            ? snapWidth
            : 0;
        });

        card.addEventListener("pointermove", (e) => {
          if (!isPointerDown) return;
          const deltaX = e.clientX - startX;
          const deltaY = e.clientY - startY;

          if (!isSwiping) {
            if (Math.abs(deltaX) > 7 && Math.abs(deltaX) > Math.abs(deltaY)) {
              isSwiping = true;
              hasDragged = true;
              try {
                card.setPointerCapture(e.pointerId);
              } catch {}
              wrapper.classList.add("dragging");
              card.classList.add("dragging");
            } else if (Math.abs(deltaY) > 8) {
              isPointerDown = false;
              return;
            }
          }

          if (isSwiping) {
            let newX = currentOffsetX + deltaX;
            if (newX > 0) newX = newX * 0.2;
            if (newX < snapWidth) {
              newX = snapWidth + (newX - snapWidth) * 0.25;
            }

            card.style.transform = `translateX(${newX}px)`;

            const dist = Math.max(0, -newX);
            const progress = Math.min(dist / Math.abs(snapWidth), 1);
            updateScale(progress);
          }
        });

        const finishSwipe = () => {
          if (!isPointerDown) return;
          isPointerDown = false;

          if (isSwiping) {
            wrapper.classList.remove("dragging");
            card.classList.remove("dragging");

            const matrix = new DOMMatrix(
              window.getComputedStyle(card).transform,
            );
            const curX = matrix.m41;

            if (curX < -45) {
              card.style.transform = `translateX(${snapWidth}px)`;
              editBtn.style.transform = "scale(1)";
              editBtn.style.opacity = "1";
              deleteBtn.style.transform = "scale(1)";
              deleteBtn.style.opacity = "1";
              wrapper.classList.add("swiped-open");
              currentlyOpenWalletSwipeWrapper = wrapper;
            } else {
              card.style.transform = "translateX(0px)";
              editBtn.style.transform = "scale(0)";
              editBtn.style.opacity = "0";
              deleteBtn.style.transform = "scale(0)";
              deleteBtn.style.opacity = "0";
              wrapper.classList.remove("swiped-open");
              if (currentlyOpenWalletSwipeWrapper === wrapper)
                currentlyOpenWalletSwipeWrapper = null;
            }
          }
        };

        card.addEventListener("pointerup", (e) => {
          try {
            card.releasePointerCapture(e.pointerId);
          } catch {}
          finishSwipe();
        });

        card.addEventListener("pointercancel", () => {
          finishSwipe();
        });

        // Nhấp vào thẻ
        card.addEventListener("click", (e) => {
          if (e.target.closest("button")) return;
          if (hasDragged) return;

          if (wrapper.classList.contains("swiped-open")) {
            closeCurrentWalletSwipe();
            return;
          }

          // Mở chỉnh sửa ví khi chạm vào thẻ
          openEditWalletModal(w.id);
        });

        // Bấm nút Sửa
        editBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          closeCurrentWalletSwipe();
          openEditWalletModal(w.id);
        });

        // Bấm nút Xóa
        deleteBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          closeCurrentWalletSwipe();
          deleteWalletPrompt(w.id);
        });

        return wrapper;
      }


