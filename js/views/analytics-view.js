/* ==========================================================================
   FINMASTER SPA VIEW: ANALYTICS & FINANCIAL HEALTH SCREEN
   UI Layer cleanly separated from logic modules
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["analytics"] = () => `        <!-- ======================================================================
           TAB 3: PHÂN TÍCH & BÁO CÁO (LUXURY EXECUTIVE REPORT)
           ====================================================================== -->
        <section class="screen-view" id="screen-analytics">
          <div id="analyticsChartsView">
            <!-- 1. Thanh chọn mốc thời gian báo cáo (Gọn gàng, bấm vào hiện modal) -->
            <div
              class="analytics-filter-bar"
              style="padding: 6px 12px; margin-bottom: 10px"
            >
              <div style="display: flex; align-items: center; gap: 6px">
                <i
                  data-lucide="calendar"
                  style="width: 14px; height: 14px; color: var(--primary)"
                ></i>
                <span
                  style="
                    font-size: 0.8rem;
                    font-weight: 800;
                    color: var(--text-primary);
                  "
                  id="analyticsPeriodRangeDisplay"
                  >Tháng này</span
                >
              </div>
              <div style="display: flex; align-items: center; gap: 6px">
                <button
                  type="button"
                  class="analytics-filter-btn"
                  id="openWrappedModalBtn"
                  onclick="openMonthlyWrappedModal()"
                  title="Tóm tắt tháng kiểu Wrapped + Chuỗi Streak"
                  style="padding: 4px 10px; font-size: 0.72rem"
                >
                  <i
                    data-lucide="sparkles"
                    style="width: 12px; height: 12px; color: #f59e0b"
                  ></i>
                  <span>Wrapped</span>
                </button>
                <button
                  type="button"
                  class="analytics-filter-btn"
                  id="exportAnalyticsPngBtn"
                  onclick="exportAnalyticsSummaryImage()"
                  title="Xuất ảnh PNG báo cáo tài chính"
                  style="padding: 4px 10px; font-size: 0.72rem"
                >
                  <i
                    data-lucide="image-down"
                    style="width: 12px; height: 12px; color: var(--primary)"
                  ></i>
                  <span>Xuất ảnh</span>
                </button>
                <button
                  type="button"
                  class="analytics-filter-btn"
                  id="openAnalyticsDateFilterBtn"
                  onclick="openAnalyticsDateModal()"
                  title="Thay đổi thời gian xem báo cáo"
                  style="padding: 4px 10px; font-size: 0.72rem"
                >
                  <i
                    data-lucide="sliders-horizontal"
                    style="width: 12px; height: 12px; color: var(--primary)"
                  ></i>
                  <span id="analyticsPeriodBtnLabel">30N</span>
                  <i
                    data-lucide="chevron-down"
                    style="width: 11px; height: 11px; opacity: 0.6"
                  ></i>
                </button>
              </div>
            </div>

            <!-- 2. Thẻ Trung Tâm: Dòng Tiền Ròng -->
            <div
              class="analytics-hero-card"
              style="padding: 14px 14px 10px; margin-bottom: 10px"
            >
              <!-- Dòng tiền ròng -->
              <div
                style="
                  display: flex;
                  justify-content: space-between;
                  align-items: flex-start;
                  margin-bottom: 4px;
                "
              >
                <div>
                  <div
                    style="
                      font-size: 0.68rem;
                      font-weight: 700;
                      color: rgba(255, 255, 255, 0.75);
                      display: flex;
                      align-items: center;
                      gap: 4px;
                    "
                  >
                    <i
                      data-lucide="activity"
                      style="width: 11px; height: 11px"
                    ></i>
                    Ròng
                  </div>
                  <div
                    style="
                      font-size: 1.85rem;
                      font-weight: 800;
                      letter-spacing: -0.03em;
                      margin-top: 2px;
                    "
                    id="kpiNetIncome"
                  >
                    0 ₫
                  </div>
                </div>
                <span
                  class="tx-badge"
                  id="kpiHealthStatusBadge"
                  style="
                    background: rgba(255, 255, 255, 0.18);
                    color: #ffffff;
                    font-size: 0.62rem;
                    font-weight: 800;
                    padding: 3px 8px;
                    border-radius: 99px;
                  "
                >
                  Đang tính...
                </span>
              </div>

              <!-- Thanh tỷ lệ Thu vs Chi -->
              <div style="margin: 8px 0 10px">
                <div
                  style="
                    display: flex;
                    justify-content: space-between;
                    font-size: 0.65rem;
                    color: rgba(255, 255, 255, 0.8);
                    margin-bottom: 3px;
                    font-weight: 600;
                  "
                >
                  <span id="kpiIncomePercentLabel">Thu: 0%</span>
                  <span id="kpiExpensePercentLabel">Chi: 0%</span>
                </div>
                <div
                  style="
                    height: 6px;
                    background: rgba(255, 255, 255, 0.2);
                    border-radius: 99px;
                    overflow: hidden;
                    display: flex;
                  "
                >
                  <div
                    id="kpiIncomeRatioBar"
                    style="
                      height: 100%;
                      width: 50%;
                      background: #34d399;
                      transition: width 0.3s ease;
                    "
                  ></div>
                  <div
                    id="kpiExpenseRatioBar"
                    style="
                      height: 100%;
                      width: 50%;
                      background: #f87171;
                      transition: width 0.3s ease;
                    "
                  ></div>
                </div>
              </div>

              <!-- 2 Cột: Thu & Chi -->
              <div
                style="
                  display: grid;
                  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
                  gap: 8px;
                  margin-bottom: 8px;
                "
              >
                <div
                  style="
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 10px;
                    padding: 8px 10px;
                    border: 1px solid rgba(255, 255, 255, 0.12);
                    min-width: 0;
                    overflow: hidden;
                  "
                >
                  <div
                    style="
                      display: flex;
                      align-items: center;
                      gap: 4px;
                      font-size: 0.68rem;
                      color: #6ee7b7;
                      font-weight: 700;
                      white-space: nowrap;
                    "
                  >
                    <i
                      data-lucide="arrow-down-left"
                      style="width: 12px; height: 12px; flex-shrink: 0"
                    ></i>
                    Thu
                  </div>
                  <div
                    style="
                      font-size: 1.05rem;
                      font-weight: 800;
                      color: #ffffff;
                      margin-top: 2px;
                      white-space: nowrap;
                      overflow: hidden;
                      text-overflow: ellipsis;
                    "
                    id="kpiTotalIncome"
                  >
                    +0 ₫
                  </div>
                </div>
                <div
                  style="
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 10px;
                    padding: 8px 10px;
                    border: 1px solid rgba(255, 255, 255, 0.12);
                    min-width: 0;
                    overflow: hidden;
                  "
                >
                  <div
                    style="
                      display: flex;
                      align-items: center;
                      gap: 4px;
                      font-size: 0.68rem;
                      color: #fca5a5;
                      font-weight: 700;
                      white-space: nowrap;
                    "
                  >
                    <i
                      data-lucide="arrow-up-right"
                      style="width: 12px; height: 12px; flex-shrink: 0"
                    ></i>
                    Chi
                  </div>
                  <div
                    style="
                      font-size: 1.05rem;
                      font-weight: 800;
                      color: #ffffff;
                      margin-top: 2px;
                      white-space: nowrap;
                      overflow: hidden;
                      text-overflow: ellipsis;
                    "
                    id="kpiTotalExpense"
                  >
                    -0 ₫
                  </div>
                </div>
              </div>

              <!-- 3 Chỉ Số Quan Trọng Dưới Chân Thẻ -->
              <div
                style="
                  display: grid;
                  grid-template-columns: repeat(3, minmax(0, 1fr));
                  gap: 6px;
                  padding-top: 8px;
                  border-top: 1px solid rgba(255, 255, 255, 0.15);
                  font-size: 0.66rem;
                "
              >
                <div style="min-width: 0; overflow: hidden">
                  <span
                    style="
                      opacity: 0.75;
                      display: block;
                      font-size: 0.62rem;
                      white-space: nowrap;
                    "
                    >TB / ngày</span
                  >
                  <span
                    style="
                      font-weight: 800;
                      color: #ffffff;
                      font-size: 0.74rem;
                      white-space: nowrap;
                      overflow: hidden;
                      text-overflow: ellipsis;
                      display: block;
                    "
                    id="kpiDailyAvg"
                    >0 ₫</span
                  >
                </div>
                <div style="min-width: 0; overflow: hidden">
                  <span
                    style="
                      opacity: 0.75;
                      display: block;
                      font-size: 0.62rem;
                      white-space: nowrap;
                    "
                    >Giao dịch</span
                  >
                  <span
                    style="
                      font-weight: 800;
                      color: #ffffff;
                      font-size: 0.74rem;
                      white-space: nowrap;
                      overflow: hidden;
                      text-overflow: ellipsis;
                      display: block;
                    "
                    id="kpiTotalTx"
                    >0 GD</span
                  >
                </div>
                <div style="min-width: 0; overflow: hidden">
                  <span
                    style="
                      opacity: 0.75;
                      display: block;
                      font-size: 0.62rem;
                      white-space: nowrap;
                    "
                    >Đỉnh chi</span
                  >
                  <span
                    style="
                      font-weight: 800;
                      color: #fca5a5;
                      font-size: 0.74rem;
                      white-space: nowrap;
                      overflow: hidden;
                      text-overflow: ellipsis;
                      display: block;
                    "
                    id="kpiPeakDay"
                    >Chưa có</span
                  >
                </div>
              </div>

              <!-- Forecast & Spendable Runway Line -->
              <div
                id="kpiRunwayForecastBar"
                style="
                  margin-top: 8px;
                  padding: 7px 10px;
                  border-radius: 9px;
                  background: rgba(255, 255, 255, 0.11);
                  border: 1px solid rgba(255, 255, 255, 0.14);
                  font-size: 0.67rem;
                  font-weight: 700;
                  color: rgba(255, 255, 255, 0.92);
                  display: flex;
                  align-items: center;
                  justify-content: space-between;
                  gap: 8px;
                  flex-wrap: wrap;
                "
              >
                <span>⏳ Đường băng tài chính: đang tính...</span>
              </div>

              <!-- Hidden placeholders for initial/end balances -->
              <span id="kpiStartBalance" style="display: none">0 ₫</span>
              <span id="kpiEndBalance" style="display: none">0 ₫</span>
            </div>

            <!-- 3. So Sánh Kỳ Trước -->
            <div
              class="editorial-card"
              style="margin-bottom: 10px; padding: 10px 12px"
            >
              <div
                style="
                  display: flex;
                  align-items: center;
                  justify-content: space-between;
                  margin-bottom: 4px;
                  gap: 8px;
                "
              >
                <div
                  style="
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    min-width: 0;
                    flex: 1;
                  "
                >
                  <i
                    data-lucide="git-compare"
                    style="
                      width: 14px;
                      height: 14px;
                      color: var(--primary);
                      flex-shrink: 0;
                    "
                  ></i>
                  <div style="min-width: 0; flex: 1">
                    <div
                      style="
                        font-size: 0.8rem;
                        font-weight: 800;
                        color: var(--text-primary);
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                      "
                    >
                      Kỳ trước
                    </div>
                    <div
                      id="kpiPeriodCompareDetail"
                      style="
                        font-size: 0.65rem;
                        color: var(--text-secondary);
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                      "
                    >
                      Kỳ này: 0 ₫
                    </div>
                  </div>
                </div>
                <span
                  id="kpiPeriodCompareBadge"
                  style="
                    font-size: 0.62rem;
                    font-weight: 800;
                    padding: 2px 6px;
                    border-radius: 99px;
                    background: var(--bg-card-subtle);
                    color: var(--text-secondary);
                    white-space: nowrap;
                    flex-shrink: 0;
                  "
                >
                  Chưa có dữ liệu
                </span>
              </div>

              <div
                id="kpiCategoryDiffRow"
                style="
                  margin-top: 6px;
                  padding-top: 6px;
                  border-top: 1px dashed var(--border-subtle);
                  display: grid;
                  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
                  gap: 6px;
                "
              >
                <div
                  style="
                    background: var(--bg-card-subtle);
                    padding: 6px 8px;
                    border-radius: 8px;
                    border: 1px solid var(--border-card);
                    min-width: 0;
                    overflow: hidden;
                  "
                >
                  <span
                    style="
                      font-size: 0.62rem;
                      color: var(--expense);
                      font-weight: 700;
                      display: flex;
                      align-items: center;
                      gap: 3px;
                      white-space: nowrap;
                      overflow: hidden;
                      text-overflow: ellipsis;
                    "
                  >
                    <i
                      data-lucide="trending-up"
                      style="width: 10px; height: 10px; flex-shrink: 0"
                    ></i>
                    <span>Tăng</span>
                  </span>
                  <div
                    id="kpiTopIncreaseCat"
                    style="
                      font-size: 0.72rem;
                      font-weight: 800;
                      color: var(--text-primary);
                      margin-top: 1px;
                      white-space: nowrap;
                      overflow: hidden;
                      text-overflow: ellipsis;
                    "
                  >
                    --
                  </div>
                </div>
                <div
                  style="
                    background: var(--bg-card-subtle);
                    padding: 6px 8px;
                    border-radius: 8px;
                    border: 1px solid var(--border-card);
                    min-width: 0;
                    overflow: hidden;
                  "
                >
                  <span
                    style="
                      font-size: 0.62rem;
                      color: var(--income);
                      font-weight: 700;
                      display: flex;
                      align-items: center;
                      gap: 3px;
                      white-space: nowrap;
                      overflow: hidden;
                      text-overflow: ellipsis;
                    "
                  >
                    <i
                      data-lucide="trending-down"
                      style="width: 10px; height: 10px; flex-shrink: 0"
                    ></i>
                    <span>Giảm</span>
                  </span>
                  <div
                    id="kpiTopSaveCat"
                    style="
                      font-size: 0.72rem;
                      font-weight: 800;
                      color: var(--text-primary);
                      margin-top: 1px;
                      white-space: nowrap;
                      overflow: hidden;
                      text-overflow: ellipsis;
                    "
                  >
                    --
                  </div>
                </div>
              </div>
            </div>

            <!-- 4. Tab Cơ cấu / Xu hướng / Lịch -->
            <div class="analytics-tabs-container">
              <div class="analytics-tabs-bar has-glider" style="margin-bottom: 8px">
                <button
                  type="button"
                  class="analytics-tab-btn active"
                  id="tabAnalyticsCategoryBtn"
                  onclick="switchAnalyticsTab('category')"
                >
                  <i
                    data-lucide="pie-chart"
                    style="width: 12px; height: 12px"
                  ></i>
                  <span>Cơ cấu</span>
                </button>
                <button
                  type="button"
                  class="analytics-tab-btn"
                  id="tabAnalyticsTrendBtn"
                  onclick="switchAnalyticsTab('trend')"
                >
                  <i
                    data-lucide="trending-up"
                    style="width: 12px; height: 12px"
                  ></i>
                  <span>Xu hướng</span>
                </button>
                <button
                  type="button"
                  class="analytics-tab-btn"
                  id="tabAnalyticsHeatmapBtn"
                  onclick="switchAnalyticsTab('heatmap')"
                >
                  <i
                    data-lucide="calendar"
                    style="width: 12px; height: 12px"
                  ></i>
                  <span>Lịch</span>
                </button>
              </div>

              <!-- Tab 1: Cơ cấu chi tiêu (Donut Chart + Bảng xếp hạng Top danh mục) -->
              <div class="analytics-tab-pane active" id="paneAnalyticsCategory">
                <div class="editorial-card" style="margin-bottom: 0">
                  <div
                    style="
                      display: flex;
                      align-items: center;
                      gap: 5px;
                      font-size: 0.78rem;
                      font-weight: 800;
                      color: var(--text-primary);
                      margin-bottom: 8px;
                    "
                  >
                    <i
                      data-lucide="pie-chart"
                      style="width: 14px; height: 14px; color: var(--primary)"
                    ></i>
                    <span>Cơ cấu chi</span>
                  </div>

                  <div style="display: flex; flex-direction: column; gap: 10px">
                    <div class="donut-center-wrap">
                      <canvas id="analyticsCategoryDonutChart"></canvas>
                      <div class="donut-center-label">
                        <span style="font-size:0.62rem;font-weight:700;color:var(--text-muted);">Tổng chi</span>
                        <span id="analyticsDonutCenterTotal" class="privacy-sensitive" style="font-size:0.98rem;font-weight:900;color:var(--text-primary);letter-spacing:-0.02em;">0 ₫</span>
                      </div>
                    </div>
                    <div id="analyticsTopMoversGrid" class="top-movers-grid"></div>
                    <div
                      id="analyticsCategoryRankList"
                      style="display: flex; flex-direction: column; gap: 6px"
                    ></div>
                    <div id="analyticsCategoryDrilldown" class="cat-drilldown-drawer" style="display: none"></div>
                  </div>
                </div>
              </div>

              <!-- Tab 2: Xu hướng dòng tiền (Line Trend Chart) -->
              <div
                class="analytics-tab-pane"
                id="paneAnalyticsTrend"
                style="display: none"
              >
                <div class="editorial-card" style="margin-bottom: 0">
                  <div
                    style="
                      display: flex;
                      align-items: center;
                      justify-content: space-between;
                      margin-bottom: 8px;
                    "
                  >
                    <span
                      style="
                        font-size: 0.78rem;
                        font-weight: 800;
                        color: var(--text-primary);
                        display: flex;
                        align-items: center;
                        gap: 5px;
                      "
                    >
                      <i
                        data-lucide="trending-up"
                        style="width: 14px; height: 14px; color: var(--primary)"
                      ></i>
                      Biến động
                    </span>
                    <span
                      id="analyticsGroupingBadge"
                      style="
                        font-size: 0.64rem;
                        font-weight: 700;
                        color: var(--text-secondary);
                        background: var(--bg-card-subtle);
                        padding: 2px 7px;
                        border-radius: 99px;
                        border: 1px solid var(--border-card);
                      "
                    >
                      Theo ngày
                    </span>
                  </div>
                  <div style="height: 180px; position: relative">
                    <canvas id="analyticsTrendChart"></canvas>
                  </div>
                  <div
                    style="
                      display: flex;
                      justify-content: center;
                      gap: 14px;
                      margin-top: 8px;
                      font-size: 0.68rem;
                      font-weight: 700;
                    "
                  >
                    <span
                      style="
                        color: var(--income);
                        display: inline-flex;
                        align-items: center;
                        gap: 4px;
                      "
                    >
                      <span
                        style="
                          width: 8px;
                          height: 8px;
                          border-radius: 50%;
                          background: var(--income);
                        "
                      ></span>
                      Thu
                    </span>
                    <span
                      style="
                        color: var(--expense);
                        display: inline-flex;
                        align-items: center;
                        gap: 4px;
                      "
                    >
                      <span
                        style="
                          width: 8px;
                          height: 8px;
                          border-radius: 50%;
                          background: var(--expense);
                        "
                      ></span>
                      Chi
                    </span>
                  </div>
                </div>
              </div>

              <!-- Tab 3: Mật độ chi tiêu (Heatmap) -->
              <div
                class="analytics-tab-pane"
                id="paneAnalyticsHeatmap"
                style="display: none"
              >
                <div class="editorial-card" style="margin-bottom: 0">
                  <div
                    style="
                      display: flex;
                      align-items: center;
                      gap: 5px;
                      font-size: 0.78rem;
                      font-weight: 800;
                      color: var(--text-primary);
                      margin-bottom: 8px;
                    "
                  >
                    <i
                      data-lucide="grid"
                      style="width: 14px; height: 14px; color: var(--primary)"
                    ></i>
                    <span>Lịch nhiệt</span>
                  </div>
                  <div
                    id="analyticsHeatmapGrid"
                    class="analytics-heatmap-grid"
                  ></div>
                </div>
              </div>
            </div>

            <!-- Sơ đồ Dòng Chảy Tiền (Sankey Money Flow SVG) -->
            <div class="editorial-card sankey-flow-card" id="analyticsSankeyCard" style="margin-top: 10px; margin-bottom: 10px">
              <div class="sankey-head">
                <span class="sankey-title">
                  <i data-lucide="git-fork" style="width: 14px; height: 14px; color: var(--primary)"></i>
                  Dòng chảy tiền
                </span>
                <span class="sankey-hint" id="analyticsSankeyHint">Chạm từng khối để soi</span>
              </div>
              <div id="analyticsSankeySvgWrap"></div>
            </div>
          </div>
        </section>

`;
