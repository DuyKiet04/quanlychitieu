/* ==========================================================================
   FINMASTER SPA VIEW: 3-STEP TRANSACTION COMPOSER WIZARD
   UI Layer cleanly separated from logic modules
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["wizard"] = () => `    <!-- ======================================================================
       FULL-SCREEN 4-STEP TRANSACTION WIZARD OVERLAY
       ====================================================================== -->
    <div class="wizard-overlay" id="txWizardOverlay">
      <!-- Standard Header with Progress Dots (Hidden on Step 1, visible on Step 2, 3, 4) -->
      <div
        class="wizard-header"
        id="standardWizardHeader"
        style="display: none"
      >
        <button class="btn-icon-subtle" id="wizardNavBackBtn" title="Quay lại">
          <i
            data-lucide="arrow-left"
            id="wizardNavBackIcon"
            style="width: 20px; height: 20px"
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
            >BƯỚC 2 / 4 · PHÂN LOẠI</span
          >
          <div class="wizard-progress-bar">
            <div class="wizard-step-dot active" id="dotStep1"></div>
            <div class="wizard-step-dot" id="dotStep2"></div>
            <div class="wizard-step-dot" id="dotStep3"></div>
            <div class="wizard-step-dot" id="dotStep4"></div>
          </div>
        </div>

        <button class="btn-icon-subtle" id="wizardCloseBtn" title="Đóng">
          <i data-lucide="x" style="width: 20px; height: 20px"></i>
        </button>
      </div>

      <!-- Wizard Body -->
      <div class="wizard-body step1-body" id="wizardMainBody">
        <!-- ================================================================
           BƯỚC 1: QUÉT / CHỤP ẢNH HÓA ĐƠN (TOÀN MÀN HÌNH - IMMERSIVE SCANNER)
           ================================================================ -->
        <div
          class="wizard-step-view active step1-fullscreen-container"
          id="wizardStep1"
        >
          <!-- Live Camera Viewport Section -->
          <div
            id="cameraLiveSection"
            style="
              position: absolute;
              inset: 0;
              width: 100%;
              height: 100%;
              display: flex;
              flex-direction: column;
            "
          >
            <!-- Edge-to-edge camera feed -->
            <video
              id="cameraVideo"
              class="camera-fullscreen-video"
              autoplay
              playsinline
              muted
            ></video>

            <!-- Floating Top Bar -->
            <div class="camera-floating-header">
              <button
                type="button"
                class="camera-glass-circle-btn"
                id="cameraFlipBtn"
                title="Đổi camera trước/sau"
              >
                <i
                  data-lucide="refresh-cw"
                  style="width: 17px; height: 17px"
                ></i>
              </button>
              <div class="camera-glass-pill">
                <span class="camera-pulse-dot"></span>
                <span id="cameraStatusText">QUÉT HÓA ĐƠN</span>
              </div>
              <button
                type="button"
                class="camera-glass-circle-btn"
                id="cameraCloseBtn"
                title="Đóng"
              >
                <i data-lucide="x" style="width: 18px; height: 18px"></i>
              </button>
            </div>

            <!-- Document Target Viewfinder with Dark Vignette Mask -->
            <div class="camera-viewfinder-scrim">
              <div class="camera-doc-frame" id="cameraDocFrame">
                <span class="camera-frame-corner corner-tl"></span>
                <span class="camera-frame-corner corner-tr"></span>
                <span class="camera-frame-corner corner-bl"></span>
                <span class="camera-frame-corner corner-br"></span>
                <div class="camera-scan-laser" id="cameraScanLaser"></div>
              </div>
              <div class="camera-doc-hint">
                <i
                  data-lucide="scan"
                  style="width: 13px; height: 13px; color: #2da87b"
                ></i>
                <span>Căn chỉnh hóa đơn / biên lai vào khung</span>
              </div>
            </div>

            <!-- Fallback when camera permission is denied -->
            <div class="camera-fallback-box" id="cameraFallbackBox">
              <div
                class="icon-3d-badge badge-budget"
                style="
                  width: 58px;
                  height: 58px;
                  border-radius: 18px;
                  margin-bottom: 12px;
                  background: rgba(255, 255, 255, 0.1);
                  color: #7fe0b8;
                "
              >
                <i
                  data-lucide="camera-off"
                  style="width: 28px; height: 28px"
                ></i>
              </div>
              <div
                style="
                  font-size: 0.95rem;
                  font-weight: 800;
                  color: #ffffff;
                  margin-bottom: 6px;
                "
              >
                Cần quyền Camera
              </div>
              <p
                id="cameraFallbackMsg"
                style="
                  font-size: 0.78rem;
                  color: rgba(255, 255, 255, 0.7);
                  max-width: 290px;
                  line-height: 1.4;
                  margin-bottom: 16px;
                "
              >
                Vui lòng cấp quyền mở camera cho trình duyệt để quét hóa đơn,
                hoặc tải ảnh từ máy.
              </p>
              <div
                style="
                  display: flex;
                  gap: 8px;
                  flex-direction: column;
                  align-items: center;
                  width: 100%;
                  max-width: 260px;
                "
              >
                <button
                  type="button"
                  id="fallbackCaptureBtn"
                  style="
                    width: 100%;
                    padding: 11px 16px;
                    border-radius: 99px;
                    background: #2da87b;
                    color: #ffffff;
                    font-size: 0.8rem;
                    font-weight: 800;
                    border: none;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                    box-shadow: 0 4px 14px rgba(45, 168, 123, 0.4);
                  "
                >
                  <i data-lucide="camera" style="width: 16px; height: 16px"></i>
                  Chụp ảnh trực tiếp
                </button>
                <button
                  type="button"
                  id="retryCameraBtn"
                  style="
                    width: 100%;
                    padding: 9px 12px;
                    border-radius: 99px;
                    background: rgba(255, 255, 255, 0.14);
                    color: #ffffff;
                    font-size: 0.74rem;
                    font-weight: 700;
                    border: 1px solid rgba(255, 255, 255, 0.22);
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 4px;
                  "
                >
                  <i
                    data-lucide="refresh-cw"
                    style="width: 13px; height: 13px"
                  ></i>
                  Thử lại camera
                </button>
                <button
                  type="button"
                  id="switchLocalhostBtn"
                  style="
                    width: 100%;
                    padding: 7px 12px;
                    border-radius: 99px;
                    background: rgba(56, 189, 248, 0.12);
                    color: #38bdf8;
                    font-size: 0.72rem;
                    font-weight: 700;
                    border: 1px solid rgba(56, 189, 248, 0.25);
                    cursor: pointer;
                    display: none;
                    align-items: center;
                    justify-content: center;
                    gap: 4px;
                  "
                >
                  <i
                    data-lucide="external-link"
                    style="width: 12px; height: 12px"
                  ></i>
                  Mở qua localhost để hỏi lại quyền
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

            <!-- Floating Bottom Bar -->
            <div class="camera-floating-bottombar">
              <button
                type="button"
                id="step1GalleryBtn"
                class="camera-glass-text-btn"
                title="Chọn từ thư viện ảnh"
              >
                <i
                  data-lucide="image"
                  style="width: 16px; height: 16px; color: #7fe0b8"
                ></i>
                <span>Thư viện</span>
              </button>

              <button
                type="button"
                id="cameraShutterBtn"
                class="camera-shutter-btn-full"
                title="Chụp ảnh"
              >
                <span class="camera-shutter-inner-full">
                  <i data-lucide="camera" style="width: 26px; height: 26px"></i>
                </span>
              </button>

              <button
                type="button"
                id="step1SkipBtn"
                class="camera-glass-text-btn"
                title="Bỏ qua không cần ảnh"
              >
                <span>Bỏ qua</span>
                <i
                  data-lucide="chevron-right"
                  style="width: 16px; height: 16px"
                ></i>
              </button>
            </div>
          </div>

          <!-- Fullscreen Receipt Photo Preview Section -->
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

            <!-- Top Bar for Preview -->
            <div class="camera-floating-header">
              <div class="camera-glass-pill">
                <i
                  data-lucide="file-check"
                  style="width: 14px; height: 14px; color: #10b981"
                ></i>
                <span id="receiptSizeBadge">33 KB · Đã tối ưu</span>
              </div>
              <button
                type="button"
                class="camera-glass-circle-btn"
                id="previewCloseBtn"
                title="Đóng"
              >
                <i data-lucide="x" style="width: 18px; height: 18px"></i>
              </button>
            </div>

            <!-- Bottom Floating Glass Control Card -->
            <div class="receipt-preview-card-bottom">
              <div class="receipt-preview-actions-row">
                <button
                  type="button"
                  id="retakeReceiptBtn"
                  class="receipt-preview-mini-btn"
                >
                  <i data-lucide="camera" style="width: 14px; height: 14px"></i>
                  Chụp lại
                </button>
                <button
                  type="button"
                  id="changeReceiptBtn"
                  class="receipt-preview-mini-btn"
                >
                  <i data-lucide="image" style="width: 14px; height: 14px"></i>
                  Đổi ảnh
                </button>
                <button
                  type="button"
                  id="removeReceiptBtn"
                  class="receipt-preview-mini-btn btn-delete"
                >
                  <i
                    data-lucide="trash-2"
                    style="width: 14px; height: 14px"
                  ></i>
                  Xóa ảnh
                </button>
              </div>
              <button
                type="button"
                id="step1NextBtn"
                class="btn-wizard-next"
                style="width: 100%; height: 44px"
              >
                Tiếp tục bước 2: Phân loại
                <i
                  data-lucide="arrow-right"
                  style="width: 15px; height: 15px"
                ></i>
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
           BƯỚC 2: PHÂN LOẠI GIAO DỊCH (GỌN GÀNG, TINH TẾ)
           ================================================================ -->
        <div class="wizard-step-view" id="wizardStep2">
          <div class="wizard-step-header">
            <h2 class="wizard-step-title">Phân loại giao dịch</h2>
            <p class="wizard-step-subtitle">
              Chạm vào phân loại bên dưới để tự động chuyển sang Bước 3
            </p>
          </div>

          <div
            style="
              display: flex;
              flex-direction: column;
              gap: 12px;
              margin-bottom: 20px;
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

          <div style="margin-top: auto; padding-top: 14px">
            <button
              type="button"
              id="step2BackBtn"
              class="btn-wizard-back"
              style="
                width: 100%;
                justify-content: center;
                height: 44px;
                font-weight: 600;
              "
            >
              <i data-lucide="arrow-left" style="width: 15px; height: 15px"></i>
              Quay lại Bước 1 (Hóa đơn)
            </button>
          </div>
        </div>

        <!-- ================================================================
           BƯỚC 3: NHẬP THÔNG TIN CHI TIẾT (GỌN GÀNG, KHOA HỌC)
           ================================================================ -->
        <div class="wizard-step-view" id="wizardStep3">
          <!-- Inline Chi/Thu Switcher + Receipt Scanner Trigger -->
          <div class="wizard-composer-top-bar">
            <div class="segmented-control has-glider">
              <button type="button" class="segment-btn expense active" id="wizardTypeExpensePill">
                <i data-lucide="arrow-up-right" style="width: 14px; height: 14px"></i>
                Chi tiêu
              </button>
              <button type="button" class="segment-btn income" id="wizardTypeIncomePill">
                <i data-lucide="arrow-down-left" style="width: 14px; height: 14px"></i>
                Thu nhập
              </button>
            </div>
            <button type="button" class="wizard-cam-pill" id="wizardStep3CamBtn" title="Quét hoặc chọn ảnh hóa đơn">
              <i data-lucide="camera" style="width: 14px; height: 14px"></i>
              <span>Ảnh</span>
            </button>
          </div>

          <!-- Hero Amount Display Card -->
          <div class="step3-amount-box">
            <div
              style="
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 2px;
              "
            >
              <span
                style="
                  font-size: 0.68rem;
                  font-weight: 800;
                  text-transform: uppercase;
                  color: var(--text-secondary);
                "
                id="wizardAmountLabel"
                >Số tiền</span
              >
              <div style="display: flex; align-items: center; gap: 6px;">
                <button type="button" class="wizard-numpad-toggle-btn" id="toggleWizardNumpadBtn" title="Ẩn/Hiện bàn phím số">
                  <i data-lucide="calculator" style="width: 11px; height: 11px"></i>
                  <span>Phím số</span>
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
            <div class="step3-amount-val" id="wizardAmountDisplayBox">
              <span id="wizardAmountDisplay">0</span>
              <span
                style="font-size: 1.3rem; font-weight: 700; color: var(--mint)"
                >₫</span
              >
            </div>

            <!-- Compact Quick Amount Chips -->
            <div class="step3-chip-bar">
              <button class="chip-btn wizard-quick-chip" data-add="50000">
                +50k
              </button>
              <button class="chip-btn wizard-quick-chip" data-add="100000">
                +100k
              </button>
              <button class="chip-btn wizard-quick-chip" data-add="500000">
                +500k
              </button>
              <button class="chip-btn wizard-quick-chip" data-add="1000000">
                +1Tr
              </button>
              <button class="chip-btn wizard-quick-chip" data-add="5000000">
                +5Tr
              </button>
              <button
                class="chip-btn wizard-quick-chip wizard-quick-chip-danger"
                id="chipClearAmount"
              >
                Xóa
              </button>
            </div>
          </div>

          <!-- Compact Numeric Keypad -->
          <div class="step3-numpad">
            <button class="step3-numpad-btn numpad-btn" data-val="1">1</button>
            <button class="step3-numpad-btn numpad-btn" data-val="2">2</button>
            <button class="step3-numpad-btn numpad-btn" data-val="3">3</button>
            <button class="step3-numpad-btn numpad-btn" data-val="4">4</button>
            <button class="step3-numpad-btn numpad-btn" data-val="5">5</button>
            <button class="step3-numpad-btn numpad-btn" data-val="6">6</button>
            <button class="step3-numpad-btn numpad-btn" data-val="7">7</button>
            <button class="step3-numpad-btn numpad-btn" data-val="8">8</button>
            <button class="step3-numpad-btn numpad-btn" data-val="9">9</button>
            <button class="step3-numpad-btn numpad-btn" data-val="000">
              000
            </button>
            <button class="step3-numpad-btn numpad-btn" data-val="0">0</button>
            <button class="step3-numpad-btn numpad-btn" data-val="backspace">
              <i data-lucide="delete" style="width: 18px; height: 18px"></i>
            </button>
          </div>

          <!-- Category Grid -->
          <div
            style="
              margin-bottom: 10px;
              width: 100%;
              max-width: 100%;
              box-sizing: border-box;
            "
          >
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 5px;
              "
            >
              <label
                class="form-label"
                style="margin-bottom: 0; font-size: 0.76rem"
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

          <!-- 2-column Compact Meta Row (Ví & Ngày) -->
          <div
            style="
              display: flex;
              gap: 8px;
              width: 100%;
              box-sizing: border-box;
              margin-bottom: 10px;
              clear: both;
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
          <div
            style="
              margin-bottom: 10px;
              width: 100%;
              box-sizing: border-box;
              clear: both;
            "
          >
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

          <!-- Note Input with Quick Note Presets -->
          <div
            class="form-group"
            style="
              margin-bottom: 6px;
              width: 100%;
              box-sizing: border-box;
              clear: both;
            "
          >
            <input
              type="text"
              class="form-input"
              id="wizardNoteInput"
              placeholder="Ghi chú (Ví dụ: Ăn trưa, Đi siêu thị...)"
              style="
                height: 40px;
                min-height: 40px;
                font-size: 0.78rem;
                padding: 0 12px;
                width: 100%;
                box-sizing: border-box;
              "
            />
          </div>

          <!-- Quick Note Preset Chips -->
          <div
            class="quick-note-chips-bar"
            id="wizardQuickNoteChips"
            style="
              display: flex;
              gap: 5px;
              overflow-x: auto;
              padding: 2px 0 6px;
              margin-bottom: 8px;
              scrollbar-width: none;
              width: 100%;
              box-sizing: border-box;
              -webkit-overflow-scrolling: touch;
              clear: both;
            "
          >
            <button
              type="button"
              class="quick-note-chip"
              onclick="setWizardQuickNote('Ăn trưa')"
            >
              Ăn trưa
            </button>
            <button
              type="button"
              class="quick-note-chip"
              onclick="setWizardQuickNote('Cà phê')"
            >
              Cà phê
            </button>
            <button
              type="button"
              class="quick-note-chip"
              onclick="setWizardQuickNote('Ăn tối')"
            >
              Ăn tối
            </button>
            <button
              type="button"
              class="quick-note-chip"
              onclick="setWizardQuickNote('Đổ xăng')"
            >
              Đổ xăng
            </button>
            <button
              type="button"
              class="quick-note-chip"
              onclick="setWizardQuickNote('Đi chợ')"
            >
              Đi chợ
            </button>
            <button
              type="button"
              class="quick-note-chip"
              onclick="setWizardQuickNote('Siêu thị')"
            >
              Siêu thị
            </button>
            <button
              type="button"
              class="quick-note-chip"
              onclick="setWizardQuickNote('Grab/Be')"
            >
              Grab/Be
            </button>
            <button
              type="button"
              class="quick-note-chip"
              onclick="setWizardQuickNote('Mua sắm')"
            >
              Mua sắm
            </button>
            <button
              type="button"
              class="quick-note-chip"
              onclick="setWizardQuickNote('Tiền nhà')"
            >
              Tiền nhà
            </button>
          </div>

          <!-- Work Finance Toggle + Mini Receipt Row -->
          <div
            style="
              display: flex;
              gap: 8px;
              margin-bottom: 14px;
              width: 100%;
              box-sizing: border-box;
              clear: both;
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

          <div
            class="wizard-btn-row"
            style="
              margin-top: 12px;
              margin-bottom: 24px;
              padding-top: 6px;
              gap: 8px;
              clear: both;
            "
          >
            <button
              type="button"
              id="step3BackBtn"
              class="btn-wizard-back"
              style="height: 44px; padding: 0 12px; font-size: 0.78rem"
              title="Quay lại chọn Chi / Thu"
            >
              <i data-lucide="arrow-left" style="width: 15px; height: 15px"></i>
            </button>
            <button
              type="button"
              id="step3NextBtn"
              class="btn-cta-secondary"
              style="height: 44px; flex: 1; font-size: 0.78rem"
            >
              <i data-lucide="receipt" style="width: 14px; height: 14px"></i>
              <span>Xem phiếu</span>
            </button>
            <button
              type="button"
              id="step3QuickSaveBtn"
              class="btn-wizard-next"
              style="height: 44px; flex: 1.35; font-size: 0.84rem"
            >
              <i data-lucide="check-circle" style="width: 15px; height: 15px"></i>
              <span>Lưu ngay</span>
            </button>
          </div>
        </div>

        <!-- ================================================================
           BƯỚC 4: XÁC NHẬN & KÉO ĐỂ LƯU (DIGITAL FINTECH TICKET)
           ================================================================ -->
        <div class="wizard-step-view" id="wizardStep4">
          <div class="wizard-step-header">
            <h2 class="wizard-step-title">Xác nhận giao dịch</h2>
            <p class="wizard-step-subtitle">
              Kiểm tra thông tin trước khi hoàn tất lưu
            </p>
          </div>

          <!-- Digital Receipt Ticket Card -->
          <div class="receipt-ticket-card">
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

          <!-- Fixed Swipe to Apply Container -->
          <div style="margin-top: auto; padding-top: 10px">
            <div class="swipe-container" id="swipeToSave">
              <div class="swipe-track-fill" id="swipeTrackFill"></div>
              <div class="swipe-text" id="swipeText">Kéo để lưu giao dịch</div>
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

`;
