/* ==========================================================================
   FINMASTER SPA VIEW: RECURRING, JOURNAL & SAVINGS GOALS SCREENS
   UI Layer cleanly separated from logic modules
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["recurring-journal-savings"] = () => `        <!-- ======================================================================
           TAB: GIAO DỊCH ĐỊNH KỲ TOÀN MÀN HÌNH (FULL-SCREEN RECURRING HUB)
           ====================================================================== -->
        <section class="screen-view" id="screen-recurring">
          <div class="subpage-bar">
            <button type="button" class="subpage-back-btn" onclick="switchActiveScreen('settings')" title="Quay lại Cài đặt">
              <i data-lucide="chevron-left" style="width: 15px; height: 15px"></i>
              <span>Cài đặt</span>
            </button>
            <div class="subpage-title">Định kỳ</div>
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
                Thu định kỳ / tháng
              </div>
              <div
                id="recurringScreenIncomeTotal"
                style="
                  font-size: 1.15rem;
                  font-weight: 800;
                  color: var(--income);
                  margin: 2px 0;
                "
              >
                +0 ₫
              </div>
              <div
                id="recurringScreenIncomeCount"
                style="
                  font-size: 0.68rem;
                  color: var(--text-secondary);
                  font-weight: 600;
                "
              >
                0 khoản thu
              </div>
            </div>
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
                Chi định kỳ / tháng
              </div>
              <div
                id="recurringScreenExpenseTotal"
                style="
                  font-size: 1.15rem;
                  font-weight: 800;
                  color: var(--expense);
                  margin: 2px 0;
                "
              >
                -0 ₫
              </div>
              <div
                id="recurringScreenExpenseCount"
                style="
                  font-size: 0.68rem;
                  color: var(--text-secondary);
                  font-weight: 600;
                "
              >
                0 khoản chi
              </div>
            </div>
          </div>

          <!-- Hidden Subscription Radar Card -->
          <div id="recurringSubRadarBox" class="sub-radar-box" style="display: none"></div>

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
              id="recurringScreenFilterTabs"
              style="flex: 1; margin: 0"
            >
              <button
                type="button"
                class="pill-tab-btn active"
                data-rfilter="all"
              >
                Tất cả
              </button>
              <button type="button" class="pill-tab-btn" data-rfilter="income">
                Thu nhập
              </button>
              <button type="button" class="pill-tab-btn" data-rfilter="expense">
                Chi tiêu
              </button>
            </div>
            <div style="position: relative; width: 100px; flex-shrink: 0">
              <input
                type="text"
                id="recurringScreenSearchInput"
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
            <button type="button" class="btn-cta-primary btn-cta-sm" onclick="openRecurringFormModal?.()" style="height:34px;padding:0 10px;border-radius:12px;flex-shrink:0;">
              <i data-lucide="plus" style="width:14px;height:14px"></i>
              <span>Tạo</span>
            </button>
          </div>

          <!-- Recurring Items List Container -->
          <div
            id="recurringScreenListContainer"
            style="
              display: flex;
              flex-direction: column;
              gap: 8px;
              margin-bottom: 24px;
            "
          ></div>
        </section>

        <!-- ======================================================================
           TAB: NHẬT KÝ TÀI CHÍNH & PHẢN TƯ CHI TIÊU (#screen-journal)
           ====================================================================== -->
        <section class="screen-view" id="screen-journal">
          <div class="subpage-bar">
            <button type="button" class="subpage-back-btn" onclick="switchActiveScreen('overview')" title="Quay lại">
              <i data-lucide="chevron-left" style="width: 15px; height: 15px"></i>
              <span>Trang chủ</span>
            </button>
            <div class="subpage-title">Nhật ký</div>
          </div>

          <!-- Theme-Synced Journal Hero Card -->
          <div
            class="hero-balance-card journal-hero-sync"
            style="margin-bottom: 10px"
          >
            <div>
              <div
                style="
                  font-size: 0.7rem;
                  font-weight: 700;
                  text-transform: uppercase;
                  letter-spacing: 0.05em;
                  color: rgba(255, 255, 255, 0.8);
                "
              >
                Tâm lý & Phản tư
              </div>
              <div
                style="font-size: 1.55rem; font-weight: 800; margin-top: 2px"
              >
                Nhật ký chi tiêu
              </div>
            </div>
            <div
              style="
                display: flex;
                gap: 12px;
                margin-top: 12px;
                font-size: 0.72rem;
                color: rgba(255, 255, 255, 0.85);
              "
            >
              <div>
                Tổng ghi chép:
                <b style="color: #fff" id="journalTotalEntriesCount"
                  >0 bài viết</b
                >
              </div>
              <div>•</div>
              <div>
                Tự kiểm soát:
                <b style="display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;background:rgba(10,22,34,0.34);color:#fde047;border:1px solid rgba(255,255,255,0.22);" id="journalAvgRatingScore"
                  >★ 5.0 / 5</b
                >
              </div>
            </div>
          </div>

          <!-- Mood Stats Filter Bar -->
          <div
            class="editorial-card"
            style="margin-bottom: 12px; padding: 10px 12px"
          >
            <div
              style="
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                margin-bottom: 8px;
              "
            >
              <div
                style="
                  font-size: 0.7rem;
                  font-weight: 800;
                  color: var(--text-secondary);
                  text-transform: uppercase;
                "
              >
                Tâm trạng hôm nay của bạn:
              </div>
              <button type="button" class="btn-cta-primary btn-cta-sm" onclick="openNewJournalModal()" style="height:30px;padding:0 10px;border-radius:99px;font-size:0.7rem;">
                <i data-lucide="plus" style="width:13px;height:13px"></i>
                <span>Viết mới</span>
              </button>
            </div>
            <div
              style="
                display: flex;
                gap: 6px;
                overflow-x: auto;
                scrollbar-width: none;
                padding-bottom: 2px;
              "
              id="journalQuickMoodChips"
            >
              <button
                type="button"
                class="mood-chip-btn active"
                data-mood="all"
                onclick="filterJournalByMood('all')"
              >
                Tất cả
              </button>
              <button
                type="button"
                class="mood-chip-btn"
                data-mood="confident"
                onclick="filterJournalByMood('confident')"
              >
                🌟 Tự tin
              </button>
              <button
                type="button"
                class="mood-chip-btn"
                data-mood="happy"
                onclick="filterJournalByMood('happy')"
              >
                😊 Hài lòng
              </button>
              <button
                type="button"
                class="mood-chip-btn"
                data-mood="thinking"
                onclick="filterJournalByMood('thinking')"
              >
                🤔 Đắn đo
              </button>
              <button
                type="button"
                class="mood-chip-btn"
                data-mood="overspent"
                onclick="filterJournalByMood('overspent')"
              >
                ⚠️ Hơi quá
              </button>
              <button
                type="button"
                class="mood-chip-btn"
                data-mood="regret"
                onclick="filterJournalByMood('regret')"
              >
                😰 Tiếc nuối
              </button>
            </div>
          </div>

          <!-- Journal Entries Timeline List -->
          <div
            id="journalEntriesContainer"
            style="
              display: flex;
              flex-direction: column;
              gap: 8px;
              margin-bottom: 24px;
            "
          ></div>
        </section>

        <!-- ======================================================================
           TAB: MỤC TIÊU TIẾT KIỆM & HŨ TÀI CHÍNH (#screen-savings)
           ====================================================================== -->
        <section class="screen-view" id="screen-savings">
          <div class="subpage-bar">
            <button type="button" class="subpage-back-btn" onclick="switchActiveScreen('overview')" title="Quay lại">
              <i data-lucide="chevron-left" style="width: 15px; height: 15px"></i>
              <span>Trang chủ</span>
            </button>
            <div class="subpage-title">Tiết kiệm</div>
          </div>

          <!-- Theme-Synced Savings Hero Card -->
          <div
            class="hero-balance-card savings-hero-sync"
            style="margin-bottom: 10px"
          >
            <div>
              <div
                style="
                  font-size: 0.7rem;
                  font-weight: 700;
                  text-transform: uppercase;
                  letter-spacing: 0.05em;
                  color: rgba(255, 255, 255, 0.8);
                "
              >
                Tổng quỹ đã tích lũy
              </div>
              <div
                id="savingsHeroTotalAccumulated"
                style="font-size: 1.65rem; font-weight: 800; margin-top: 2px"
              >
                0 ₫
              </div>
            </div>

            <!-- Overall Savings Progress -->
            <div
              class="savings-progress-track"
              style="margin-top: 14px; background: rgba(255, 255, 255, 0.2) !important"
            >
              <div
                id="savingsHeroOverallBar"
                class="savings-progress-bar"
                style="width: 0%; background: #f472b6"
              ></div>
            </div>
            <div
              style="
                display: flex;
                justify-content: space-between;
                font-size: 0.7rem;
                color: rgba(255, 255, 255, 0.9);
              "
            >
              <span id="savingsHeroOverallTargetText">Mục tiêu: 0 ₫</span>
              <span id="savingsHeroOverallPctText">0%</span>
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span style="font-size:0.78rem;font-weight:800;color:var(--text-primary)">Quỹ mục tiêu của bạn</span>
            <button type="button" class="btn-cta-primary btn-cta-sm" onclick="openCreateSavingsGoalModal()" style="height:32px;padding:0 12px;border-radius:12px;">
              <i data-lucide="plus" style="width:14px;height:14px"></i>
              <span>Thêm mục tiêu</span>
            </button>
          </div>

          <!-- Savings Goals List Container -->
          <div
            id="savingsGoalsListContainer"
            style="
              display: flex;
              flex-direction: column;
              gap: 10px;
              margin-bottom: 24px;
            "
          ></div>
        </section>
`;
