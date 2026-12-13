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
        const camBar = document.getElementById("step1CameraBar");
        if (camBar) camBar.style.display = "grid";
        const shutterLbl = document.getElementById("cameraShutterLbl");
        if (shutterLbl) shutterLbl.textContent = "Chụp ảnh";
        const skipLbl = document.getElementById("step1SkipBtnLabel");
        if (skipLbl) skipLbl.textContent = "Bỏ qua";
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
          const camBar = document.getElementById("step1CameraBar");
          if (camBar) camBar.style.display = "grid";
          const shutterLbl = document.getElementById("cameraShutterLbl");
          if (shutterLbl) shutterLbl.textContent = "Chụp lại";
          const skipLbl = document.getElementById("step1SkipBtnLabel");
          if (skipLbl) skipLbl.textContent = "Tiếp tục";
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
        const amtInput = document.getElementById("wizardAmountInput");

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
          if (amtInput) amtInput.style.color = "var(--text-primary)";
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
          if (amtInput) amtInput.style.color = "var(--income)";
        }

        renderWizardCategoryGrid();
      }

      function updateWizardTypeToggle() {
        updateWizardTypeCards();
      }

      function renderWizardQuickAmountChips() {
        const bar = document.getElementById("wizardStep3ChipBar");
        if (!bar) return;
        const { habitAmounts } =
          typeof getSmartHabitPresets === "function"
            ? getSmartHabitPresets()
            : { habitAmounts: [] };
        const habitBtns = (habitAmounts || [])
          .filter((h) => h.amount > 0)
          .map(
            (h) =>
              `<button type="button" class="chip-btn quick-chip-btn wizard-quick-chip wizard-habit-chip" data-set="${h.amount}" title="Số tiền hay chi gần đây">${h.isHabit ? "⚡" : ""}${h.label}</button>`,
          )
          .join("");
        const fixedAdds = [
          { amt: 50000, lbl: "+50k" },
          { amt: 100000, lbl: "+100k" },
          { amt: 500000, lbl: "+500k" },
          { amt: 1000000, lbl: "+1Tr" },
          { amt: 5000000, lbl: "+5Tr" },
        ]
          .map(
            (f) =>
              `<button type="button" class="chip-btn quick-chip-btn wizard-quick-chip" data-add="${f.amt}">${f.lbl}</button>`,
          )
          .join("");
        bar.innerHTML = `${habitBtns}${fixedAdds}<button type="button" class="chip-btn quick-chip-btn wizard-quick-chip wizard-quick-chip-danger" id="chipClearAmount">Xóa</button>`;
      }
      window.renderWizardQuickAmountChips = renderWizardQuickAmountChips;

      function updateWizardAmountDisplay() {
        const display = document.getElementById("wizardAmountDisplay");
        const amtInput = document.getElementById("wizardAmountInput");
        const stickyVal = document.getElementById("wizardStickyAmountVal");
        const val = parseInt(State.wizardAmountRaw, 10) || 0;
        if (display) display.textContent = formatNumberOnly(val);
        if (stickyVal) stickyVal.textContent = `${formatNumberOnly(val)} ₫`;
        if (amtInput && document.activeElement !== amtInput) {
          amtInput.value = val > 0 ? formatNumberOnly(val) : "";
        }
        if (typeof window.syncWizardQuickPresetPreview === "function") {
          window.syncWizardQuickPresetPreview();
        }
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
            if (typeof window.syncWizardQuickPresetPreview === "function") {
              window.syncWizardQuickPresetPreview();
            }
            const numpad = document.querySelector(".step3-numpad");
            if (numpad && !numpad.classList.contains("collapsed") && typeof setWizardNumpadCollapsed === "function") {
              setWizardNumpadCollapsed(true);
            }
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

        const isDebt = Boolean(document.getElementById("wizardIsDebtToggle")?.checked);
        const debtorName = document.getElementById("wizardBorrowerInput")?.value.trim() || "";
        const debtRow = document.getElementById("reviewDebtRow");
        const debtText = document.getElementById("reviewDebtText");
        const isSplitReview =
          !State.editingTxId &&
          State.wizardType === "expense" &&
          Boolean(document.getElementById("wizardSplitToggle")?.checked) &&
          typeof computeSplitBillShares === "function";
        if (debtRow && debtText) {
          if (isSplitReview) {
            const s = computeSplitBillShares(
              amt,
              document.getElementById("wizardSplitCountInput")?.value,
              document.getElementById("wizardSplitNamesInput")?.value,
            );
            debtRow.style.display = "flex";
            debtText.textContent = `Chia ${s.count} người · Tạo ${s.othersCount} IOU (${formatVND(s.totalOwed)})`;
          } else if (isDebt && State.wizardType === "expense") {
            debtRow.style.display = "flex";
            debtText.textContent = debtorName ? `Cho ${debtorName} mượn` : "Đang cho mượn";
          } else {
            debtRow.style.display = "none";
          }
        }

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

        const qpRow = document.getElementById("reviewQuickPresetRow");
        const qpText = document.getElementById("reviewQuickPresetText");
        const saveQp = Boolean(document.getElementById("wizardSaveQuickPresetToggle")?.checked);
        if (qpRow && qpText) {
          if (saveQp) {
            const qpLabel = typeof buildQuickPresetLabel === "function"
              ? buildQuickPresetLabel({ note: noteVal, categoryId: State.wizardCategoryId, amount: amt })
              : (noteVal || cat.name || "Ghi nhanh");
            qpRow.style.display = "flex";
            qpText.textContent = qpLabel;
          } else {
            qpRow.style.display = "none";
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
        isSubmitting = false;
        if (!ensureWizardSwipeRefs()) return;
        swipeContainer._slideController?.reset?.();
        swipeText.textContent = "Trượt sang phải để xác nhận lưu";
        swipeThumbIcon.setAttribute("data-lucide", "arrow-right");
        if (window.lucide?.createIcons) lucide.createIcons();
      }

      function initSwipeToApply() {
        if (!ensureWizardSwipeRefs()) return;
        if (typeof window.attachSlideToConfirm === "function") {
          window.attachSlideToConfirm(swipeContainer, {
            text: "Trượt sang phải để xác nhận lưu",
            confirmText: "Thả để lưu giao dịch...",
            doneText: "Đang lưu giao dịch...",
            thumbIcon: "arrow-right",
            threshold: 0.88,
            onConfirm: async () => {
              if (isSubmitting) return;
              isSubmitting = true;
              try {
                await executeSaveTransaction();
              } finally {
                isSubmitting = false;
              }
            },
          });
        }
      }

      async function executeSaveTransaction(isQuickSave = false) {
        const amt = parseInt(State.wizardAmountRaw, 10) || 0;
        const dateVal = document.getElementById("wizardDateInput").value;
        const noteVal = document.getElementById("wizardNoteInput").value.trim();
        const isWork = document.getElementById("wizardIsWorkToggle").checked;
        const isDebt = Boolean(document.getElementById("wizardIsDebtToggle")?.checked) && State.wizardType === "expense";
        const debtorName = isDebt ? (document.getElementById("wizardBorrowerInput")?.value.trim() || "") : "";
        const existingEditingTx = State.editingTxId ? State.transactions.find((t) => t.id === State.editingTxId) : null;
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

        const isSplitBill =
          !State.editingTxId &&
          State.wizardType === "expense" &&
          Boolean(document.getElementById("wizardSplitToggle")?.checked) &&
          typeof computeSplitBillShares === "function";
        const splitData = isSplitBill
          ? computeSplitBillShares(
              amt,
              document.getElementById("wizardSplitCountInput")?.value,
              document.getElementById("wizardSplitNamesInput")?.value,
            )
          : null;

        const baseNow = Date.now();
        const splitGroupId = splitData ? `split_${baseNow}` : null;
        const txRecord = {
          id:
            State.editingTxId ||
            "tx_" + baseNow + "_" + Math.floor(Math.random() * 1000),
          amount: splitData ? splitData.myShare : amt,
          type: State.wizardType,
          categoryId: State.wizardCategoryId,
          walletId: walletId,
          date: dateVal,
          note: splitData
            ? `${noteVal || "Chia nhóm"} (Phần tôi 1/${splitData.count})`
            : noteVal,
          isWork: isWork,
          isDebt: splitData ? false : isDebt,
          debtorName: splitData ? "" : debtorName,
          debtSettled: !splitData && isDebt ? Boolean(existingEditingTx?.debtSettled) : false,
          splitGroupId: splitGroupId,
          location: locData,
          receipt: State.wizardReceiptDataUrl || null,
          updatedAt: baseNow,
          createdAt: State.editingTxId
            ? State.transactions.find((t) => t.id === State.editingTxId)
                ?.createdAt || baseNow
            : baseNow,
        };

        const commitWizardRecords = async () => {
          // COMMIT TO INDEXEDDB FIRST!
          await DB.put("transactions", txRecord);
          const extraDebtTxs = [];
          if (splitData && splitData.friendShares.length > 0) {
            for (let i = 0; i < splitData.friendShares.length; i++) {
              const fs = splitData.friendShares[i];
              const dTx = {
                id: `tx_split_${baseNow}_${i + 1}`,
                amount: fs.amount,
                type: "expense",
                categoryId: State.wizardCategoryId,
                walletId: walletId,
                date: dateVal,
                note: `${noteVal || "Chia bill"} (Ứng hộ ${fs.debtorName})`,
                isWork: isWork,
                isDebt: true,
                debtorName: fs.debtorName,
                debtSettled: false,
                splitGroupId: splitGroupId,
                location: locData,
                createdAt: baseNow + i + 1,
              };
              await DB.put("transactions", dTx);
              extraDebtTxs.push(dTx);
            }
          }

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
          if (typeof launchSaveFlightParticle === "function") {
            launchSaveFlightParticle(txRecord.type, catObj);
          }

          // Update in-memory state
          if (State.editingTxId) {
            const idx = State.transactions.findIndex(
              (t) => t.id === State.editingTxId,
            );
            if (idx !== -1) State.transactions[idx] = txRecord;
            showToast("Đã cập nhật giao dịch!");
          } else {
            State.transactions.unshift(txRecord, ...extraDebtTxs);
            const guardInfo =
              typeof checkTransactionDuplicateOrAnomaly === "function"
                ? checkTransactionDuplicateOrAnomaly(txRecord, State.transactions.slice(1 + extraDebtTxs.length))
                : null;
            if (splitData) {
              showToast(`✓ Đã chia ${splitData.count} người & tạo ${extraDebtTxs.length} phiếu cho mượn!`);
            } else if (guardInfo?.isAnomaly) {
              showToast(`✓ Đã lưu · ⚠️ Cao gấp ${guardInfo.anomaly.ratio}x mức TB danh mục!`);
            } else {
              showToast("Đã lưu giao dịch!");
            }
          }

          if (document.getElementById("wizardSaveQuickPresetToggle")?.checked && typeof saveCustomQuickPresetFromTx === "function") {
            await saveCustomQuickPresetFromTx(txRecord);
          }

          if (State._wizardStartedFromChat) {
            State._wizardStartedFromChat = false;
            if (typeof window.notifyWizardSavedToChat === "function") {
              try {
                window.notifyWizardSavedToChat(txRecord, extraDebtTxs);
              } catch {}
            }
          }

          setTimeout(
            () => {
              closeTransactionWizard();
              renderAllScreens();
            },
            isQuickSave ? 280 : 620,
          );
        };

        try {
          if (!State.editingTxId && !isQuickSave && typeof checkTransactionDuplicateOrAnomaly === "function") {
            const probe = checkTransactionDuplicateOrAnomaly(txRecord, State.transactions);
            if (probe.isDuplicate) {
              showConfirmDialog(
                "Phát hiện giao dịch có thể trùng!",
                `Bạn vừa ghi "${probe.duplicateTx.note || "giao dịch này"}" (${formatVND(amt)}) vào ${formatDateDisplay(dateVal)}. Bạn vẫn muốn lưu thêm bản nữa?`,
                commitWizardRecords,
                { confirmText: "Vẫn lưu thêm", cancelText: "Hủy bỏ" },
              );
              resetSwipeSlider();
              return;
            }
          }
          await commitWizardRecords();
        } catch (err) {
          console.error("Save failed:", err);
          showToast("Lỗi khi ghi dữ liệu vào IndexedDB!", true);
          if (!isQuickSave) resetSwipeSlider();
        }
      }

