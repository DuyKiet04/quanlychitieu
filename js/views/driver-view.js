/* ==========================================================================
   FINMASTER SPA VIEW: TÀI XẾ XE CÔNG NGHỆ (#screen-driver)
   Grab / Be / Xanh SM / ShopeeFood / Ahamove / Khách ngoài
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["driver"] = () => `        <!-- ======================================================================
           TAB: TÀI XẾ XE ÔM CÔNG NGHỆ (#screen-driver)
           ====================================================================== -->
        <section class="screen-view" id="screen-driver">
          <div class="subpage-bar">
            <button type="button" class="subpage-back-btn" onclick="switchActiveScreen('overview')" title="Trang chủ">
              <i data-lucide="chevron-left" style="width: 15px; height: 15px"></i>
              <span>Trang chủ</span>
            </button>
            <div class="subpage-title">Tài Xế Công Nghệ</div>
          </div>

          <!-- 1. Shift Cockpit Hero -->
          <div class="editorial-card theme-hero-sync driver-hero-card" id="driverShiftHeroCard" style="padding:15px 16px;margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
              <div style="display:flex;align-items:center;gap:6px;min-width:0;">
                <span class="driver-live-dot" id="driverLiveDot"></span>
                <span id="driverShiftStatusBadge" style="font-size:0.68rem;font-weight:800;letter-spacing:0.04em;opacity:0.94;">CHƯA MỞ CA</span>
                <span id="driverShiftElapsedText" style="font-size:0.66rem;opacity:0.8;"></span>
              </div>
              <button type="button" class="driver-hero-shift-btn" id="driverToggleShiftBtn" onclick="handleDriverShiftToggle()">Bắt đầu ca</button>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:8px;margin-bottom:10px;">
              <div style="min-width:0;">
                <div style="font-size:0.66rem;font-weight:700;opacity:0.82;">Lãi ròng thực nhận (Ca hiện tại)</div>
                <div id="driverHeroNetEarnings" class="privacy-sensitive" style="font-size:1.78rem;font-weight:900;letter-spacing:-0.03em;margin-top:2px;">+0 ₫</div>
              </div>
              <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex-shrink:0;">
                <span class="driver-kpi-pill" id="driverHourlyRatePill">0 ₫/giờ</span>
                <span class="driver-kpi-pill" id="driverPerKmPill">0 ₫/km</span>
              </div>
            </div>

            <!-- 4-Cell Cockpit Strip: Cash / App Wallets / COD / Fuel -->
            <div class="driver-split-grid">
              <div class="driver-split-cell">
                <span class="dsc-lbl">Tiền mặt</span>
                <span class="dsc-val privacy-sensitive" id="driverCashBalanceVal">0 ₫</span>
              </div>
              <div class="driver-split-cell">
                <span class="dsc-lbl">Ví App</span>
                <span class="dsc-val privacy-sensitive" id="driverAppWalletTotalVal">0 ₫</span>
              </div>
              <div class="driver-split-cell">
                <span class="dsc-lbl">Ứng COD</span>
                <span class="dsc-val privacy-sensitive" id="driverCodHoldingVal">0 ₫</span>
              </div>
              <div class="driver-split-cell">
                <span class="dsc-lbl">Xăng/Sạc</span>
                <span class="dsc-val privacy-sensitive" id="driverShiftFuelHeroVal">0 ₫</span>
              </div>
            </div>
          </div>

          <!-- COD Holding Quick Settlement Alert -->
          <div class="driver-cod-banner" id="driverCodAlertBanner" style="display:none;"></div>

          <!-- 2. Quick Actions Bar -->
          <div class="driver-quick-actions-grid">
            <button type="button" class="driver-qa-btn primary" onclick="openDriverTripModal()">
              <i data-lucide="plus-circle" style="width:15px;height:15px"></i>
              <span>+1 Cuốc</span>
            </button>
            <button type="button" class="driver-qa-btn" onclick="openDriverAuxModal('fuel')">
              <i data-lucide="fuel" style="width:15px;height:15px;color:var(--warning)"></i>
              <span>Đổ xăng/điện</span>
            </button>
            <button type="button" class="driver-qa-btn" onclick="openDriverAuxModal('topup')">
              <i data-lucide="wallet" style="width:15px;height:15px;color:var(--primary)"></i>
              <span>Nạp Ví App</span>
            </button>
            <button type="button" class="driver-qa-btn" onclick="openDriverAuxModal('cod_settle')">
              <i data-lucide="package-check" style="width:15px;height:15px;color:var(--income)"></i>
              <span>Thu COD</span>
            </button>
          </div>

          <!-- 3. Reward Gem Progress & Platform Wallets (Clean 3-Col Grid) -->
          <div class="editorial-card" style="margin-bottom:10px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <div style="font-size:0.78rem;font-weight:800;display:flex;align-items:center;gap:5px;color:var(--text-primary);">
                <i data-lucide="award" style="width:14px;height:14px;color:var(--warning)"></i>
                <span>Mốc thưởng ngày</span>
              </div>
              <button type="button" class="driver-mini-edit-btn" onclick="promptEditDriverGoal()" id="driverRewardGoalLabel">0 / 20 cuốc</button>
            </div>
            <div class="budget-track" style="height:7px;margin-bottom:10px;">
              <div class="budget-bar" id="driverRewardBar" style="width:0%"></div>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;">
              <span style="font-size:0.7rem;font-weight:800;color:var(--text-secondary);">Ví Tài Xế các hãng (Chạm để nạp)</span>
              <span style="font-size:0.62rem;color:var(--text-muted);font-weight:700;">Cảnh báo &lt; 100k</span>
            </div>
            <div id="driverPlatformWalletsGrid" class="driver-platform-grid"></div>
          </div>

          <!-- 4. Active Shift Trips Feed -->
          <div class="section-header">
            <div class="section-title">
              <i data-lucide="navigation" style="width:14px;height:14px;color:var(--primary)"></i>
              <span>Cuốc trong ca (<span id="driverTripCountLabel">0</span>)</span>
            </div>
            <span class="section-link" id="driverShiftAvgFareLabel">TB: 0 ₫/cuốc</span>
          </div>
          <div id="driverTripsListContainer" style="margin-bottom:10px;"></div>

          <!-- 5. Recent Closed Shifts & Weekly Summary -->
          <div class="editorial-card" id="driverShiftHistoryCard" style="margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <span style="font-size:0.78rem;font-weight:800;color:var(--text-primary);display:flex;align-items:center;gap:5px;">
                <i data-lucide="history" style="width:14px;height:14px;color:var(--primary)"></i>
                Lịch sử ca chạy &amp; Tổng tuần
              </span>
              <span id="driverWeeklyNetBadge" class="privacy-sensitive" style="font-size:0.68rem;font-weight:800;color:var(--income);">Tuần: +0 ₫</span>
            </div>
            <div id="driverShiftHistoryContainer" class="driver-shift-hist-list"></div>
          </div>

          <!-- 6. Golden Hours Stats -->
          <div class="editorial-card" id="driverGoldenHoursCard" style="margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <span style="font-size:0.78rem;font-weight:800;color:var(--text-primary);display:flex;align-items:center;gap:5px;">
                <i data-lucide="clock" style="width:14px;height:14px;color:var(--primary)"></i>
                Khung giờ vàng kiếm tiền
              </span>
              <span style="font-size:0.65rem;color:var(--text-muted);font-weight:700;" id="driverBestHourBadge">--</span>
            </div>
            <div id="driverGoldenHoursBars" class="driver-golden-bars"></div>
          </div>

          <!-- 7. Bike Odometer & Maintenance Alerts -->
          <div class="editorial-card" style="margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <div>
                <div style="font-size:0.78rem;font-weight:800;color:var(--text-primary);display:flex;align-items:center;gap:5px;">
                  <i data-lucide="wrench" style="width:14px;height:14px;color:var(--primary)"></i>
                  Bảo dưỡng theo ODO
                </div>
                <div style="font-size:0.66rem;color:var(--text-secondary)" id="driverCurrentOdoLabel">ODO hiện tại: 0 km</div>
              </div>
              <button type="button" class="driver-mini-edit-btn" onclick="openDriverAuxModal('odo')">Cập nhật KM</button>
            </div>
            <div id="driverMaintenanceList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        </section>
`;
