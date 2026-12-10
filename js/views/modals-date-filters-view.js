/* ==========================================================================
   FINMASTER SPA VIEW: DATE & TRANSACTION FILTER MODALS
   UI Layer cleanly separated from logic modules
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["modals-date-filters"] = () => `    <!-- MODAL: TÙY CHỌN KHOẢNG THỜI GIAN PHÂN TÍCH TÀI CHÍNH -->
    <div class="modal-overlay" id="overviewDateFilterModal">
      <div class="bottom-sheet" style="max-height: 90vh">
        <div class="sheet-handle-bar"></div>
        <div class="sheet-header">
          <div
            class="sheet-title"
            style="display: flex; align-items: center; gap: 6px"
          >
            <i
              data-lucide="calendar"
              style="width: 16px; height: 16px; color: var(--primary)"
            ></i>
            <span>Thời gian</span>
          </div>
          <button
            class="btn-icon-subtle"
            onclick="closeOverviewDateFilterModal()"
          >
            <i data-lucide="x" style="width: 18px; height: 18px"></i>
          </button>
        </div>

        <div class="sheet-body" style="padding-bottom: 24px">
          <!-- Nút chọn nhanh (Quick Presets Capsule: 7N 30N 6T 12T) -->
          <div style="margin-bottom: 14px">
            <label
              class="form-label"
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 8px;
              "
            >
              <span>Chọn nhanh mốc thời gian</span>
              <span
                style="
                  font-size: 0.68rem;
                  color: var(--text-muted);
                  font-weight: 500;
                "
                >7 ngày, 30 ngày, 6 tháng, 12 tháng</span
              >
            </label>
            <div class="modal-period-capsule-bar" id="modalPresetBtns">
              <button
                type="button"
                class="modal-period-pill-btn"
                data-preset="7d"
                onclick="selectOverviewPreset('7d')"
              >
                7N
              </button>
              <button
                type="button"
                class="modal-period-pill-btn active"
                data-preset="30d"
                onclick="selectOverviewPreset('30d')"
              >
                30N
              </button>
              <button
                type="button"
                class="modal-period-pill-btn"
                data-preset="6m"
                onclick="selectOverviewPreset('6m')"
              >
                6T
              </button>
              <button
                type="button"
                class="modal-period-pill-btn"
                data-preset="12m"
                onclick="selectOverviewPreset('12m')"
              >
                12T
              </button>
            </div>
          </div>

          <!-- Form nhập khoảng ngày tùy chọn -->
          <div style="margin-bottom: 14px; width: 100%; box-sizing: border-box">
            <label class="form-label">Hoặc chọn khoảng ngày cụ thể</label>
            <div
              style="
                display: grid;
                grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
                gap: 8px;
                width: 100%;
                box-sizing: border-box;
                overflow: hidden;
              "
            >
              <div
                style="
                  min-width: 0;
                  width: 100%;
                  max-width: 100%;
                  box-sizing: border-box;
                  overflow: hidden;
                "
              >
                <span
                  style="
                    font-size: 0.7rem;
                    color: var(--text-secondary);
                    margin-bottom: 4px;
                    display: block;
                    font-weight: 600;
                  "
                  >Từ ngày:</span
                >
                <input
                  type="date"
                  class="form-input"
                  id="modalFilterStartDate"
                  onchange="onModalCustomDateChange()"
                  style="
                    width: 100%;
                    min-width: 0;
                    max-width: 100%;
                    box-sizing: border-box;
                  "
                />
              </div>
              <div
                style="
                  min-width: 0;
                  width: 100%;
                  max-width: 100%;
                  box-sizing: border-box;
                  overflow: hidden;
                "
              >
                <span
                  style="
                    font-size: 0.7rem;
                    color: var(--text-secondary);
                    margin-bottom: 4px;
                    display: block;
                    font-weight: 600;
                  "
                  >Đến ngày:</span
                >
                <input
                  type="date"
                  class="form-input"
                  id="modalFilterEndDate"
                  onchange="onModalCustomDateChange()"
                  style="
                    width: 100%;
                    min-width: 0;
                    max-width: 100%;
                    box-sizing: border-box;
                  "
                />
              </div>
            </div>
          </div>

          <!-- THẺ PHÂN TÍCH NHANH THỜI GIAN THỰC (Financial Pulse & Insights Preview) -->
          <div class="overview-filter-insight-box">
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 10px;
                border-bottom: 1px solid rgba(0, 0, 0, 0.06);
                padding-bottom: 8px;
              "
            >
              <div style="display: flex; align-items: center; gap: 6px">
                <span
                  class="icon-3d-badge"
                  style="
                    width: 24px;
                    height: 24px;
                    border-radius: 6px;
                    background: var(--primary-solid, var(--primary));
                    color: var(--primary-ink, #fff);
                  "
                >
                  <i
                    data-lucide="sparkles"
                    style="width: 13px; height: 13px"
                  ></i>
                </span>
                <span
                  style="
                    font-size: 0.8rem;
                    font-weight: 800;
                    color: var(--text-primary);
                  "
                  >Tóm tắt</span
                >
              </div>
              <span
                class="tx-badge"
                id="modalPreviewDaysCount"
                style="
                  background: rgba(14, 56, 52, 0.08);
                  color: var(--primary);
                  font-weight: 800;
                  font-size: 0.7rem;
                "
                >30 ngày</span
              >
            </div>

            <!-- Grid 3 Thẻ Chỉ Số Trực Quan -->
            <div
              style="
                display: grid;
                grid-template-columns: 1fr 1fr 1fr;
                gap: 8px;
                margin-bottom: 10px;
              "
            >
              <div class="modal-stat-tile">
                <div
                  style="
                    font-size: 0.65rem;
                    color: var(--text-secondary);
                    font-weight: 700;
                    margin-bottom: 2px;
                  "
                >
                  Thu nhập
                </div>
                <div
                  id="modalPreviewIncome"
                  style="
                    font-size: 0.82rem;
                    font-weight: 800;
                    color: var(--income);
                  "
                >
                  +0 ₫
                </div>
              </div>
              <div class="modal-stat-tile">
                <div
                  style="
                    font-size: 0.65rem;
                    color: var(--text-secondary);
                    font-weight: 700;
                    margin-bottom: 2px;
                  "
                >
                  Chi tiêu
                </div>
                <div
                  id="modalPreviewExpense"
                  style="
                    font-size: 0.82rem;
                    font-weight: 800;
                    color: var(--expense);
                  "
                >
                  -0 ₫
                </div>
              </div>
              <div class="modal-stat-tile">
                <div
                  style="
                    font-size: 0.65rem;
                    color: var(--text-secondary);
                    font-weight: 700;
                    margin-bottom: 2px;
                  "
                >
                  Dòng tiền ròng
                </div>
                <div
                  id="modalPreviewNet"
                  style="
                    font-size: 0.82rem;
                    font-weight: 800;
                    color: var(--mint);
                  "
                >
                  0 ₫
                </div>
              </div>
            </div>

            <!-- Chỉ số chuyên sâu: Daily Burn Rate & Top Danh Mục -->
            <div
              style="
                display: flex;
                flex-direction: column;
                gap: 6px;
                font-size: 0.73rem;
              "
            >
              <div class="modal-stat-row">
                <span
                  style="
                    color: var(--text-secondary);
                    display: flex;
                    align-items: center;
                    gap: 5px;
                  "
                >
                  <i
                    data-lucide="flame"
                    style="width: 14px; height: 14px; color: #ea580c"
                  ></i>
                  <span>Tốc độ chi tiêu/ngày:</span>
                </span>
                <span
                  id="modalPreviewBurnRate"
                  style="font-weight: 800; color: #ea580c"
                  >0 ₫ / ngày</span
                >
              </div>

              <div class="modal-stat-row">
                <span
                  style="
                    color: var(--text-secondary);
                    display: flex;
                    align-items: center;
                    gap: 5px;
                  "
                >
                  <i
                    data-lucide="pie-chart"
                    style="width: 14px; height: 14px; color: var(--primary)"
                  ></i>
                  <span>Chi nhiều nhất:</span>
                </span>
                <span
                  id="modalPreviewTopCategory"
                  style="
                    font-weight: 800;
                    color: var(--text-primary);
                    max-width: 160px;
                    text-overflow: ellipsis;
                    overflow: hidden;
                    white-space: nowrap;
                  "
                  >Chưa có</span
                >
              </div>

              <div class="modal-stat-row">
                <span
                  style="
                    color: var(--text-secondary);
                    display: flex;
                    align-items: center;
                    gap: 5px;
                  "
                >
                  <i
                    data-lucide="shield-check"
                    style="width: 14px; height: 14px; color: #059669"
                  ></i>
                  <span>Đánh giá tài chính:</span>
                </span>
                <span
                  id="modalPreviewHealthBadge"
                  class="tx-badge"
                  style="
                    background: rgba(16, 185, 129, 0.12);
                    color: #059669;
                    font-weight: 800;
                    font-size: 0.65rem;
                  "
                  >Cân bằng tốt</span
                >
              </div>
            </div>
          </div>

          <!-- Action Dual Slider -->
          <div style="margin-top: 18px">
            <div class="swipe-container compact dual-swipe-container" id="swipeOverviewDateDual" data-left-tone="neutral" data-right-tone="primary" data-no-sheet-drag="true">
              <div class="dual-swipe-fill-left"></div>
              <div class="dual-swipe-fill-right"></div>
              <div class="dual-swipe-labels">
                <span class="dual-swipe-lbl left"><i data-lucide="rotate-ccw" style="width:13px;height:13px"></i><span data-dual-text>Mặc định</span></span>
                <span class="dual-swipe-lbl right"><span data-dual-text>Áp dụng</span><i data-lucide="check" style="width:13px;height:13px"></i></span>
              </div>
              <div class="dual-swipe-status"></div>
              <div class="swipe-thumb dual-swipe-thumb">
                <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL: CHỌN THỜI GIAN BÁO CÁO TÀI CHÍNH (GỌN GÀNG, TRỰC QUAN) -->
    <div class="modal-overlay" id="analyticsDateModal">
      <div
        class="bottom-sheet"
        style="max-height: 88vh; display: flex; flex-direction: column"
      >
        <div class="sheet-handle-bar"></div>

        <!-- Sheet Header -->
        <div class="sheet-header" style="flex-shrink: 0">
          <div
            class="sheet-title"
            style="display: flex; align-items: center; gap: 6px"
          >
            <i
              data-lucide="calendar"
              style="width: 16px; height: 16px; color: var(--primary)"
            ></i>
            <span>Thời gian</span>
          </div>
          <button
            type="button"
            class="btn-icon-subtle"
            onclick="closeAnalyticsDateModal()"
            title="Đóng"
          >
            <i data-lucide="x" style="width: 18px; height: 18px"></i>
          </button>
        </div>

        <div class="sheet-body" style="padding-bottom: 24px; overflow-y: auto">
          <!-- Chọn nhanh mốc thời gian -->
          <div style="margin-bottom: 16px">
            <label
              class="form-label"
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 8px;
              "
            >
              <span>Chọn nhanh mốc thời gian</span>
            </label>
            <div
              class="modal-period-capsule-bar"
              id="analyticsModalPresetBtns"
              style="overflow-x: auto; scrollbar-width: none"
            >
              <button
                type="button"
                class="modal-period-pill-btn"
                data-preset="7d"
                onclick="selectAnalyticsPreset('7d')"
                style="min-width: 52px"
              >
                7N
              </button>
              <button
                type="button"
                class="modal-period-pill-btn"
                data-preset="30d"
                onclick="selectAnalyticsPreset('30d')"
                style="min-width: 52px"
              >
                30N
              </button>
              <button
                type="button"
                class="modal-period-pill-btn active"
                data-preset="this_month"
                onclick="selectAnalyticsPreset('this_month')"
                style="min-width: 86px"
              >
                Tháng này
              </button>
              <button
                type="button"
                class="modal-period-pill-btn"
                data-preset="last_month"
                onclick="selectAnalyticsPreset('last_month')"
                style="min-width: 90px"
              >
                Tháng trước
              </button>
              <button
                type="button"
                class="modal-period-pill-btn"
                data-preset="this_year"
                onclick="selectAnalyticsPreset('this_year')"
                style="min-width: 76px"
              >
                Năm nay
              </button>
              <button
                type="button"
                class="modal-period-pill-btn"
                data-preset="all"
                onclick="selectAnalyticsPreset('all')"
                style="min-width: 60px"
              >
                Tất cả
              </button>
            </div>
          </div>

          <!-- Form nhập khoảng ngày tùy chọn -->
          <div style="margin-bottom: 16px; width: 100%; box-sizing: border-box">
            <label class="form-label" style="margin-bottom: 8px"
              >Hoặc chọn khoảng ngày cụ thể</label
            >
            <div
              style="
                display: grid;
                grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
                gap: 8px;
                width: 100%;
                box-sizing: border-box;
                overflow: hidden;
              "
            >
              <div
                style="
                  min-width: 0;
                  width: 100%;
                  max-width: 100%;
                  box-sizing: border-box;
                  overflow: hidden;
                "
              >
                <span
                  style="
                    font-size: 0.7rem;
                    color: var(--text-secondary);
                    margin-bottom: 4px;
                    display: block;
                    font-weight: 600;
                  "
                  >Từ ngày:</span
                >
                <input
                  type="date"
                  class="form-input"
                  id="analyticsModalStartDate"
                  onchange="onAnalyticsModalCustomDateChange()"
                  style="
                    width: 100%;
                    min-width: 0;
                    max-width: 100%;
                    box-sizing: border-box;
                  "
                />
              </div>
              <div
                style="
                  min-width: 0;
                  width: 100%;
                  max-width: 100%;
                  box-sizing: border-box;
                  overflow: hidden;
                "
              >
                <span
                  style="
                    font-size: 0.7rem;
                    color: var(--text-secondary);
                    margin-bottom: 4px;
                    display: block;
                    font-weight: 600;
                  "
                  >Đến ngày:</span
                >
                <input
                  type="date"
                  class="form-input"
                  id="analyticsModalEndDate"
                  onchange="onAnalyticsModalCustomDateChange()"
                  style="
                    width: 100%;
                    min-width: 0;
                    max-width: 100%;
                    box-sizing: border-box;
                  "
                />
              </div>
            </div>
          </div>

          <!-- Hộp xem trước nhanh số liệu (Live preview) -->
          <div class="overview-filter-insight-box" style="margin-bottom: 18px">
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 10px;
                border-bottom: 1px solid rgba(0, 0, 0, 0.06);
                padding-bottom: 8px;
              "
            >
              <div style="display: flex; align-items: center; gap: 6px">
                <span
                  class="icon-3d-badge"
                  style="
                    width: 24px;
                    height: 24px;
                    border-radius: 6px;
                    background: var(--primary-solid, var(--primary));
                    color: var(--primary-ink, #fff);
                  "
                >
                  <i
                    data-lucide="sparkles"
                    style="width: 13px; height: 13px"
                  ></i>
                </span>
                <span
                  style="
                    font-size: 0.8rem;
                    font-weight: 800;
                    color: var(--text-primary);
                  "
                  >Tóm tắt</span
                >
              </div>
              <span
                class="tx-badge"
                id="analyticsModalDaysCount"
                style="
                  background: rgba(14, 56, 52, 0.08);
                  color: var(--primary);
                  font-weight: 800;
                  font-size: 0.7rem;
                "
                >Tháng này</span
              >
            </div>

            <div
              style="
                display: grid;
                grid-template-columns: 1fr 1fr 1fr;
                gap: 8px;
              "
            >
              <div class="modal-stat-tile">
                <div
                  style="
                    font-size: 0.65rem;
                    color: var(--text-secondary);
                    font-weight: 700;
                    margin-bottom: 2px;
                  "
                >
                  Thu nhập
                </div>
                <div
                  id="analyticsModalPreviewIncome"
                  style="
                    font-size: 0.82rem;
                    font-weight: 800;
                    color: var(--income);
                  "
                >
                  +0 ₫
                </div>
              </div>
              <div class="modal-stat-tile">
                <div
                  style="
                    font-size: 0.65rem;
                    color: var(--text-secondary);
                    font-weight: 700;
                    margin-bottom: 2px;
                  "
                >
                  Chi tiêu
                </div>
                <div
                  id="analyticsModalPreviewExpense"
                  style="
                    font-size: 0.82rem;
                    font-weight: 800;
                    color: var(--expense);
                  "
                >
                  -0 ₫
                </div>
              </div>
              <div class="modal-stat-tile">
                <div
                  style="
                    font-size: 0.65rem;
                    color: var(--text-secondary);
                    font-weight: 700;
                    margin-bottom: 2px;
                  "
                >
                  Dòng tiền ròng
                </div>
                <div
                  id="analyticsModalPreviewNet"
                  style="
                    font-size: 0.82rem;
                    font-weight: 800;
                    color: var(--mint);
                  "
                >
                  0 ₫
                </div>
              </div>
            </div>
          </div>

          <!-- Action Dual Slider -->
          <div style="margin-top: 6px">
            <div class="swipe-container compact dual-swipe-container" id="swipeAnalyticsDateDual" data-left-tone="neutral" data-right-tone="primary" data-no-sheet-drag="true">
              <div class="dual-swipe-fill-left"></div>
              <div class="dual-swipe-fill-right"></div>
              <div class="dual-swipe-labels">
                <span class="dual-swipe-lbl left"><i data-lucide="rotate-ccw" style="width:13px;height:13px"></i><span data-dual-text>Mặc định</span></span>
                <span class="dual-swipe-lbl right"><span data-dual-text>Áp dụng</span><i data-lucide="check" style="width:13px;height:13px"></i></span>
              </div>
              <div class="dual-swipe-status"></div>
              <div class="swipe-thumb dual-swipe-thumb">
                <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL: CHỌN THỜI GIAN ĐI LÀM (GỌN GÀNG, TÙY CHỌN TỪ NGÀY ĐẾN NGÀY) -->
    <div class="modal-overlay" id="workDateModal">
      <div
        class="bottom-sheet"
        style="max-height: 88vh; display: flex; flex-direction: column"
      >
        <div class="sheet-handle-bar"></div>

        <!-- Sheet Header -->
        <div class="sheet-header" style="flex-shrink: 0">
          <div
            class="sheet-title"
            style="display: flex; align-items: center; gap: 6px"
          >
            <i
              data-lucide="calendar"
              style="width: 16px; height: 16px; color: var(--work)"
            ></i>
            <span>Thời gian đi làm</span>
          </div>
          <button
            type="button"
            class="btn-icon-subtle"
            onclick="closeWorkDateModal()"
            title="Đóng"
          >
            <i data-lucide="x" style="width: 18px; height: 18px"></i>
          </button>
        </div>

        <div class="sheet-body" style="padding-bottom: 24px; overflow-y: auto">
          <!-- Chọn nhanh mốc thời gian -->
          <div style="margin-bottom: 16px">
            <label
              class="form-label"
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 8px;
              "
            >
              <span>Chọn nhanh mốc thời gian</span>
            </label>
            <div
              class="modal-period-capsule-bar"
              id="workModalPresetBtns"
              style="overflow-x: auto; scrollbar-width: none"
            >
              <button
                type="button"
                class="modal-period-pill-btn"
                data-preset="7d"
                onclick="selectWorkPreset('7d')"
                style="min-width: 52px"
              >
                7N
              </button>
              <button
                type="button"
                class="modal-period-pill-btn"
                data-preset="30d"
                onclick="selectWorkPreset('30d')"
                style="min-width: 52px"
              >
                30N
              </button>
              <button
                type="button"
                class="modal-period-pill-btn active"
                data-preset="this_month"
                onclick="selectWorkPreset('this_month')"
                style="min-width: 86px"
              >
                Tháng này
              </button>
              <button
                type="button"
                class="modal-period-pill-btn"
                data-preset="last_month"
                onclick="selectWorkPreset('last_month')"
                style="min-width: 90px"
              >
                Tháng trước
              </button>
              <button
                type="button"
                class="modal-period-pill-btn"
                data-preset="this_year"
                onclick="selectWorkPreset('this_year')"
                style="min-width: 76px"
              >
                Năm nay
              </button>
              <button
                type="button"
                class="modal-period-pill-btn"
                data-preset="all"
                onclick="selectWorkPreset('all')"
                style="min-width: 60px"
              >
                Tất cả
              </button>
            </div>
          </div>

          <!-- Form nhập khoảng ngày tùy chọn -->
          <div style="margin-bottom: 16px; width: 100%; box-sizing: border-box">
            <label class="form-label" style="margin-bottom: 8px"
              >Hoặc chọn khoảng ngày cụ thể</label
            >
            <div
              style="
                display: grid;
                grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
                gap: 8px;
                width: 100%;
                box-sizing: border-box;
                overflow: hidden;
              "
            >
              <div
                style="
                  min-width: 0;
                  width: 100%;
                  max-width: 100%;
                  box-sizing: border-box;
                  overflow: hidden;
                "
              >
                <span
                  style="
                    font-size: 0.7rem;
                    color: var(--text-secondary);
                    margin-bottom: 4px;
                    display: block;
                    font-weight: 600;
                  "
                  >Từ ngày:</span
                >
                <input
                  type="date"
                  class="form-input"
                  id="workModalStartDate"
                  onchange="onWorkModalCustomDateChange()"
                  style="
                    width: 100%;
                    min-width: 0;
                    max-width: 100%;
                    box-sizing: border-box;
                  "
                />
              </div>
              <div
                style="
                  min-width: 0;
                  width: 100%;
                  max-width: 100%;
                  box-sizing: border-box;
                  overflow: hidden;
                "
              >
                <span
                  style="
                    font-size: 0.7rem;
                    color: var(--text-secondary);
                    margin-bottom: 4px;
                    display: block;
                    font-weight: 600;
                  "
                  >Đến ngày:</span
                >
                <input
                  type="date"
                  class="form-input"
                  id="workModalEndDate"
                  onchange="onWorkModalCustomDateChange()"
                  style="
                    width: 100%;
                    min-width: 0;
                    max-width: 100%;
                    box-sizing: border-box;
                  "
                />
              </div>
            </div>
          </div>

          <!-- Hộp xem trước nhanh số liệu Đi làm (Live preview) -->
          <div class="overview-filter-insight-box" style="margin-bottom: 18px">
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 10px;
                border-bottom: 1px solid rgba(0, 0, 0, 0.06);
                padding-bottom: 8px;
              "
            >
              <div style="display: flex; align-items: center; gap: 6px">
                <span
                  class="icon-3d-badge"
                  style="
                    width: 24px;
                    height: 24px;
                    border-radius: 6px;
                    background: var(--work);
                    color: #fff;
                  "
                >
                  <i
                    data-lucide="briefcase"
                    style="width: 13px; height: 13px"
                  ></i>
                </span>
                <span
                  style="
                    font-size: 0.8rem;
                    font-weight: 800;
                    color: var(--text-primary);
                  "
                  >Tóm tắt công việc</span
                >
              </div>
              <span
                class="tx-badge"
                id="workModalDaysCount"
                style="
                  background: var(--work-bg);
                  color: var(--work);
                  font-weight: 800;
                  font-size: 0.7rem;
                "
                >Tháng này</span
              >
            </div>

            <div
              style="
                display: grid;
                grid-template-columns: 1fr 1fr 1fr;
                gap: 8px;
              "
            >
              <div class="modal-stat-tile">
                <div
                  style="
                    font-size: 0.65rem;
                    color: var(--text-secondary);
                    font-weight: 700;
                    margin-bottom: 2px;
                  "
                >
                  Lương & Thu
                </div>
                <div
                  id="workModalPreviewIncome"
                  style="
                    font-size: 0.82rem;
                    font-weight: 800;
                    color: var(--income);
                  "
                >
                  +0 ₫
                </div>
              </div>
              <div class="modal-stat-tile">
                <div
                  style="
                    font-size: 0.65rem;
                    color: var(--text-secondary);
                    font-weight: 700;
                    margin-bottom: 2px;
                  "
                >
                  Chi đi làm
                </div>
                <div
                  id="workModalPreviewExpense"
                  style="
                    font-size: 0.82rem;
                    font-weight: 800;
                    color: var(--expense);
                  "
                >
                  -0 ₫
                </div>
              </div>
              <div class="modal-stat-tile">
                <div
                  style="
                    font-size: 0.65rem;
                    color: var(--text-secondary);
                    font-weight: 700;
                    margin-bottom: 2px;
                  "
                >
                  Ròng
                </div>
                <div
                  id="workModalPreviewNet"
                  style="
                    font-size: 0.82rem;
                    font-weight: 800;
                    color: var(--mint);
                  "
                >
                  0 ₫
                </div>
              </div>
            </div>
          </div>

          <!-- Action Dual Slider -->
          <div style="margin-top: 6px">
            <div class="swipe-container compact dual-swipe-container" id="swipeWorkDateDual" data-left-tone="neutral" data-right-tone="primary" data-no-sheet-drag="true">
              <div class="dual-swipe-fill-left"></div>
              <div class="dual-swipe-fill-right"></div>
              <div class="dual-swipe-labels">
                <span class="dual-swipe-lbl left"><i data-lucide="rotate-ccw" style="width:13px;height:13px"></i><span data-dual-text>Mặc định</span></span>
                <span class="dual-swipe-lbl right"><span data-dual-text>Áp dụng</span><i data-lucide="check" style="width:13px;height:13px"></i></span>
              </div>
              <div class="dual-swipe-status"></div>
              <div class="swipe-thumb dual-swipe-thumb">
                <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

`;
