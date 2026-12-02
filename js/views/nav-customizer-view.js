/* ==========================================================================
   FINMASTER SPA VIEW: BOTTOM NAVIGATION CUSTOMIZER SCREEN
   UI Layer cleanly separated from logic modules
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["nav-customizer"] = () => `        <!-- ======================================================================
           SUB-SCREEN: TÙY BIẾN THANH ĐIỀU HƯỚNG (SLIDE IN FROM RIGHT TO LEFT)
           ====================================================================== -->
        <section class="screen-view" id="screen-nav-customizer">
          <div class="subpage-bar">
            <button type="button" class="subpage-back-btn" onclick="switchActiveScreen('settings')" title="Quay lại Cài đặt">
              <i data-lucide="chevron-left" style="width: 15px; height: 15px"></i>
              <span>Cài đặt</span>
            </button>
            <div class="subpage-title">Điều hướng</div>
            <div style="width: 32px;"></div>
          </div>

          <!-- Customizer Interactive Card -->
          <div
            class="nav-customizer-card"
            style="margin-top: 0; margin-bottom: 12px"
          >
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 4px;
              "
            >
              <div style="display: flex; align-items: center; gap: 6px">
                <div
                  style="
                    width: 26px;
                    height: 26px;
                    border-radius: 6px;
                    background: rgba(45, 212, 191, 0.15);
                    color: var(--primary);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                  "
                >
                  <i
                    data-lucide="layout-grid"
                    style="width: 14px; height: 14px"
                  ></i>
                </div>
                <h3
                  style="
                    font-size: 0.86rem;
                    font-weight: 800;
                    margin: 0;
                    color: var(--text-primary);
                  "
                >
                  Xem trước
                </h3>
              </div>
              <button
                type="button"
                class="btn-icon-subtle"
                onclick="resetBottomNavSlots()"
                title="Khôi phục mặc định"
                style="
                  width: auto;
                  height: 28px;
                  padding: 0 10px;
                  border-radius: 99px;
                  font-size: 0.68rem;
                  font-weight: 700;
                  color: var(--text-secondary);
                  background: var(--bg-card);
                  border: 1px solid var(--border-card);
                "
              >
                Mặc định
              </button>
            </div>
            <p
              style="
                font-size: 0.7rem;
                color: var(--text-secondary);
                margin-bottom: 8px;
                line-height: 1.4;
              "
            >
              Chạm dấu <b style="color: var(--expense)">✕</b> để gỡ. Chạm dấu
              <b style="color: var(--primary)">＋</b> để gán trang vào thanh
              điều hướng:
            </p>

            <!-- 4 Slots + Center Plus Dot -->
            <div
              class="nav-customizer-bar"
              id="navCustomizerSlotsContainer"
            ></div>
          </div>

          <!-- Catalog of all 10 pages -->
          <div class="editorial-card" style="margin-bottom: 20px">
            <div
              style="
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 10px;
              "
            >
              <h4
                style="
                  font-size: 0.82rem;
                  font-weight: 800;
                  color: var(--text-primary);
                  margin: 0;
                  display: flex;
                  align-items: center;
                  gap: 5px;
                "
              >
                <i
                  data-lucide="layers"
                  style="width: 14px; height: 14px; color: var(--primary)"
                ></i>
                10 trang ứng dụng
              </h4>
              <span style="font-size: 0.68rem; color: var(--text-secondary)"
                >Chạm để gán</span
              >
            </div>
            <div
              id="navCustomizerAllPagesList"
              style="display: flex; flex-direction: column; gap: 8px"
            ></div>
          </div>
        </section>

`;
