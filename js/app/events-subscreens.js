/* ==========================================================================
   SUBSCREEN, WIZARD & MODAL EVENT LISTENERS
   ========================================================================== */
function initWizardAndSubscreenListeners() {
        // ==========================================
        // FULL-SCREEN 4-STEP WIZARD CONTROLS
        // ==========================================
        const navBackBtn = document.getElementById("wizardNavBackBtn");
        if (navBackBtn) {
          navBackBtn.addEventListener("click", () => {
            if (State.wizardStep > 1) goToWizardStep(State.wizardStep - 1);
            else closeTransactionWizard();
          });
        }

        const closeBtn = document.getElementById("wizardCloseBtn");
        if (closeBtn)
          closeBtn.addEventListener("click", closeTransactionWizard);

        // Bước 1: Hóa đơn & Chứng từ (Live Fullscreen Camera Scanner & Controls)
        document
          .getElementById("cameraCloseBtn")
          ?.addEventListener("click", closeTransactionWizard);
        document
          .getElementById("previewCloseBtn")
          ?.addEventListener("click", closeTransactionWizard);
        document
          .getElementById("cameraShutterBtn")
          ?.addEventListener("click", takeLiveCameraSnapshot);
        document
          .getElementById("cameraFlipBtn")
          ?.addEventListener("click", flipCameraFacingMode);
        document
          .getElementById("retryCameraBtn")
          ?.addEventListener("click", startLiveCamera);
        document
          .getElementById("fallbackCaptureBtn")
          ?.addEventListener("click", () => {
            stopLiveCamera();
            document.getElementById("cameraFileInput").click();
          });
        document
          .getElementById("switchLocalhostBtn")
          ?.addEventListener("click", () => {
            window.location.href = window.location.href.replace(
              "127.0.0.1",
              "localhost",
            );
          });
        document
          .getElementById("fallbackGalleryBtn")
          ?.addEventListener("click", () => {
            stopLiveCamera();
            document.getElementById("galleryFileInput").click();
          });
        document
          .getElementById("fallbackSkipBtn")
          ?.addEventListener("click", () => {
            stopLiveCamera();
            goToWizardStep(2);
          });
        document
          .getElementById("step1GalleryBtn")
          ?.addEventListener("click", () => {
            stopLiveCamera();
            document.getElementById("galleryFileInput").click();
          });
        document
          .getElementById("retakeReceiptBtn")
          ?.addEventListener("click", resetReceiptPreview);
        document
          .getElementById("changeReceiptBtn")
          ?.addEventListener("click", () => {
            stopLiveCamera();
            document.getElementById("galleryFileInput").click();
          });
        document
          .getElementById("removeReceiptBtn")
          ?.addEventListener("click", resetReceiptPreview);
        document
          .getElementById("step1SkipBtn")
          ?.addEventListener("click", () => {
            stopLiveCamera();
            goToWizardStep(2);
          });
        document
          .getElementById("step1NextBtn")
          ?.addEventListener("click", () => {
            stopLiveCamera();
            goToWizardStep(2);
          });

        // Bước 2: Chọn Loại giao dịch (Tự động chuyển thẳng sang Bước 3 khi chạm)
        let step2AutoAdvanceTimer = null;
        function handleStep2Select(type) {
          State.wizardType = type;
          updateWizardTypeCards();
          if (navigator.vibrate) navigator.vibrate(25);
          clearTimeout(step2AutoAdvanceTimer);
          step2AutoAdvanceTimer = setTimeout(() => {
            goToWizardStep(3);
          }, 220);
        }

        document
          .getElementById("step2CardExpense")
          ?.addEventListener("click", () => handleStep2Select("expense"));
        document
          .getElementById("step2CardIncome")
          ?.addEventListener("click", () => handleStep2Select("income"));
        document
          .getElementById("step2BackBtn")
          ?.addEventListener("click", () => goToWizardStep(1));

        // Bước 3: Nhập thông tin
        const wizBodyElem = document.getElementById("wizardMainBody");
        if (wizBodyElem) {
          wizBodyElem.addEventListener(
            "scroll",
            () => {
              if (wizBodyElem.scrollLeft !== 0) {
                wizBodyElem.scrollLeft = 0;
              }
            },
            { passive: true },
          );
        }

        [
          "wizardWalletSelect",
          "wizardDateInput",
          "wizardLocationInput",
          "wizardNoteInput",
        ].forEach((id) => {
          const el = document.getElementById(id);
          if (el) {
            el.addEventListener(
              "focus",
              () => {
                if (wizBodyElem) wizBodyElem.scrollLeft = 0;
              },
              { passive: true },
            );
          }
        });

        document
          .getElementById("step3EditReceiptBtn")
          ?.addEventListener("click", () => goToWizardStep(1));
        document
          .getElementById("wizardStep3CamBtn")
          ?.addEventListener("click", () => goToWizardStep(1));
        document
          .getElementById("wizardTypeExpensePill")
          ?.addEventListener("click", () => {
            triggerHaptic("light");
            State.wizardType = "expense";
            updateWizardTypeCards();
          });
        document
          .getElementById("wizardTypeIncomePill")
          ?.addEventListener("click", () => {
            triggerHaptic("light");
            State.wizardType = "income";
            updateWizardTypeCards();
          });
        document
          .getElementById("toggleWizardNumpadBtn")
          ?.addEventListener("click", () => {
            const numpad = document.querySelector(".step3-numpad");
            if (!numpad) return;
            const collapsed = numpad.classList.toggle("collapsed");
            const span = document.querySelector("#toggleWizardNumpadBtn span");
            if (span) span.textContent = collapsed ? "Hiện phím" : "Phím số";
          });
        document
          .getElementById("step3QuickSaveBtn")
          ?.addEventListener("click", () => executeSaveTransaction(true));
        document
          .getElementById("step3BackBtn")
          ?.addEventListener("click", () => goToWizardStep(2));
        document
          .getElementById("step3NextBtn")
          ?.addEventListener("click", () => {
            const amt = parseInt(State.wizardAmountRaw, 10) || 0;
            if (amt <= 0) {
              if (typeof shakeFormInput === "function") {
                shakeFormInput("wizardAmountDisplayBox", "Vui lòng nhập số tiền lớn hơn 0!");
              } else {
                showToast("Vui lòng nhập số tiền lớn hơn 0!", true);
              }
              return;
            }
            if (!State.wizardCategoryId) {
              showToast("Vui lòng chọn một danh mục!", true);
              return;
            }
            goToWizardStep(4);
          });

        const clearAmtChip = document.getElementById("chipClearAmount");
        if (clearAmtChip) {
          clearAmtChip.addEventListener("click", () => {
            State.wizardAmountRaw = "0";
            updateWizardAmountDisplay();
          });
        }

        // Location Detection Controls (Tên đường + Tên phường)
        const detectLocBtn = document.getElementById("detectLocationBtn");
        if (detectLocBtn)
          detectLocBtn.addEventListener("click", detectCurrentLocation);

        const clearLocBtn = document.getElementById("clearLocationBtn");
        if (clearLocBtn) {
          clearLocBtn.addEventListener("click", () => {
            const locInput = document.getElementById("wizardLocationInput");
            if (locInput) locInput.value = "";
            clearLocBtn.style.display = "none";
            State.wizardLocation = null;
            const locStatus = document.getElementById("locationStatusText");
            if (locStatus)
              locStatus.innerHTML =
                '<span>Nhấn "Định vị GPS" để tự động nhận diện tên đường & phường</span>';
          });
        }

        const locInputElem = document.getElementById("wizardLocationInput");
        if (locInputElem) {
          locInputElem.addEventListener("input", (e) => {
            const val = e.target.value.trim();
            if (clearLocBtn) clearLocBtn.style.display = val ? "block" : "none";
            if (!State.wizardLocation) {
              State.wizardLocation = { address: val, lat: null, lng: null };
            } else {
              State.wizardLocation.address = val;
            }
          });
        }

        // Camera & Gallery File Pickers
        const camInput = document.getElementById("cameraFileInput");
        if (camInput)
          camInput.addEventListener("change", (e) =>
            handleReceiptImageSelected(e.target.files[0]),
          );

        const galInput = document.getElementById("galleryFileInput");
        if (galInput)
          galInput.addEventListener("change", (e) =>
            handleReceiptImageSelected(e.target.files[0]),
          );

        // Bước 4: Xác nhận
        document
          .getElementById("step4BackBtn")
          ?.addEventListener("click", () => goToWizardStep(3));

        // Numpad Keypad Handler
        document.querySelectorAll(".numpad-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            triggerHaptic("light");
            const val = btn.dataset.val;
            if (val === "backspace") {
              State.wizardAmountRaw = State.wizardAmountRaw.slice(0, -1);
              if (!State.wizardAmountRaw) State.wizardAmountRaw = "0";
            } else if (val === "000") {
              if (
                State.wizardAmountRaw !== "0" &&
                State.wizardAmountRaw.length < 10
              ) {
                State.wizardAmountRaw += "000";
              }
            } else {
              if (State.wizardAmountRaw === "0") State.wizardAmountRaw = val;
              else if (State.wizardAmountRaw.length < 11)
                State.wizardAmountRaw += val;
            }
            updateWizardAmountDisplay();
          });
        });

        // Quick Amount Chips
        document.querySelectorAll(".chip-btn[data-add]").forEach((btn) => {
          btn.addEventListener("click", () => {
            triggerHaptic("light");
            const add = parseInt(btn.dataset.add, 10) || 0;
            const cur = parseInt(State.wizardAmountRaw, 10) || 0;
            State.wizardAmountRaw = String(cur + add);
            updateWizardAmountDisplay();
          });
        });

        // Transfer Modal Buttons
        document
          .getElementById("cancelTransferBtn")
          ?.addEventListener("click", () => closeModalSmooth("transferModal"));
        document
          .getElementById("saveTransferBtn")
          ?.addEventListener("click", executeWalletTransfer);
        document
          .getElementById("swapTransferWalletsBtn")
          ?.addEventListener("click", () => {
            const fromSel = document.getElementById("transferFromWalletSelect");
            const toSel = document.getElementById("transferToWalletSelect");
            if (!fromSel || !toSel) return;
            const tmp = fromSel.value;
            fromSel.value = toSel.value;
            toSel.value = tmp;
            triggerHaptic("light");
          });

        attachSlideToConfirm("swipeSaveTransfer", {
          text: "Trượt để chuyển ví",
          confirmText: "Thả để chuyển ví...",
          doneText: "Đang chuyển ví...",
          onConfirm: () => {
            if (typeof executeWalletTransfer === "function") executeWalletTransfer();
          },
        });

        // Category Budget Modal & Screen Navigation
        document
          .getElementById("settingCategoryBudgetsRow")
          ?.addEventListener("click", () => switchActiveScreen("budgets"));
        document
          .getElementById("closeCatBudgetsModalBtn")
          ?.addEventListener("click", () =>
            document
              .getElementById("categoryBudgetsModal")
              .classList.remove("active"),
          );

        // Budget Screen Listeners
        document
          .querySelectorAll("#budgetScreenFilterTabs .pill-tab-btn")
          .forEach((btn) => {
            btn.addEventListener("click", () => {
              document
                .querySelectorAll("#budgetScreenFilterTabs .pill-tab-btn")
                .forEach((b) => b.classList.remove("active"));
              btn.classList.add("active");
              State.budgetFilter = btn.dataset.bfilter || "all";
              renderBudgetsScreen();
            });
          });

        document
          .getElementById("budgetScreenSearchInput")
          ?.addEventListener("input", (e) => {
            State.budgetSearch = e.target.value.trim();
            renderBudgetsScreen();
          });

        // Recurring Screen & Form Controls
        document
          .getElementById("settingRecurringRow")
          ?.addEventListener("click", () => switchActiveScreen("recurring"));
        document
          .getElementById("closeRecurringFormBtn")
          ?.addEventListener("click", closeRecurringFormModal);
        document
          .getElementById("cancelRecurringFormBtn")
          ?.addEventListener("click", closeRecurringFormModal);
        document
          .getElementById("saveRecurringFormBtn")
          ?.addEventListener("click", saveRecurringFromForm);
        document
          .getElementById("recurringFormModal")
          ?.addEventListener("click", (e) => {
            if (e.target.id === "recurringFormModal") closeRecurringFormModal();
          });

        // Type tabs in recurring form (Thu nhập vs Chi tiêu)
        document
          .querySelectorAll("#recurringFormTypeTabs .pill-tab-btn")
          .forEach((btn) => {
            btn.addEventListener("click", () => {
              document
                .querySelectorAll("#recurringFormTypeTabs .pill-tab-btn")
                .forEach((b) => b.classList.remove("active"));
              btn.classList.add("active");
              const type = btn.dataset.rftype || "income";
              const catSelect = document.getElementById(
                "recurringCategorySelect",
              );
              if (catSelect) {
                catSelect.innerHTML = "";
                const cats = State.categories.filter((c) => c.type === type);
                cats.forEach((c) => {
                  const opt = document.createElement("option");
                  opt.value = c.id;
                  opt.textContent = c.name;
                  catSelect.appendChild(opt);
                });
              }
            });
          });

        // Recurring Amount Input (dấu phẩy phân tách hàng nghìn)
        document
          .getElementById("recurringAmountInput")
          ?.addEventListener("input", (e) => {
            e.target.value = e.target.value
              .replace(/[^0-9]/g, "")
              .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
          });

        // Recurring Screen Filter Tabs (Tất cả, Thu, Chi)
        document
          .querySelectorAll("#recurringScreenFilterTabs .pill-tab-btn")
          .forEach((btn) => {
            btn.addEventListener("click", () => {
              document
                .querySelectorAll("#recurringScreenFilterTabs .pill-tab-btn")
                .forEach((b) => b.classList.remove("active"));
              btn.classList.add("active");
              State.recurringFilter = btn.dataset.rfilter || "all";
              renderRecurringScreen();
            });
          });

        // Recurring Screen Search Input
        document
          .getElementById("recurringScreenSearchInput")
          ?.addEventListener("input", (e) => {
            State.recurringSearch = e.target.value.trim();
            renderRecurringScreen();
          });

        // Global Outside Pointerdown Dismiss for Swiped Rows
        document.addEventListener("pointerdown", (e) => {
          if (
            typeof currentlyOpenRecurringSwipeWrapper !== "undefined" &&
            currentlyOpenRecurringSwipeWrapper &&
            !currentlyOpenRecurringSwipeWrapper.contains(e.target)
          ) {
            closeCurrentRecurringSwipe();
          }
          if (
            typeof currentlyOpenBudgetSwipeWrapper !== "undefined" &&
            currentlyOpenBudgetSwipeWrapper &&
            !currentlyOpenBudgetSwipeWrapper.contains(e.target)
          ) {
            closeCurrentBudgetSwipe();
          }
          if (
            typeof currentlyOpenCategorySwipeWrapper !== "undefined" &&
            currentlyOpenCategorySwipeWrapper &&
            !currentlyOpenCategorySwipeWrapper.contains(e.target)
          ) {
            closeCurrentCategorySwipe();
          }
        });

        // Wallet Modal & Form Controls
        document
          .getElementById("settingWalletRow")
          ?.addEventListener("click", openWalletManagerModal);
        document
          .getElementById("closeWalletModalBtn")
          ?.addEventListener("click", () =>
            document
              .getElementById("walletManageModal")
              .classList.remove("active"),
          );
        document
          .getElementById("openAddWalletFromManagerBtn")
          ?.addEventListener("click", () => {
            document
              .getElementById("walletManageModal")
              .classList.remove("active");
            openAddWalletModal();
          });

        document
          .getElementById("closeWalletFormBtn")
          ?.addEventListener("click", () =>
            document
              .getElementById("walletFormModal")
              .classList.remove("active"),
          );
        const walletFormOverlay = document.getElementById("walletFormModal");
        if (walletFormOverlay) {
          walletFormOverlay.addEventListener("click", (e) => {
            if (e.target === walletFormOverlay)
              walletFormOverlay.classList.remove("active");
          });
        }

        // Live Thousand Separator Formatting for Wallet Initial Balance Input
        const walletInitBalInput = document.getElementById(
          "walletFormInitialBalance",
        );
        if (walletInitBalInput) {
          walletInitBalInput.addEventListener("input", (e) => {
            const val = parseVNDInput(e.target.value);
            e.target.value = val === 0 ? "" : formatNumberOnly(val);
          });
          walletInitBalInput.addEventListener("blur", (e) => {
            const val = parseVNDInput(e.target.value);
            e.target.value = formatNumberOnly(val);
          });
        }

        // Category Manager Modal & Screen Navigation
        document
          .getElementById("settingManageCategoriesRow")
          ?.addEventListener("click", () => switchActiveScreen("categories"));
        document
          .getElementById("closeCategoryModalBtn")
          ?.addEventListener("click", () =>
            document
              .getElementById("categoryManagerModal")
              .classList.remove("active"),
          );

        // Category Screen Listeners
        document
          .querySelectorAll("#catScreenTypeTabs .pill-tab-btn")
          .forEach((btn) => {
            btn.addEventListener("click", () => {
              document
                .querySelectorAll("#catScreenTypeTabs .pill-tab-btn")
                .forEach((b) => b.classList.remove("active"));
              btn.classList.add("active");
              State.categoryScreenType = btn.dataset.cstype || "expense";
              renderCategoriesScreen();
            });
          });

        document
          .getElementById("catScreenSearchInput")
          ?.addEventListener("input", (e) => {
            State.categorySearch = e.target.value.trim();
            renderCategoriesScreen();
          });

        document
          .querySelectorAll("#categoryTabFilter .pill-tab-btn")
          .forEach((btn) => {
            btn.addEventListener("click", () => {
              document
                .querySelectorAll("#categoryTabFilter .pill-tab-btn")
                .forEach((b) => b.classList.remove("active"));
              btn.classList.add("active");
              renderCategoryManagerList();
            });
          });

        // Create Category Modal Buttons
        document
          .getElementById("openCreateCategoryModalBtn")
          ?.addEventListener("click", openCreateCategoryModal);
        document
          .getElementById("wizardAddCatBtn")
          ?.addEventListener("click", openCreateCategoryModal);
        document
          .getElementById("closeCreateCategoryBtn")
          ?.addEventListener("click", () =>
            document
              .getElementById("createCategoryModal")
              .classList.remove("active"),
          );
        document
          .getElementById("saveCatBtn")
          ?.addEventListener("click", saveNewCategory);

        // Initial Balance Modal Buttons
        document
          .getElementById("settingInitialBalanceRow")
          ?.addEventListener("click", () => {
            document.getElementById("initialBalanceInput").value =
              formatNumberOnly(State.settings.initial_balance || 0);
            document.getElementById("initialBalanceDateInput").value =
              State.settings.initial_balance_date || getTodayString();
            if (typeof openModalSmooth === "function") openModalSmooth("initialBalanceModal");
            else document.getElementById("initialBalanceModal").classList.add("active");
          });
        document
          .getElementById("cancelInitialBalanceBtn")
          ?.addEventListener("click", () => {
            if (typeof closeModalSmooth === "function") closeModalSmooth("initialBalanceModal");
            else document.getElementById("initialBalanceModal").classList.remove("active");
          });
        document
          .getElementById("saveInitialBalanceBtn")
          ?.addEventListener("click", async () => {
            const val = parseVNDInput(
              document.getElementById("initialBalanceInput").value,
            );
            const dateVal =
              document.getElementById("initialBalanceDateInput").value ||
              getTodayString();
            await DB.put("settings", { key: "initial_balance", value: val });
            await DB.put("settings", {
              key: "initial_balance_date",
              value: dateVal,
            });
            State.settings.initial_balance = val;
            State.settings.initial_balance_date = dateVal;
            if (typeof closeModalSmooth === "function") closeModalSmooth("initialBalanceModal");
            else document.getElementById("initialBalanceModal").classList.remove("active");
            showToast("Đã lưu số dư ban đầu!");
            renderAllScreens();
          });

        // Budget Modal Buttons
        document
          .getElementById("settingBudgetRow")
          ?.addEventListener("click", () => {
            document.getElementById("budgetInput").value = formatNumberOnly(
              State.settings.monthly_budget || 15000000,
            );
            if (typeof openModalSmooth === "function") openModalSmooth("budgetModal");
            else document.getElementById("budgetModal").classList.add("active");
          });
        document
          .getElementById("cancelBudgetBtn")
          ?.addEventListener("click", () => {
            if (typeof closeModalSmooth === "function") closeModalSmooth("budgetModal");
            else document.getElementById("budgetModal").classList.remove("active");
          });
        document
          .getElementById("saveBudgetBtn")
          ?.addEventListener("click", async () => {
            const val = parseVNDInput(
              document.getElementById("budgetInput").value,
            );
            await DB.put("settings", { key: "monthly_budget", value: val });
            State.settings.monthly_budget = val;
            if (typeof closeModalSmooth === "function") closeModalSmooth("budgetModal");
            else document.getElementById("budgetModal").classList.remove("active");
            showToast("Đã lưu hạn mức ngân sách tháng!");
            renderAllScreens();
          });

        // Backup, Restore & CSV Buttons
        document
          .getElementById("backupDataBtn")
          ?.addEventListener("click", backupAllDataJSON);
        document
          .getElementById("restoreDataBtn")
          ?.addEventListener("click", () =>
            document.getElementById("restoreFileInput").click(),
          );
        document
          .getElementById("restoreFileInput")
          ?.addEventListener("change", (e) =>
            restoreFromJSONFile(e.target.files[0]),
          );
        document
          .getElementById("exportCsvBtn")
          ?.addEventListener("click", exportToCSV);

        // Danger Zone Reset
        document
          .getElementById("resetAllDataBtn")
          ?.addEventListener("click", resetAllData);

        // Close Tx Detail Bottom Sheet
        document
          .getElementById("closeTxDetailBtn")
          ?.addEventListener("click", () =>
            document.getElementById("txDetailModal").classList.remove("active"),
          );

}
