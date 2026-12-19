      /* ==========================================================================
       10. SCREEN 5: CÀI ĐẶT & HỒ SƠ NGƯỜI DÙNG (PROFILE & SETTINGS CONTROLLER)
       ========================================================================== */
      function renderSettingsScreen() {
        const initBal = Number(State.settings.initial_balance) || 0;
        const budget = Number(State.settings.monthly_budget) || 15000000;

        const initBalEl = document.getElementById("settingsInitialBalanceText");
        if (initBalEl) initBalEl.textContent = formatVND(initBal);

        const budgetEl = document.getElementById("settingsBudgetText");
        if (budgetEl) budgetEl.textContent = formatVND(budget);

        updateStorageStatus();
        applyUserProfileSettings();
        if (typeof applyCircadianAndOledUI === "function") {
          applyCircadianAndOledUI();
        }
        if (typeof applySpatialGyroUI === "function") {
          applySpatialGyroUI();
        }
        if (typeof renderPixelPalSettingsUI === "function") {
          renderPixelPalSettingsUI();
        }
        if (typeof renderSmartChatbotSettingsUI === "function") {
          renderSmartChatbotSettingsUI();
        }

        // Đồng bộ Thiết lập đồ họa 5 mức & chất lượng ảnh
        if (window.FinMasterGfx && typeof window.FinMasterGfx.applyGraphicsSettings === "function") {
          window.FinMasterGfx.applyGraphicsSettings(null, { refreshCharts: false });
        }
        if (window.FinMasterAppearance && typeof window.FinMasterAppearance.readSavedAppearance === "function") {
          const ap = window.FinMasterAppearance.readSavedAppearance();
          const apBadge = document.getElementById("settingsAppearanceBadge");
          if (apBadge) {
            const c = (ap.navStyle !== "auto" ? 1 : 0) + (ap.headerStyle !== "auto" ? 1 : 0) + (ap.waveStyle !== "auto" ? 1 : 0);
            apBadge.textContent = c ? `${c}/3 nhóm riêng` : "60 mẫu";
          }
        } else {
          const currentImgQuality =
            State.settings.image_quality ||
            (typeof localStorage !== "undefined"
              ? localStorage.getItem("finmaster_image_quality")
              : null) ||
            "high";
          if (typeof applyImageQualityUI === "function") {
            applyImageQualityUI(currentImgQuality);
          }
        }

        const rawSlots = State.settings.bottom_nav_slots;
        const slots =
          Array.isArray(rawSlots) && rawSlots.length === 4
            ? rawSlots
            : ["overview", "wallets", "analytics", "settings"];
        const activeCount = slots.filter(Boolean).length;
        const badge = document.getElementById("settingsNavCustomizerBadge");
        if (badge) badge.textContent = `${activeCount} / 4 tab`;

        if (typeof setUiStyleTheme === "function") {
          let currentUiStyle = State.settings.ui_style;
          if (!currentUiStyle) {
            try {
              currentUiStyle = typeof localStorage !== "undefined" ? localStorage.getItem("finmaster_ui_style") : null;
            } catch {}
          }
          setUiStyleTheme(currentUiStyle || "bento", false);
        }
      }

      /* Helper: Render Avatar Elements (Photo or Initials/Preset) */
      function renderAvatarElement(el, avatarValue, userName) {
        if (!el) return;
        if (
          avatarValue &&
          (avatarValue.startsWith("data:image/") ||
            avatarValue.startsWith("http") ||
            avatarValue.startsWith("blob:"))
        ) {
          el.innerHTML = `<img src="${avatarValue}" alt="Avatar" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%; display: block;">`;
          el.style.background = "transparent";
          el.style.color = "inherit";
        } else {
          const preset = AVATAR_PRESETS.find((p) => p.id === avatarValue);
          const displayText = preset
            ? preset.text
            : avatarValue && avatarValue.length <= 4
              ? avatarValue
              : userName
                ? userName.trim().slice(0, 2).toUpperCase()
                : "FM";
          const bg = preset
            ? preset.bg
            : "var(--fm-rich-hero-bg, var(--hero-gradient))";
          const color = preset ? preset.color : "#FFFFFF";

          el.innerHTML = displayText;
          el.style.background = bg;
          el.style.color = color;
        }
      }

      /* Synchronize User Profile Across Entire App */
      function applyUserProfileSettings() {
        const name = State.settings.user_name || "FinMaster";
        const title = State.settings.user_title || "Hồ sơ cá nhân";
        const avatar = State.settings.user_avatar || "FM";

        // 1. Header Greeting & Avatar (Header trang)
        const greetingEl = document.getElementById("headerGreeting");
        if (greetingEl) greetingEl.textContent = name;

        const headerAvatar = document.getElementById("userAvatar");
        if (headerAvatar) renderAvatarElement(headerAvatar, avatar, name);

        // 2. Sidebar Header Greeting & Avatar (ĐỒNG BỘ 100% VỚI HEADER TRANG)
        const sidebarGreeting = document.getElementById("sidebarHeaderGreeting");
        if (sidebarGreeting) sidebarGreeting.textContent = name;

        const sidebarAvatar = document.getElementById("sidebarUserAvatar");
        if (sidebarAvatar) renderAvatarElement(sidebarAvatar, avatar, name);

        // 3. Settings Screen Profile Hero Card
        const profileName = document.getElementById("settingsProfileName");
        if (profileName) profileName.textContent = name;

        const profileTitle = document.getElementById("settingsProfileTitle");
        if (profileTitle) profileTitle.textContent = title;

        const profileAvatar = document.getElementById("settingsProfileAvatar");
        if (profileAvatar) renderAvatarElement(profileAvatar, avatar, name);
      }

      function openUserProfileModal() {
        const modal = document.getElementById("userProfileModal");
        if (!modal) return;

        const nameInput = document.getElementById("userProfileNameInput");
        const titleInput = document.getElementById("userProfileTitleInput");

        const curName = State.settings.user_name || "FinMaster";
        const curTitle = State.settings.user_title || "Hồ sơ cá nhân";
        const curAvatar = State.settings.user_avatar || "FM";

        tempProfileAvatarData = curAvatar;

        if (nameInput) nameInput.value = curName;
        if (titleInput) titleInput.value = curTitle;

        updateModalAvatarPreview();
        renderAvatarPresetsList();

        modal.classList.add("active");
        lucide.createIcons();
      }

      function updateModalAvatarPreview() {
        const preview = document.getElementById("modalAvatarPreview");
        const removeBtn = document.getElementById("removeCustomAvatarBtn");
        const nameInput = document.getElementById("userProfileNameInput");
        const name = nameInput ? nameInput.value : "";

        renderAvatarElement(preview, tempProfileAvatarData, name);

        if (removeBtn) {
          const isCustomImg =
            tempProfileAvatarData &&
            (tempProfileAvatarData.startsWith("data:image/") ||
              tempProfileAvatarData.startsWith("http") ||
              tempProfileAvatarData.startsWith("blob:"));
          removeBtn.style.display = isCustomImg ? "inline-flex" : "none";
        }
      }

      function renderAvatarPresetsList() {
        const container = document.getElementById("avatarPresetsList");
        if (!container) return;
        container.innerHTML = "";

        AVATAR_PRESETS.forEach((p) => {
          const isSelected = tempProfileAvatarData === p.id;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "avatar-preset-btn" + (isSelected ? " active" : "");
          btn.style.background = p.bg;
          btn.style.color = p.color;
          btn.textContent = p.text;
          btn.title = `Biểu tượng ${p.text}`;

          btn.onclick = () => {
            tempProfileAvatarData = p.id;
            updateModalAvatarPreview();
            renderAvatarPresetsList();
          };

          container.appendChild(btn);
        });
      }

      async function handleUserAvatarFileChange(e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;

        try {
          showToast("Đang tối ưu ảnh đại diện...");
          const result = await compressImageFile(file);
          tempProfileAvatarData = result.dataUrl;
          updateModalAvatarPreview();
          renderAvatarPresetsList();
          showToast('Đã tải ảnh lên! Nhấn "Lưu hồ sơ" để hoàn tất.');
        } catch (err) {
          console.error("Lỗi tải ảnh avatar:", err);
          showToast("Không thể xử lý ảnh, vui lòng thử lại!", true);
        } finally {
          e.target.value = "";
        }
      }

      async function saveUserProfile() {
        const nameInput = document.getElementById("userProfileNameInput");
        const titleInput = document.getElementById("userProfileTitleInput");
        const nameVal = nameInput ? nameInput.value.trim() : "";
        const titleVal = titleInput ? titleInput.value.trim() : "";

        if (!nameVal) {
          showToast("Vui lòng nhập tên người dùng!", true);
          return;
        }

        const avatarVal = tempProfileAvatarData || "FM";

        State.settings.user_name = nameVal;
        State.settings.user_title = titleVal || "Quản lý tài khoản & Thiết lập";
        State.settings.user_avatar = avatarVal;

        await DB.put("settings", { key: "user_name", value: nameVal });
        await DB.put("settings", {
          key: "user_title",
          value: titleVal || "Quản lý tài khoản & Thiết lập",
        });
        await DB.put("settings", { key: "user_avatar", value: avatarVal });

        const modal = document.getElementById("userProfileModal");
        if (modal) modal.classList.remove("active");

        applyUserProfileSettings();
        showToast("Cập nhật hồ sơ thành công!");
      }

