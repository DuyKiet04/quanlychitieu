/* ==========================================================================
   FINMASTER SPA VIEW: 3-STEP TRANSACTION COMPOSER WIZARD
   UI Layer cleanly separated from logic modules
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["wizard"] = () => `    <!-- ======================================================================
       4-STEP TRANSACTION COMPOSER FORM (SYSTEM BOTTOM SHEET MODAL)
       ====================================================================== -->
    <div class="modal-overlay" id="txWizardOverlay">
      <div class="bottom-sheet" id="wizardSheetBox" data-sheet-detent="mid" style="max-height: 94vh">
        <div class="sheet-handle-bar" id="wizardSheetHandle" title="Kéo lên cao hoặc kéo xuống để đóng"></div>
        <!-- Standard Header with Progress Dots -->
        <div
          class="wizard-header sheet-header"
          id="standardWizardHeader"
        >
          <button type="button" class="btn-icon-subtle" id="wizardNavBackBtn" title="Quay lại">
            <i
              data-lucide="arrow-left"
              id="wizardNavBackIcon"
              style="width: 19px; height: 19px"
            ></i>
          </button>

          <div
            style="
              display: flex;
              flex-direction: column;
              align-items: center;
              gap: 4px;
              flex: 1;
            "
          >
            <span class="wizard-step-title-badge" id="wizardStepTitleBadge"
              >BƯỚC 1 / 4 · QUÉT HÓA ĐƠN</span
            >
            <div class="wizard-progress-bar">
              <div class="wizard-step-dot active" id="dotStep1"></div>
              <div class="wizard-step-dot" id="dotStep2"></div>
              <div class="wizard-step-dot" id="dotStep3"></div>
              <div class="wizard-step-dot" id="dotStep4"></div>
            </div>
          </div>

          <button type="button" class="btn-icon-subtle" id="wizardCloseBtn" title="Đóng">
            <i data-lucide="x" style="width: 19px; height: 19px"></i>
          </button>
        </div>

        <!-- Wizard Body (Inside Bottom Sheet) -->
        <div class="sheet-body wizard-sheet-body" id="wizardMainBody">
          <!-- ================================================================
             BƯỚC 1: CAMERA CHỤP HÓA ĐƠN (TRONG FORM BOTTOM SHEET)
             ================================================================ -->
          <div class="wizard-step-view active" id="wizardStep1">
            <div class="wizard-form-scroll">
              <div class="wizard-camera-form-card">
                <!-- Live Camera Viewport Section -->
                <div
                  id="cameraLiveSection"
                  style="
                    position: relative;
                    width: 100%;
                    height: 100%;
                    display: block;
                  "
                >
                  <video
                    id="cameraVideo"
                    class="camera-fullscreen-video"
                    autoplay
                    playsinline
                    muted
                  ></video>

                  <div class="camera-floating-header" style="top: 10px; left: 10px; right: 10px">
                    <div class="camera-glass-pill" style="font-size: 0.68rem; padding: 4px 10px">
                      <span class="camera-pulse-dot"></span>
                      <span id="cameraStatusText">CAMERA HÓA ĐƠN</span>
                    </div>
                    <button
                      type="button"
                      class="camera-glass-circle-btn"
                      id="cameraFlipBtn"
                      style="width: 34px; height: 34px"
                      title="Đổi camera trước/sau"
                    >
                      <i data-lucide="refresh-cw" style="width: 15px; height: 15px"></i>
                    </button>
                  </div>

                  <div class="camera-viewfinder-scrim">
                    <div class="camera-doc-frame" id="cameraDocFrame" style="width: 72%; max-height: 76%">
                      <span class="camera-frame-corner corner-tl"></span>
                      <span class="camera-frame-corner corner-tr"></span>
                      <span class="camera-frame-corner corner-bl"></span>
                      <span class="camera-frame-corner corner-br"></span>
                      <div class="camera-scan-laser" id="cameraScanLaser"></div>
                    </div>
                  </div>

                  <!-- Fallback when camera permission is denied -->
                  <div class="camera-fallback-box" id="cameraFallbackBox" style="padding: 14px 16px">
                    <div
                      class="icon-3d-badge badge-budget"
                      style="
                        width: 44px;
                        height: 44px;
                        border-radius: 14px;
                        margin-bottom: 8px;
                        background: rgba(255, 255, 255, 0.1);
                        color: #7fe0b8;
                      "
                    >
                      <i data-lucide="camera-off" style="width: 22px; height: 22px"></i>
                    </div>
                    <div style="font-size: 0.84rem; font-weight: 800; color: #ffffff; margin-bottom: 4px">
                      Chưa bật Camera trực tiếp
                    </div>
                    <p
                      id="cameraFallbackMsg"
                      style="
                        font-size: 0.7rem;
                        color: rgba(255, 255, 255, 0.72);
                        max-width: 250px;
                        line-height: 1.35;
                        margin-bottom: 10px;
                      "
                    >
                      Chụp ảnh, chọn ảnh từ máy hoặc bỏ qua để nhập nhanh.
                    </p>
                    <div style="display: flex; gap: 6px; flex-wrap: wrap; justify-content: center; width: 100%">
                      <button
                        type="button"
                        id="fallbackCaptureBtn"
                        style="
                          padding: 7px 12px;
                          border-radius: 99px;
                          background: #2da87b;
                          color: #ffffff;
                          font-size: 0.72rem;
                          font-weight: 800;
                          border: none;
                          cursor: pointer;
                          display: inline-flex;
                          align-items: center;
                          gap: 5px;
                        "
                      >
                        <i data-lucide="camera" style="width: 13px; height: 13px"></i>
                        Chụp bằng máy
                      </button>
                      <button
                        type="button"
                        id="retryCameraBtn"
                        style="
                          padding: 7px 12px;
                          border-radius: 99px;
                          background: rgba(255, 255, 255, 0.15);
                          color: #ffffff;
                          font-size: 0.72rem;
                          font-weight: 700;
                          border: 1px solid rgba(255, 255, 255, 0.22);
                          cursor: pointer;
                          display: inline-flex;
                          align-items: center;
                          gap: 4px;
                        "
                      >
                        <i data-lucide="refresh-cw" style="width: 12px; height: 12px"></i>
                        Thử lại
                      </button>
                      <button
                        type="button"
                        id="fallbackGalleryBtn"
                        style="
                          padding: 7px 12px;
                          border-radius: 99px;
                          background: rgba(255, 255, 255, 0.15);
                          color: #ffffff;
                          font-size: 0.72rem;
                          font-weight: 700;
                          border: 1px solid rgba(255, 255, 255, 0.22);
                          cursor: pointer;
                          display: inline-flex;
                          align-items: center;
                          gap: 4px;
                        "
                      >
                        <i data-lucide="image" style="width: 12px; height: 12px"></i>
                        Thư viện
                      </button>
                      <button
                        type="button"
                        id="switchLocalhostBtn"
                        style="
                          padding: 6px 10px;
                          border-radius: 99px;
                          background: rgba(56, 189, 248, 0.14);
                          color: #38bdf8;
                          font-size: 0.68rem;
                          font-weight: 700;
                          border: 1px solid rgba(56, 189, 248, 0.28);
                          cursor: pointer;
                          display: none;
                          align-items: center;
                          gap: 4px;
                        "
                      >
                        <i data-lucide="external-link" style="width: 11px; height: 11px"></i>
                        Localhost
                      </button>
                    </div>
                  </div>

                  <!-- Shutter Flash effect -->
                  <div
                    id="cameraShutterFlash"
                    style="
                      position: absolute;
                      inset: 0;
                      background: #ffffff;
                      opacity: 0;
                      pointer-events: none;
                      transition: opacity 0.12s ease;
                      z-index: 45;
                    "
                  ></div>
                </div>

                <!-- Preview Section inside the exact same card frame -->
                <div
                  id="receiptPreviewBox"
                  class="receipt-preview-fullscreen"
                  style="display: none"
                >
                  <img
                    src=""
                    id="receiptPreviewFull"
                    class="receipt-preview-fullscreen-img"
                    alt="Hóa đơn"
                  />
                  <div class="camera-floating-header" style="top: 8px; left: 8px; right: 8px">
                    <div class="camera-glass-pill" style="font-size: 0.66rem; padding: 3px 9px">
                      <i data-lucide="file-check" style="width: 12px; height: 12px; color: #10b981"></i>
                      <span id="receiptSizeBadge">Đã tối ưu</span>
                    </div>
                    <div style="display: flex; gap: 6px">
                      <button type="button" id="retakeReceiptBtn" class="camera-glass-circle-btn" style="width: 32px; height: 32px" title="Chụp lại">
                        <i data-lucide="camera" style="width: 14px; height: 14px"></i>
                      </button>
                      <button type="button" id="changeReceiptBtn" class="camera-glass-circle-btn" style="width: 32px; height: 32px" title="Đổi ảnh">
                        <i data-lucide="image" style="width: 14px; height: 14px"></i>
                      </button>
                      <button type="button" id="removeReceiptBtn" class="camera-glass-circle-btn" style="width: 32px; height: 32px; color: #fca5a5" title="Xóa ảnh">
                        <i data-lucide="trash-2" style="width: 14px; height: 14px"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            <!-- Pinned Footer: 3 Clear Camera Controls (Gallery · Shutter · Skip) -->
            <div class="wizard-sticky-footer">
              <div class="wizard-cam-actions-3col" id="step1CameraBar">
                <button
                  type="button"
                  id="step1GalleryBtn"
                  class="wizard-cam-side-btn"
                  title="Chọn ảnh từ thư viện"
                >
                  <i data-lucide="image" style="width: 17px; height: 17px"></i>
                  <span>Thư viện</span>
                </button>
                <button
                  type="button"
                  id="cameraShutterBtn"
                  class="wizard-shutter-btn"
                  title="Chụp ảnh hóa đơn"
                >
                  <span class="wizard-shutter-ring">
                    <span class="wizard-shutter-core">
                      <i data-lucide="camera" style="width: 21px; height: 21px"></i>
                    </span>
                  </span>
                  <span class="wizard-shutter-lbl" id="cameraShutterLbl">Chụp ảnh</span>
                </button>
                <button
                  type="button"
                  id="step1SkipBtn"
                  class="wizard-cam-side-btn is-skip"
                  title="Bỏ qua chụp ảnh, sang chọn loại"
                >
                  <span id="step1SkipBtnLabel">Bỏ qua</span>
                  <i data-lucide="arrow-right" style="width: 17px; height: 17px"></i>
                </button>
              </div>
            </div>

            <!-- Hidden Fallback File Inputs -->
            <input
              type="file"
              id="cameraFileInput"
              accept="image/*"
              capture="environment"
              style="display: none"
            />
            <input
              type="file"
              id="galleryFileInput"
              accept="image/*"
              style="display: none"
            />
          </div>

        <!-- ================================================================
           BƯỚC 2: PHÂN LOẠI GIAO DỊCH (DẠNG FORM GỌN GÀNG)
           ================================================================ -->
        <div class="wizard-step-view" id="wizardStep2">
          <div class="wizard-form-scroll">
            <div class="wizard-step-header" style="margin-bottom: 6px">
              <h2 class="wizard-step-title">Chọn loại giao dịch</h2>
              <p class="wizard-step-subtitle">
                Chạm trực tiếp vào loại hoặc kéo thanh trượt bên dưới để tiếp tục
              </p>
            </div>

            <div
              class="wizard-form-card"
              style="
                display: flex;
                flex-direction: column;
                gap: 12px;
              "
            >
              <!-- Card Chi Tiêu -->
              <div
                class="type-choice-card-v2 expense active"
                id="step2CardExpense"
                role="button"
                tabindex="0"
              >
                <div
                  class="icon-3d-badge"
                  style="
                    background: linear-gradient(135deg, #f87171, #ef4444);
                    width: 44px;
                    height: 44px;
                    border-radius: 14px;
                    color: #fff;
                    flex-shrink: 0;
                  "
                >
                  <i
                    data-lucide="trending-down"
                    style="width: 22px; height: 22px"
                  ></i>
                </div>
                <div style="flex: 1; min-width: 0">
                  <div style="display: flex; align-items: center; gap: 8px">
                    <span
                      style="
                        font-size: 0.95rem;
                        font-weight: 800;
                        color: var(--expense);
                      "
                      >CHI TIÊU</span
                    >
                    <span
                      style="
                        font-size: 0.65rem;
                        font-weight: 800;
                        padding: 1px 6px;
                        border-radius: 99px;
                        background: rgba(239, 68, 68, 0.12);
                        color: var(--expense);
                      "
                      >- Tiền chi ra</span
                    >
                  </div>
                  <div
                    style="
                      font-size: 0.74rem;
                      color: var(--text-secondary);
                      margin-top: 2px;
                      white-space: nowrap;
                      overflow: hidden;
                      text-overflow: ellipsis;
                    "
                  >
                    Ăn uống, mua sắm, hóa đơn, sinh hoạt, đi lại...
                  </div>
                </div>
                <div class="type-check-badge">
                  <i
                    data-lucide="arrow-right"
                    style="width: 14px; height: 14px"
                  ></i>
                </div>
              </div>

              <!-- Card Thu Nhập -->
              <div
                class="type-choice-card-v2 income"
                id="step2CardIncome"
                role="button"
                tabindex="0"
              >
                <div
                  class="icon-3d-badge"
                  style="
                    background: linear-gradient(135deg, #34d399, #10b981);
                    width: 44px;
                    height: 44px;
                    border-radius: 14px;
                    color: #fff;
                    flex-shrink: 0;
                  "
                >
                  <i
                    data-lucide="trending-up"
                    style="width: 22px; height: 22px"
                  ></i>
                </div>
                <div style="flex: 1; min-width: 0">
                  <div style="display: flex; align-items: center; gap: 8px">
                    <span
                      style="
                        font-size: 0.95rem;
                        font-weight: 800;
                        color: var(--income);
                      "
                      >THU NHẬP</span
                    >
                    <span
                      style="
                        font-size: 0.65rem;
                        font-weight: 800;
                        padding: 1px 6px;
                        border-radius: 99px;
                        background: rgba(16, 185, 129, 0.12);
                        color: var(--income);
                      "
                      >+ Tiền thu vào</span
                    >
                  </div>
                  <div
                    style="
                      font-size: 0.74rem;
                      color: var(--text-secondary);
                      margin-top: 2px;
                      white-space: nowrap;
                      overflow: hidden;
                      text-overflow: ellipsis;
                    "
                  >
                    Lương công ty, thưởng, freelance, đầu tư, quà tặng...
                  </div>
                </div>
                <div class="type-check-badge">
                  <i
                    data-lucide="arrow-right"
                    style="width: 14px; height: 14px"
                  ></i>
                </div>
              </div>
            </div>
          </div>

          <div class="wizard-sticky-footer">
            <div class="swipe-container compact dual-swipe-container" id="wizardStep2DualSwipe" data-left-tone="neutral" data-right-tone="primary" data-no-sheet-drag="true">
              <div class="dual-swipe-fill-left"></div>
              <div class="dual-swipe-fill-right"></div>
              <div class="dual-swipe-labels">
                <span class="dual-swipe-lbl left"><i data-lucide="arrow-left" style="width:13px;height:13px"></i><span data-dual-text>Camera</span></span>
                <span class="dual-swipe-lbl right"><span data-dual-text>Nhập thông tin</span><i data-lucide="arrow-right" style="width:13px;height:13px"></i></span>
              </div>
              <div class="dual-swipe-status"></div>
              <div class="swipe-thumb dual-swipe-thumb">
                <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- ================================================================
           BƯỚC 3: FORM NHẬP THÔNG TIN CHI TIẾT
           ================================================================ -->
        <div class="wizard-step-view" id="wizardStep3">
          <div class="wizard-form-scroll">
            <div class="wizard-sticky-amount-pill is-collapsed-numpad" id="wizardStickyAmountPill" title="Chạm để mở bàn phím số">
              <span class="wsap-lbl">Số tiền</span>
              <span class="wsap-val" id="wizardStickyAmountVal">0 ₫</span>
              <span class="wsap-tap-hint">Chạm sửa</span>
            </div>

            <!-- Form Field: Số tiền (Chuẩn Input hệ thống + Tùy chọn phím số) -->
            <div class="form-group" style="margin-bottom: 2px">
              <div
                style="
                  display: flex;
                  align-items: center;
                  justify-content: space-between;
                  margin-bottom: 5px;
                "
              >
                <label class="form-label" style="margin-bottom: 0" id="wizardAmountLabel">Số tiền (₫)</label>
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span id="wizardCalcExprHint" class="wizard-calc-expr"></span>
                  <button type="button" class="wizard-numpad-toggle-btn" id="toggleWizardNumpadBtn" title="Ẩn/Hiện bàn phím số">
                    <i data-lucide="calculator" style="width: 11px; height: 11px"></i>
                    <span>Hiện phím</span>
                  </button>
                  <span
                    id="wizardCatTypeBadge"
                    style="
                      font-size: 0.66rem;
                      font-weight: 800;
                      padding: 2px 7px;
                      border-radius: 99px;
                      background: var(--expense-bg);
                      color: var(--expense);
                    "
                    >Chi tiêu</span
                  >
                </div>
              </div>
              <div id="wizardAmountDisplayBox" style="position: relative; display: flex; align-items: center;">
                <input
                  type="text"
                  inputmode="numeric"
                  class="amount-hero-input"
                  id="wizardAmountInput"
                  placeholder="0"
                  style="width: 100%; padding-right: 36px; margin-bottom: 0;"
                />
                <span style="position: absolute; right: 14px; font-size: 1.15rem; font-weight: 800; color: var(--mint); pointer-events: none;">₫</span>
                <span id="wizardAmountDisplay" style="display: none">0</span>
              </div>

              <!-- Compact Quick Amount Chips -->
              <div class="step3-chip-bar quick-chips-strip" id="wizardStep3ChipBar" style="margin-top: 8px">
                <button type="button" class="chip-btn quick-chip-btn wizard-quick-chip" data-add="50000">+50k</button>
                <button type="button" class="chip-btn quick-chip-btn wizard-quick-chip" data-add="100000">+100k</button>
                <button type="button" class="chip-btn quick-chip-btn wizard-quick-chip" data-add="500000">+500k</button>
                <button type="button" class="chip-btn quick-chip-btn wizard-quick-chip" data-add="1000000">+1Tr</button>
                <button type="button" class="chip-btn quick-chip-btn wizard-quick-chip" data-add="5000000">+5Tr</button>
                <button type="button" class="chip-btn quick-chip-btn wizard-quick-chip wizard-quick-chip-danger" id="chipClearAmount">Xóa</button>
              </div>

              <!-- Collapsible Compact Numeric Keypad + Inline Calculator Operators -->
              <div class="step3-numpad collapsed" style="margin-top: 8px; margin-bottom: 0">
                <div class="wizard-calc-row" id="wizardNumpadCalcRow">
                  <button type="button" class="wizard-calc-btn" data-calc="+">+</button>
                  <button type="button" class="wizard-calc-btn" data-calc="-">−</button>
                  <button type="button" class="wizard-calc-btn" data-calc="*">×</button>
                  <button type="button" class="wizard-calc-btn" data-calc="/">÷</button>
                  <button type="button" class="wizard-calc-btn eq" data-calc="=">=</button>
                  <button type="button" class="wizard-calc-btn done" data-calc="done">Xong</button>
                </div>
                <button type="button" class="step3-numpad-btn numpad-btn" data-val="1">1</button>
                <button type="button" class="step3-numpad-btn numpad-btn" data-val="2">2</button>
                <button type="button" class="step3-numpad-btn numpad-btn" data-val="3">3</button>
                <button type="button" class="step3-numpad-btn numpad-btn" data-val="4">4</button>
                <button type="button" class="step3-numpad-btn numpad-btn" data-val="5">5</button>
                <button type="button" class="step3-numpad-btn numpad-btn" data-val="6">6</button>
                <button type="button" class="step3-numpad-btn numpad-btn" data-val="7">7</button>
                <button type="button" class="step3-numpad-btn numpad-btn" data-val="8">8</button>
                <button type="button" class="step3-numpad-btn numpad-btn" data-val="9">9</button>
                <button type="button" class="step3-numpad-btn numpad-btn" data-val="000">000</button>
                <button type="button" class="step3-numpad-btn numpad-btn" data-val="0">0</button>
                <button type="button" class="step3-numpad-btn numpad-btn" data-val="backspace">
                  <i data-lucide="delete" style="width: 18px; height: 18px"></i>
                </button>
              </div>
            </div>

            <!-- Form Field: Danh mục -->
            <div class="form-group" style="margin-bottom: 2px">
              <div
                style="
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  margin-bottom: 6px;
                "
              >
                <label
                  class="form-label"
                  style="margin-bottom: 0"
                  >Danh mục (<span id="wizardCatTypeLabel">Chi tiêu</span>)</label
                >
                <span
                  style="
                    font-size: 0.72rem;
                    font-weight: 700;
                    color: var(--mint);
                    cursor: pointer;
                  "
                  id="wizardAddCatBtn"
                  >+ Thêm mới</span
                >
              </div>
              <div
                id="wizardCategoryGrid"
                style="
                  display: grid;
                  grid-template-columns: repeat(4, minmax(0, 1fr));
                  gap: 6px;
                  padding: 1px;
                  width: 100%;
                  max-width: 100%;
                  box-sizing: border-box;
                "
              ></div>
            </div>

            <!-- Form Fields: Ví, Ngày, Vị trí, Ghi chú & Tùy chọn -->
            <div style="display: flex; flex-direction: column; gap: 10px">
              <!-- 2-column Compact Meta Row (Ví & Ngày) -->
              <div
                style="
                  display: flex;
                  gap: 8px;
                  width: 100%;
                  box-sizing: border-box;
                "
              >
                <div style="flex: 1 1 0; min-width: 0; box-sizing: border-box">
                  <label
                    class="form-label"
                    style="font-size: 0.72rem; margin-bottom: 3px; display: block"
                    >Ví tài khoản</label
                  >
                  <select
                    class="form-input"
                    id="wizardWalletSelect"
                    style="
                      height: 40px;
                      min-height: 40px;
                      line-height: 40px;
                      font-size: 0.76rem;
                      padding: 0 8px;
                      width: 100%;
                      display: block;
                      box-sizing: border-box;
                      text-overflow: ellipsis;
                      white-space: nowrap;
                    "
                  ></select>
                </div>
                <div style="flex: 1 1 0; min-width: 0; box-sizing: border-box">
                  <label
                    class="form-label"
                    style="font-size: 0.72rem; margin-bottom: 3px; display: block"
                    >Ngày giao dịch</label
                  >
                  <input
                    type="date"
                    class="form-input"
                    id="wizardDateInput"
                    style="
                      height: 40px;
                      min-height: 40px;
                      line-height: 40px;
                      font-size: 0.75rem;
                      padding: 0 8px;
                      width: 100%;
                      display: block;
                      box-sizing: border-box;
                      -webkit-appearance: none;
                      appearance: none;
                    "
                  />
                </div>
              </div>

              <!-- Location GPS Detection Row -->
              <div style="width: 100%; box-sizing: border-box">
                <div
                  style="
                    position: relative;
                    display: flex;
                    align-items: center;
                    width: 100%;
                    box-sizing: border-box;
                  "
                >
                  <i
                    data-lucide="map-pin"
                    style="
                      position: absolute;
                      left: 10px;
                      width: 15px;
                      height: 15px;
                      color: var(--mint);
                      pointer-events: none;
                      z-index: 2;
                    "
                  ></i>
                  <input
                    type="text"
                    class="form-input"
                    id="wizardLocationInput"
                    placeholder="Vị trí (Tên đường, Phường)"
                    style="
                      height: 40px;
                      min-height: 40px;
                      padding-left: 32px;
                      padding-right: 70px;
                      font-size: 0.78rem;
                      width: 100%;
                      display: block;
                      box-sizing: border-box;
                      text-overflow: ellipsis;
                      white-space: nowrap;
                    "
                  />
                  <button
                    type="button"
                    id="detectLocationBtn"
                    style="
                      position: absolute;
                      right: 5px;
                      height: 30px;
                      padding: 0 9px;
                      border-radius: var(--radius-full);
                      background: var(--primary-light);
                      color: var(--primary);
                      border: 1px solid var(--border-card);
                      font-size: 0.68rem;
                      font-weight: 800;
                      cursor: pointer;
                      display: flex;
                      align-items: center;
                      gap: 3px;
                      z-index: 3;
                      flex-shrink: 0;
                      white-space: nowrap;
                    "
                  >
                    <i
                      data-lucide="crosshair"
                      style="width: 11px; height: 11px"
                    ></i>
                    GPS
                  </button>
                  <button
                    type="button"
                    id="clearLocationBtn"
                    style="
                      display: none;
                      position: absolute;
                      right: 62px;
                      background: transparent;
                      border: none;
                      cursor: pointer;
                      color: var(--text-secondary);
                      padding: 4px;
                      z-index: 3;
                    "
                    title="Xóa"
                  >
                    <i data-lucide="x" style="width: 12px; height: 12px"></i>
                  </button>
                </div>
                <div
                  id="locationStatusText"
                  style="
                    font-size: 0.67rem;
                    color: var(--text-secondary);
                    margin-top: 3px;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    max-width: 100%;
                  "
                >
                  <span>Nhấn "GPS" để nhận diện tên đường & phường</span>
                </div>
              </div>

              <!-- Note Input with Voice Input & Quick Note Presets -->
              <div style="width: 100%; box-sizing: border-box">
                <div style="position: relative; display: flex; align-items: center; width: 100%">
                  <input
                    type="text"
                    class="form-input"
                    id="wizardNoteInput"
                    placeholder="Ghi chú (Ví dụ: Ăn trưa, Cho Nam mượn...)"
                    style="
                      height: 40px;
                      min-height: 40px;
                      font-size: 0.78rem;
                      padding: 0 42px 0 12px;
                      width: 100%;
                      box-sizing: border-box;
                    "
                  />
                  <button
                    type="button"
                    id="wizardVoiceNoteBtn"
                    class="wizard-voice-btn"
                    onclick="startVoiceInputForTarget('wizardNoteInput', { mode: 'wizard', buttonId: 'wizardVoiceNoteBtn' })"
                    title="Nhập ghi chú & số tiền bằng giọng nói"
                  >
                    <i data-lucide="mic" style="width: 15px; height: 15px"></i>
                  </button>
                </div>
                <div
                  class="quick-note-chips-bar"
                  id="wizardQuickNoteChips"
                  style="
                    display: flex;
                    gap: 5px;
                    overflow-x: auto;
                    padding: 6px 0 2px;
                    scrollbar-width: none;
                    width: 100%;
                    box-sizing: border-box;
                    -webkit-overflow-scrolling: touch;
                  "
                >
                  <button type="button" class="quick-note-chip" onclick="setWizardQuickNote('Ăn trưa')">Ăn trưa</button>
                  <button type="button" class="quick-note-chip" onclick="setWizardQuickNote('Cà phê')">Cà phê</button>
                  <button type="button" class="quick-note-chip" onclick="setWizardQuickNote('Ăn tối')">Ăn tối</button>
                  <button type="button" class="quick-note-chip" onclick="setWizardQuickNote('Đổ xăng')">Đổ xăng</button>
                  <button type="button" class="quick-note-chip" onclick="setWizardQuickNote('Đi chợ')">Đi chợ</button>
                  <button type="button" class="quick-note-chip" onclick="setWizardQuickNote('Siêu thị')">Siêu thị</button>
                  <button type="button" class="quick-note-chip" onclick="setWizardQuickNote('Grab/Be')">Grab/Be</button>
                  <button type="button" class="quick-note-chip" onclick="setWizardQuickNote('Mua sắm')">Mua sắm</button>
                  <button type="button" class="quick-note-chip" onclick="setWizardQuickNote('Tiền nhà')">Tiền nhà</button>
                </div>
              </div>

              <!-- Work Finance Toggle + Mini Receipt Row -->
              <div
                style="
                  display: flex;
                  gap: 8px;
                  width: 100%;
                  box-sizing: border-box;
                "
              >
                <!-- Work Toggle -->
                <div
                  style="
                    flex: 1;
                    min-width: 0;
                    background: var(--work-bg);
                    border-radius: var(--radius-sm);
                    padding: 6px 10px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    box-sizing: border-box;
                  "
                >
                  <div
                    style="
                      display: flex;
                      align-items: center;
                      gap: 6px;
                      min-width: 0;
                      overflow: hidden;
                    "
                  >
                    <i
                      data-lucide="briefcase"
                      style="
                        width: 14px;
                        height: 14px;
                        color: var(--work);
                        flex-shrink: 0;
                      "
                    ></i>
                    <span
                      style="
                        font-size: 0.74rem;
                        font-weight: 700;
                        color: var(--work);
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                      "
                      >Công việc</span
                    >
                  </div>
                  <label
                    class="switch"
                    style="
                      transform: scale(0.85);
                      transform-origin: right center;
                      flex-shrink: 0;
                    "
                  >
                    <input type="checkbox" id="wizardIsWorkToggle" />
                    <span class="slider"></span>
                  </label>
                </div>

                <!-- Mini Receipt Indicator -->
                <div
                  id="step3ReceiptMiniRow"
                  class="surface-inset-box wizard-receipt-mini"
                  style="
                    flex: 1;
                    min-width: 0;
                    padding: 6px 10px;
                    border-style: dashed;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    box-sizing: border-box;
                  "
                >
                  <div
                    style="
                      display: flex;
                      align-items: center;
                      gap: 5px;
                      min-width: 0;
                      overflow: hidden;
                    "
                  >
                    <i
                      data-lucide="paperclip"
                      style="
                        width: 13px;
                        height: 13px;
                        color: var(--mint);
                        flex-shrink: 0;
                      "
                    ></i>
                    <span
                      id="step3ReceiptStatusText"
                      style="
                        font-size: 0.72rem;
                        font-weight: 600;
                        color: var(--text-secondary);
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                      "
                      >Chưa có ảnh</span
                    >
                  </div>
                  <button
                    type="button"
                    id="step3EditReceiptBtn"
                    style="
                      background: none;
                      border: none;
                      font-size: 0.72rem;
                      font-weight: 800;
                      color: var(--primary);
                      cursor: pointer;
                      text-decoration: underline;
                      flex-shrink: 0;
                      white-space: nowrap;
                    "
                  >
                    Đổi
                  </button>
                </div>
              </div>

              <!-- Quick Preset Saver Toggle (Thêm vào Ghi nhanh) -->
              <div
                class="surface-inset-box wizard-quick-preset-box"
                id="wizardQuickPresetBox"
                style="
                  padding: 8px 10px;
                  display: flex;
                  flex-direction: column;
                  gap: 5px;
                  border-color: color-mix(in srgb, var(--primary) 26%, transparent);
                "
              >
                <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px">
                  <div style="display: flex; align-items: center; gap: 7px; min-width: 0">
                    <i data-lucide="zap" style="width: 14px; height: 14px; color: var(--primary); flex-shrink: 0"></i>
                    <div style="min-width: 0">
                      <div style="font-size: 0.74rem; font-weight: 800; color: var(--text-primary)">Thêm vào Ghi nhanh</div>
                      <div style="font-size: 0.62rem; color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Tạo nút bấm 1 chạm trên Trang chủ</div>
                    </div>
                  </div>
                  <label class="switch" style="transform: scale(0.85); transform-origin: right center; flex-shrink: 0">
                    <input type="checkbox" id="wizardSaveQuickPresetToggle" />
                    <span class="slider"></span>
                  </label>
                </div>
                <div id="wizardQuickPresetPreviewRow" style="display: none; font-size: 0.67rem; font-weight: 700; color: var(--primary); padding-top: 2px">
                  Mẫu tạo mới: <span id="wizardQuickPresetPreviewText">⚡ 0 ₫</span>
                </div>
              </div>

              <!-- IOU / Cho mượn Tracker Toggle & Borrower Field -->
              <div
                class="surface-inset-box"
                style="
                  padding: 7px 10px;
                  display: flex;
                  flex-direction: column;
                  gap: 6px;
                  border-color: rgba(245, 158, 11, 0.28);
                  background: rgba(245, 158, 11, 0.08);
                "
              >
                <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px">
                  <div style="display: flex; align-items: center; gap: 6px; min-width: 0">
                    <i data-lucide="hand-coins" style="width: 14px; height: 14px; color: #d97706; flex-shrink: 0"></i>
                    <span style="font-size: 0.74rem; font-weight: 700; color: #b45309">Đánh dấu khoản Cho mượn / Ứng hộ</span>
                  </div>
                  <label class="switch" style="transform: scale(0.85); transform-origin: right center; flex-shrink: 0">
                    <input type="checkbox" id="wizardIsDebtToggle" />
                    <span class="slider"></span>
                  </label>
                </div>
                <div id="wizardBorrowerRow" style="display: none">
                  <input
                    type="text"
                    class="form-input"
                    id="wizardBorrowerInput"
                    placeholder="Tên người mượn (VD: Minh, Lan, A.Tuấn...)"
                    style="height: 36px; min-height: 36px; font-size: 0.76rem; padding: 0 10px; width: 100%"
                  />
                </div>
                <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 4px; border-top: 1px dashed rgba(245, 158, 11, 0.25)">
                  <div style="display: flex; align-items: center; gap: 6px; min-width: 0">
                    <i data-lucide="users" style="width: 14px; height: 14px; color: var(--primary); flex-shrink: 0"></i>
                    <span style="font-size: 0.73rem; font-weight: 700; color: var(--text-primary)">Chia bill nhóm (Tự tạo Cho mượn)</span>
                  </div>
                  <label class="switch" style="transform: scale(0.85); transform-origin: right center; flex-shrink: 0">
                    <input type="checkbox" id="wizardSplitToggle" />
                    <span class="slider"></span>
                  </label>
                </div>
                <div id="wizardSplitPanel" style="display: none; flex-direction: column; gap: 6px">
                  <div style="display: flex; gap: 6px; align-items: center">
                    <input
                      type="number"
                      min="2"
                      max="20"
                      value="2"
                      class="form-input"
                      id="wizardSplitCountInput"
                      placeholder="Số người"
                      style="width: 72px; height: 34px; min-height: 34px; font-size: 0.76rem; padding: 0 8px; text-align: center"
                    />
                    <input
                      type="text"
                      class="form-input"
                      id="wizardSplitNamesInput"
                      placeholder="Tên bạn bè (VD: Nam, Minh)"
                      style="flex: 1; height: 34px; min-height: 34px; font-size: 0.74rem; padding: 0 10px"
                    />
                  </div>
                  <div id="wizardSplitPreviewText" style="font-size: 0.67rem; font-weight: 700; color: var(--primary)"></div>
                </div>
              </div>
            </div>
          </div>

          <div class="wizard-sticky-footer">
            <div class="swipe-container compact dual-swipe-container" id="wizardStep3DualSwipe" data-left-tone="neutral" data-right-tone="primary" data-no-sheet-drag="true">
              <div class="dual-swipe-fill-left"></div>
              <div class="dual-swipe-fill-right"></div>
              <div class="dual-swipe-labels">
                <span class="dual-swipe-lbl left"><i data-lucide="arrow-left" style="width:13px;height:13px"></i><span data-dual-text>Chọn lại loại</span></span>
                <span class="dual-swipe-lbl right"><span data-dual-text>Xem lại phiếu</span><i data-lucide="arrow-right" style="width:13px;height:13px"></i></span>
              </div>
              <div class="dual-swipe-status"></div>
              <div class="swipe-thumb dual-swipe-thumb">
                <i data-lucide="chevrons-left-right" style="width: 18px; height: 18px"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- ================================================================
           BƯỚC 4: XEM LẠI & TRƯỢT TỪ TRÁI SANG PHẢI ĐỂ XÁC NHẬN LƯU
           ================================================================ -->
        <div class="wizard-step-view" id="wizardStep4">
          <div class="wizard-form-scroll">
            <div class="wizard-step-header" style="margin-bottom: 4px">
              <h2 class="wizard-step-title">Xem lại giao dịch</h2>
              <p class="wizard-step-subtitle">
                Kiểm tra thông tin rồi kéo thanh trượt từ trái sang phải để lưu
              </p>
            </div>

            <!-- Digital Receipt Ticket Card -->
            <div class="receipt-ticket-card" style="margin-bottom: 0">
              <!-- Top Amount & Category -->
              <div style="text-align: center; padding-bottom: 8px">
                <div
                  id="reviewCategoryIconBox"
                  style="
                    width: 46px;
                    height: 46px;
                    border-radius: 14px;
                    margin: 0 auto 6px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: var(--primary-light);
                    color: var(--primary);
                  "
                >
                  <i data-lucide="tag" style="width: 22px; height: 22px"></i>
                </div>
                <div
                  id="reviewAmountText"
                  style="
                    font-size: 1.9rem;
                    font-weight: 800;
                    color: var(--text-primary);
                    letter-spacing: -0.02em;
                  "
                >
                  0 ₫
                </div>
                <div
                  style="
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                    margin-top: 3px;
                  "
                >
                  <span
                    id="reviewTypeText"
                    style="
                      font-size: 0.7rem;
                      font-weight: 800;
                      padding: 2px 7px;
                      border-radius: var(--radius-full);
                      background: var(--bg-card-subtle);
                    "
                    >Chi tiêu</span
                  >
                  <span
                    id="reviewCategoryName"
                    style="
                      font-size: 0.85rem;
                      font-weight: 700;
                      color: var(--text-primary);
                    "
                    >Khác</span
                  >
                </div>
              </div>

              <!-- Perforated Divider Line -->
              <div class="receipt-ticket-divider"></div>

              <!-- Metadata Rows -->
              <div style="display: flex; flex-direction: column; gap: 4px">
                <div class="receipt-ticket-row">
                  <span style="color: var(--text-secondary)">Ví thanh toán</span>
                  <span
                    id="reviewWalletText"
                    style="font-weight: 700; color: var(--text-primary)"
                    >Tiền mặt</span
                  >
                </div>
                <div class="receipt-ticket-row">
                  <span style="color: var(--text-secondary)">Ngày giao dịch</span>
                  <span
                    id="reviewDateText"
                    style="font-weight: 700; color: var(--text-primary)"
                    >Hôm nay</span
                  >
                </div>
                <div class="receipt-ticket-row">
                  <span style="color: var(--text-secondary)"
                    >Thuộc công việc</span
                  >
                  <span
                    id="reviewWorkText"
                    style="font-weight: 700; color: var(--text-primary)"
                    >Không</span
                  >
                </div>
                <div class="receipt-ticket-row" id="reviewDebtRow" style="display: none">
                  <span style="color: var(--text-secondary)">Khoản cho mượn</span>
                  <span
                    id="reviewDebtText"
                    style="font-weight: 700; color: #d97706"
                    >Đang cho mượn</span
                  >
                </div>
                <div class="receipt-ticket-row" id="reviewQuickPresetRow" style="display: none">
                  <span style="color: var(--text-secondary)">Ghi nhanh</span>
                  <span
                    id="reviewQuickPresetText"
                    style="font-weight: 700; color: var(--primary)"
                    >Thêm nút 1 chạm</span
                  >
                </div>
                <div
                  class="receipt-ticket-row"
                  id="reviewLocationRow"
                  style="align-items: flex-start"
                >
                  <span style="color: var(--text-secondary); flex-shrink: 0"
                    >Vị trí GPS</span
                  >
                  <span
                    id="reviewLocationText"
                    style="
                      font-weight: 700;
                      color: var(--mint);
                      text-align: right;
                      max-width: 65%;
                    "
                    >Chưa có vị trí</span
                  >
                </div>
                <div class="receipt-ticket-row" style="align-items: flex-start">
                  <span style="color: var(--text-secondary); flex-shrink: 0"
                    >Ghi chú</span
                  >
                  <span
                    id="reviewNoteText"
                    style="
                      font-weight: 700;
                      color: var(--text-primary);
                      text-align: right;
                      max-width: 65%;
                    "
                    >Không có ghi chú</span
                  >
                </div>
                <div
                  class="receipt-ticket-row"
                  id="reviewReceiptRow"
                  style="display: none; align-items: center"
                >
                  <span style="color: var(--text-secondary)">Ảnh hóa đơn</span>
                  <img
                    id="reviewReceiptImg"
                    src=""
                    style="
                      width: 36px;
                      height: 36px;
                      object-fit: cover;
                      border-radius: 6px;
                      border: 1px solid var(--border-card);
                    "
                    alt="Hóa đơn"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Pinned Swipe Left-to-Right Confirm Bar -->
          <div class="wizard-sticky-footer">
            <div class="swipe-container" id="swipeToSave" data-no-sheet-drag="true">
              <div class="swipe-track-fill" id="swipeTrackFill"></div>
              <div class="swipe-text" id="swipeText">Trượt sang phải để xác nhận lưu</div>
              <div class="swipe-thumb" id="swipeThumb">
                <i
                  data-lucide="arrow-right"
                  id="swipeThumbIcon"
                  style="width: 20px; height: 20px"
                ></i>
              </div>
            </div>

            <div style="text-align: center; margin-top: 8px">
              <button
                type="button"
                id="step4BackBtn"
                style="
                  background: none;
                  border: none;
                  font-size: 0.78rem;
                  font-weight: 700;
                  color: var(--text-secondary);
                  cursor: pointer;
                  display: inline-flex;
                  align-items: center;
                  gap: 4px;
                "
              >
                <i
                  data-lucide="arrow-left"
                  style="width: 13px; height: 13px"
                ></i>
                Quay lại chỉnh sửa thông tin
              </button>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>

`;
