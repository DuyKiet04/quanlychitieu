/* ==========================================================================
   FINMASTER SPA VIEW: APPEARANCE & PERSONALIZATION STUDIO (60 DESIGNS)
   3 Independent Style Groups × 20 Designs Each = 60 Designs (8,000+ Combos)
   COLORS STRICTLY FOLLOW THE ACTIVE APP THEME & LIGHT/DARK MODE!
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["appearance"] = () => `
        <section class="screen-view" id="screen-appearance">
          <div class="subpage-bar ap-topbar">
            <button type="button" class="subpage-back-btn" onclick="switchActiveScreen('settings', { isBack: true })" title="Quay lại Cài đặt">
              <i data-lucide="chevron-left" style="width: 15px; height: 15px"></i>
              <span>Cài đặt</span>
            </button>
            <div class="subpage-title">Studio Khung Xương</div>
            <button type="button" class="ap-dice-btn" onclick="FinMasterAppearance.randomizeCombo()" title="Phối ngẫu nhiên 27.000 tổ hợp">
              <i data-lucide="shuffle" style="width: 14px; height: 14px"></i>
              <span>Ngẫu nhiên</span>
            </button>
          </div>

          <div class="ap-studio-layout">
            <!-- 1. XEM TRƯỚC GIAO DIỆN TRỰC TIẾP (STICKY LIVE PREVIEW) -->
            <div class="ap-preview-col">
              <div class="editorial-card ap-preview-card" id="apLivePreviewCard">
                <div class="ap-preview-hdr-row">
                  <div>
                    <div class="ap-section-kicker">1 · XEM TRƯỚC TRỰC TIẾP</div>
                    <div class="ap-preview-title">90 khung · Tự tô màu theo chủ đề</div>
                  </div>
                  <span class="ap-dirty-badge" id="apDirtyIndicator">Đã đồng bộ</span>
                </div>

                <div class="ap-preview-phone" id="apLivePreviewPhone" data-pv-nav="floating-pill" data-pv-hdr="gradient" data-pv-wave="double-wave">
                  <div class="ap-pv-header" id="apPreviewHeader">
                    <div class="ap-pv-hdr-left">
                      <span class="ap-pv-avatar">FM</span>
                      <div class="ap-pv-titles">
                        <strong class="ap-pv-title">Xin chào, Bạn</strong>
                        <span class="ap-pv-sub">Tháng 12 · Tổng quan</span>
                      </div>
                    </div>
                    <div class="ap-pv-hdr-icons">
                      <span></span><span></span><span></span>
                    </div>
                  </div>
                  <div class="ap-pv-wave" id="apPreviewWave"></div>
                  <div class="ap-pv-body">
                    <div class="ap-pv-bal-card">
                      <div class="ap-pv-bal-lbl">Số dư khả dụng</div>
                      <div class="ap-pv-bal-val">24.580.000 ₫</div>
                      <div class="ap-pv-bal-chips">
                        <span>+12,5tr</span>
                        <span>-4,2tr</span>
                      </div>
                    </div>
                    <div class="ap-pv-mini-row">
                      <div class="ap-pv-mini-tile"></div>
                      <div class="ap-pv-mini-tile"></div>
                    </div>
                  </div>
                  <div class="ap-pv-nav-wrap" id="apPreviewNav">
                    <div class="ap-pv-nav-bar">
                      <span class="ap-pv-tab active"><i></i></span>
                      <span class="ap-pv-tab"><i></i></span>
                      <span class="ap-pv-tab-spacer"></span>
                      <span class="ap-pv-tab"><i></i></span>
                      <span class="ap-pv-tab"><i></i></span>
                    </div>
                    <span class="ap-pv-fab"><i>+</i></span>
                  </div>
                </div>

                <div class="ap-active-summary" id="apActiveSummary">
                  <span id="apSumNav">Nav: Auto</span>
                  <span id="apSumHdr">Header: Auto</span>
                  <span id="apSumWave">Đáy: Auto</span>
                </div>

                <div class="ap-theme-sync-note">
                  <i data-lucide="palette" style="width: 14px; height: 14px; flex-shrink: 0"></i>
                  <span>3 nhóm này chỉ đổi <strong>khung xương (hình dáng & bố cục)</strong>. Toàn bộ màu nền, viền, nút + và trang trí (như dải kẹo gậy Noel, sơn mài đỏ & đồng xu vàng Tết…) tự động lấy từ <strong>Chủ đề đang bật</strong>.</span>
                </div>

                <label class="ap-live-toggle-row">
                  <div>
                    <strong>Áp dụng thử ngay lên toàn app</strong>
                    <span>Tắt nếu chỉ muốn xem trước trên khung này</span>
                  </div>
                  <input type="checkbox" id="apLiveApplySwitch" class="switch-ios" checked onchange="FinMasterAppearance.setEffectValue('liveApply', this.checked)" />
                </label>

                <button type="button" class="ap-link-tabs-btn" onclick="switchActiveScreen('nav-customizer')">
                  <i data-lucide="layout-grid" style="width: 14px; height: 14px"></i>
                  <span>Chọn 4 trang hiển thị trên thanh điều hướng</span>
                  <i data-lucide="chevron-right" style="width: 14px; height: 14px"></i>
                </button>
              </div>
            </div>

            <!-- CỘT PHẢI: 3 NHÓM × 20 KIỂU + HIỆU ỨNG + THAO TÁC -->
            <div class="ap-controls-col">
              <!-- 2. NHÓM THANH ĐIỀU HƯỚNG (20 KIỂU) -->
              <div class="editorial-card ap-group-card">
                <div class="ap-group-head">
                  <div>
                    <div class="ap-section-kicker">2 · THANH ĐIỀU HƯỚNG</div>
                    <h3 class="ap-group-title">30 khung Navigation Bar</h3>
                  </div>
                  <span class="ap-count-pill">30 + Auto</span>
                </div>
                <div class="ap-cat-bar" id="apNavCatBar">
                  <button type="button" class="ap-cat-pill active" data-cat="all" onclick="FinMasterAppearance.filterGroupCategory('nav','all')">Tất cả</button>
                  <button type="button" class="ap-cat-pill" data-cat="classic" onclick="FinMasterAppearance.filterGroupCategory('nav','classic')">Cổ điển</button>
                  <button type="button" class="ap-cat-pill" data-cat="featured" onclick="FinMasterAppearance.filterGroupCategory('nav','featured')">Nổi bật</button>
                  <button type="button" class="ap-cat-pill" data-cat="special" onclick="FinMasterAppearance.filterGroupCategory('nav','special')">Đặc biệt</button>
                </div>
                <div class="ap-style-grid" id="apNavGrid"></div>
              </div>

              <!-- 3. NHÓM HEADER (20 KIỂU) -->
              <div class="editorial-card ap-group-card">
                <div class="ap-group-head">
                  <div>
                    <div class="ap-section-kicker">3 · HEADER DESIGN</div>
                    <h3 class="ap-group-title">30 khung Header đầu trang</h3>
                  </div>
                  <span class="ap-count-pill">30 + Auto</span>
                </div>
                <div class="ap-cat-bar" id="apHeaderCatBar">
                  <button type="button" class="ap-cat-pill active" data-cat="all" onclick="FinMasterAppearance.filterGroupCategory('header','all')">Tất cả</button>
                  <button type="button" class="ap-cat-pill" data-cat="classic" onclick="FinMasterAppearance.filterGroupCategory('header','classic')">Cổ điển</button>
                  <button type="button" class="ap-cat-pill" data-cat="featured" onclick="FinMasterAppearance.filterGroupCategory('header','featured')">Nổi bật</button>
                  <button type="button" class="ap-cat-pill" data-cat="special" onclick="FinMasterAppearance.filterGroupCategory('header','special')">Đặc biệt</button>
                </div>
                <div class="ap-style-grid" id="apHeaderGrid"></div>
              </div>

              <!-- 4. NHÓM TRANG TRÍ BÊN DƯỚI HEADER (20 KIỂU) -->
              <div class="editorial-card ap-group-card">
                <div class="ap-group-head">
                  <div>
                    <div class="ap-section-kicker">4 · TRANG TRÍ DƯỚI HEADER</div>
                    <h3 class="ap-group-title">30 đường phân cách & sóng</h3>
                  </div>
                  <span class="ap-count-pill">30 + Auto</span>
                </div>
                <div class="ap-cat-bar" id="apWaveCatBar">
                  <button type="button" class="ap-cat-pill active" data-cat="all" onclick="FinMasterAppearance.filterGroupCategory('wave','all')">Tất cả</button>
                  <button type="button" class="ap-cat-pill" data-cat="classic" onclick="FinMasterAppearance.filterGroupCategory('wave','classic')">Cổ điển</button>
                  <button type="button" class="ap-cat-pill" data-cat="featured" onclick="FinMasterAppearance.filterGroupCategory('wave','featured')">Nổi bật</button>
                  <button type="button" class="ap-cat-pill" data-cat="special" onclick="FinMasterAppearance.filterGroupCategory('wave','special')">Đặc biệt</button>
                </div>
                <div class="ap-style-grid" id="apWaveGrid"></div>
              </div>

              <!-- 5. HIỆU ỨNG & HÌNH KHỐI -->
              <div class="editorial-card ap-group-card">
                <div class="ap-group-head">
                  <div>
                    <div class="ap-section-kicker">5 · HIỆU ỨNG & HÌNH KHỐI</div>
                    <h3 class="ap-group-title">Bo góc, bóng đổ & độ trong suốt</h3>
                  </div>
                </div>
                <div class="ap-slider-row">
                  <div class="ap-slider-lbl-row">
                    <strong>Độ bo góc thẻ</strong>
                    <span id="apRadiusVal">Tự động</span>
                  </div>
                  <div class="ap-slider-with-btn">
                    <input type="range" id="apRadiusSlider" min="0" max="28" step="1" value="14" oninput="FinMasterAppearance.setEffectValue('radius', this.value)" />
                    <button type="button" class="ap-mini-reset" onclick="FinMasterAppearance.setEffectValue('radius', null)">Auto</button>
                  </div>
                </div>
                <div class="ap-slider-row">
                  <div class="ap-slider-lbl-row">
                    <strong>Mức bóng đổ</strong>
                    <span id="apShadowVal">Vừa</span>
                  </div>
                  <input type="range" id="apShadowSlider" min="0" max="3" step="1" value="2" oninput="FinMasterAppearance.setEffectValue('shadow', this.value)" />
                </div>
                <div class="ap-slider-row">
                  <div class="ap-slider-lbl-row">
                    <strong>Độ trong suốt kính</strong>
                    <span id="apGlassVal">82%</span>
                  </div>
                  <input type="range" id="apGlassSlider" min="35" max="100" step="1" value="82" oninput="FinMasterAppearance.setEffectValue('glassOpacity', this.value)" />
                </div>
                <label class="ap-live-toggle-row" style="margin-top: 8px">
                  <div>
                    <strong>Hiệu ứng chuyển động sóng & phát sáng</strong>
                    <span>Tắt để tối giản & tiết kiệm pin hơn</span>
                  </div>
                  <input type="checkbox" id="apEffectsSwitch" class="switch-ios" checked onchange="FinMasterAppearance.setEffectValue('effects', this.checked)" />
                </label>
              </div>

              <!-- 6. THAO TÁC -->
              <div class="editorial-card ap-actions-card" id="apActionsBar">
                <button type="button" class="ap-btn-reset" onclick="FinMasterAppearance.resetDefaults()">
                  <i data-lucide="rotate-ccw" style="width: 14px; height: 14px"></i>
                  <span>Mặc định</span>
                </button>
                <button type="button" class="ap-btn-cancel" onclick="FinMasterAppearance.cancelDraft()">
                  <span>Hủy</span>
                </button>
                <button type="button" class="ap-btn-save" id="apSaveBtn" onclick="FinMasterAppearance.applyAndSave()">
                  <i data-lucide="check" style="width: 15px; height: 15px"></i>
                  <span>Áp dụng & Lưu</span>
                </button>
              </div>
            </div>
          </div>
        </section>
`;
