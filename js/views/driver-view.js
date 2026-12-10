/* ==========================================================================
   FINMASTER SPA VIEW: TÀI XẾ XE ÔM CÔNG NGHỆ (#screen-driver)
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
              <div style="display:flex;align-items:center;gap:6px;">
                <span class="driver-live-dot" id="driverLiveDot"></span>
                <span id="driverShiftStatusBadge" style="font-size:0.68rem;font-weight:800;letter-spacing:0.04em;opacity:0.9;">CHƯA MỞ CA</span>
                <span id="driverShiftElapsedText" style="font-size:0.66rem;opacity:0.78;"></span>
              </div>
              <button type="button" class="driver-hero-shift-btn" id="driverToggleShiftBtn" onclick="handleDriverShiftToggle()">Bắt đầu ca</button>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:8px;margin-bottom:10px;">
              <div>
                <div style="font-size:0.66rem;font-weight:700;opacity:0.78;">Lãi ròng thực nhận (Ca hiện tại)</div>
                <div id="driverHeroNetEarnings" class="privacy-sensitive" style="font-size:1.78rem;font-weight:900;letter-spacing:-0.03em;margin-top:2px;">+0 ₫</div>
              </div>
              <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;">
                <span class="driver-kpi-pill" id="driverHourlyRatePill">0 ₫/giờ</span>
                <span class="driver-kpi-pill" id="driverPerKmPill">0 ₫/km</span>
              </div>
            </div>

            <!-- Cash on Hand / Platform Wallet / COD Split -->
            <div class="driver-split-grid">
              <div class="driver-split-cell">
                <span class="dsc-lbl">Tiền mặt tay</span>
                <span class="dsc-val privacy-sensitive" id="driverCashBalanceVal">0 ₫</span>
              </div>
              <div class="driver-split-cell">
                <span class="dsc-lbl">Ví App hãng</span>
                <span class="dsc-val privacy-sensitive" id="driverAppWalletTotalVal">0 ₫</span>
              </div>
              <div class="driver-split-cell">
                <span class="dsc-lbl">Đang ứng COD</span>
                <span class="dsc-val privacy-sensitive" id="driverCodHoldingVal">0 ₫</span>
              </div>
            </div>
          </div>

          <!-- 2. Quick Actions Bar -->
          <div class="driver-quick-actions-grid">
            <button type="button" class="driver-qa-btn primary" onclick="openDriverTripModal()">
              <i data-lucide="plus-circle" style="width:15px;height:15px"></i>
              <span>+1 Cuốc</span>
            </button>
            <button type="button" class="driver-qa-btn" onclick="openDriverAuxModal('fuel')">
              <i data-lucide="fuel" style="width:15px;height:15px;color:#f97316"></i>
              <span>Đổ xăng/điện</span>
            </button>
            <button type="button" class="driver-qa-btn" onclick="openDriverAuxModal('topup')">
              <i data-lucide="wallet" style="width:15px;height:15px;color:#0284c7"></i>
              <span>Nạp Ví App</span>
            </button>
            <button type="button" class="driver-qa-btn" onclick="openDriverAuxModal('cod_settle')">
              <i data-lucide="package-check" style="width:15px;height:15px;color:#16a34a"></i>
              <span>Thu COD</span>
            </button>
          </div>

          <!-- 3. Reward Gem Progress & Platform Wallets -->
          <div class="editorial-card" style="margin-bottom:10px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <div style="font-size:0.78rem;font-weight:800;display:flex;align-items:center;gap:5px;color:var(--text-primary);">
                <i data-lucide="award" style="width:14px;height:14px;color:#f59e0b"></i>
                <span>Mốc thưởng ngày</span>
              </div>
              <button type="button" class="driver-mini-edit-btn" onclick="promptEditDriverGoal()" id="driverRewardGoalLabel">0 / 20 cuốc</button>
            </div>
            <div class="budget-track" style="height:7px;margin-bottom:10px;">
              <div class="budget-bar" id="driverRewardBar" style="width:0%"></div>
            </div>
            <div style="font-size:0.7rem;font-weight:800;color:var(--text-secondary);margin-bottom:6px;">Số dư Ví Tài Xế từng hãng</div>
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

          <!-- 5. Golden Hours Stats -->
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

          <!-- 6. Bike Odometer & Maintenance Alerts -->
          <div class="editorial-card" style="margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <div>
                <div style="font-size:0.78rem;font-weight:800;color:var(--text-primary);display:flex;align-items:center;gap:5px;">
                  <i data-lucide="wrench" style="width:14px;height:14px;color:#0284c7"></i>
                  Bảo dưỡng theo ODO
                </div>
                <div style="font-size:0.66rem;color:var(--text-secondary)" id="driverCurrentOdoLabel">ODO hiện tại: 0 km</div>
              </div>
              <button type="button" class="driver-mini-edit-btn" onclick="openDriverAuxModal('odo')">Cập nhật KM</button>
            </div>
            <div id="driverMaintenanceList" style="display:flex;flex-direction:column;gap:7px;"></div>
          </div>
        </section>

        <!-- MODAL: GHI NHANH 1 CUỐC XE / ĐƠN HÀNG -->
        <div class="modal-overlay" id="driverTripModal">
          <div class="bottom-sheet" data-sheet-detent="mid" style="max-height:92vh">
            <div class="sheet-handle-bar"></div>
            <div class="sheet-header">
              <div class="sheet-title">+ Ghi cuốc xe / đơn hàng</div>
              <button type="button" class="btn-icon-subtle" onclick="closeModalSmooth('driverTripModal')">
                <i data-lucide="x" style="width:18px;height:18px"></i>
              </button>
            </div>
            <div class="sheet-body" style="padding-bottom:20px">
              <div class="form-label">Chọn hãng xe / nền tảng</div>
              <div class="driver-platform-picker" id="driverTripPlatformPicker">
                <button type="button" class="dpp-chip active" data-plat="grab" data-comm="27.2" onclick="selectDriverTripPlatform(this)">Grab</button>
                <button type="button" class="dpp-chip" data-plat="be" data-comm="25" onclick="selectDriverTripPlatform(this)">Be</button>
                <button type="button" class="dpp-chip" data-plat="xanhsm" data-comm="25" onclick="selectDriverTripPlatform(this)">Xanh SM</button>
                <button type="button" class="dpp-chip" data-plat="shopeefood" data-comm="20" onclick="selectDriverTripPlatform(this)">ShopeeFood</button>
                <button type="button" class="dpp-chip" data-plat="ahamove" data-comm="20" onclick="selectDriverTripPlatform(this)">Ahamove</button>
                <button type="button" class="dpp-chip" data-plat="outside" data-comm="0" onclick="selectDriverTripPlatform(this)">Khách ngoài</button>
              </div>

              <div class="form-group">
                <label class="form-label">Giá cước thu khách (VNĐ)</label>
                <input type="text" inputmode="numeric" class="form-input amount-hero-input" id="driverTripFareInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value)); updateDriverTripNetPreview()" />
                <div class="quick-chips-strip" data-target-input="driverTripFareInput" style="margin-top:6px">
                  <button type="button" class="chip-btn quick-chip-btn" data-quick-amt="25000">25k</button>
                  <button type="button" class="chip-btn quick-chip-btn" data-quick-amt="40000">40k</button>
                  <button type="button" class="chip-btn quick-chip-btn" data-quick-amt="65000">65k</button>
                  <button type="button" class="chip-btn quick-chip-btn" data-quick-amt="100000">100k</button>
                </div>
              </div>

              <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px;">
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Chiết khấu (%)</label>
                  <input type="number" step="0.1" min="0" max="50" class="form-input" id="driverTripCommInput" value="27.2" oninput="updateDriverTripNetPreview()" />
                </div>
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Tiền Tip (+)</label>
                  <input type="text" inputmode="numeric" class="form-input" id="driverTripTipInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value)); updateDriverTripNetPreview()" />
                </div>
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">KM cuốc</label>
                  <input type="number" step="0.1" min="0" class="form-input" id="driverTripKmInput" value="0" />
                </div>
              </div>

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Thanh toán</label>
                  <select class="form-input" id="driverTripPaySelect">
                    <option value="cash">Tiền mặt cầm tay</option>
                    <option value="app">Ví App / Thẻ</option>
                  </select>
                </div>
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Ứng trước COD/Quán</label>
                  <input type="text" inputmode="numeric" class="form-input" id="driverTripCodInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value))" />
                </div>
              </div>

              <div class="surface-inset-box" id="driverTripNetPreview" style="margin-bottom:12px;font-size:0.78rem;display:flex;justify-content:space-between;">
                <span>Thực nhận cuốc này:</span>
                <strong style="color:var(--income)">+0 ₫</strong>
              </div>

              <div class="swipe-container compact" id="swipeDriverTripConfirm" data-no-sheet-drag="true">
                <div class="swipe-track-fill"></div>
                <div class="swipe-text">Trượt sang phải để ghi cuốc</div>
                <div class="swipe-thumb"><i data-lucide="arrow-right" style="width:18px;height:18px"></i></div>
              </div>
            </div>
          </div>
        </div>

        <!-- MODAL: CHỐT CA & HẠCH TOÁN VÀO SỔ CHÍNH -->
        <div class="modal-overlay" id="driverShiftCloseModal">
          <div class="bottom-sheet" data-sheet-detent="mid" style="max-height:88vh">
            <div class="sheet-handle-bar"></div>
            <div class="sheet-header">
              <div class="sheet-title">Chốt ca &amp; Ghi vào Sổ chính</div>
              <button type="button" class="btn-icon-subtle" onclick="closeModalSmooth('driverShiftCloseModal')">
                <i data-lucide="x" style="width:18px;height:18px"></i>
              </button>
            </div>
            <div class="sheet-body" style="padding-bottom:20px">
              <div class="surface-inset-box" id="driverCloseSummaryBox" style="margin-bottom:10px;font-size:0.78rem;"></div>

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">ODO cuối ca (km)</label>
                  <input type="number" class="form-input" id="driverCloseOdoEndInput" placeholder="Vd: 25480" />
                </div>
                <div class="form-group" style="margin-bottom:0">
                  <label class="form-label">Tiền xăng / sạc phát sinh</label>
                  <input type="text" inputmode="numeric" class="form-input" id="driverCloseFuelInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value))" />
                </div>
              </div>

              <div class="form-group" style="margin-bottom:12px;">
                <label class="form-label">Chốt tiền lãi vào Ví chính</label>
                <select class="form-input" id="driverCloseTargetWallet"></select>
              </div>

              <div class="swipe-container compact" id="swipeDriverCloseConfirm" data-no-sheet-drag="true">
                <div class="swipe-track-fill"></div>
                <div class="swipe-text">Trượt sang phải để chốt ca</div>
                <div class="swipe-thumb"><i data-lucide="check" style="width:18px;height:18px"></i></div>
              </div>
            </div>
          </div>
        </div>

        <!-- MODAL: THAO TÁC PHỤ TÀI XẾ (XĂNG / NẠP VÍ APP / THU COD / ODO) -->
        <div class="modal-overlay" id="driverAuxModal">
          <div class="bottom-sheet" data-sheet-detent="mid" style="max-height:80vh">
            <div class="sheet-handle-bar"></div>
            <div class="sheet-header">
              <div class="sheet-title" id="driverAuxTitle">Cập nhật</div>
              <button type="button" class="btn-icon-subtle" onclick="closeModalSmooth('driverAuxModal')">
                <i data-lucide="x" style="width:18px;height:18px"></i>
              </button>
            </div>
            <div class="sheet-body" style="padding-bottom:20px">
              <input type="hidden" id="driverAuxMode" />
              <div class="form-group" id="driverAuxPlatformRow" style="display:none">
                <label class="form-label">Chọn hãng xe</label>
                <select class="form-input" id="driverAuxPlatformSelect">
                  <option value="grab">Grab</option>
                  <option value="be">Be</option>
                  <option value="xanhsm">Xanh SM</option>
                  <option value="shopeefood">ShopeeFood</option>
                  <option value="ahamove">Ahamove</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" id="driverAuxAmtLabel">Số tiền (VNĐ)</label>
                <input type="text" inputmode="numeric" class="form-input amount-hero-input" id="driverAuxAmtInput" placeholder="0" oninput="this.value = formatNumberOnly(parseVNDInput(this.value))" />
              </div>
              <div class="form-group" id="driverAuxNoteRow">
                <label class="form-label">Ghi chú</label>
                <input type="text" class="form-input" id="driverAuxNoteInput" placeholder="Tuỳ chọn..." />
              </div>
              <button type="button" class="btn-cta-primary" style="width:100%;height:44px;border-radius:14px;" onclick="submitDriverAuxAction()">Xác nhận lưu</button>
            </div>
          </div>
        </div>
`;