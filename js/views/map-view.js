/* ==========================================================================
   FINMASTER SPA VIEW: SPENDING GPS MAP SCREEN
   UI Layer cleanly separated from logic modules
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["map"] = () => `<!-- ======================================================================
           TAB: BẢN ĐỒ CHI TIÊU THÔNG MINH (GOOGLE MAPS MOBILE UI)
           ====================================================================== -->
        <section class="screen-view" id="screen-map">
          <!-- Full-Screen Interactive Map Container -->
          <div id="spendingMapContainer"></div>

          <!-- Top Google Maps Floating Omnibox + Quick Filter Chips -->
          <div class="map-floating-topbar gmap-topbar">
            <div class="gmap-omnibox">
              <button class="gmap-icon-btn" id="mapBackBtn" onclick="switchActiveScreen('overview')" title="Quay lại" aria-label="Quay lại">
                <i data-lucide="arrow-left" style="width: 19px; height: 19px"></i>
              </button>

              <div class="gmap-pin-brand" aria-hidden="true">
                <i data-lucide="map-pin" style="width: 15px; height: 15px; color: #ea4335;"></i>
              </div>

              <input type="text" id="mapSearchInput" class="gmap-search-input" placeholder="Tìm địa điểm, món ăn, giao dịch..." />

              <button id="mapClearSearchBtn" class="gmap-clear-btn" style="display: none;" aria-label="Xóa tìm kiếm">
                <i data-lucide="x" style="width: 15px; height: 15px"></i>
              </button>

              <button class="gmap-summary-chip" id="mapFabHotspotsBtn" title="Bộ lọc & Điểm nóng">
                <span id="mapPointCountText">0 điểm</span>
                <span class="gmap-chip-sep">·</span>
                <span id="mapVisibleTotalAmount" class="gmap-summary-amt" style="font-weight:800;">0 ₫</span>
              </button>
            </div>

            <!-- Google Maps Horizontal Filter Pills -->
            <div class="map-time-chips-bar gmap-chips-strip" id="mapTimeChipsBar">
              <button class="map-chip-btn active" data-mperiod="this_month">
                <i data-lucide="calendar" style="width: 12px; height: 12px"></i>
                <span>Tháng này</span>
              </button>
              <button class="gmap-type-chip" data-gmap-type="journal">
                <i data-lucide="book-open" style="width: 12px; height: 12px; color: var(--primary);"></i>
                <span>Hành trình</span>
              </button>
              <button class="map-chip-btn" data-mperiod="7d">
                <i data-lucide="clock" style="width: 12px; height: 12px"></i>
                <span>7 ngày</span>
              </button>
              <button class="map-chip-btn" data-mperiod="today">
                <span>Hôm nay</span>
              </button>
              <button class="map-chip-btn" data-mperiod="all">
                <span>Tất cả</span>
              </button>
              <button class="gmap-type-chip" data-gmap-type="expense">
                <i data-lucide="arrow-up-right" style="width: 12px; height: 12px; color:#ea4335;"></i>
                <span>Chi tiêu</span>
              </button>
              <button class="gmap-type-chip" data-gmap-type="income">
                <i data-lucide="arrow-down-left" style="width: 12px; height: 12px; color:#1e8e3e;"></i>
                <span>Thu nhập</span>
              </button>
              <button class="gmap-type-chip" data-gmap-type="work">
                <i data-lucide="briefcase" style="width: 12px; height: 12px; color: var(--work);"></i>
                <span>Đi làm</span>
              </button>
              <button class="gmap-type-chip" id="mapFabRadiusBtn" title="Lọc theo bán kính GPS">
                <i data-lucide="radar" style="width: 12px; height: 12px; color: var(--primary);"></i>
                <span id="mapFabRadiusBadge">Gần tôi</span>
              </button>
            </div>
            <div class="gmap-journal-trip-bar" id="mapJournalTripBar" style="display: none;"></div>
          </div>

          <!-- Top-Right Circular Layers Button + Layers Popover Panel -->
          <div class="gmap-top-right-controls">
            <button class="gmap-round-fab" id="mapFabGoogleLayerBtn" title="Loại bản đồ & Heatmap" aria-label="Loại bản đồ">
              <i data-lucide="layers" style="width: 19px; height: 19px"></i>
            </button>

            <div class="gmap-layers-popover hidden" id="mapLayersPopover">
              <div class="gmap-layers-title">Loại bản đồ</div>
              <div class="gmap-layers-grid">
                <button type="button" class="gmap-layer-tile active" data-mlayer="digital">
                  <span class="gmap-layer-thumb gmap-thumb-default">G</span>
                  <span>Mặc định</span>
                </button>
                <button type="button" class="gmap-layer-tile" data-mlayer="satellite">
                  <span class="gmap-layer-thumb gmap-thumb-sat">V</span>
                  <span>Vệ tinh</span>
                </button>
                <button type="button" class="gmap-layer-tile" data-mlayer="esri">
                  <span class="gmap-layer-thumb gmap-thumb-street">ĐP</span>
                  <span>Đường phố</span>
                </button>
                <button type="button" class="gmap-layer-tile" data-mlayer="osm">
                  <span class="gmap-layer-thumb gmap-thumb-osm">OSM</span>
                  <span>Chi tiết</span>
                </button>
              </div>
              <button type="button" class="gmap-heatmap-row" id="mapHeatmapToggleBtn">
                <span style="display:flex;align-items:center;gap:6px;">
                  <i data-lucide="flame" style="width: 15px; height: 15px; color: #f97316;"></i>
                  <span>Bản đồ nhiệt chi tiêu</span>
                </span>
                <span class="map-ctrl-badge" id="mapHeatmapBadge">OFF</span>
              </button>
            </div>
          </div>

          <!-- Lower-Right Google Maps Recenter + My Location GPS FABs -->
          <div class="gmap-bottom-fabs" id="gmapBottomFabs">
            <button class="gmap-round-fab" id="mapFabFitBoundsBtn" title="Bao quát toàn bộ điểm" aria-label="Bao quát">
              <i data-lucide="compass" style="width: 19px; height: 19px"></i>
            </button>
            <button class="gmap-round-fab gmap-gps-fab" id="mapFabGpsBtn" title="Vị trí của tôi" aria-label="Định vị">
              <i data-lucide="locate-fixed" style="width: 20px; height: 20px; color: var(--primary);"></i>
            </button>
          </div>

          <!-- Google Maps Place Detail Card (Shown when clicking a marker/place) -->
          <div class="map-bottom-dock gmap-place-dock" id="mapBottomDock">
            <div class="map-bottom-sheet-card gmap-place-sheet hidden" id="mapSelectedTxCard">
              <div class="sheet-handle-bar map-card-handle" id="mapCardHandle" title="Kéo lên mở rộng hoặc kéo xuống để đóng"></div>
              <div id="mapSelectedTxCardContent"></div>
            </div>
          </div>

          <!-- Google Maps 3-Detent Explore Bottom Sheet (Peek <-> Mid <-> Full by Hand) -->
          <div class="gmap-explore-sheet" id="mapExploreSheet" data-sheet-detent="peek">
            <div class="gmap-explore-header">
              <div class="gmap-explore-drag-head sheet-drag-zone">
                <div class="sheet-handle-bar" title="Kéo lên hoặc xuống"></div>
                <div class="gmap-explore-title-row">
                  <div style="min-width:0;">
                    <div class="gmap-explore-title">Khám phá chi tiêu khu vực</div>
                    <div class="gmap-explore-sub">Kéo lên xem điểm nóng & danh sách địa điểm</div>
                  </div>
                  <div class="gmap-explore-area-pill" id="mapAreaSummaryPill">
                    <span id="mapAreaSummaryTotal">0 ₫</span>
                  </div>
                </div>
              </div>
              <!-- Saved Favorite Places Strip (1-tap FlyTo / Filter / Auto-tag <=120m) -->
              <div class="gmap-saved-places-strip" id="mapSavedPlacesStrip" data-no-sheet-drag="true" style="display:none;"></div>
              <!-- Nearby Horizontal Places Strip (Visible in Peek state) -->
              <div class="gmap-quick-strip" id="mapExploreQuickStrip" data-no-sheet-drag="true"></div>
            </div>

            <div class="gmap-explore-body">
              <div class="gmap-explore-section-lbl">Top điểm nóng chi tiêu</div>
              <div id="mapExploreHotspotsList"></div>

              <div class="gmap-explore-section-lbl" style="margin-top: 12px;">Địa điểm giao dịch trên bản đồ</div>
              <div id="mapExploreTxList"></div>

              <div id="mapExploreUnlocatedWrap" style="margin-top: 10px;"></div>
            </div>
          </div>
        </section>

        <!-- LIGHTBOX: XEM ẢNH HÓA ĐƠN TRÊN BẢN ĐỒ -->
        <div class="modal-overlay" id="mapReceiptLightboxModal" onclick="if(event.target === this) closeMapReceiptLightbox()">
          <div class="map-lightbox-card">
            <div class="map-lightbox-header">
              <div style="min-width: 0; flex: 1;">
                <div id="mapLightboxNote" style="font-size: 0.88rem; font-weight: 800; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Ảnh hóa đơn</div>
                <div style="display: flex; align-items: center; gap: 8px; margin-top: 2px;">
                  <span id="mapLightboxAmt" style="font-size: 0.85rem; font-weight: 800; color: var(--expense);">-0 ₫</span>
                  <span style="color: var(--text-muted); font-size: 0.7rem;">•</span>
                  <span id="mapLightboxDate" style="font-size: 0.72rem; color: var(--text-secondary);">21/11/2026</span>
                </div>
              </div>
              <button type="button" class="btn-icon-subtle" onclick="closeMapReceiptLightbox()" title="Đóng">
                <i data-lucide="x" style="width: 18px; height: 18px;"></i>
              </button>
            </div>
            <div class="map-lightbox-body">
              <img id="mapLightboxImg" src="" alt="Hóa đơn giao dịch" />
            </div>
          </div>
        </div>

        <!-- Floating Bottom Sheet: Điểm Nóng Chi Tiêu & Bộ Lọc Nâng Cao -->
        <div id="mapHotspotsSheetModal" class="modal-overlay">
          <div class="bottom-sheet map-hotspots-sheet-content">
            <div class="sheet-handle-bar"></div>
            <div class="sheet-header" style="padding: 6px 0 10px; margin-bottom: 10px;">
              <div style="display: flex; align-items: center; gap: 8px">
                <div style="width: 28px; height: 28px; border-radius: 50%; background: rgba(234, 67, 53, 0.12); color: #ea4335; display: flex; align-items: center; justify-content: center;">
                  <i data-lucide="flame" style="width: 16px; height: 16px"></i>
                </div>
                <div>
                  <h3 style="font-size: 0.9rem; font-weight: 800; color: var(--text-primary); margin: 0;">Điểm nóng & Bộ lọc</h3>
                  <span style="font-size: 0.65rem; color: var(--text-secondary)">Top chi tiêu theo vị trí GPS</span>
                </div>
              </div>
              <button class="btn-icon-subtle" id="closeMapHotspotsSheetBtn" title="Đóng">
                <i data-lucide="x" style="width: 16px; height: 16px"></i>
              </button>
            </div>

            <div class="sheet-body" style="padding: 0;">
              <div style="margin-bottom: 12px">
                <div class="sheet-filter-header-label">Thời gian</div>
                <div class="sheet-segmented-group" id="mapPeriodTabs">
                  <button class="sheet-segmented-btn" data-mperiod="today">Hôm nay</button>
                  <button class="sheet-segmented-btn" data-mperiod="7d">7N</button>
                  <button class="sheet-segmented-btn active" data-mperiod="this_month">Tháng này</button>
                  <button class="sheet-segmented-btn" data-mperiod="all">Tất cả</button>
                </div>
              </div>

              <div style="margin-bottom: 14px">
                <div class="sheet-filter-header-label">Phân loại</div>
                <div class="sheet-segmented-group" id="mapTypeFilter">
                  <button class="sheet-segmented-btn active" data-mtype="all">Tất cả</button>
                  <button class="sheet-segmented-btn" data-mtype="expense">Chi</button>
                  <button class="sheet-segmented-btn" data-mtype="income">Thu</button>
                  <button class="sheet-segmented-btn" data-mtype="work">Đi làm</button>
                  <button class="sheet-segmented-btn" data-mtype="journal">Hành trình</button>
                </div>
              </div>

              <div style="margin-bottom: 14px">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                  <span style="font-size: 0.68rem; font-weight: 800; color: var(--text-secondary); text-transform: uppercase;">Top khu vực</span>
                  <span style="font-size: 0.65rem; color: var(--primary); font-weight: 700;">Chạm để bay tới</span>
                </div>
                <div id="mapHotspotsList"></div>
              </div>

              <div id="mapUnlocatedHelperCard" class="surface-inset-box" style="display: none; padding: 12px; border-style: dashed;">
                <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px;">
                  <div>
                    <div style="font-size: 0.8rem; font-weight: 700; color: var(--text-primary);" id="mapUnlocatedCountText">Giao dịch chưa có GPS</div>
                    <div style="font-size: 0.7rem; color: var(--text-secondary)">Gắn vị trí mẫu tại TP.HCM để trải nghiệm</div>
                  </div>
                  <button id="mapAutoAssignCoordsBtn" class="btn-cta-primary btn-cta-sm">
                    Gắn vị trí
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
`;
