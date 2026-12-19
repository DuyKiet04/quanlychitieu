/* ==========================================================================
   FINMASTER SPA VIEW: SIDEBAR DRAWER & WAVE HEADER
   UI Layer cleanly separated from logic modules
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["sidebar"] = () => `    <!-- Sidebar Navigation Drawer Overlay -->
    <div class="app-sidebar-overlay" id="appSidebarOverlay">
      <aside class="app-sidebar" id="appSidebar">
        <!-- Theme-Synced Sidebar Wave Header + Floating Balance Card -->
        <div class="sidebar-header-sync">
          <div class="sidebar-wave-hero" aria-hidden="true">
            <div class="wave-layer wave-layer-back"></div>
            <div class="wave-layer wave-layer-front"></div>
          </div>

          <div style="position: relative; z-index: 2;">
            <div class="sidebar-header" style="padding: 0 0 10px 0; border-bottom: none; background: transparent; box-shadow: none;">
              <div class="header-user" onclick="closeSidebar(); switchActiveScreen('settings');" style="cursor: pointer; display: flex; align-items: center; gap: 10px;">
                <div
                  class="header-avatar"
                  id="sidebarUserAvatar"
                  style="
                    width: 34px;
                    height: 34px;
                    font-size: 0.8rem;
                  "
                >
                  FM
                </div>
                <div class="header-meta">
                  <h2
                    id="sidebarHeaderGreeting"
                    style="font-size: 0.86rem; font-weight: 800; margin: 0; line-height: 1.25;"
                  >
                    FinMaster
                  </h2>
                  <p
                    id="sidebarHeaderCurrentDate"
                    style="font-size: 0.65rem; opacity: 0.84; margin: 0; line-height: 1.2;"
                  >
                    Thứ ..., ...
                  </p>
                </div>
              </div>
              <button
                class="sidebar-close-btn"
                id="closeSidebarBtn"
                title="Đóng menu"
                aria-label="Đóng menu"
              >
                <i data-lucide="x" style="width: 17px; height: 17px"></i>
              </button>
            </div>

            <!-- User Quick Balance Glance (Floating Card Overlapping Sidebar Wave Crest) -->
            <div class="sidebar-glance-card">
              <div
                style="
                  font-size: 0.64rem;
                  font-weight: 800;
                  color: var(--text-secondary);
                  text-transform: uppercase;
                  letter-spacing: 0.04em;
                  display: flex;
                  align-items: center;
                  gap: 4px;
                "
              >
                <i data-lucide="wallet" style="width: 11px; height: 11px; color: var(--primary);"></i> Tài sản
              </div>
              <div
                class="privacy-sensitive"
                style="
                  font-size: 1.22rem;
                  font-weight: 900;
                  letter-spacing: -0.02em;
                  font-variant-numeric: tabular-nums;
                  color: var(--text-primary);
                  margin-top: 2px;
                "
                id="sidebarUserBalance"
              >
                0 ₫
              </div>
              <div
                style="
                  font-size: 0.62rem;
                  color: var(--text-secondary);
                  margin-top: 2px;
                  display: flex;
                  align-items: center;
                  gap: 4px;
                "
              >
                <i data-lucide="shield-check" style="width: 11px; height: 11px; color: var(--income);"></i>
                Thiết bị an toàn
              </div>
            </div>
          </div>
        </div>

        <!-- Navigation Pages List (Curved Overlapping Sheet) -->
        <div class="sidebar-body sidebar-body-sheet">
          <div class="sidebar-section-title">Điều hướng</div>

          <!-- 1. Home / Overview -->
          <button class="sidebar-nav-item active" data-snav="overview">
            <div class="sidebar-item-left">
              <div
                class="sidebar-item-icon"
                style="
                  background: rgba(14, 56, 52, 0.12);
                  color: var(--primary);
                "
              >
                <i data-lucide="home" style="width: 18px; height: 18px"></i>
              </div>
              <div>
                <div class="sidebar-item-label">Tổng quan</div>
              </div>
            </div>
            <i
              data-lucide="chevron-right"
              style="width: 16px; height: 16px; color: var(--text-muted)"
            ></i>
          </button>

          <!-- 2. Wallets -->
          <button class="sidebar-nav-item" data-snav="wallets">
            <div class="sidebar-item-left">
              <div
                class="sidebar-item-icon"
                style="background: rgba(45, 212, 191, 0.15); color: #0d9488"
              >
                <i data-lucide="wallet" style="width: 18px; height: 18px"></i>
              </div>
              <div>
                <div class="sidebar-item-label">Ví</div>
              </div>
            </div>
            <span class="sidebar-item-badge" id="sidebarWalletsBadge"
              >0 ví</span
            >
          </button>

          <!-- 3. Transactions -->
          <button class="sidebar-nav-item" data-snav="transactions">
            <div class="sidebar-item-left">
              <div
                class="sidebar-item-icon"
                style="background: rgba(59, 130, 246, 0.15); color: #2563eb"
              >
                <i data-lucide="receipt" style="width: 18px; height: 18px"></i>
              </div>
              <div>
                <div class="sidebar-item-label">Sổ GD</div>
              </div>
            </div>
            <span class="sidebar-item-badge" id="sidebarTxCountBadge"
              >0 GD</span
            >
          </button>

          <div class="sidebar-section-title" style="margin-top: 6px">
            Quản trị
          </div>

          <!-- 4. Analytics -->
          <button class="sidebar-nav-item" data-snav="analytics">
            <div class="sidebar-item-left">
              <div
                class="sidebar-item-icon"
                style="background: rgba(16, 185, 129, 0.15); color: #059669"
              >
                <i
                  data-lucide="bar-chart-2"
                  style="width: 18px; height: 18px"
                ></i>
              </div>
              <div>
                <div class="sidebar-item-label">Báo cáo</div>
              </div>
            </div>
            <i
              data-lucide="chevron-right"
              style="width: 16px; height: 16px; color: var(--text-muted)"
            ></i>
          </button>

          <!-- 5. Calendar -->
          <button class="sidebar-nav-item" data-snav="calendar">
            <div class="sidebar-item-left">
              <div
                class="sidebar-item-icon"
                style="background: rgba(245, 158, 11, 0.15); color: #d97706"
              >
                <i data-lucide="calendar" style="width: 18px; height: 18px"></i>
              </div>
              <div>
                <div class="sidebar-item-label">Lịch</div>
              </div>
            </div>
            <i
              data-lucide="chevron-right"
              style="width: 16px; height: 16px; color: var(--text-muted)"
            ></i>
          </button>

          <!-- 6. Work Finance -->
          <button class="sidebar-nav-item" data-snav="work">
            <div class="sidebar-item-left">
              <div
                class="sidebar-item-icon"
                style="background: rgba(14, 165, 233, 0.15); color: #0284c7"
              >
                <i
                  data-lucide="briefcase"
                  style="width: 18px; height: 18px"
                ></i>
              </div>
              <div>
                <div class="sidebar-item-label">Đi làm</div>
              </div>
            </div>
            <span class="sidebar-item-badge" style="color: var(--work)"
              >Đi làm</span
            >
          </button>

          <!-- 7. Spending Map Radar -->
          <button class="sidebar-nav-item" data-snav="map">
            <div class="sidebar-item-left">
              <div
                class="sidebar-item-icon"
                style="background: rgba(239, 68, 68, 0.12); color: #dc2626"
              >
                <i data-lucide="map-pin" style="width: 18px; height: 18px"></i>
              </div>
              <div>
                <div class="sidebar-item-label">Bản đồ chi tiêu</div>
              </div>
            </div>
            <span class="sidebar-item-badge" style="color: #2563eb">GPS</span>
          </button>

          <!-- 8. Category Budgets -->
          <button class="sidebar-nav-item" data-snav="budgets">
            <div class="sidebar-item-left">
              <div
                class="sidebar-item-icon"
                style="background: rgba(16, 185, 129, 0.15); color: #10b981"
              >
                <i data-lucide="target" style="width: 18px; height: 18px"></i>
              </div>
              <div>
                <div class="sidebar-item-label">Ngân sách</div>
              </div>
            </div>
            <i
              data-lucide="chevron-right"
              style="width: 16px; height: 16px; color: var(--text-muted)"
            ></i>
          </button>

          <!-- 9. Categories -->
          <button class="sidebar-nav-item" data-snav="categories">
            <div class="sidebar-item-left">
              <div
                class="sidebar-item-icon"
                style="background: rgba(139, 92, 246, 0.15); color: #8b5cf6"
              >
                <i data-lucide="tag" style="width: 18px; height: 18px"></i>
              </div>
              <div>
                <div class="sidebar-item-label">Danh mục</div>
              </div>
            </div>
            <i
              data-lucide="chevron-right"
              style="width: 16px; height: 16px; color: var(--text-muted)"
            ></i>
          </button>

          <div class="sidebar-section-title" style="margin-top: 6px">
            Tài chính & Đời sống
          </div>

          <!-- 10. Financial Journal -->
          <button class="sidebar-nav-item" data-snav="journal">
            <div class="sidebar-item-left">
              <div
                class="sidebar-item-icon"
                style="background: var(--primary-glow); color: var(--primary)"
              >
                <i
                  data-lucide="book-open"
                  style="width: 17px; height: 17px"
                ></i>
              </div>
              <div>
                <div class="sidebar-item-label">Nhật ký</div>
              </div>
            </div>
            <i
              data-lucide="chevron-right"
              style="width: 16px; height: 16px; color: var(--text-muted)"
            ></i>
          </button>

          <!-- 11. Savings Goals -->
          <button class="sidebar-nav-item" data-snav="savings">
            <div class="sidebar-item-left">
              <div
                class="sidebar-item-icon"
                style="background: var(--income-bg); color: var(--income)"
              >
                <i
                  data-lucide="piggy-bank"
                  style="width: 17px; height: 17px"
                ></i>
              </div>
              <div>
                <div class="sidebar-item-label">Tiết kiệm</div>
              </div>
            </div>
            <i
              data-lucide="chevron-right"
              style="width: 16px; height: 16px; color: var(--text-muted)"
            ></i>
          </button>

          <!-- 11b. Loans & Debt Book -->
          <button class="sidebar-nav-item" data-snav="loans">
            <div class="sidebar-item-left">
              <div
                class="sidebar-item-icon"
                style="background: rgba(245, 158, 11, 0.16); color: #d97706"
              >
                <i data-lucide="hand-coins" style="width: 17px; height: 17px"></i>
              </div>
              <div>
                <div class="sidebar-item-label">Sổ Cho Vay</div>
              </div>
            </div>
            <span class="sidebar-item-badge" id="sidebarLoansBadge" style="color: #d97706">0 khoản</span>
          </button>

          <!-- 11c. Ride-Hailing / Tech Driver Hub -->
          <button class="sidebar-nav-item" data-snav="driver">
            <div class="sidebar-item-left">
              <div
                class="sidebar-item-icon"
                style="background: rgba(22, 163, 74, 0.15); color: #16a34a"
              >
                <i data-lucide="bike" style="width: 17px; height: 17px"></i>
              </div>
              <div>
                <div class="sidebar-item-label">Chạy xe công nghệ</div>
              </div>
            </div>
            <span class="sidebar-item-badge" id="sidebarDriverBadge" style="color: #16a34a">Ca chạy</span>
          </button>

          <!-- 11d. Mua Trả Góp -->
          <button class="sidebar-nav-item" data-snav="installments">
            <div class="sidebar-item-left">
              <div
                class="sidebar-item-icon"
                style="background: rgba(124, 58, 237, 0.14); color: #7c3aed"
              >
                <i data-lucide="credit-card" style="width: 17px; height: 17px"></i>
              </div>
              <div>
                <div class="sidebar-item-label">Mua trả góp</div>
              </div>
            </div>
            <span class="sidebar-item-badge" id="sidebarInstallmentsBadge" style="color: #7c3aed">0 gói</span>
          </button>

          <!-- 11e. Studio Giao Diện (60 mẫu) -->
          <button class="sidebar-nav-item" data-snav="appearance">
            <div class="sidebar-item-left">
              <div
                class="sidebar-item-icon"
                style="background: rgba(13, 148, 136, 0.14); color: #0f766e"
              >
                <i data-lucide="palette" style="width: 17px; height: 17px"></i>
              </div>
              <div>
                <div class="sidebar-item-label">Studio Giao Diện</div>
              </div>
            </div>
            <span class="sidebar-item-badge" id="sidebarAppearanceBadge" style="color: #0f766e">60 mẫu</span>
          </button>

          <!-- 12. Settings & Profile -->
          <button class="sidebar-nav-item" data-snav="settings">
            <div class="sidebar-item-left">
              <div
                class="sidebar-item-icon"
                style="background: rgba(100, 116, 139, 0.15); color: #475569"
              >
                <i data-lucide="settings" style="width: 18px; height: 18px"></i>
              </div>
              <div>
                <div class="sidebar-item-label">Cài đặt</div>
              </div>
            </div>
            <i
              data-lucide="chevron-right"
              style="width: 16px; height: 16px; color: var(--text-muted)"
            ></i>
          </button>
        </div>

        <!-- Sidebar Footer -->
        <div class="sidebar-footer">
          <div
            style="
              display: flex;
              align-items: center;
              justify-content: space-between;
            "
          >
            <div
              style="
                font-size: 0.72rem;
                color: var(--text-secondary);
                font-weight: 700;
              "
            >
              FinMaster v3.0 Pro
            </div>
            <div style="display: flex; align-items: center; gap: 6px">
              <span
                style="
                  font-size: 0.65rem;
                  font-weight: 800;
                  background: var(--income-bg);
                  color: var(--income);
                  padding: 2px 7px;
                  border-radius: 99px;
                "
                 id="sidebarOnlineStatusBadge">SẴN SÀNG NGOẠI TUYẾN</span
              >
            </div>
          </div>
        </div>
      </aside>
    </div>

`;
