/* ==========================================================================
   FINMASTER SPA VIEW: BUDGETS & CATEGORIES SCREENS
   UI Layer cleanly separated from logic modules
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["budgets-categories"] = () => `        <!-- ======================================================================
           TAB: QUẢN LÝ NGÂN SÁCH TOÀN DIỆN (FULL-SCREEN BUDGET HUB)
           ====================================================================== -->
        <section class="screen-view" id="screen-budgets">
          <div class="subpage-bar">
            <button type="button" class="subpage-back-btn" onclick="switchActiveScreen('settings')" title="Quay lại Cài đặt">
              <i data-lucide="chevron-left" style="width: 15px; height: 15px"></i>
              <span>Cài đặt</span>
            </button>
            <div class="subpage-title">Ngân sách</div>
          </div>

          <!-- Hero Monthly Budget Bento Card (Theme-Synced) -->
          <div
            class="editorial-card theme-hero-sync"
            style="
              margin-bottom: 10px;
              position: relative;
              overflow: hidden;
              padding: 15px 16px;
            "
          >
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                margin-bottom: 8px;
              "
            >
              <div>
                <div
                  style="
                    font-size: 0.68rem;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    opacity: 0.85;
                  "
                >
                  Hạn mức tháng này
                </div>
                <div
                  id="budgetScreenMonthlyLimit"
                  style="
                    font-size: 1.6rem;
                    font-weight: 800;
                    margin-top: 2px;
                    letter-spacing: -0.02em;
                  "
                >
                  0 ₫
                </div>
              </div>
              <button
                type="button"
                onclick="openMonthlyBudgetModal()"
                style="
                  display: inline-flex;
                  align-items: center;
                  gap: 4px;
                  padding: 5px 10px;
                  border-radius: 99px;
                  background: rgba(255, 255, 255, 0.18);
                  border: 1px solid rgba(255, 255, 255, 0.25);
                  color: #fff;
                  font-size: 0.7rem;
                  font-weight: 700;
                  cursor: pointer;
                  backdrop-filter: blur(8px);
                "
              >
                <i data-lucide="edit-3" style="width: 12px; height: 12px"></i>
                Sửa hạn mức
              </button>
            </div>

            <!-- Total Monthly Progress Track -->
            <div
              class="budget-track"
              style="
                height: 7px;
                background: rgba(255, 255, 255, 0.2);
                border-radius: 99px;
                overflow: hidden;
                margin-bottom: 8px;
              "
            >
              <div
                id="budgetScreenTotalProgressBar"
                class="budget-bar"
                style="width: 0%; background: #34d399; height: 100%"
              ></div>
            </div>

            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                font-size: 0.72rem;
                opacity: 0.92;
              "
            >
              <span id="budgetScreenTotalSpentText">Đã chi: 0 ₫</span>
              <span id="budgetScreenTotalRemainingText">Còn lại: 0 ₫ (0%)</span>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:9px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.16);flex-wrap:wrap;">
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.68rem;font-weight:700;cursor:pointer;">
                <input type="checkbox" id="budgetRolloverSwitch" onchange="toggleBudgetRolloverSetting(this.checked)" />
                <span>Cộng dồn dư tháng trước</span>
                <span id="budgetRolloverPill" style="display:none;background:rgba(255,255,255,0.22);padding:1px 6px;border-radius:99px;">+0 ₫</span>
              </label>
              <button type="button" id="openSalarySplitBtn" onclick="openSalaryAllocatorModal()" style="padding:4px 9px;border-radius:99px;background:rgba(255,255,255,0.2);border:1px solid rgba(255,255,255,0.28);color:#fff;font-size:0.66rem;font-weight:800;cursor:pointer;">
                Chia lương 50/30/20
              </button>
            </div>
          </div>

          <div style="display:flex;justify-content:flex-end;margin-bottom:8px;">
            <button type="button" class="btn-cta-primary btn-cta-sm" onclick="openCreateBudgetModal?.()" style="height:34px;padding:0 12px;border-radius:12px;">
              <i data-lucide="plus" style="width:14px;height:14px"></i>
              <span>Thêm hạn mức</span>
            </button>
          </div>

          <!-- Filter Pill Tabs & Search Filter -->
          <div
            style="
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 8px;
              margin-bottom: 12px;
            "
          >
            <div
              class="pill-tabs"
              id="budgetScreenFilterTabs"
              style="flex: 1; margin: 0"
            >
              <button class="pill-tab-btn active" data-bfilter="all">
                Tất cả
              </button>
              <button class="pill-tab-btn" data-bfilter="set">Đã đặt</button>
              <button class="pill-tab-btn" data-bfilter="unset">
                Chưa đặt
              </button>
            </div>
            <div style="position: relative; width: 120px; flex-shrink: 0">
              <input
                type="text"
                id="budgetScreenSearchInput"
                class="mini-search-input"
                placeholder="Tìm nhóm..."
              />
              <i
                data-lucide="search"
                style="
                  position: absolute;
                  left: 8px;
                  top: 9px;
                  width: 13px;
                  height: 13px;
                  color: var(--text-muted);
                "
              ></i>
            </div>
          </div>

          <!-- Category Budgets List Container -->
          <div
            id="budgetScreenListContainer"
            style="
              display: flex;
              flex-direction: column;
              gap: 8px;
              margin-bottom: 24px;
            "
          ></div>
        </section>

        <!-- ======================================================================
           TAB: QUẢN LÝ DANH MỤC TOÀN DIỆN (FULL-SCREEN CATEGORY HUB)
           ====================================================================== -->
        <section class="screen-view" id="screen-categories">
          <div class="subpage-bar">
            <button type="button" class="subpage-back-btn" onclick="switchActiveScreen('settings')" title="Quay lại Cài đặt">
              <i data-lucide="chevron-left" style="width: 15px; height: 15px"></i>
              <span>Cài đặt</span>
            </button>
            <div class="subpage-title">Danh mục</div>
          </div>

          <!-- 2 Bento Summary Cards -->
          <div
            style="
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 8px;
              margin-bottom: 12px;
            "
          >
            <div
              class="editorial-card"
              style="
                padding: 10px 12px;
                margin: 0;
                border-left: 3px solid var(--expense);
              "
            >
              <div
                style="
                  font-size: 0.65rem;
                  font-weight: 700;
                  color: var(--text-secondary);
                  text-transform: uppercase;
                "
              >
                Nhóm chi tiêu
              </div>
              <div
                id="catScreenExpenseCount"
                style="
                  font-size: 1.15rem;
                  font-weight: 800;
                  color: var(--expense);
                  margin: 2px 0;
                "
              >
                0
              </div>
              <div
                id="catScreenExpenseSpent"
                style="
                  font-size: 0.68rem;
                  color: var(--text-secondary);
                  font-weight: 600;
                "
              >
                Chi: 0 ₫
              </div>
            </div>
            <div
              class="editorial-card"
              style="
                padding: 10px 12px;
                margin: 0;
                border-left: 3px solid var(--income);
              "
            >
              <div
                style="
                  font-size: 0.65rem;
                  font-weight: 700;
                  color: var(--text-secondary);
                  text-transform: uppercase;
                "
              >
                Nhóm thu nhập
              </div>
              <div
                id="catScreenIncomeCount"
                style="
                  font-size: 1.15rem;
                  font-weight: 800;
                  color: var(--income);
                  margin: 2px 0;
                "
              >
                0
              </div>
              <div
                id="catScreenIncomeSpent"
                style="
                  font-size: 0.68rem;
                  color: var(--text-secondary);
                  font-weight: 600;
                "
              >
                Thu: 0 ₫
              </div>
            </div>
          </div>

          <!-- Segmented Tab Filter & Search -->
          <div
            style="
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 8px;
              margin-bottom: 12px;
            "
          >
            <div
              class="pill-tabs"
              id="catScreenTypeTabs"
              style="flex: 1; margin: 0"
            >
              <button class="pill-tab-btn active" data-cstype="expense">
                Chi tiêu
              </button>
              <button class="pill-tab-btn" data-cstype="income">
                Thu nhập
              </button>
            </div>
            <div style="position: relative; width: 108px; flex-shrink: 0">
              <input
                type="text"
                id="catScreenSearchInput"
                class="mini-search-input"
                placeholder="Tìm..."
              />
              <i
                data-lucide="search"
                style="
                  position: absolute;
                  left: 8px;
                  top: 9px;
                  width: 13px;
                  height: 13px;
                  color: var(--text-muted);
                "
              ></i>
            </div>
            <button type="button" class="btn-cta-primary btn-cta-sm" onclick="openCreateCategoryModal?.()" style="height:34px;padding:0 10px;border-radius:12px;flex-shrink:0;">
              <i data-lucide="plus" style="width:14px;height:14px"></i>
              <span>Tạo</span>
            </button>
          </div>

          <!-- Category Items List Container -->
          <div
            id="catScreenListContainer"
            style="
              display: flex;
              flex-direction: column;
              gap: 8px;
              margin-bottom: 24px;
            "
          ></div>
        </section>

`;
