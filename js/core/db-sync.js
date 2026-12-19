      /* ==========================================================================
       13. SEEDING & DATA INITIALIZATION
       ========================================================================== */
      async function seedDefaultData() {
        const existingCats = await DB.getAll("categories");
        if (existingCats.length === 0) {
          for (const cat of DEFAULT_CATEGORIES) await DB.put("categories", cat);
        }

        const existingWallets = await DB.getAll("wallets");
        if (existingWallets.length === 0) {
          for (const w of DEFAULT_WALLETS) await DB.put("wallets", w);
        }

        const existingRec = await DB.getAll("recurring");
        if (existingRec.length === 0) {
          for (const r of DEFAULT_RECURRING) await DB.put("recurring", r);
        }

        const existingTxs = await DB.getAll("transactions");
        if (existingTxs.length === 0) {
          const todayStr = getTodayString();
          const sampleTxs = [
            {
              id: "tx_seed_1",
              amount: 45000,
              type: "expense",
              categoryId: "c_coffee",
              walletId: "w_cash",
              date: todayStr,
              note: "Cà phê sáng cùng bạn bè",
              isWork: false,
              location: {
                address: "Đường Nguyễn Huệ, Phường Bến Nghé",
                lat: 10.7744,
                lng: 106.7027,
              },
              createdAt: Date.now() - 3600000,
            },
            {
              id: "tx_seed_2",
              amount: 180000,
              type: "expense",
              categoryId: "c_work_exp",
              walletId: "w_bank",
              date: todayStr,
              note: "Tiếp khách bàn hợp đồng dự án",
              isWork: true,
              location: {
                address: "Đường Lê Duẩn, Phường Bến Nghé",
                lat: 10.7828,
                lng: 106.6993,
              },
              createdAt: Date.now() - 7200000,
            },
            {
              id: "tx_seed_3",
              amount: 320000,
              type: "expense",
              categoryId: "c_food",
              walletId: "w_bank",
              date: todayStr,
              note: "Ăn tối cùng gia đình Landmark 81",
              isWork: false,
              location: {
                address: "Landmark 81, Phường 22, Bình Thạnh",
                lat: 10.795,
                lng: 106.7218,
              },
              createdAt: Date.now() - 10800000,
            },
            {
              id: "tx_seed_4",
              amount: 85000,
              type: "expense",
              categoryId: "c_shop",
              walletId: "w_ewallet",
              date: todayStr,
              note: "Mua sách nghệ thuật Thảo Điền",
              isWork: false,
              location: {
                address: "Đường Thảo Điền, TP. Thủ Đức",
                lat: 10.8035,
                lng: 106.736,
              },
              createdAt: Date.now() - 14400000,
            },
            {
              id: "tx_seed_5",
              amount: 65000,
              type: "expense",
              categoryId: "c_coffee",
              walletId: "w_cash",
              date: todayStr,
              note: "Trà sữa gặp bạn Hồ Con Rùa",
              isWork: false,
              location: {
                address: "Hồ Con Rùa, Phường Võ Thị Sáu, Quận 3",
                lat: 10.7826,
                lng: 106.6961,
              },
              createdAt: Date.now() - 18000000,
            },
          ];
          for (const t of sampleTxs) await DB.put("transactions", t);
        }

        const initBalSetting = await DB.get("settings", "initial_balance");
        if (!initBalSetting) {
          await DB.put("settings", { key: "initial_balance", value: 0 });
          await DB.put("settings", {
            key: "initial_balance_date",
            value: getTodayString(),
          });
          await DB.put("settings", { key: "monthly_budget", value: 15000000 });
          await DB.put("settings", { key: "dark_mode", value: false });
          await DB.put("settings", { key: "hide_balance", value: false });
          await DB.put("settings", { key: "ui_style", value: "bento" });
        }

        const userNameSetting = await DB.get("settings", "user_name");
        if (!userNameSetting) {
          await DB.put("settings", {
            key: "user_name",
            value: "FinMaster User",
          });
          await DB.put("settings", {
            key: "user_title",
            value: "Quản lý tài khoản & Thiết lập",
          });
          await DB.put("settings", { key: "user_avatar", value: "FM" });
          await DB.put("settings", {
            key: "bottom_nav_slots",
            value: ["overview", "wallets", "analytics", "settings"],
          });
        }
      }

      async function loadAllDataFromIndexedDB() {
        State.transactions = await DB.getAll("transactions");
        State.categories = await DB.getAll("categories");
        State.wallets = await DB.getAll("wallets");
        State.recurring = await DB.getAll("recurring");
        State.journals = (await DB.getAll("journals")) || [];
        State.savingsGoals = (await DB.getAll("savings_goals")) || [];
        try { State.loans = (await DB.getAll("loans")) || []; } catch { State.loans = []; }
        try { State.driverShifts = (await DB.getAll("driver_shifts")) || []; } catch { State.driverShifts = []; }
        try { State.driverMaintenance = (await DB.getAll("driver_maintenance")) || []; } catch { State.driverMaintenance = []; }
        try { State.trashItems = (await DB.getAll("trash_items")) || []; } catch { State.trashItems = []; }
        try { State.installments = (await DB.getAll("installments")) || []; } catch { State.installments = []; }
        if (typeof seedDefaultDriverMaintenance === "function") {
          await seedDefaultDriverMaintenance();
        }
        if (typeof hydrateDriverRuntimeState === "function") {
          hydrateDriverRuntimeState();
        }
        if (typeof purgeExpiredTrashItems === "function") {
          await purgeExpiredTrashItems();
        }

        const settingsArr = await DB.getAll("settings");
        State.settings = {};
        settingsArr.forEach((s) => (State.settings[s.key] = s.value));

        const catBudgetsArr = await DB.getAll("category_budgets");
        State.categoryBudgets = {};
        catBudgetsArr.forEach(
          (b) => (State.categoryBudgets[b.categoryId] = b.amount),
        );

        // User Profile & Bottom Nav Defaults
        if (!State.settings.user_name)
          State.settings.user_name = "FinMaster User";
        if (!State.settings.user_title)
          State.settings.user_title = "Quản lý tài khoản & Thiết lập";
        if (!State.settings.user_avatar) State.settings.user_avatar = "FM";
        if (
          !State.settings.bottom_nav_slots ||
          !Array.isArray(State.settings.bottom_nav_slots)
        ) {
          State.settings.bottom_nav_slots = [
            "overview",
            "wallets",
            "analytics",
            "settings",
          ];
        }

        // Apply Dark Mode Setting
        if (State.settings.dark_mode) {
          document.documentElement.setAttribute("data-theme", "dark");
          try { localStorage.setItem("finmaster_dark_mode", "1"); } catch {}
          const sw = document.getElementById("darkModeSwitch");
          if (sw) sw.checked = true;
          document.getElementById("themeIcon")?.setAttribute("data-lucide", "sun");
          document.getElementById("headerThemeIcon")?.setAttribute("data-lucide", "sun");
        } else {
          document.documentElement.removeAttribute("data-theme");
          try { localStorage.setItem("finmaster_dark_mode", "0"); } catch {}
          const sw = document.getElementById("darkModeSwitch");
          if (sw) sw.checked = false;
          document.getElementById("themeIcon")?.setAttribute("data-lucide", "moon");
          document.getElementById("headerThemeIcon")?.setAttribute("data-lucide", "moon");
        }

        // Apply Hide Balance Setting
        if (State.settings.hide_balance) {
          State.isBalanceHidden = true;
          document.getElementById("hideBalanceDefaultSwitch").checked = true;
          document
            .getElementById("eyeIcon")
            .setAttribute("data-lucide", "eye-off");
        }

        // Apply Color Theme Setting
        const colorTheme = State.settings.color_theme || "emerald";
        setColorTheme(colorTheme, false);

        // Apply UI Design Style Theme Setting
        let savedUiStyle = State.settings.ui_style;
        if (!savedUiStyle) {
          try {
            savedUiStyle = typeof localStorage !== "undefined" ? localStorage.getItem("finmaster_ui_style") : null;
          } catch {}
        }
        if (typeof setUiStyleTheme === "function") {
          setUiStyleTheme(savedUiStyle || "bento", false);
        }
        if (typeof applyCircadianAndOledUI === "function") {
          applyCircadianAndOledUI();
        }
        if (typeof applySpatialGyroUI === "function") {
          applySpatialGyroUI();
        }
        if (typeof refreshAllPixelPals === "function") {
          refreshAllPixelPals();
        }

        // Apply 5-Tier Graphics Settings & Image Quality
        if (window.FinMasterGfx && typeof window.FinMasterGfx.applyGraphicsSettings === "function") {
          window.FinMasterGfx.applyGraphicsSettings(State.settings.gfx || null, { refreshCharts: false });
        }
        // Apply Appearance Studio (60 Independent Nav/Header/Wave Designs + Colors/FX)
        if (window.FinMasterAppearance && typeof window.FinMasterAppearance.applyAppearanceToDom === "function") {
          window.FinMasterAppearance.applyAppearanceToDom(State.settings.appearance || null);
        }
        const imgQuality = State.settings.image_quality || "high";
        document
          .querySelectorAll("#imageQualityChipsBar .quality-preset-chip")
          .forEach((c) => {
            c.classList.toggle("active", c.dataset.quality === imgQuality);
          });

        // Apply Passcode Setting
        const passcodeToggle = document.getElementById("passcodeEnableToggle");
        if (passcodeToggle) {
          passcodeToggle.checked = !!State.settings.passcode_enabled;
        }
        const changePasscodeRow = document.getElementById("changePasscodeRow");
        if (changePasscodeRow) {
          changePasscodeRow.style.display = State.settings.passcode_enabled
            ? "flex"
            : "none";
        }

        // Apply Sound Settings
        const volSlider = document.getElementById("soundVolumeSlider");
        const volText = document.getElementById("soundVolumeValueText");
        const volVal =
          State.settings.sound_volume !== undefined
            ? State.settings.sound_volume
            : 80;
        if (volSlider) volSlider.value = volVal;
        if (volText) volText.textContent = `${volVal}%`;

        const swClick = document.getElementById("soundClickToggle");
        if (swClick) swClick.checked = State.settings.sound_click !== false;

        const swNotify = document.getElementById("soundNotifyToggle");
        if (swNotify) swNotify.checked = State.settings.sound_notify !== false;

        const swSuccess = document.getElementById("soundSuccessToggle");
        if (swSuccess)
          swSuccess.checked = State.settings.sound_success !== false;

        const swDelete = document.getElementById("soundDeleteToggle");
        if (swDelete) swDelete.checked = State.settings.sound_delete !== false;

        // Apply Haptic Feedback Setting
        const hapticSwitch = document.getElementById("hapticFeedbackSwitch");
        if (hapticSwitch) {
          hapticSwitch.checked = State.settings.haptic_enabled !== false;
        }

        applyUserProfileSettings();
        if (typeof updatePinLockUI === "function") updatePinLockUI();
        if (typeof updateNotificationSettingsUI === "function") updateNotificationSettingsUI();
        if (typeof renderQuickTemplatesStrip === "function") renderQuickTemplatesStrip();
        renderBottomNavigationTabs();
        renderBottomNavCustomizer();

        populateWalletOptions();
        await checkAndProcessRecurringTransactions();
        renderAllScreens();
        if (typeof refreshNotificationsCenter === "function") refreshNotificationsCenter(false);
        if (typeof refreshSidebarLiveBadges === "function") refreshSidebarLiveBadges();
        if (typeof updateDecoyPinUI === "function") updateDecoyPinUI();
        saveLocalAutoSnapshot();
        if (typeof refreshIcons === "function") refreshIcons(document.body);
        else lucide.createIcons();
        window.FinMasterMotion?.syncLiquidNavPill?.(true);
        if (typeof hideAppSkeleton === "function") hideAppSkeleton(680);
      }

      function saveLocalAutoSnapshot() {
        try {
          const snapshot = {
            savedAt: Date.now(),
            wallets: State.wallets || [],
            categories: State.categories || [],
            recentTransactions: (State.transactions || []).slice(0, 80),
            recurring: State.recurring || [],
            savingsGoals: State.savingsGoals || [],
          };
          localStorage.setItem("finmaster_auto_snapshot", JSON.stringify(snapshot));
        } catch {}
      }
      window.saveLocalAutoSnapshot = saveLocalAutoSnapshot;

