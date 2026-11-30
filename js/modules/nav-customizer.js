      /* ==========================================================================
       10B. DYNAMIC FLOATING BOTTOM NAVIGATION & CUSTOMIZER
       ========================================================================== */
      function renderBottomNavigationTabs() {
        const container = document.getElementById("bottomNavItemsGrid");
        if (!container) return;

        const rawSlots = State.settings.bottom_nav_slots;
        const slots =
          Array.isArray(rawSlots) && rawSlots.length === 4
            ? rawSlots
            : ["overview", "wallets", "analytics", "settings"];

        let html = "";

        const renderTab = (pageId, idx) => {
          if (!pageId) {
            return `
            <button class="nav-item empty-slot" data-slot="${idx}" onclick="openNavSlotPickerModal(${idx})" title="Vị trí trống - Chạm để thêm trang">
              <div class="nav-icon-wrap" style="opacity: 0.45; border: 1.5px dashed var(--border-card); border-radius: 8px; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; margin-bottom: 2px;">
                <i data-lucide="plus" style="width: 14px; height: 14px;"></i>
              </div>
              <span class="nav-label" style="opacity: 0.5;">+ Thêm</span>
            </button>
          `;
          }

          const page =
            ALL_APP_PAGES.find((p) => p.id === pageId) || ALL_APP_PAGES[0];
          const isActive =
            State.activeTab === page.id ||
            (page.id === "analytics" &&
              State.activeTab === "calendar" &&
              !slots.includes("calendar")) ||
            (page.id === "settings" &&
              (State.activeTab === "work" ||
                State.activeTab === "nav-customizer" ||
                State.activeTab === "budgets" ||
                State.activeTab === "categories" ||
                State.activeTab === "recurring") &&
              !slots.includes(State.activeTab));

          return `
          <button class="nav-item ${isActive ? "active" : ""}" data-tab="${page.id}" data-slot="${idx}" onclick="handleNavTabClick('${page.id}')" title="${page.name}">
            <div class="nav-icon-wrap">
              ${page.svg}
            </div>
            <span class="nav-label">${page.label}</span>
          </button>
        `;
        };

        // Slot 0 & 1 (Trái)
        html += renderTab(slots[0], 0);
        html += renderTab(slots[1], 1);

        // Khối đệm trung tâm cho nút dấu + nổi bật
        html += `<div class="nav-center-spacer" aria-hidden="true"></div>`;

        // Slot 2 & 3 (Phải)
        html += renderTab(slots[2], 2);
        html += renderTab(slots[3], 3);

        container.innerHTML = html;
        if (typeof refreshIcons === "function") refreshIcons(container);
        else lucide.createIcons();
        window.FinMasterMotion?.syncLiquidNavPill?.(true);
      }

      function handleNavTabClick(pageId) {
        if (pageId === "calendar") {
          State.analyticsViewMode = "calendar";
          switchActiveScreen("analytics");
          document
            .getElementById("analyticsViewModeChartsBtn")
            ?.classList.remove("active");
          document
            .getElementById("analyticsViewModeCalendarBtn")
            ?.classList.add("active");
          const chartsView = document.getElementById("analyticsChartsView");
          const calView = document.getElementById("analyticsCalendarView");
          if (chartsView) chartsView.style.display = "none";
          if (calView) calView.style.display = "block";
          renderFinancialCalendar();
        } else {
          switchActiveScreen(pageId);
        }
      }

      /* Render Nav Customizer View in its dedicated sub-screen */
      function renderBottomNavCustomizer() {
        const container = document.getElementById(
          "navCustomizerSlotsContainer",
        );
        const allPagesContainer = document.getElementById(
          "navCustomizerAllPagesList",
        );
        const badge = document.getElementById("settingsNavCustomizerBadge");

        const rawSlots = State.settings.bottom_nav_slots;
        const slots =
          Array.isArray(rawSlots) && rawSlots.length === 4
            ? rawSlots
            : ["overview", "wallets", "analytics", "settings"];

        const activeCount = slots.filter(Boolean).length;
        if (badge) badge.textContent = `${activeCount} / 4 tab`;

        if (container) {
          let html = "";

          const renderCustomizerSlot = (pageId, idx) => {
            if (!pageId) {
              // Hiển thị icon dấu + bấm vào thì thêm trang
              return `
              <div class="nav-customizer-slot empty-slot" onclick="openNavSlotPickerModal(${idx})" title="Chạm để thêm trang vào vị trí này">
                <button type="button" class="nav-slot-add-btn">
                  <i data-lucide="plus" style="width: 20px; height: 20px;"></i>
                  <span>Thêm</span>
                </button>
              </div>
            `;
            }

            const page = ALL_APP_PAGES.find((p) => p.id === pageId) || {
              label: pageId,
              name: pageId,
              icon: "file",
              color: "#10B981",
            };

            // Hiển thị icon trang và dấu X ở góc trên để bấm vào xóa/ẩn icon trang
            return `
            <div class="nav-customizer-slot">
              <button type="button" class="nav-slot-remove-btn" onclick="removeNavSlot(${idx})" title="Gỡ ${page.name} khỏi thanh điều hướng">
                ✕
              </button>
              <div style="width: 28px; height: 28px; border-radius: 8px; background: ${page.color}15; color: ${page.color}; display: flex; align-items: center; justify-content: center;">
                <i data-lucide="${page.icon}" style="width: 16px; height: 16px;"></i>
              </div>
              <span style="font-size: 0.68rem; font-weight: 700; color: var(--text-primary); margin-top: 2px;">${page.label}</span>
            </div>
          `;
          };

          // Slot 0 & 1
          html += renderCustomizerSlot(slots[0], 0);
          html += renderCustomizerSlot(slots[1], 1);

          // Điểm trung tâm đại diện cho nút + trên thanh điều hướng
          html += `
          <div class="nav-customizer-center-dot" title="Nút trung tâm (+)">
            <i data-lucide="plus" style="width: 16px; height: 16px;"></i>
          </div>
        `;

          // Slot 2 & 3
          html += renderCustomizerSlot(slots[2], 2);
          html += renderCustomizerSlot(slots[3], 3);

          container.innerHTML = html;
        }

        // Render danh sách 8 trang trong ứng dụng trên trang Tùy biến
        if (allPagesContainer) {
          allPagesContainer.innerHTML = "";
          ALL_APP_PAGES.forEach((page) => {
            const assignedIdx = slots.indexOf(page.id);
            const isAssigned = assignedIdx !== -1;

            const row = document.createElement("div");
            row.style.cssText = `
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 10px 12px;
            background: var(--bg-card-subtle);
            border: 1px solid var(--border-card);
            border-radius: var(--radius-sm);
            gap: 10px;
          `;

            row.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
              <div style="width: 32px; height: 32px; border-radius: 8px; background: ${page.color}15; color: ${page.color}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <i data-lucide="${page.icon}" style="width: 16px; height: 16px;"></i>
              </div>
              <div style="min-width: 0;">
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span style="font-size: 0.84rem; font-weight: 700; color: var(--text-primary);">${page.name}</span>
                  <span style="font-size: 0.65rem; font-weight: 700; background: var(--bg-card); color: var(--text-secondary); padding: 1px 5px; border-radius: 4px; border: 1px solid var(--border-subtle);">${page.label}</span>
                </div>
                <div style="font-size: 0.7rem; color: var(--text-secondary); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                  ${page.desc}
                </div>
              </div>
            </div>
            <div style="flex-shrink: 0;">
              ${
                isAssigned
                  ? `
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span style="font-size: 0.68rem; font-weight: 800; color: var(--mint); background: var(--bg-card); padding: 3px 8px; border-radius: 99px; border: 1px solid var(--border-subtle);">
                    Tab ${assignedIdx + 1}
                  </span>
                  <button type="button" class="btn-icon-subtle" onclick="removeNavSlot(${assignedIdx})" title="Gỡ khỏi tab" style="width: 26px; height: 26px; border-radius: 50%; color: var(--expense); background: var(--expense-bg); border: none; font-size: 11px; font-weight: 800; cursor: pointer;">
                    ✕
                  </button>
                </div>
              `
                  : `
                <button type="button" onclick="quickAssignFirstEmptyNavSlot('${page.id}')" style="padding: 5px 12px; border-radius: 99px; background: var(--primary); color: #fff; border: none; font-size: 0.72rem; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 3px;">
                  <i data-lucide="plus" style="width: 12px; height: 12px;"></i> Ghim
                </button>
              `
              }
            </div>
          `;

            allPagesContainer.appendChild(row);
          });
        }

        lucide.createIcons();
      }

      async function quickAssignFirstEmptyNavSlot(pageId) {
        const rawSlots = State.settings.bottom_nav_slots;
        const slots =
          Array.isArray(rawSlots) && rawSlots.length === 4
            ? [...rawSlots]
            : ["overview", "wallets", "analytics", "settings"];

        const emptyIdx = slots.indexOf(null);
        if (emptyIdx !== -1) {
          await assignNavSlot(emptyIdx, pageId);
        } else {
          showToast("Cả 4 vị trí đã đầy! Chọn một vị trí để thay thế.", true);
          openNavSlotPickerModal(0);
        }
      }

      /* Gỡ trang khỏi thanh điều hướng (Thế bằng dấu +) */
      async function removeNavSlot(slotIdx) {
        const rawSlots = State.settings.bottom_nav_slots;
        const slots =
          Array.isArray(rawSlots) && rawSlots.length === 4
            ? [...rawSlots]
            : ["overview", "wallets", "analytics", "settings"];

        const removedId = slots[slotIdx];
        const page = ALL_APP_PAGES.find((p) => p.id === removedId);

        slots[slotIdx] = null;
        State.settings.bottom_nav_slots = slots;
        await DB.put("settings", { key: "bottom_nav_slots", value: slots });

        renderBottomNavCustomizer();
        renderBottomNavigationTabs();
        showToast(`Đã gỡ ${page ? page.name : "trang"} khỏi thanh điều hướng!`);
      }

      /* Mở modal chọn trang gán vào slot */
      function openNavSlotPickerModal(slotIdx) {
        currentSlotPickerIdx = slotIdx;
        const modal = document.getElementById("navSlotPickerModal");
        const title = document.getElementById("navSlotPickerTitle");
        const list = document.getElementById("navSlotPickerList");
        if (!modal || !list) return;

        const slotNames = [
          "Vị trí 1 (Trái cùng)",
          "Vị trí 2 (Cạnh trái)",
          "Vị trí 3 (Cạnh phải)",
          "Vị trí 4 (Phải cùng)",
        ];
        if (title)
          title.textContent = `Ghim trang vào ${slotNames[slotIdx] || `Vị trí ${slotIdx + 1}`}`;

        const rawSlots = State.settings.bottom_nav_slots;
        const currentSlots =
          Array.isArray(rawSlots) && rawSlots.length === 4
            ? rawSlots
            : ["overview", "wallets", "analytics", "settings"];

        list.innerHTML = "";
        ALL_APP_PAGES.forEach((page) => {
          const isAlreadyInNav = currentSlots.includes(page.id);
          const assignedIdx = currentSlots.indexOf(page.id);
          const isCurrentSlot = assignedIdx === slotIdx;

          const card = document.createElement("div");
          card.style.cssText = `
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 14px;
          margin-bottom: 8px;
          background: var(--bg-card-subtle);
          border: 1px solid var(--border-card);
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: background 0.15s ease;
        `;

          card.innerHTML = `
          <div style="display: flex; align-items: center; gap: 12px; min-width: 0;">
            <div style="width: 36px; height: 36px; border-radius: 10px; background: ${page.color}15; color: ${page.color}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              <i data-lucide="${page.icon}" style="width: 18px; height: 18px;"></i>
            </div>
            <div style="min-width: 0;">
              <div style="display: flex; align-items: center; gap: 6px;">
                <span style="font-size: 0.88rem; font-weight: 700; color: var(--text-primary);">${page.name}</span>
                <span style="font-size: 0.65rem; font-weight: 700; background: var(--bg-card); color: var(--text-secondary); padding: 1px 6px; border-radius: 4px; border: 1px solid var(--border-subtle);">${page.label}</span>
              </div>
              <div style="font-size: 0.72rem; color: var(--text-secondary); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                ${page.desc}
              </div>
            </div>
          </div>
          <div style="margin-left: 10px; flex-shrink: 0;">
            ${
              isCurrentSlot
                ? `
              <span style="font-size: 0.72rem; font-weight: 800; color: var(--mint); display: inline-flex; align-items: center; gap: 3px;">
                <i data-lucide="check" style="width: 14px; height: 14px;"></i> Đang chọn
              </span>
            `
                : isAlreadyInNav
                  ? `
              <span style="font-size: 0.68rem; font-weight: 700; color: var(--text-muted); background: var(--bg-card); padding: 3px 8px; border-radius: 99px;">
                Đã ghim vị trí ${assignedIdx + 1}
              </span>
            `
                  : `
              <button type="button" style="padding: 6px 14px; border-radius: 99px; background: var(--primary); color: #fff; border: none; font-size: 0.75rem; font-weight: 700; cursor: pointer;">
                Ghim vào
              </button>
            `
            }
          </div>
        `;

          card.onclick = () => assignNavSlot(slotIdx, page.id);
          list.appendChild(card);
        });

        modal.classList.add("active");
        lucide.createIcons();
      }

      /* Gán trang vào slot */
      async function assignNavSlot(slotIdx, pageId) {
        const rawSlots = State.settings.bottom_nav_slots;
        const slots =
          Array.isArray(rawSlots) && rawSlots.length === 4
            ? [...rawSlots]
            : ["overview", "wallets", "analytics", "settings"];

        // Nếu trang này đang ở slot khác, chuyển slot đó thành null để tránh trùng
        const oldIdx = slots.indexOf(pageId);
        if (oldIdx !== -1 && oldIdx !== slotIdx) {
          slots[oldIdx] = null;
        }

        slots[slotIdx] = pageId;
        State.settings.bottom_nav_slots = slots;
        await DB.put("settings", { key: "bottom_nav_slots", value: slots });

        const modal = document.getElementById("navSlotPickerModal");
        if (modal) modal.classList.remove("active");

        renderBottomNavCustomizer();
        renderBottomNavigationTabs();

        const page = ALL_APP_PAGES.find((p) => p.id === pageId);
        showToast(
          `Đã ghim ${page ? page.name : "trang"} vào thanh điều hướng!`,
        );
      }

      /* Khôi phục thanh điều hướng về mặc định */
      async function resetBottomNavSlots() {
        const defaultSlots = ["overview", "wallets", "analytics", "settings"];
        State.settings.bottom_nav_slots = defaultSlots;
        await DB.put("settings", {
          key: "bottom_nav_slots",
          value: defaultSlots,
        });

        renderBottomNavCustomizer();
        renderBottomNavigationTabs();
        showToast("Đã khôi phục thanh điều hướng mặc định!");
      }

