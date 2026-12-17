      /* ==========================================================================
       14. EVENT LISTENERS INITIALIZATION
       ========================================================================== */
      function initEventListeners() {
        // Sidebar Navigation Drawer Controls
        document
          .getElementById("headerSidebarToggleBtn")
          ?.addEventListener("click", openSidebar);
        document
          .getElementById("closeSidebarBtn")
          ?.addEventListener("click", closeSidebar);

        const sidebarOverlay = document.getElementById("appSidebarOverlay");
        if (sidebarOverlay) {
          sidebarOverlay.addEventListener("click", (e) => {
            if (e.target === sidebarOverlay) closeSidebar();
          });
        }

        // Sidebar navigation items (Hiện từ phải sang trái)
        document.querySelectorAll(".sidebar-nav-item").forEach((btn) => {
          btn.addEventListener("click", () => {
            const snav = btn.dataset.snav;
            closeSidebar();
            switchActiveScreen(snav);
          });
        });

        // Bottom Navigation items (Được quản lý đồng bộ bởi renderBottomNavigationTabs và handleNavTabClick)
        document
          .querySelectorAll("#bottomNavItemsGrid .nav-item")
          .forEach((btn) => {
            btn.addEventListener("click", () => {
              if (btn.dataset.tab) handleNavTabClick(btn.dataset.tab);
            });
          });

        // User Profile & Navigation Customizer Listeners
        document
          .getElementById("settingsProfileHeroCard")
          ?.addEventListener("click", openUserProfileModal);
        document
          .getElementById("closeUserProfileModalBtn")
          ?.addEventListener("click", () => {
            document
              .getElementById("userProfileModal")
              ?.classList.remove("active");
          });
        document
          .getElementById("userProfileModal")
          ?.addEventListener("click", (e) => {
            if (e.target.id === "userProfileModal")
              e.target.classList.remove("active");
          });

        document
          .getElementById("closeNavSlotPickerModalBtn")
          ?.addEventListener("click", () => {
            document
              .getElementById("navSlotPickerModal")
              ?.classList.remove("active");
          });
        document
          .getElementById("navSlotPickerModal")
          ?.addEventListener("click", (e) => {
            if (e.target.id === "navSlotPickerModal")
              e.target.classList.remove("active");
          });

        document
          .getElementById("userAvatarFileInput")
          ?.addEventListener("change", handleUserAvatarFileChange);
        document
          .getElementById("removeCustomAvatarBtn")
          ?.addEventListener("click", () => {
            tempProfileAvatarData = "FM";
            updateModalAvatarPreview();
            renderAvatarPresetsList();
          });

        // Live update avatar preview when user types name
        document
          .getElementById("userProfileNameInput")
          ?.addEventListener("input", () => {
            const isCustomImg =
              tempProfileAvatarData &&
              (tempProfileAvatarData.startsWith("data:image/") ||
                tempProfileAvatarData.startsWith("http") ||
                tempProfileAvatarData.startsWith("blob:"));
            if (
              !isCustomImg &&
              !AVATAR_PRESETS.some((p) => p.id === tempProfileAvatarData)
            ) {
              updateModalAvatarPreview();
            }
          });

        // Center Add Button (+): Tap = mở form theo màn hình, Giữ lâu (Long-press) = Quick Action Popover
        (function setupCenterAddButtonAndPopover() {
          const addBtn = document.getElementById("openAddTransactionBtn");
          const popover = document.getElementById("navCenterQuickPopover");
          let holdTimer = null;
          let longPressed = false;

          const closePopover = () => {
            if (popover) popover.classList.add("hidden");
          };
          const openPopover = () => {
            if (!popover) return;
            popover.classList.remove("hidden");
            if (typeof refreshIcons === "function") refreshIcons(popover);
            triggerHaptic("medium");
          };

          if (addBtn) {
            addBtn.addEventListener("pointerdown", (e) => {
              if (e.button !== 0 && e.pointerType === "mouse") return;
              longPressed = false;
              clearTimeout(holdTimer);
              holdTimer = setTimeout(() => {
                longPressed = true;
                openPopover();
              }, 360);
            });
            ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => {
              addBtn.addEventListener(ev, () => clearTimeout(holdTimer));
            });
            addBtn.addEventListener("contextmenu", (e) => {
              e.preventDefault();
              longPressed = true;
              openPopover();
            });
            addBtn.addEventListener("click", (e) => {
              if (longPressed) {
                e.preventDefault();
                longPressed = false;
                return;
              }
              closePopover();
              triggerHaptic("medium");
              if (State.activeTab === "wallets") {
                openAddWalletModal();
                return;
              }
              if (State.activeTab === "budgets") {
                openCreateBudgetModal();
                return;
              }
              if (State.activeTab === "categories") {
                openCreateCategoryModal();
                return;
              }
              if (State.activeTab === "recurring") {
                openRecurringFormModal();
                return;
              }
              if (State.activeTab === "journal") {
                openNewJournalModal();
                return;
              }
              if (State.activeTab === "savings") {
                openCreateSavingsGoalModal();
                return;
              }
              if (State.activeTab === "loans" && typeof openLoanFormModal === "function") {
                openLoanFormModal();
                return;
              }
              if (State.activeTab === "driver" && typeof openDriverTripModal === "function") {
                openDriverTripModal();
                return;
              }
              if (State.activeTab === "installments" && typeof openInstallmentFormModal === "function") {
                openInstallmentFormModal();
                return;
              }
              const isFromWork = State.activeTab === "work";
              openTransactionWizard(null, true, { step: 1, isWork: isFromWork });
            });
          }

          if (popover) {
            popover.querySelectorAll("[data-quick-action]").forEach((itemBtn) => {
              itemBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                const action = itemBtn.dataset.quickAction;
                closePopover();
                triggerHaptic("medium");
                const isFromWork = State.activeTab === "work";
                if (action === "expense") {
                  openTransactionWizard(null, true, { step: 1, type: "expense", isWork: isFromWork });
                } else if (action === "income") {
                  openTransactionWizard(null, true, { step: 1, type: "income", isWork: isFromWork });
                } else if (action === "transfer") {
                  if (typeof openTransferModal === "function") openTransferModal();
                } else if (action === "scan") {
                  openTransactionWizard(null, true, { step: 1, type: "expense", isWork: isFromWork });
                }
              });
            });

            document.addEventListener("pointerdown", (e) => {
              if (!popover.classList.contains("hidden")) {
                if (!e.target.closest("#navCenterQuickPopover") && !e.target.closest("#openAddTransactionBtn")) {
                  closePopover();
                }
              }
            });
          }
        })();

        // Notification Bell Button
        document
          .getElementById("openNotificationsBtn")
          ?.addEventListener("click", () => {
            if (typeof openNotificationCenterModal === "function") {
              openNotificationCenterModal();
            }
          });

        // Backup Password Input Enter Key
        document
          .getElementById("backupPasswordInput")
          ?.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (typeof resolveBackupPasswordModal === "function") {
                resolveBackupPasswordModal(true);
              }
            }
          });

        // Passcode Keypad Button Clicks
        document.querySelectorAll(".passcode-key").forEach((btn) => {
          btn.addEventListener("click", () => {
            onPasscodeKeypadPress(btn.dataset.key);
          });
        });

        // Passcode Pin Lock Controls
        document
          .getElementById("changePinBtn")
          ?.addEventListener("click", openPasscodeSettingsModal);

        // Sound Volume Slider
        document
          .getElementById("soundVolumeSlider")
          ?.addEventListener("input", async (e) => {
            const vol = Number(e.target.value);
            const txt = document.getElementById("soundVolumeValueText");
            if (txt) txt.textContent = `${vol}%`;
            State.settings.sound_volume = vol;
            await DB.put("settings", { key: "sound_volume", value: vol });
          });

        // Sound Toggles & Tests
        [
          "soundClickToggle",
          "soundNotifyToggle",
          "soundSuccessToggle",
          "soundDeleteToggle",
        ].forEach((id) => {
          const el = document.getElementById(id);
          if (el) {
            el.addEventListener("change", async (e) => {
              const key = id
                .replace("Toggle", "")
                .replace("sound", "sound_")
                .toLowerCase();
              State.settings[key] = e.target.checked;
              await DB.put("settings", { key: key, value: e.target.checked });
              if (e.target.checked && typeof SoundEngine !== "undefined")
                SoundEngine.play(key.replace("sound_", ""));
            });
          }
        });

        document
          .getElementById("btnTestSoundClick")
          ?.addEventListener("click", () => SoundEngine.play("click"));
        document
          .getElementById("btnTestSoundNotify")
          ?.addEventListener("click", () => SoundEngine.play("notify"));
        document
          .getElementById("btnTestSoundSuccess")
          ?.addEventListener("click", () => SoundEngine.play("success"));
        document
          .getElementById("btnTestSoundDelete")
          ?.addEventListener("click", () => SoundEngine.play("delete"));

        // Theme Preset Chips
        document.querySelectorAll(".theme-preset-chip").forEach((btn) => {
          btn.addEventListener("click", () => {
            setColorTheme(btn.dataset.colortheme);
          });
        });

        // 32 UI Design Style Cards + Category Filter Bar
        document
          .getElementById("uiStyleCatBar")
          ?.addEventListener("click", (e) => {
            const pill = e.target?.closest?.(".ui-style-cat-pill[data-uicat]");
            if (!pill) return;
            const cat = pill.dataset.uicat || "all";
            document.querySelectorAll("#uiStyleCatBar .ui-style-cat-pill").forEach((b) => {
              b.classList.toggle("active", b === pill);
            });
            document.querySelectorAll("#uiStyleThemeGrid .ui-style-card").forEach((card) => {
              const cardCat = card.dataset.uicat || "modern";
              const show = cat === "all" || cardCat === cat;
              card.classList.toggle("is-cat-hidden", !show);
            });
          });

        document
          .getElementById("uiStyleThemeGrid")
          ?.addEventListener("click", (e) => {
            const card = e.target?.closest?.(".ui-style-card[data-uistyle]");
            if (!card) return;
            if (typeof setUiStyleTheme === "function") {
              setUiStyleTheme(card.dataset.uistyle, true);
            }
          });

        // Global Sound on Interactive Element Clicks
        document.addEventListener(
          "click",
          (e) => {
            if (
              e.target.closest(
                "button, .nav-item, .sidebar-nav-item, .pill-tab-btn, .chip-btn, .theme-preset-chip, .quality-preset-chip, .mood-chip-btn, .passcode-key",
              )
            ) {
              if (typeof SoundEngine !== "undefined" && SoundEngine.play) {
                SoundEngine.play("click");
              }
            }
          },
          { passive: true },
        );

        // Budget Create Modal Controls
        document
          .getElementById("closeBudgetCreateModalBtn")
          ?.addEventListener("click", closeCreateBudgetModal);
        if (typeof attachDualSlideAction === "function") {
          attachDualSlideAction("swipeBudgetCreateDual", {
            leftLabel: "Hủy",
            leftConfirmText: "Thả để hủy",
            rightLabel: "Lưu ngân sách",
            rightConfirmText: "Thả để lưu...",
            leftTone: "neutral",
            rightTone: "primary",
            onLeft: () => {
              if (typeof closeCreateBudgetModal === "function") closeCreateBudgetModal();
            },
            onRight: () => {
              if (typeof saveBudgetFromModal === "function") return saveBudgetFromModal();
            },
          });
        }
        document
          .getElementById("budgetCreateModal")
          ?.addEventListener("click", (e) => {
            if (e.target.id === "budgetCreateModal") closeCreateBudgetModal();
          });
        document
          .getElementById("budgetCreateCategorySelect")
          ?.addEventListener("change", (e) => {
            const catId = e.target.value;
            const curAmt = State.categoryBudgets[catId] || 0;
            const input = document.getElementById("budgetCreateAmountInput");
            if (input) input.value = curAmt > 0 ? formatNumberOnly(curAmt) : "";
          });
        document
          .querySelectorAll("#budgetCreateScopeTabs .pill-tab-btn")
          .forEach((btn) => {
            btn.addEventListener("click", () => {
              document
                .querySelectorAll("#budgetCreateScopeTabs .pill-tab-btn")
                .forEach((b) => b.classList.remove("active"));
              btn.classList.add("active");
              const scope = btn.dataset.bscope;
              const catGroup = document.getElementById(
                "budgetCreateCategoryGroup",
              );
              const amountInput = document.getElementById(
                "budgetCreateAmountInput",
              );
              if (scope === "monthly") {
                if (catGroup) catGroup.style.display = "none";
                if (amountInput)
                  amountInput.value = formatNumberOnly(
                    State.settings.monthly_budget || 15000000,
                  );
              } else {
                if (catGroup) catGroup.style.display = "block";
                const select = document.getElementById(
                  "budgetCreateCategorySelect",
                );
                const curCatId = select ? select.value : "";
                const curAmt = State.categoryBudgets[curCatId] || 0;
                if (amountInput)
                  amountInput.value =
                    curAmt > 0 ? formatNumberOnly(curAmt) : "";
              }
            });
          });
        document
          .getElementById("budgetCreateAmountInput")
          ?.addEventListener("input", (e) => {
            e.target.value = e.target.value
              .replace(/[^0-9]/g, "")
              .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
          });

        // Hero Quick Action Buttons
        document
          .getElementById("heroTransferBtn")
          ?.addEventListener("click", () => openTransferModal());
        document
          .getElementById("heroBudgetBtn")
          ?.addEventListener("click", () => switchActiveScreen("budgets"));
        document
          .getElementById("heroCalendarBtn")
          ?.addEventListener("click", () => {
            switchActiveScreen("calendar");
          });

        document
          .getElementById("viewAllTxBtn")
          ?.addEventListener("click", () => {
            switchActiveScreen("transactions");
          });

        // Overview Insights Segmented Switcher (Dòng tiền <-> Cơ cấu chi tiêu)
        const tabCashflowBtn = document.getElementById(
          "overviewTabCashflowBtn",
        );
        const tabCategoryBtn = document.getElementById(
          "overviewTabCategoryBtn",
        );
        const cashflowPane = document.getElementById("overviewCashflowPane");
        const categoryPane = document.getElementById("overviewCategoryPane");

        if (tabCashflowBtn && tabCategoryBtn) {
          tabCashflowBtn.addEventListener("click", () => {
            tabCashflowBtn.classList.add("active");
            tabCategoryBtn.classList.remove("active");
            if (cashflowPane) cashflowPane.classList.add("active");
            if (categoryPane) categoryPane.classList.remove("active");
            renderOverviewCashflowChart();
          });

          tabCategoryBtn.addEventListener("click", () => {
            tabCategoryBtn.classList.add("active");
            tabCashflowBtn.classList.remove("active");
            if (categoryPane) categoryPane.classList.add("active");
            if (cashflowPane) cashflowPane.classList.remove("active");
            renderOverviewCategoryChart();
          });
        }

        // Modals Backdrop Dismiss
        document
          .getElementById("overviewDateFilterModal")
          ?.addEventListener("click", (e) => {
            if (e.target.id === "overviewDateFilterModal")
              closeOverviewDateFilterModal();
          });
        document
          .getElementById("analyticsDateModal")
          ?.addEventListener("click", (e) => {
            if (e.target.id === "analyticsDateModal") closeAnalyticsDateModal();
          });
        document
          .getElementById("workDateModal")
          ?.addEventListener("click", (e) => {
            if (e.target.id === "workDateModal") closeWorkDateModal();
          });
        document
          .getElementById("txFilterModal")
          ?.addEventListener("click", (e) => {
            if (e.target.id === "txFilterModal") closeTxFilterModal();
          });

        // Eye Visibility Toggle
        document
          .getElementById("toggleBalanceVisibilityBtn")
          ?.addEventListener("click", () => {
            State.isBalanceHidden = !State.isBalanceHidden;
            const icon = document.getElementById("eyeIcon");
            icon.setAttribute(
              "data-lucide",
              State.isBalanceHidden ? "eye-off" : "eye",
            );
            renderOverviewScreen();
            lucide.createIcons();
          });

        // Theme Toggle Buttons
        const toggleTheme = () => {
          const isDark =
            document.documentElement.getAttribute("data-theme") === "dark";
          if (isDark) {
            document.documentElement.removeAttribute("data-theme");
            const sw = document.getElementById("darkModeSwitch");
            if (sw) sw.checked = false;
            document.getElementById("themeIcon")?.setAttribute("data-lucide", "moon");
            document.getElementById("headerThemeIcon")?.setAttribute("data-lucide", "moon");
            State.settings.dark_mode = false;
            try { localStorage.setItem("finmaster_dark_mode", "0"); } catch {}
            DB.put("settings", { key: "dark_mode", value: false });
          } else {
            document.documentElement.setAttribute("data-theme", "dark");
            const sw = document.getElementById("darkModeSwitch");
            if (sw) sw.checked = true;
            document.getElementById("themeIcon")?.setAttribute("data-lucide", "sun");
            document.getElementById("headerThemeIcon")?.setAttribute("data-lucide", "sun");
            State.settings.dark_mode = true;
            try { localStorage.setItem("finmaster_dark_mode", "1"); } catch {}
            DB.put("settings", { key: "dark_mode", value: true });
          }
          updateMapThemeLayer();
          if (State.activeTab === "overview" && typeof renderOverviewCashflowChart === "function") {
            renderOverviewCashflowChart();
            renderOverviewCategoryChart();
          } else if (State.activeTab === "analytics" && typeof renderAnalyticsScreen === "function") {
            renderAnalyticsScreen();
          }
          if (window.FinMasterMotion?.refreshGliders) {
            window.FinMasterMotion.refreshGliders();
          }
          if (typeof refreshIcons === "function") refreshIcons(document.body);
          else lucide.createIcons();
        };

        document
          .getElementById("themeToggleBtn")
          ?.addEventListener("click", toggleTheme);
        document
          .getElementById("headerThemeToggleBtn")
          ?.addEventListener("click", toggleTheme);
        document
          .getElementById("darkModeSwitch")
          ?.addEventListener("change", toggleTheme);

        // Haptic Feedback Switch
        document
          .getElementById("hapticFeedbackSwitch")
          ?.addEventListener("change", async (e) => {
            State.settings.haptic_enabled = e.target.checked;
            await DB.put("settings", {
              key: "haptic_enabled",
              value: e.target.checked,
            });
            if (e.target.checked) triggerHaptic("success");
            showToast(
              e.target.checked
                ? "Đã bật rung phản hồi"
                : "Đã tắt rung phản hồi",
            );
          });

        document
          .getElementById("hideBalanceDefaultSwitch")
          ?.addEventListener("change", (e) => {
            DB.put("settings", {
              key: "hide_balance",
              value: e.target.checked,
            });
          });

        // Transaction Search Input
        document
          .getElementById("txSearchInput")
          ?.addEventListener("input", (e) => {
            State.txSearch = e.target.value.trim();
            renderTransactionsScreen();
          });

        // Financial Calendar Month Navigation & V2 Controls
        document
          .getElementById("calPrevMonthBtn")
          ?.addEventListener("click", () => {
            if (typeof stepCalendarPeriod === "function") stepCalendarPeriod(-1);
          });

        document
          .getElementById("calNextMonthBtn")
          ?.addEventListener("click", () => {
            if (typeof stepCalendarPeriod === "function") stepCalendarPeriod(1);
          });

        document
          .getElementById("calJumpTodayBtn")
          ?.addEventListener("click", () => {
            if (typeof jumpCalendarToToday === "function") jumpCalendarToToday();
          });

        document
          .getElementById("calExportIcsBtn")
          ?.addEventListener("click", () => {
            if (typeof exportRecurringIcsCalendar === "function") exportRecurringIcsCalendar();
          });

        document
          .getElementById("calCurrentMonthTitleBtn")
          ?.addEventListener("click", (e) => {
            e.stopPropagation();
            if (typeof toggleCalendarMonthPicker === "function") toggleCalendarMonthPicker();
          });

        document
          .getElementById("calPickerPrevYearBtn")
          ?.addEventListener("click", () => {
            if (typeof stepCalendarPickerYear === "function") stepCalendarPickerYear(-1);
          });

        document
          .getElementById("calPickerNextYearBtn")
          ?.addEventListener("click", () => {
            if (typeof stepCalendarPickerYear === "function") stepCalendarPickerYear(1);
          });

        document.getElementById("calViewModeBar")?.addEventListener("click", (e) => {
          const btn = e.target.closest("[data-cal-view]");
          if (btn && typeof setCalendarViewMode === "function") {
            setCalendarViewMode(btn.dataset.calView);
          }
        });

        document.getElementById("calTypeFilterBar")?.addEventListener("click", (e) => {
          const btn = e.target.closest("[data-cal-filter]");
          if (btn && typeof setCalendarFilter === "function") {
            setCalendarFilter(btn.dataset.calFilter);
          }
        });

        document.getElementById("calToggleLunarBtn")?.addEventListener("click", () => {
          if (typeof toggleCalendarLunar === "function") toggleCalendarLunar();
        });

        document.getElementById("calAddTxBtn")?.addEventListener("click", () => {
          const targetDate = State.selectedCalDay || getTodayString();
          if (typeof openTransactionWizard === "function") {
            openTransactionWizard(null, false, { date: targetDate });
          }
        });

        document.getElementById("calAddJournalBtn")?.addEventListener("click", () => {
          const targetDate = State.selectedCalDay || getTodayString();
          if (typeof openNewJournalModal === "function") {
            openNewJournalModal(null, { presetDate: targetDate });
          }
        });

        document.addEventListener("click", (e) => {
          const picker = document.getElementById("calMonthYearPopover");
          if (picker && !picker.classList.contains("hidden")) {
            if (!e.target.closest("#calMonthYearPopover") && !e.target.closest("#calCurrentMonthTitleBtn")) {
              picker.classList.add("hidden");
            }
          }
        });

        if (typeof initWizardAndSubscreenListeners === "function") initWizardAndSubscreenListeners();
        if (typeof initMapEventListeners === "function") initMapEventListeners();

        // ==========================================
        // V26 GLOBAL HEADER, SPOTLIGHT, PRIVACY, LIVE PREVIEW & QUICK CHIPS
        // ==========================================
        if (typeof applyPrivacyMaskState === "function") {
          applyPrivacyMaskState(localStorage.getItem("finmaster_privacy_masked") === "1");
        }
        document
          .getElementById("headerPrivacyToggleBtn")
          ?.addEventListener("click", () => {
            if (typeof togglePrivacyMask === "function") togglePrivacyMask();
          });

        function renderGlobalSearchResults(query = "") {
          const container = document.getElementById("globalSearchResults");
          const heading = document.getElementById("spotlightResultsHeading");
          if (!container) return;
          const q = query.toLowerCase().trim();
          const catMap = typeof getCategoryMap === "function" ? getCategoryMap() : new Map();

          let matches = (State.transactions || []).filter((t) => {
            if (!q) return true;
            const catName = (catMap.get(t.categoryId)?.name || "").toLowerCase();
            const note = (t.note || "").toLowerCase();
            const loc = (t.location?.address || t.locationName || "").toLowerCase();
            const amt = String(t.amount || "");
            return catName.includes(q) || note.includes(q) || loc.includes(q) || amt.includes(q);
          });

          matches = matches
            .sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.createdAt || 0) - (a.createdAt || 0))
            .slice(0, 8);

          if (heading) {
            heading.textContent = q ? `Kết quả (${matches.length})` : "Giao dịch gần đây";
          }

          const calcVal =
            typeof evaluateInlineMathQuery === "function"
              ? evaluateInlineMathQuery(query)
              : null;
          const calcHtml =
            calcVal !== null
              ? `
                <div class="spotlight-calc-card" id="spotlightCalcResultCard">
                  <div>
                    <div style="font-size:0.64rem;font-weight:700;color:var(--text-secondary);">Máy tính nhanh</div>
                    <div style="font-size:1.15rem;font-weight:800;color:var(--primary)">= ${formatVND(calcVal)}</div>
                  </div>
                  <div style="display:flex;gap:6px;">
                    <button type="button" class="spotlight-calc-btn expense" data-calc-type="expense">-Chi</button>
                    <button type="button" class="spotlight-calc-btn income" data-calc-type="income">+Thu</button>
                  </div>
                </div>`
              : "";

          const bindSpotlightCalcBtns = () => {
            if (!calcHtml) return;
            container.querySelectorAll(".spotlight-calc-btn").forEach((b) => {
              b.addEventListener("click", () => {
                closeModalSmooth("globalSearchModal");
                if (typeof openTransactionWizard === "function") {
                  openTransactionWizard(null, false, { step: 3, type: b.dataset.calcType || "expense" });
                  State.wizardAmountRaw = String(Math.abs(calcVal));
                  if (typeof updateWizardAmountDisplay === "function") updateWizardAmountDisplay();
                }
              });
            });
          };

          if (matches.length === 0) {
            container.innerHTML = calcHtml ||
              '<div style="text-align:center;padding:16px;font-size:0.74rem;color:var(--text-muted);">Không tìm thấy giao dịch phù hợp</div>';
            bindSpotlightCalcBtns();
            return;
          }

          container.innerHTML = calcHtml + matches
            .map((tx) => {
              const cat = catMap.get(tx.categoryId) || { name: "Khác", icon: "tag", color: "#2db892" };
              const isInc = tx.type === "income";
              const isTf = tx.type === "transfer";
              const title = isTf ? "Chuyển ví" : tx.note || cat.name;
              const amtStr = `${isInc ? "+" : isTf ? "" : "-"}${formatVND(tx.amount)}`;
              const amtCol = isInc ? "var(--income)" : isTf ? "var(--primary)" : "var(--expense)";
              return `
                <div class="spotlight-result-item" data-stx-id="${tx.id}">
                  <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                    <div style="width:28px;height:28px;border-radius:8px;background:${cat.color || "#2db892"}22;color:${cat.color || "var(--primary)"};display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                      <i data-lucide="${isTf ? "arrow-left-right" : cat.icon || "tag"}" style="width:14px;height:14px;"></i>
                    </div>
                    <div style="min-width:0;">
                      <div style="font-size:0.76rem;font-weight:800;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${title}</div>
                      <div style="font-size:0.62rem;color:var(--text-muted);">${cat.name} · ${formatDateDisplay(tx.date)}</div>
                    </div>
                  </div>
                  <span class="privacy-sensitive" style="font-size:0.76rem;font-weight:900;color:${amtCol};flex-shrink:0;">${amtStr}</span>
                </div>
              `;
            })
            .join("");
          bindSpotlightCalcBtns();

          container.querySelectorAll("[data-stx-id]").forEach((row) => {
            row.addEventListener("click", () => {
              const txObj = State.transactions.find((x) => x.id === row.dataset.stxId);
              closeModalSmooth("globalSearchModal");
              if (txObj && typeof openTxDetailModal === "function") {
                openTxDetailModal(txObj);
              }
            });
          });
          if (typeof refreshIcons === "function") refreshIcons(container);
        }

        function openGlobalSearchModal() {
          const modal = document.getElementById("globalSearchModal");
          const inp = document.getElementById("globalSearchInput");
          const clearBtn = document.getElementById("clearGlobalSearchBtn");
          if (!modal) return;
          if (inp) inp.value = "";
          if (clearBtn) clearBtn.style.display = "none";
          renderGlobalSearchResults("");
          openModalSmooth(modal);
          setTimeout(() => inp?.focus(), 140);
        }

        document
          .getElementById("openGlobalSearchBtn")
          ?.addEventListener("click", openGlobalSearchModal);
        document
          .getElementById("globalSearchInput")
          ?.addEventListener("input", (e) => {
            const val = e.target.value;
            const clearBtn = document.getElementById("clearGlobalSearchBtn");
            if (clearBtn) clearBtn.style.display = val.trim() ? "inline-flex" : "none";
            renderGlobalSearchResults(val);
          });
        document
          .getElementById("clearGlobalSearchBtn")
          ?.addEventListener("click", () => {
            const inp = document.getElementById("globalSearchInput");
            const clearBtn = document.getElementById("clearGlobalSearchBtn");
            if (inp) {
              inp.value = "";
              inp.focus();
            }
            if (clearBtn) clearBtn.style.display = "none";
            renderGlobalSearchResults("");
          });
        document.querySelectorAll("#spotlightHubGrid [data-jump]").forEach((tile) => {
          tile.addEventListener("click", () => {
            const targetTab = tile.dataset.jump;
            closeModalSmooth("globalSearchModal");
            if (targetTab) switchActiveScreen(targetTab);
          });
        });

        // Keyboard "/" shortcut for Spotlight Search
        document.addEventListener("keydown", (e) => {
          if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) {
            e.preventDefault();
            openGlobalSearchModal();
          }
        });

        // Live Smart Parser Preview on Overview input
        document
          .getElementById("smartQuickAddInput")
          ?.addEventListener("input", (e) => {
            if (typeof updateSmartLivePreview === "function") {
              updateSmartLivePreview(e.target.value);
            }
          });

        // Quick Preset Amount Chips across forms (.quick-chips-strip)
        document.addEventListener("click", (e) => {
          const btn = e.target?.closest?.(".quick-chip-btn[data-quick-amt]");
          if (!btn) return;
          const strip = btn.closest(".quick-chips-strip");
          const targetId = strip?.dataset?.targetInput;
          const targetInput = targetId ? document.getElementById(targetId) : null;
          if (!targetInput) return;
          const rawAmt = parseInt(btn.dataset.quickAmt, 10) || 0;
          targetInput.value = formatNumberOnly(rawAmt);
          targetInput.dispatchEvent(new Event("input", { bubbles: true }));
          strip.querySelectorAll(".quick-chip-btn").forEach((c) => c.classList.remove("active"));
          btn.classList.add("active");
          triggerHaptic("light");
        });

        // Header current date display
        const now = new Date();
        const weekdays = [
          "Chủ Nhật",
          "Thứ Hai",
          "Thứ Ba",
          "Thứ Tư",
          "Thứ Năm",
          "Thứ Sáu",
          "Thứ Bảy",
        ];
        const dateStr = `${weekdays[now.getDay()]}, ${now.getDate()} thg ${now.getMonth() + 1}`;
        const headerDate = document.getElementById("headerCurrentDate");
        if (headerDate) headerDate.textContent = dateStr;
        const sidebarDate = document.getElementById("sidebarHeaderCurrentDate");
        if (sidebarDate) sidebarDate.textContent = dateStr;
      }


