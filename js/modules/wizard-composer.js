      function resetReceiptPreview() {
        State.wizardReceiptBlob = null;
        State.wizardReceiptDataUrl = null;
        const prevFull = document.getElementById("receiptPreviewFull");
        if (prevFull) {
          prevFull.src = "";
          prevFull.style.display = "none";
        }
        const previewBox = document.getElementById("receiptPreviewBox");
        if (previewBox) previewBox.style.display = "none";
        const liveSection = document.getElementById("cameraLiveSection");
        if (liveSection) liveSection.style.display = "block";
        const cam = document.getElementById("cameraFileInput");
        if (cam) cam.value = "";
        const gal = document.getElementById("galleryFileInput");
        if (gal) gal.value = "";
        const step3Status = document.getElementById("step3ReceiptStatusText");
        if (step3Status) step3Status.textContent = "Chưa có ảnh hóa đơn";

        if (State.wizardStep === 1) {
          startLiveCamera();
        }
      }

      let step1AutoAdvanceTimer = null;
      async function handleReceiptImageSelected(file) {
        if (!file) return;
        showToast("Đang tối ưu hóa hóa đơn...");
        stopLiveCamera();

        try {
          const compressed = await compressImageFile(file);
          State.wizardReceiptBlob = compressed.blob;
          State.wizardReceiptDataUrl = compressed.dataUrl;

          const prevFull = document.getElementById("receiptPreviewFull");
          const previewBox = document.getElementById("receiptPreviewBox");
          const liveSection = document.getElementById("cameraLiveSection");
          const sizeBadge = document.getElementById("receiptSizeBadge");

          if (liveSection) liveSection.style.display = "none";
          if (prevFull) {
            prevFull.src = compressed.dataUrl;
            prevFull.style.display = "block";
          }
          if (previewBox) previewBox.style.display = "flex";
          if (sizeBadge)
            sizeBadge.textContent = `${(compressed.sizeBytes / 1024).toFixed(0)} KB (Đạt chuẩn <200KB)`;

          const step3Status = document.getElementById("step3ReceiptStatusText");
          if (step3Status)
            step3Status.textContent = `Đã đính kèm ảnh (${(compressed.sizeBytes / 1024).toFixed(0)} KB)`;

          showToast(
            `Đã lưu ảnh (${(compressed.sizeBytes / 1024).toFixed(0)} KB) · Đang chuyển bước 2...`,
          );
          lucide.createIcons();

          // Tự động chuyển sang Bước 2 ngay sau khi chụp ảnh hoặc chọn ảnh thành công
          clearTimeout(step1AutoAdvanceTimer);
          step1AutoAdvanceTimer = setTimeout(() => {
            goToWizardStep(2);
          }, 320);
        } catch (err) {
          console.error("Compression error:", err);
          showToast("Không thể xử lý ảnh, chuyển sang bước 2...", true);
          clearTimeout(step1AutoAdvanceTimer);
          step1AutoAdvanceTimer = setTimeout(() => {
            goToWizardStep(2);
          }, 400);
        }
      }

      function updateWizardTypeCards() {
        const expCard = document.getElementById("step2CardExpense");
        const incCard = document.getElementById("step2CardIncome");
        const expPill = document.getElementById("wizardTypeExpensePill");
        const incPill = document.getElementById("wizardTypeIncomePill");
        const catTypeLabel = document.getElementById("wizardCatTypeLabel");
        const catTypeBadge = document.getElementById("wizardCatTypeBadge");
        const amtDisplay = document.getElementById("wizardAmountDisplay");

        if (State.wizardType === "expense") {
          if (expCard) expCard.classList.add("active");
          if (incCard) incCard.classList.remove("active");
          if (expPill) expPill.classList.add("active");
          if (incPill) incPill.classList.remove("active");
          if (catTypeLabel) catTypeLabel.textContent = "Chi tiêu";
          if (catTypeBadge) {
            catTypeBadge.textContent = "Chi tiêu";
            catTypeBadge.style.background = "var(--expense-bg)";
            catTypeBadge.style.color = "var(--expense)";
          }
          if (amtDisplay) amtDisplay.style.color = "var(--text-primary)";
        } else {
          if (expCard) expCard.classList.remove("active");
          if (incCard) incCard.classList.add("active");
          if (expPill) expPill.classList.remove("active");
          if (incPill) incPill.classList.add("active");
          if (catTypeLabel) catTypeLabel.textContent = "Thu nhập";
          if (catTypeBadge) {
            catTypeBadge.textContent = "Thu nhập";
            catTypeBadge.style.background = "var(--income-bg)";
            catTypeBadge.style.color = "var(--income)";
          }
          if (amtDisplay) amtDisplay.style.color = "var(--income)";
        }

        renderWizardCategoryGrid();
      }

      function updateWizardTypeToggle() {
        updateWizardTypeCards();
      }

      function updateWizardAmountDisplay() {
        const display = document.getElementById("wizardAmountDisplay");
        const val = parseInt(State.wizardAmountRaw, 10) || 0;
        if (display) display.textContent = formatNumberOnly(val);
      }

      function renderWizardCategoryGrid() {
        const grid = document.getElementById("wizardCategoryGrid");
        if (!grid) return;
        grid.innerHTML = "";

        const cats = State.categories.filter(
          (c) => c.type === State.wizardType,
        );
        if (!cats.some((c) => c.id === State.wizardCategoryId)) {
          State.wizardCategoryId = cats[0]?.id || null;
        }

        if (cats.length === 0) {
          grid.innerHTML =
            '<div style="grid-column: 1/-1; text-align: center; font-size: 0.78rem; color: var(--text-secondary); padding: 14px 0;">Chưa có danh mục nào cho loại này.</div>';
          return;
        }

        cats.forEach((cat) => {
          const isSelected = cat.id === State.wizardCategoryId;
          const item = document.createElement("div");
          item.style.padding = "8px 4px";
          item.style.borderRadius = "var(--radius-sm)";
          item.style.display = "flex";
          item.style.flexDirection = "column";
          item.style.alignItems = "center";
          item.style.justifyContent = "center";
          item.style.cursor = "pointer";
          item.style.background = isSelected
            ? "var(--primary-light)"
            : "var(--bg-card)";
          item.style.border = isSelected
            ? "2px solid var(--primary)"
            : "1px solid var(--border-card)";
          item.style.boxShadow = isSelected ? "var(--shadow-sm)" : "none";
          item.style.transition = "all 0.15s var(--ease-spring)";
          item.style.minWidth = "0";
          item.style.boxSizing = "border-box";
          item.style.overflow = "hidden";

          item.onclick = () => {
            State.wizardCategoryId = cat.id;
            renderWizardCategoryGrid();
          };

          item.innerHTML = `
          <div style="width: 32px; height: 32px; border-radius: 9px; background: ${cat.color}25; color: ${cat.color}; display: flex; align-items: center; justify-content: center; margin-bottom: 4px;">
            <i data-lucide="${cat.icon || "tag"}" style="width: 16px; height: 16px;"></i>
          </div>
          <span style="font-size: 0.68rem; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;">${cat.name}</span>
        `;
          grid.appendChild(item);
        });

        lucide.createIcons();
      }

      function populateWizardReviewCard() {
        const amt = parseInt(State.wizardAmountRaw, 10) || 0;
        const isInc = State.wizardType === "income";
        const cat = State.categories.find(
          (c) => c.id === State.wizardCategoryId,
        ) || { name: "Khác", icon: "tag", color: "#CBD5E1" };
        const dateVal =
          document.getElementById("wizardDateInput").value || getTodayString();
        const wallet = State.wallets.find(
          (w) => w.id === document.getElementById("wizardWalletSelect").value,
        ) || { name: "Tiền mặt" };
        const noteVal = document.getElementById("wizardNoteInput").value.trim();
        const isWork = document.getElementById("wizardIsWorkToggle").checked;
        const locVal = document
          .getElementById("wizardLocationInput")
          ?.value.trim();

        const amtEl = document.getElementById("reviewAmountText");
        if (amtEl) {
          amtEl.textContent = (isInc ? "+" : "-") + formatVND(amt);
          amtEl.style.color = isInc ? "var(--income)" : "var(--expense)";
        }

        const typeEl = document.getElementById("reviewTypeText");
        if (typeEl) {
          typeEl.textContent = isInc ? "Thu nhập" : "Chi tiêu";
          typeEl.style.color = isInc ? "var(--income)" : "var(--expense)";
          typeEl.style.background = isInc
            ? "var(--income-bg)"
            : "var(--expense-bg)";
        }

        const catNameEl = document.getElementById("reviewCategoryName");
        if (catNameEl) catNameEl.textContent = cat.name;

        const catIconBox = document.getElementById("reviewCategoryIconBox");
        if (catIconBox) {
          catIconBox.style.background = (cat.color || "#34D399") + "25";
          catIconBox.style.color = cat.color || "#34D399";
          catIconBox.innerHTML = `<i data-lucide="${cat.icon || "tag"}" style="width: 26px; height: 26px;"></i>`;
        }

        const walletEl = document.getElementById("reviewWalletText");
        if (walletEl) walletEl.textContent = wallet.name;

        const dateEl = document.getElementById("reviewDateText");
        if (dateEl) dateEl.textContent = formatDateWithWeekday(dateVal);

        const workEl = document.getElementById("reviewWorkText");
        if (workEl) workEl.textContent = isWork ? "Có (Work Finance)" : "Không";

        const noteEl = document.getElementById("reviewNoteText");
        if (noteEl) noteEl.textContent = noteVal || "Không có ghi chú";

        const locRow = document.getElementById("reviewLocationRow");
        const locText = document.getElementById("reviewLocationText");
        if (locRow && locText) {
          if (locVal) {
            locRow.style.display = "flex";
            locText.textContent = locVal;
          } else {
            locRow.style.display = "none";
          }
        }

        const receiptRow = document.getElementById("reviewReceiptRow");
        const receiptImg = document.getElementById("reviewReceiptImg");
        if (receiptRow && receiptImg) {
          if (State.wizardReceiptDataUrl) {
            receiptRow.style.display = "flex";
            receiptImg.src = State.wizardReceiptDataUrl;
          } else {
            receiptRow.style.display = "none";
            receiptImg.src = "";
          }
        }

        lucide.createIcons();
      }

      /* ==========================================================================
       12. FIXED SWIPE TO APPLY COMPONENT (PRECISE 95% THRESHOLD + ATOMIC COMMIT)
       ========================================================================== */
      let swipeContainer = null;
      let swipeThumb = null;
      let swipeTrackFill = null;
      let swipeText = null;
      let swipeThumbIcon = null;

      let isDragging = false;
      let startX = 0;
      let currentX = 0;
      let maxDrag = 0;
      let isSubmitting = false;

      function ensureWizardSwipeRefs() {
        if (!swipeContainer) swipeContainer = document.getElementById("swipeToSave");
        if (!swipeThumb) swipeThumb = document.getElementById("swipeThumb");
        if (!swipeTrackFill) swipeTrackFill = document.getElementById("swipeTrackFill");
        if (!swipeText) swipeText = document.getElementById("swipeText");
        if (!swipeThumbIcon) swipeThumbIcon = document.getElementById("swipeThumbIcon");
        return Boolean(swipeContainer && swipeThumb && swipeTrackFill && swipeText && swipeThumbIcon);
      }

      function resetSwipeSlider() {
        currentX = 0;
        isDragging = false;
        if (!ensureWizardSwipeRefs()) return;
        swipeThumb.classList.add("springing");
        swipeTrackFill.classList.add("springing");
        swipeThumb.style.transform = "translateX(0px)";
        swipeTrackFill.style.width = "0px";
        swipeText.textContent = "Trượt để lưu giao dịch";
        swipeThumbIcon.setAttribute("data-lucide", "arrow-right");
        lucide.createIcons();

        setTimeout(() => {
          swipeThumb.classList.remove("springing");
          swipeTrackFill.classList.remove("springing");
        }, 350);
      }

      function initSwipeToApply() {
        if (!ensureWizardSwipeRefs()) return;
        if (swipeThumb.dataset.swipeBound === "true") return;
        swipeThumb.dataset.swipeBound = "true";

        const onPointerDown = (e) => {
          if (isSubmitting) return;
          isDragging = true;
          startX = e.clientX;
          currentX = 0;
          maxDrag = swipeContainer.clientWidth - swipeThumb.clientWidth - 10;
          try {
            swipeThumb.setPointerCapture(e.pointerId);
          } catch {}
          swipeThumb.classList.remove("springing");
          swipeTrackFill.classList.remove("springing");
        };

        const onPointerMove = (e) => {
          if (!isDragging || isSubmitting) return;
          const deltaX = e.clientX - startX;
          currentX = Math.max(0, Math.min(deltaX, maxDrag));

          swipeThumb.style.transform = `translateX(${currentX}px)`;
          swipeTrackFill.style.width = `${currentX + 50}px`;

          const progress = maxDrag > 0 ? currentX / maxDrag : 0;
          if (progress >= 0.85) swipeText.textContent = "Thả để xác nhận...";
          else swipeText.textContent = "Trượt để lưu giao dịch";
        };

        const onPointerUp = async (e) => {
          if (!isDragging || isSubmitting) return;
          isDragging = false;
          try {
            swipeThumb.releasePointerCapture(e.pointerId);
          } catch {}

          const progress = maxDrag > 0 ? currentX / maxDrag : 0;

          // PRECISE 95% THRESHOLD REQUIREMENT
          if (progress >= 0.95) {
            isSubmitting = true;
            swipeThumb.style.transform = `translateX(${maxDrag}px)`;
            swipeTrackFill.style.width = "100%";

            await executeSaveTransaction();
            isSubmitting = false;
          } else {
            resetSwipeSlider();
          }
        };

        swipeThumb.addEventListener("pointerdown", onPointerDown);
        swipeThumb.addEventListener("pointermove", onPointerMove);
        swipeThumb.addEventListener("pointerup", onPointerUp);
        swipeThumb.addEventListener("pointercancel", () => {
          isDragging = false;
          resetSwipeSlider();
        });
      }

      async function executeSaveTransaction(isQuickSave = false) {
        const amt = parseInt(State.wizardAmountRaw, 10) || 0;
        const dateVal = document.getElementById("wizardDateInput").value;
        const noteVal = document.getElementById("wizardNoteInput").value.trim();
        const isWork = document.getElementById("wizardIsWorkToggle").checked;
        const walletId =
          document.getElementById("wizardWalletSelect").value || "w_cash";
        const locInputVal = document
          .getElementById("wizardLocationInput")
          ?.value.trim();

        if (!amt || amt <= 0) {
          if (typeof shakeFormInput === "function") {
            shakeFormInput("wizardAmountDisplayBox", "Số tiền giao dịch phải lớn hơn 0!");
          } else {
            showToast("Số tiền giao dịch phải lớn hơn 0!", true);
          }
          if (!isQuickSave) resetSwipeSlider();
          return;
        }

        if (!State.wizardCategoryId) {
          showToast("Vui lòng chọn danh mục!", true);
          if (!isQuickSave) resetSwipeSlider();
          return;
        }

        if (!dateVal) {
          if (typeof shakeFormInput === "function") {
            shakeFormInput("wizardDateInput", "Vui lòng chọn ngày giao dịch!");
          } else {
            showToast("Vui lòng chọn ngày giao dịch!", true);
          }
          if (!isQuickSave) resetSwipeSlider();
          return;
        }

        let locData = null;
        if (locInputVal) {
          locData = {
            address: locInputVal,
            lat: State.wizardLocation?.lat || null,
            lng: State.wizardLocation?.lng || null,
          };
        }

        const txRecord = {
          id:
            State.editingTxId ||
            "tx_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
          amount: amt,
          type: State.wizardType,
          categoryId: State.wizardCategoryId,
          walletId: walletId,
          date: dateVal,
          note: noteVal,
          isWork: isWork,
          location: locData,
          receipt: State.wizardReceiptDataUrl || null,
          updatedAt: Date.now(),
          createdAt: State.editingTxId
            ? State.transactions.find((t) => t.id === State.editingTxId)
                ?.createdAt || Date.now()
            : Date.now(),
        };

        try {
          // COMMIT TO INDEXEDDB FIRST!
          await DB.put("transactions", txRecord);

          // ONLY RUN SUCCESS ANIMATIONS & CONFETTI AFTER INDEXEDDB SUCCESS!
          if (!isQuickSave && typeof swipeThumbIcon !== "undefined" && swipeThumbIcon) {
            swipeThumbIcon.setAttribute("data-lucide", "check");
            refreshIcons(swipeThumbIcon.parentElement);
          }

          if (navigator.vibrate) navigator.vibrate([35, 25, 50]);
          launchConfetti();
          if (window.FinMasterMotion?.burst) {
            window.FinMasterMotion.burst(
              window.innerWidth * 0.5,
              window.innerHeight * 0.45,
              txRecord.type === "income" ? ["💚", "✨", "🚀"] : ["✨", "⚡", "🧾"],
            );
          }
          if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
          const catObj = State.categories.find(
            (c) => c.id === txRecord.categoryId,
          );
          triggerMoneyFlyAnimation(txRecord.type, catObj);

          // Update in-memory state
          if (State.editingTxId) {
            const idx = State.transactions.findIndex(
              (t) => t.id === State.editingTxId,
            );
            if (idx !== -1) State.transactions[idx] = txRecord;
            showToast("Đã cập nhật giao dịch!");
          } else {
            State.transactions.unshift(txRecord);
            showToast("Đã lưu giao dịch!");
          }

          setTimeout(
            () => {
              closeTransactionWizard();
              renderAllScreens();
            },
            isQuickSave ? 280 : 620,
          );
        } catch (err) {
          console.error("Save failed:", err);
          showToast("Lỗi khi ghi dữ liệu vào IndexedDB!", true);
          if (!isQuickSave) resetSwipeSlider();
        }
      }

