      /* ==========================================================================
       SIDEBAR DRAWER CONTROLLER
       ========================================================================== */
      function openSidebar() {
        const overlay = document.getElementById("appSidebarOverlay");
        if (!overlay) return;
        overlay.classList.add("active");

        // Cập nhật thông tin nhanh trên Sidebar
        const { currentAvailableBalance } = calculateFinancialBalances();
        const userBalanceEl = document.getElementById("sidebarUserBalance");
        if (userBalanceEl) {
          userBalanceEl.textContent = State.isBalanceHidden
            ? "•••••• ₫"
            : formatVND(currentAvailableBalance);
        }

        const walletsBadge = document.getElementById("sidebarWalletsBadge");
        if (walletsBadge)
          walletsBadge.textContent = `${State.wallets.length} ví`;

        const txBadge = document.getElementById("sidebarTxCountBadge");
        if (txBadge) txBadge.textContent = `${State.transactions.length} GD`;

        // Cập nhật active state cho menu item
        document.querySelectorAll(".sidebar-nav-item").forEach((btn) => {
          const snav = btn.dataset.snav;
          const isActive =
            snav === State.activeTab ||
            (snav === "settings" &&
              (State.activeTab === "nav-customizer" ||
                State.activeTab === "appearance" ||
                State.activeTab === "budgets" ||
                State.activeTab === "categories" ||
                State.activeTab === "recurring"));
          btn.classList.toggle("active", isActive);
        });

        lucide.createIcons();
      }

      function closeSidebar() {
        const overlay = document.getElementById("appSidebarOverlay");
        if (!overlay) return;
        overlay.classList.add("is-closing");
        overlay.classList.remove("active");
        setTimeout(() => overlay.classList.remove("is-closing"), 320);
      }

      /* Directional Facebook/iOS Screen Navigation */
      function navigateBackScreen() {
        const hist = State.navHistory || [];
        while (hist.length > 0) {
          const prev = hist.pop();
          if (prev && prev !== State.activeTab) {
            switchActiveScreen(prev, { isBack: true });
            return;
          }
        }
        switchActiveScreen("overview", { isBack: true });
      }
      window.navigateBackScreen = navigateBackScreen;

      function switchActiveScreen(tabName, opts = {}) {
        if (
          !opts.bypassTabLock &&
          typeof requireSensitiveTabUnlock === "function" &&
          !requireSensitiveTabUnlock(tabName, () =>
            switchActiveScreen(tabName, { ...opts, bypassTabLock: true }),
          )
        ) {
          return;
        }
        if (typeof triggerHaptic === "function") triggerHaptic("light");
        if (typeof closeCurrentSwipe === "function") closeCurrentSwipe();
        if (typeof closeCurrentWalletSwipe === "function")
          closeCurrentWalletSwipe();
        if (typeof closeCurrentBudgetSwipe === "function")
          closeCurrentBudgetSwipe();
        if (typeof closeCurrentCategorySwipe === "function")
          closeCurrentCategorySwipe();
        if (typeof closeCurrentRecurringSwipe === "function")
          closeCurrentRecurringSwipe();
        if (
          document
            .getElementById("txWizardOverlay")
            ?.classList.contains("active")
        ) {
          closeTransactionWizard();
        }

        const prevTab = State.activeTab || "overview";
        if (!opts.isBack && prevTab && prevTab !== tabName) {
          if (!Array.isArray(State.navHistory)) State.navHistory = [];
          State.navHistory.push(prevTab);
          if (State.navHistory.length > 12) State.navHistory.shift();
        }
        const isGoingBack = Boolean(opts.isBack || (tabName === "overview" && prevTab !== "overview"));

        State.activeTab = tabName;
        if (prevTab === "map" && tabName !== "map" && window.FinMasterMapJourney?.stopJourneyPlayback) {
          window.FinMasterMapJourney.stopJourneyPlayback();
        }
        document.body.classList.toggle("is-map-screen", tabName === "map");
        document.body.classList.toggle("is-overview-screen", tabName === "overview");
        document.body.classList.toggle("is-appearance-screen", tabName === "appearance");
        const appHdr = document.querySelector(".app-header");
        appHdr?.classList.remove("is-scrolled", "show-dynamic-pill");
        if (typeof syncContextualHeaderTitle === "function") {
          syncContextualHeaderTitle(tabName);
        }

        const navSlots = State.settings.bottom_nav_slots || [
          "overview",
          "wallets",
          "analytics",
          "settings",
        ];
        document
          .querySelectorAll("#bottomNavItemsGrid .nav-item")
          .forEach((btn) => {
            const t = btn.dataset.tab;
            const isActive =
              t === tabName ||
              (t === "analytics" &&
                tabName === "calendar" &&
                !navSlots.includes("calendar")) ||
              (t === "settings" &&
                (tabName === "work" ||
                  tabName === "nav-customizer" ||
                  tabName === "appearance" ||
                  tabName === "budgets" ||
                  tabName === "categories" ||
                  tabName === "recurring") &&
                !navSlots.includes(tabName));
            btn.classList.toggle("active", isActive);
          });

        // Cập nhật trạng thái nút Sidebar
        document.querySelectorAll(".sidebar-nav-item").forEach((btn) => {
          const snav = btn.dataset.snav;
          const isActive =
            snav === tabName ||
            (snav === "settings" &&
              (tabName === "nav-customizer" ||
                tabName === "appearance" ||
                tabName === "budgets" ||
                tabName === "categories" ||
                tabName === "recurring"));
          btn.classList.toggle("active", isActive);
        });

        // Smooth directional screen EXIT (ghost slide/fade) + ENTER reveal
        const fxOn = window.FinMasterSystemV88?.hasFxEnabled
          ? window.FinMasterSystemV88.hasFxEnabled()
          : true;
        document.querySelectorAll(".screen-view").forEach((screen) => {
          if (screen._exitTimer) {
            clearTimeout(screen._exitTimer);
            screen._exitTimer = null;
          }
          if (window.anime && typeof window.anime.remove === "function") {
            window.anime.remove(screen);
          }
          if (screen.id === `screen-${tabName}`) {
            screen.classList.remove("is-exiting", "exit-left", "exit-right", "exit-fade");
            screen.classList.add("active");
            if (window.anime && fxOn) {
              if (tabName === "map") {
                anime({
                  targets: screen,
                  opacity: [0, 1],
                  duration: 180,
                  easing: "easeOutCubic",
                });
              } else {
                anime({
                  targets: screen,
                  opacity: [0, 1],
                  translateX: [isGoingBack ? -20 : 20, 0],
                  scale: [0.986, 1],
                  duration: 220,
                  easing: "easeOutCubic",
                });
              }
            }
          } else if (screen.id === `screen-${prevTab}` && prevTab !== tabName && fxOn && screen.classList.contains("active")) {
            screen.classList.remove("active");
            const exitCls = (tabName === "map" || prevTab === "map")
              ? "exit-fade"
              : (isGoingBack ? "exit-right" : "exit-left");
            screen.classList.add("is-exiting");
            void screen.offsetWidth;
            screen.classList.add(exitCls);
            screen._exitTimer = setTimeout(() => {
              screen.classList.remove("is-exiting", "exit-left", "exit-right", "exit-fade");
              screen.style.opacity = "";
              screen.style.transform = "";
              screen._exitTimer = null;
            }, 210);
          } else {
            screen.classList.remove("active", "is-exiting", "exit-left", "exit-right", "exit-fade");
            screen.style.opacity = "";
            screen.style.transform = "";
          }
        });
        if (typeof window.FinMasterSystemV88?.onScreenSwitched === "function") {
          window.FinMasterSystemV88.onScreenSwitched(tabName, prevTab);
        }

        // Tự động cuộn lên đầu màn hình + Wave Header Scroll Parallax
        const scrollContainer = document.querySelector(".main-scroll-view");
        if (scrollContainer && !scrollContainer._waveScrollBound) {
          scrollContainer._waveScrollBound = true;
          scrollContainer.addEventListener(
            "scroll",
            () => {
              const hdr = document.querySelector(".app-header");
              if (hdr) {
                hdr.classList.toggle("is-scrolled", scrollContainer.scrollTop > 18);
                hdr.classList.toggle("show-dynamic-pill", scrollContainer.scrollTop > 96 && State.activeTab === "overview");
              }
              if (typeof syncWaveHeaderParallax === "function") {
                syncWaveHeaderParallax(scrollContainer.scrollTop);
              }
            },
            { passive: true },
          );
        }
        if (scrollContainer && tabName !== "map") {
          scrollContainer.scrollTo({ top: 0, behavior: "instant" });
          if (typeof syncWaveHeaderParallax === "function") syncWaveHeaderParallax(0);
        }

        if (tabName === "overview") {
          renderOverviewScreen();
          setTimeout(() => {
            if (overviewMiniMap) overviewMiniMap.invalidateSize();
          }, 260);
        } else if (tabName === "wallets") renderWalletsScreen();
        else if (tabName === "transactions") renderTransactionsScreen();
        else if (tabName === "analytics") renderAnalyticsScreen();
        else if (tabName === "calendar") renderFinancialCalendar();
        else if (tabName === "work") renderWorkFinanceScreen();
        else if (tabName === "settings") renderSettingsScreen();
        else if (tabName === "appearance" && typeof renderAppearanceStudioScreen === "function") renderAppearanceStudioScreen();
        else if (tabName === "nav-customizer") renderBottomNavCustomizer();
        else if (tabName === "budgets") renderBudgetsScreen();
        else if (tabName === "categories") renderCategoriesScreen();
        else if (tabName === "recurring") renderRecurringScreen();
        else if (tabName === "journal") renderJournalScreen();
        else if (tabName === "savings") renderSavingsGoalsScreen();
        else if (tabName === "loans" && typeof renderLoansScreen === "function") renderLoansScreen();
        else if (tabName === "driver" && typeof renderDriverScreen === "function") renderDriverScreen();
        else if (tabName === "installments" && typeof renderInstallmentsScreen === "function") renderInstallmentsScreen();
        else if (tabName === "map") {
          renderSpendingMapScreen();
          setTimeout(() => {
            if (spendingMap) {
              spendingMap.invalidateSize({ pan: false });
            }
          }, 150);
        }

        const activeScreenEl = document.getElementById(`screen-${tabName}`);
        if (activeScreenEl && tabName !== "map") {
          if (window.FinMasterThemeFX && typeof window.FinMasterThemeFX.animateScreenEntrance === "function") {
            window.FinMasterThemeFX.animateScreenEntrance(activeScreenEl);
          } else if (window.anime) {
            setTimeout(() => {
              const cards = activeScreenEl.querySelectorAll(
                ".editorial-card, .hero-balance-card, .wallet-card-item, .bento-stat-card, .journal-card, .savings-card, .settings-group-card",
              );
              if (cards.length > 0 && cards.length <= 16) {
                anime({
                  targets: cards,
                  opacity: [0, 1],
                  translateY: [14, 0],
                  scale: [0.985, 1],
                  delay: anime.stagger(36),
                  duration: 260,
                  easing: "easeOutCubic",
                });
              }
            }, 30);
          }
        }

        window.FinMasterMotion?.refreshGliders?.();
        window.FinMasterMotion?.syncLiquidNavPill?.(false);
        if (typeof window.syncSmartChatScreenContext === "function") {
          window.syncSmartChatScreenContext(tabName);
        }
        if (typeof window.setIosScreenEditMode === "function") {
          window.setIosScreenEditMode(false);
        }
        if (typeof window.applyUniversalScreenCustomizations === "function") {
          window.applyUniversalScreenCustomizations(tabName);
        }
        if (typeof refreshIcons === "function") {
          refreshIcons(activeScreenEl || document.body);
        } else {
          lucide.createIcons();
        }
      }

