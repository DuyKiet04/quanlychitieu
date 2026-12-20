/* ==========================================================================
   FINMASTER SPA VIEW: SETTINGS, THEMES, SECURITY & BACKUP SCREEN
   UI Layer cleanly separated from logic modules
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["settings"] = () => `        <!-- ======================================================================
           TAB 4: PROFILE & CÀI ĐẶT (NATIVE PROFILE & SETTINGS UI)
           ====================================================================== -->
        <section class="screen-view" id="screen-settings">
          <!-- Profile Hero Card (Click to Edit Profile & Avatar) -->
          <div
            class="profile-hero-card"
            id="settingsProfileHeroCard"
            onclick="openUserProfileModal()"
            title="Chạm để chỉnh sửa hồ sơ & ảnh đại diện"
          >
            <div style="display: flex; align-items: center; gap: 14px">
              <div class="profile-avatar-wrapper">
                <div class="profile-avatar-img" id="settingsProfileAvatar">
                  FM
                </div>
                <div class="profile-avatar-badge" title="Đổi ảnh đại diện">
                  <i data-lucide="camera" style="width: 11px; height: 11px"></i>
                </div>
              </div>
              <div>
                <div style="display: flex; align-items: center; gap: 8px">
                  <h2
                    style="
                      font-size: 1.1rem;
                      font-weight: 800;
                      margin: 0;
                      color: #fff;
                    "
                    id="settingsProfileName"
                  >Người dùng FinMaster</h2>
                  <span
                    style="
                      font-size: 0.65rem;
                      font-weight: 800;
                      background: rgba(6, 40, 30, 0.62);
                      color: #ecfdf5;
                      border: 1px solid rgba(255, 255, 255, 0.28);
                      padding: 2px 8px;
                      border-radius: 99px;
                      letter-spacing: 0.04em;
                    "
                    >PRO</span
                  >
                </div>
                <p
                  style="
                    font-size: 0.74rem;
                    color: rgba(255, 255, 255, 0.7);
                    margin: 3px 0 0;
                  "
                  id="settingsProfileTitle"
                >
                  Quản lý tài khoản & Thiết lập
                </p>
              </div>
            </div>
            <button
              class="btn-icon-subtle"
              style="
                background: rgba(255, 255, 255, 0.14);
                color: #fff;
                border: 1px solid rgba(255, 255, 255, 0.18);
              "
              title="Chỉnh sửa hồ sơ"
            >
              <i data-lucide="pencil" style="width: 15px; height: 15px"></i>
            </button>
          </div>

          <!-- Tiện ích & Tùy biến -->
          <h3 class="section-title" style="margin-bottom: 8px">
            <i
              data-lucide="sparkles"
              style="width: 14px; height: 14px; color: var(--primary)"
            ></i>
            Tùy biến
          </h3>
          <div class="editorial-card" style="padding: 0; margin-bottom: 12px">
            <div
              class="settings-row"
              id="settingAppearanceStudioRow"
              onclick="switchActiveScreen('appearance')"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                cursor: pointer;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div style="display: flex; align-items: center; gap: 10px">
                <div
                  style="
                    width: 32px;
                    height: 32px;
                    border-radius: 8px;
                    background: linear-gradient(135deg, rgba(var(--primary-rgb), 0.2), rgba(124, 58, 237, 0.2));
                    color: var(--primary);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                  "
                >
                  <i
                    data-lucide="palette"
                    style="width: 16px; height: 16px"
                  ></i>
                </div>
                <div>
                  <div
                    style="
                      font-size: 0.84rem;
                      font-weight: 700;
                      color: var(--text-primary);
                    "
                  >
                    Studio Tùy chỉnh Giao diện
                  </div>
                  <div style="font-size: 0.65rem; color: var(--text-secondary)">
                    30 khung Nav · 30 khung Header · 30 Sóng (tô theo chủ đề)
                  </div>
                </div>
              </div>
              <div style="display: flex; align-items: center; gap: 6px">
                <span
                  id="settingsAppearanceBadge"
                  style="
                    font-size: 0.66rem;
                    font-weight: 800;
                    color: var(--primary);
                    background: var(--primary-light);
                    padding: 2px 7px;
                    border-radius: 99px;
                    white-space: nowrap;
                  "
                >90 khung</span>
                <i
                  data-lucide="chevron-right"
                  style="width: 16px; height: 16px; color: var(--text-muted)"
                ></i>
              </div>
            </div>
            <div
              class="settings-row"
              id="settingNavCustomizerRow"
              onclick="switchActiveScreen('nav-customizer')"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                cursor: pointer;
              "
            >
              <div style="display: flex; align-items: center; gap: 10px">
                <div
                  style="
                    width: 32px;
                    height: 32px;
                    border-radius: 8px;
                    background: rgba(45, 212, 191, 0.15);
                    color: var(--primary);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                  "
                >
                  <i
                    data-lucide="layout-grid"
                    style="width: 16px; height: 16px"
                  ></i>
                </div>
                <div>
                  <div
                    style="
                      font-size: 0.84rem;
                      font-weight: 700;
                      color: var(--text-primary);
                    "
                  >
                    Thanh điều hướng
                  </div>
                  <div style="font-size: 0.65rem; color: var(--text-secondary)">
                    Gán 4 tab điều hướng
                  </div>
                </div>
              </div>
              <div style="display: flex; align-items: center; gap: 6px">
                <span
                  id="settingsNavCustomizerBadge"
                  style="
                    font-size: 0.68rem;
                    font-weight: 700;
                    color: var(--mint);
                    background: var(--bg-card-subtle);
                    padding: 1px 7px;
                    border-radius: 99px;
                    border: 1px solid var(--border-card);
                  "
                  >4 tab</span
                >
                <i
                  data-lucide="chevron-right"
                  style="
                    width: 15px;
                    height: 15px;
                    color: var(--text-secondary);
                  "
                ></i>
              </div>
            </div>
          </div>

          <h3 class="section-title" style="margin-bottom: 8px">
            <i
              data-lucide="wallet"
              style="width: 14px; height: 14px; color: var(--primary)"
            ></i>
            Tài chính
          </h3>
          <div class="editorial-card" style="padding: 0; margin-bottom: 12px">
            <!-- Initial Balance -->
            <div
              class="settings-row"
              id="settingInitialBalanceRow"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid var(--border-subtle);
                cursor: pointer;
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Số dư ban đầu
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Khởi điểm tài khoản
                </div>
              </div>
              <div style="display: flex; align-items: center; gap: 6px">
                <span
                  id="settingsInitialBalanceText"
                  style="font-weight: 700; font-size: 0.82rem"
                  >0 ₫</span
                >
                <i
                  data-lucide="chevron-right"
                  style="
                    width: 15px;
                    height: 15px;
                    color: var(--text-secondary);
                  "
                ></i>
              </div>
            </div>

            <!-- Wallet Manager -->
            <div
              class="settings-row"
              id="settingWalletRow"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid var(--border-subtle);
                cursor: pointer;
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Ví tài khoản
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Quản lý & chuyển tiền
                </div>
              </div>
              <i
                data-lucide="chevron-right"
                style="width: 15px; height: 15px; color: var(--text-secondary)"
              ></i>
            </div>

            <!-- Category Budgets Manager -->
            <div
              class="settings-row"
              id="settingCategoryBudgetsRow"
              onclick="switchActiveScreen('budgets')"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid var(--border-subtle);
                cursor: pointer;
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Hạn mức danh mục
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Hạn mức từng nhóm chi
                </div>
              </div>
              <i
                data-lucide="chevron-right"
                style="width: 15px; height: 15px; color: var(--text-secondary)"
              ></i>
            </div>

            <!-- Monthly Budget Limit -->
            <div
              class="settings-row"
              id="settingBudgetRow"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid var(--border-subtle);
                cursor: pointer;
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Hạn mức tháng
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Mục tiêu chi tiêu tổng
                </div>
              </div>
              <div style="display: flex; align-items: center; gap: 6px">
                <span
                  id="settingsBudgetText"
                  style="font-weight: 700; font-size: 0.82rem"
                  >0 ₫</span
                >
                <i
                  data-lucide="chevron-right"
                  style="
                    width: 15px;
                    height: 15px;
                    color: var(--text-secondary);
                  "
                ></i>
              </div>
            </div>

            <!-- Recurring Transactions -->
            <div
              class="settings-row"
              id="settingRecurringRow"
              onclick="switchActiveScreen('recurring')"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid var(--border-subtle);
                cursor: pointer;
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">Định kỳ</div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Lương, tiền nhà, hóa đơn
                </div>
              </div>
              <i
                data-lucide="chevron-right"
                style="width: 15px; height: 15px; color: var(--text-secondary)"
              ></i>
            </div>

            <!-- Category Manager -->
            <div
              class="settings-row"
              id="settingManageCategoriesRow"
              onclick="switchActiveScreen('categories')"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                cursor: pointer;
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">Danh mục</div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Icon, màu sắc danh mục
                </div>
              </div>
              <i
                data-lucide="chevron-right"
                style="width: 15px; height: 15px; color: var(--text-secondary)"
              ></i>
            </div>
          </div>

          <h3 class="section-title" style="margin-bottom: 8px">
            <i
              data-lucide="shield"
              style="width: 14px; height: 14px; color: var(--primary)"
            ></i>
            Giao diện & Bảo mật
          </h3>
          <div class="editorial-card" style="padding: 0; margin-bottom: 12px">
            <!-- 42 UI Design Style Themes (Includes Noel, Tet, Sakura, Mid-Autumn, Halloween + 42 Distinct Navs & Animations) -->
            <div class="ui-style-section">
              <div class="ui-style-header">
                <div>
                  <div style="font-size: 0.84rem; font-weight: 700">
                    Phong cách giao diện (UI Style)
                  </div>
                  <div style="font-size: 0.65rem; color: var(--text-secondary)">
                    42 phong cách bề mặt, animation riêng &amp; thanh điều hướng riêng
                  </div>
                </div>
                <span class="ui-style-active-badge" id="activeUiStyleBadge">
                  Bento UI
                </span>
              </div>

              <div class="ui-style-cat-bar" id="uiStyleCatBar">
                <button type="button" class="ui-style-cat-pill active" data-uicat="all">Tất cả (32)</button>
                <button type="button" class="ui-style-cat-pill" data-uicat="seasonal">Mùa Lễ (2)</button>
                <button type="button" class="ui-style-cat-pill" data-uicat="modern">Hiện đại (10)</button>
                <button type="button" class="ui-style-cat-pill" data-uicat="artistic">Nghệ thuật (11)</button>
                <button type="button" class="ui-style-cat-pill" data-uicat="minimal">Pro &amp; Tối giản (9)</button>
              </div>

              <div class="ui-style-grid" id="uiStyleThemeGrid">
                <button type="button" class="ui-style-card" data-uistyle="noel" data-uicat="seasonal">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">21</span>
                    <span class="ui-style-tag-badge">Giáng Sinh</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-noel">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Noel Giáng Sinh UI</div>
                  <div class="ui-style-desc">Thông xanh tuyết trắng, ruy băng kẹo gậy &amp; quả châu</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="tet" data-uicat="seasonal">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">22</span>
                    <span class="ui-style-tag-badge">Tết Cổ Truyền</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-tet">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Tết Nguyên Đán UI</div>
                  <div class="ui-style-desc">Đỏ son gấm vàng, thanh lì xì &amp; đồng tiền may mắn</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="liquid-glass" data-uicat="modern">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">01</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-liquid-glass">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Liquid Glass UI</div>
                  <div class="ui-style-desc">Kính trong suốt, giọt thấu kính &amp; nút (+) tách rời</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="spatial" data-uicat="modern">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">02</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-spatial">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Spatial UI</div>
                  <div class="ui-style-desc">Phân lớp visionOS, chiều sâu &amp; halo nổi trực quan</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="material3" data-uicat="modern">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">03</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-material3">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Material Design 3</div>
                  <div class="ui-style-desc">Đồng bộ tông màu thích ứng, thanh ngang &amp; FAB bo vuông</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="clay" data-uicat="artistic">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">04</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-clay">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Claymorphism</div>
                  <div class="ui-style-desc">Thẻ nổi mềm mại 3D, pastel bồng bềnh &amp; gối nhún</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="neu" data-uicat="minimal">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">05</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-neu">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Neumorphism</div>
                  <div class="ui-style-desc">Nút nhấn lõm, bề mặt đúc nổi bóng sáng tối mềm</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="minimalist" data-uicat="minimal">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">06</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-minimalist">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Minimalist UI</div>
                  <div class="ui-style-desc">Tối giản đơn sắc, thanh đáy viền mảnh &amp; chấm nhỏ</div>
                </button>

                <button type="button" class="ui-style-card active" data-uistyle="bento" data-uicat="modern">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">07</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-bento">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Bento UI</div>
                  <div class="ui-style-desc">Thẻ ô lưới mô-đun cân đối &amp; ô tab đóng khung</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="glassmorphism" data-uicat="modern">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">08</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-glassmorphism">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Glassmorphism</div>
                  <div class="ui-style-desc">Kính mờ pha lê, nền xuyên thấu &amp; thanh quang phổ</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="fluent" data-uicat="modern">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">09</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-fluent">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Fluent Design</div>
                  <div class="ui-style-desc">Acrylic sáng, taskbar phẳng &amp; vạch sáng dưới tab</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="flat" data-uicat="minimal">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">10</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-flat">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Flat Design</div>
                  <div class="ui-style-desc">Thiết kế phẳng 2D dứt khoát, viền màu cạnh sắc nét</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="scandinavian" data-uicat="minimal">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">11</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-scandinavian">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Scandinavian UI</div>
                  <div class="ui-style-desc">Kem ấm, xanh sage Bắc Âu &amp; thanh viền chỉ kép</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="organic-modern" data-uicat="artistic">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">12</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-organic-modern">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Organic Modern UI</div>
                  <div class="ui-style-desc">Đường cong đá cuội, đất nung &amp; lá thiên nhiên</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="neo-memphis" data-uicat="artistic">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">13</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-neo-memphis">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Neo-Memphis UI</div>
                  <div class="ui-style-desc">Pop-Art viền đậm, bóng cứng &amp; nhãn nghiêng vui nhộn</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="editorial-luxury" data-uicat="minimal">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">14</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-editorial-luxury">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Editorial Luxury UI</div>
                  <div class="ui-style-desc">Tạp chí serif, thanh đen chỉ vàng &amp; kim cương (+)</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="retro-modern" data-uicat="artistic">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">15</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-retro-modern">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Retro Modern UI</div>
                  <div class="ui-style-desc">Cam đất, xanh rêu cổ điển &amp; núm xoay đĩa than</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="monochrome" data-uicat="minimal">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">16</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-monochrome">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Monochrome UI</div>
                  <div class="ui-style-desc">Đen trắng Swiss sắc nét, đảo màu tương phản cao</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="isometric" data-uicat="artistic">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">17</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-isometric">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Isometric UI</div>
                  <div class="ui-style-desc">Khối nổi 3D đùn cạnh nhiều tầng &amp; phím bật nổi</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="kinetic-typography" data-uicat="artistic">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">18</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-kinetic-typography">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Kinetic Typography UI</div>
                  <div class="ui-style-desc">Chữ nổi chanh tươi trên nền tím sân khấu chuyển động</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="neo-futuristic" data-uicat="modern">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">19</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-neo-futuristic">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Neo-Futuristic UI</div>
                  <div class="ui-style-desc">Tương lai cyan neon, đường scan laser công nghệ</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="dashboard-editorial" data-uicat="minimal">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">20</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-dashboard-editorial">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Dashboard Editorial UI</div>
                  <div class="ui-style-desc">Terminal tài chính navy, số tabular chuẩn báo cáo</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="aurora" data-uicat="modern">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">23</span>
                    <span class="ui-style-tag-badge">Mới</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-aurora">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Aurora Cực Quang UI</div>
                  <div class="ui-style-desc">Bắc cực quang ngọc lục–tím phát sáng &amp; thanh phát quang</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="matcha-zen" data-uicat="minimal">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">24</span>
                    <span class="ui-style-tag-badge">Mới</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-matcha-zen">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Matcha Zen UI</div>
                  <div class="ui-style-desc">Trà đạo Washi, khay gỗ hinoki &amp; con dấu hanko đỏ</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="cyber-grid" data-uicat="modern">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">25</span>
                    <span class="ui-style-tag-badge">Mới</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-cyber-grid">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Cyber Grid HUD UI</div>
                  <div class="ui-style-desc">Lưới tọa độ kỹ thuật, cánh vát HUD &amp; nhân thoi (+)</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="pastel-candy" data-uicat="artistic">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">26</span>
                    <span class="ui-style-tag-badge">Mới</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-pastel-candy">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Pastel Macaron UI</div>
                  <div class="ui-style-desc">Đào oải hương ngọt ngào, thanh kẹo dẻo &amp; nút sticker</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="paper-craft" data-uicat="artistic">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">27</span>
                    <span class="ui-style-tag-badge">Mới</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-paper-craft">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Paper Cutout UI</div>
                  <div class="ui-style-desc">Giấy mỹ thuật cắt xếp tầng &amp; thẻ đánh dấu bookmark</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="oceanic-deep" data-uicat="modern">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">28</span>
                    <span class="ui-style-tag-badge">Mới</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-oceanic-deep">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Oceanic Abyss UI</div>
                  <div class="ui-style-desc">Đại dương xanh thẳm, thanh lượn sóng &amp; phao san hô</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="vaporwave" data-uicat="artistic">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">29</span>
                    <span class="ui-style-tag-badge">Mới</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-vaporwave">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Sunset Synthwave UI</div>
                  <div class="ui-style-desc">Hoàng hôn 80s tím hồng cam &amp; vạch equalizer phát sáng</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="nordic-wood" data-uicat="artistic">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">30</span>
                    <span class="ui-style-tag-badge">Mới</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-nordic-wood">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Nordic Timber UI</div>
                  <div class="ui-style-desc">Gỗ sồi ấm Bắc Âu, viền đồng thau &amp; thanh gỗ sồi</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="pixel-arcade" data-uicat="artistic">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">31</span>
                    <span class="ui-style-tag-badge">Mới</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-pixel-arcade">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Pixel Retro 8-Bit UI</div>
                  <div class="ui-style-desc">Máy game cầm tay pixel, viền nét &amp; nút bấm Arcade</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="titanium-pro" data-uicat="minimal">
                  <div class="ui-style-card-top">
                    <span class="ui-style-num">32</span>
                    <span class="ui-style-tag-badge">Mới</span>
                    <span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span>
                  </div>
                  <div class="ui-style-preview preview-titanium-pro">
                    <div class="ui-style-preview-dot"></div>
                    <div class="ui-style-preview-pill"></div>
                    <div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div>
                  </div>
                  <div class="ui-style-name">Titanium Pro UI</div>
                  <div class="ui-style-desc">Titan phay xước kim loại, đèn LED cam &amp; nút CNC</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="sakura-spring" data-uicat="seasonal">
                  <div class="ui-style-card-top"><span class="ui-style-num">33</span><span class="ui-style-tag-badge">Mới</span><span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span></div>
                  <div class="ui-style-preview preview-sakura-spring"><div class="ui-style-preview-dot"></div><div class="ui-style-preview-pill"></div><div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div></div>
                  <div class="ui-style-name">Hoa Anh Đào UI</div>
                  <div class="ui-style-desc">Hồng sakura dịu nhẹ &amp; cánh hoa bay chéo</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="mid-autumn" data-uicat="seasonal">
                  <div class="ui-style-card-top"><span class="ui-style-num">34</span><span class="ui-style-tag-badge">Mới</span><span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span></div>
                  <div class="ui-style-preview preview-mid-autumn"><div class="ui-style-preview-dot"></div><div class="ui-style-preview-pill"></div><div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div></div>
                  <div class="ui-style-name">Trung Thu Đèn Lồng UI</div>
                  <div class="ui-style-desc">Trời đêm chàm, vàng rằm &amp; đèn lồng thả bay</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="cyberpunk-tokyo" data-uicat="artistic">
                  <div class="ui-style-card-top"><span class="ui-style-num">35</span><span class="ui-style-tag-badge">Mới</span><span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span></div>
                  <div class="ui-style-preview preview-cyberpunk-tokyo"><div class="ui-style-preview-dot"></div><div class="ui-style-preview-pill"></div><div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div></div>
                  <div class="ui-style-name">Cyberpunk 2099 UI</div>
                  <div class="ui-style-desc">Lime axit, hồng neon &amp; tia glitch chéo</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="desert-dune" data-uicat="artistic">
                  <div class="ui-style-card-top"><span class="ui-style-num">36</span><span class="ui-style-tag-badge">Mới</span><span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span></div>
                  <div class="ui-style-preview preview-desert-dune"><div class="ui-style-preview-dot"></div><div class="ui-style-preview-pill"></div><div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div></div>
                  <div class="ui-style-name">Sa Mạc Hoàng Hôn UI</div>
                  <div class="ui-style-desc">Cát nung ấm áp &amp; làn khí sa mạc trôi</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="cosmic-galaxy" data-uicat="modern">
                  <div class="ui-style-card-top"><span class="ui-style-num">37</span><span class="ui-style-tag-badge">Mới</span><span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span></div>
                  <div class="ui-style-preview preview-cosmic-galaxy"><div class="ui-style-preview-dot"></div><div class="ui-style-preview-pill"></div><div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div></div>
                  <div class="ui-style-name">Ngân Hà Vũ Trụ UI</div>
                  <div class="ui-style-desc">Tinh vân tím sâu, sao nhấp nháy &amp; sao băng</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="emerald-rainforest" data-uicat="minimal">
                  <div class="ui-style-card-top"><span class="ui-style-num">38</span><span class="ui-style-tag-badge">Mới</span><span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span></div>
                  <div class="ui-style-preview preview-emerald-rainforest"><div class="ui-style-preview-dot"></div><div class="ui-style-preview-pill"></div><div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div></div>
                  <div class="ui-style-name">Rừng Mưa Nhiệt Đới UI</div>
                  <div class="ui-style-desc">Xanh lá rừng sương &amp; đom đóm phát sáng</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="coffee-roastery" data-uicat="minimal">
                  <div class="ui-style-card-top"><span class="ui-style-num">39</span><span class="ui-style-tag-badge">Mới</span><span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span></div>
                  <div class="ui-style-preview preview-coffee-roastery"><div class="ui-style-preview-dot"></div><div class="ui-style-preview-pill"></div><div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div></div>
                  <div class="ui-style-name">Quán Cà Phê Cổ UI</div>
                  <div class="ui-style-desc">Espresso trầm ấm, crema &amp; làn khói bốc nhẹ</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="crystal-ice" data-uicat="modern">
                  <div class="ui-style-card-top"><span class="ui-style-num">40</span><span class="ui-style-tag-badge">Mới</span><span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span></div>
                  <div class="ui-style-preview preview-crystal-ice"><div class="ui-style-preview-dot"></div><div class="ui-style-preview-pill"></div><div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div></div>
                  <div class="ui-style-name">Băng Tinh Pha Lê UI</div>
                  <div class="ui-style-desc">Băng lam trong suốt &amp; tinh thể rơi lấp lánh</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="synth-sunset" data-uicat="artistic">
                  <div class="ui-style-card-top"><span class="ui-style-num">41</span><span class="ui-style-tag-badge">Mới</span><span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span></div>
                  <div class="ui-style-preview preview-synth-sunset"><div class="ui-style-preview-dot"></div><div class="ui-style-preview-pill"></div><div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div></div>
                  <div class="ui-style-name">Hoàng Hôn Retro 80s UI</div>
                  <div class="ui-style-desc">Cam hồng tím hoàng hôn &amp; sóng chân trời</div>
                </button>

                <button type="button" class="ui-style-card" data-uistyle="halloween-night" data-uicat="seasonal">
                  <div class="ui-style-card-top"><span class="ui-style-num">42</span><span class="ui-style-tag-badge">Mới</span><span class="ui-style-check"><i data-lucide="check" style="width:10px;height:10px"></i></span></div>
                  <div class="ui-style-preview preview-halloween-night"><div class="ui-style-preview-dot"></div><div class="ui-style-preview-pill"></div><div class="ui-style-preview-nav"><div class="ui-style-preview-nav-center"></div></div></div>
                  <div class="ui-style-name">Đêm Halloween UI</div>
                  <div class="ui-style-desc">Tím ma mị, cam bí ngô &amp; đốm lửa ma bay</div>
                </button>
              </div>
            </div>

            <!-- Luxury Color Theme Presets -->
            <div
              style="
                padding: 12px 14px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div style="margin-bottom: 8px">
                <div style="font-size: 0.84rem; font-weight: 700">
                  Chủ đề màu sắc
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  8 phong cách giao diện tài chính cao cấp
                </div>
              </div>
              <div
                class="theme-preset-grid"
                style="
                  padding: 0;
                  display: grid;
                  grid-template-columns: repeat(4, 1fr);
                  gap: 6px;
                "
              >
                <div
                  class="theme-preset-chip active"
                  data-colortheme="emerald"
                  onclick="setColorTheme('emerald')"
                >
                  <span
                    class="theme-color-dot"
                    style="
                      background: linear-gradient(135deg, #0e3834, #2da87b);
                    "
                  ></span>
                  <span style="font-size: 0.64rem; font-weight: 700"
                    >Emerald</span
                  >
                </div>
                <div
                  class="theme-preset-chip"
                  data-colortheme="ocean"
                  onclick="setColorTheme('ocean')"
                >
                  <span
                    class="theme-color-dot"
                    style="
                      background: linear-gradient(135deg, #1e3a8a, #38bdf8);
                    "
                  ></span>
                  <span style="font-size: 0.64rem; font-weight: 700"
                    >Ocean</span
                  >
                </div>
                <div
                  class="theme-preset-chip"
                  data-colortheme="amethyst"
                  onclick="setColorTheme('amethyst')"
                >
                  <span
                    class="theme-color-dot"
                    style="
                      background: linear-gradient(135deg, #581c87, #a78bfa);
                    "
                  ></span>
                  <span style="font-size: 0.64rem; font-weight: 700"
                    >Amethyst</span
                  >
                </div>
                <div
                  class="theme-preset-chip"
                  data-colortheme="sunset"
                  onclick="setColorTheme('sunset')"
                >
                  <span
                    class="theme-color-dot"
                    style="
                      background: linear-gradient(135deg, #7c2d12, #fbbf24);
                    "
                  ></span>
                  <span style="font-size: 0.64rem; font-weight: 700"
                    >Sunset</span
                  >
                </div>
                <div
                  class="theme-preset-chip"
                  data-colortheme="ruby"
                  onclick="setColorTheme('ruby')"
                >
                  <span
                    class="theme-color-dot"
                    style="
                      background: linear-gradient(135deg, #991b1b, #e11d48);
                    "
                  ></span>
                  <span style="font-size: 0.64rem; font-weight: 700">Ruby</span>
                </div>
                <div
                  class="theme-preset-chip"
                  data-colortheme="nordic"
                  onclick="setColorTheme('nordic')"
                >
                  <span
                    class="theme-color-dot"
                    style="
                      background: linear-gradient(135deg, #1e293b, #0ea5e9);
                    "
                  ></span>
                  <span style="font-size: 0.64rem; font-weight: 700"
                    >Nordic</span
                  >
                </div>
                <div
                  class="theme-preset-chip"
                  data-colortheme="rose"
                  onclick="setColorTheme('rose')"
                >
                  <span
                    class="theme-color-dot"
                    style="
                      background: linear-gradient(135deg, #831843, #db2777);
                    "
                  ></span>
                  <span style="font-size: 0.64rem; font-weight: 700"
                    >Rose Gold</span
                  >
                </div>
                <div
                  class="theme-preset-chip"
                  data-colortheme="cyber"
                  onclick="setColorTheme('cyber')"
                >
                  <span
                    class="theme-color-dot"
                    style="
                      background: linear-gradient(135deg, #042f2e, #14b8a6);
                    "
                  ></span>
                  <span style="font-size: 0.64rem; font-weight: 700"
                    >Cyber</span
                  >
                </div>
              </div>
            </div>

            <!-- Thiết lập đồ họa 5 mức (Mượt · Trung · Cao · Rất cao · Siêu cao) -->
            <div class="gfx-settings-section" id="gfxSettingsSection">
              <div class="gfx-header-row">
                <div>
                  <div class="gfx-title">
                    <i data-lucide="cpu" style="width: 14px; height: 14px; color: var(--primary)"></i>
                    <span>Thiết lập đồ họa &amp; HD</span>
                  </div>
                  <div class="gfx-subtitle">
                    Điều chỉnh thật nén ảnh, blur/chi tiết, DPR biểu đồ/bản đồ &amp; hiệu ứng GPU
                  </div>
                </div>
                <button type="button" class="gfx-reset-btn" onclick="applyGfxPreset('high')" title="Đặt lại mặc định Cao">
                  Mặc định
                </button>
              </div>

              <!-- Quick Presets -->
              <div class="gfx-preset-bar" id="gfxPresetBar">
                <button type="button" class="gfx-preset-btn" data-gfx-preset="battery" onclick="applyGfxPreset('battery')">Tiết kiệm</button>
                <button type="button" class="gfx-preset-btn" data-gfx-preset="balanced" onclick="applyGfxPreset('balanced')">Cân bằng</button>
                <button type="button" class="gfx-preset-btn active" data-gfx-preset="high" onclick="applyGfxPreset('high')">Cao</button>
                <button type="button" class="gfx-preset-btn" data-gfx-preset="very_high" onclick="applyGfxPreset('very_high')">Rất cao</button>
                <button type="button" class="gfx-preset-btn" data-gfx-preset="ultra" onclick="applyGfxPreset('ultra')">Siêu cao HD</button>
              </div>

              <!-- 1. Chất lượng hình ảnh -->
              <div class="gfx-slider-card">
                <div class="gfx-slider-top">
                  <div>
                    <div class="gfx-slider-lbl">Chất lượng hình ảnh</div>
                    <div class="gfx-slider-spec" id="gfxImageSpecText">1280px · &lt;200KB</div>
                  </div>
                  <span class="gfx-level-badge" id="gfxImageBadge">Cao</span>
                </div>
                <input type="range" class="gfx-range-input" id="gfxImageSlider" min="1" max="5" step="1" value="3" oninput="setGfxSetting('image', this.value, false)" onchange="setGfxSetting('image', this.value, true)" />
                <div class="gfx-step-labels">
                  <button type="button" id="gfxImageOpt1" onclick="setGfxSetting('image', 1, true)">Mượt</button>
                  <button type="button" id="gfxImageOpt2" onclick="setGfxSetting('image', 2, true)">Trung</button>
                  <button type="button" id="gfxImageOpt3" class="active" onclick="setGfxSetting('image', 3, true)">Cao</button>
                  <button type="button" id="gfxImageOpt4" onclick="setGfxSetting('image', 4, true)">Rất cao</button>
                  <button type="button" id="gfxImageOpt5" onclick="setGfxSetting('image', 5, true)">Siêu cao</button>
                </div>
              </div>

              <!-- 2. Chất lượng chi tiết -->
              <div class="gfx-slider-card">
                <div class="gfx-slider-top">
                  <div>
                    <div class="gfx-slider-lbl">Chất lượng chi tiết</div>
                    <div class="gfx-slider-spec" id="gfxDetailSpecText">Blur 16px · Đủ họa tiết</div>
                  </div>
                  <span class="gfx-level-badge" id="gfxDetailBadge">Cao</span>
                </div>
                <input type="range" class="gfx-range-input" id="gfxDetailSlider" min="1" max="5" step="1" value="3" oninput="setGfxSetting('detail', this.value, false)" onchange="setGfxSetting('detail', this.value, true)" />
                <div class="gfx-step-labels">
                  <button type="button" id="gfxDetailOpt1" onclick="setGfxSetting('detail', 1, true)">Mượt</button>
                  <button type="button" id="gfxDetailOpt2" onclick="setGfxSetting('detail', 2, true)">Trung</button>
                  <button type="button" id="gfxDetailOpt3" class="active" onclick="setGfxSetting('detail', 3, true)">Cao</button>
                  <button type="button" id="gfxDetailOpt4" onclick="setGfxSetting('detail', 4, true)">Rất cao</button>
                  <button type="button" id="gfxDetailOpt5" onclick="setGfxSetting('detail', 5, true)">Siêu cao</button>
                </div>
              </div>

              <!-- 3. Độ phân giải HD -->
              <div class="gfx-slider-card">
                <div class="gfx-slider-top">
                  <div>
                    <div class="gfx-slider-lbl">Độ phân giải HD</div>
                    <div class="gfx-slider-spec" id="gfxResSpecText">2.0x HD</div>
                  </div>
                  <span class="gfx-level-badge" id="gfxResBadge">Cao</span>
                </div>
                <input type="range" class="gfx-range-input" id="gfxResSlider" min="1" max="5" step="1" value="3" oninput="setGfxSetting('resolution', this.value, false)" onchange="setGfxSetting('resolution', this.value, true)" />
                <div class="gfx-step-labels">
                  <button type="button" id="gfxResOpt1" onclick="setGfxSetting('resolution', 1, true)">Mượt</button>
                  <button type="button" id="gfxResOpt2" onclick="setGfxSetting('resolution', 2, true)">Trung</button>
                  <button type="button" id="gfxResOpt3" class="active" onclick="setGfxSetting('resolution', 3, true)">Cao</button>
                  <button type="button" id="gfxResOpt4" onclick="setGfxSetting('resolution', 4, true)">Rất cao</button>
                  <button type="button" id="gfxResOpt5" onclick="setGfxSetting('resolution', 5, true)">Siêu cao</button>
                </div>
              </div>

              <!-- 4. Hiệu ứng & chuyển động GPU -->
              <div class="gfx-slider-card">
                <div class="gfx-slider-top">
                  <div>
                    <div class="gfx-slider-lbl">Hiệu ứng &amp; chuyển động</div>
                    <div class="gfx-slider-spec" id="gfxFxSpecText">Chuẩn · Ngủ 12s</div>
                  </div>
                  <span class="gfx-level-badge" id="gfxFxBadge">Cao</span>
                </div>
                <input type="range" class="gfx-range-input" id="gfxFxSlider" min="1" max="5" step="1" value="3" oninput="setGfxSetting('effects', this.value, false)" onchange="setGfxSetting('effects', this.value, true)" />
                <div class="gfx-step-labels">
                  <button type="button" id="gfxFxOpt1" onclick="setGfxSetting('effects', 1, true)">Mượt</button>
                  <button type="button" id="gfxFxOpt2" onclick="setGfxSetting('effects', 2, true)">Trung</button>
                  <button type="button" id="gfxFxOpt3" class="active" onclick="setGfxSetting('effects', 3, true)">Cao</button>
                  <button type="button" id="gfxFxOpt4" onclick="setGfxSetting('effects', 4, true)">Rất cao</button>
                  <button type="button" id="gfxFxOpt5" onclick="setGfxSetting('effects', 5, true)">Siêu cao</button>
                </div>
              </div>

              <!-- Live Telemetry -->
              <div class="gfx-telemetry-grid" id="gfxLiveMetricsBar">
                <div class="gfx-tel-tile">
                  <span>Ảnh</span>
                  <strong id="gfxTelImage">1280px · &lt;200KB</strong>
                </div>
                <div class="gfx-tel-tile">
                  <span>HD / DPR</span>
                  <strong id="gfxTelRes">2.0x HD</strong>
                </div>
                <div class="gfx-tel-tile">
                  <span>Chi tiết</span>
                  <strong id="gfxTelDetail">16px</strong>
                </div>
                <div class="gfx-tel-tile">
                  <span>Nhiệt &amp; Pin</span>
                  <strong id="gfxTelThermal" data-tone="primary">Cân bằng · Chuẩn</strong>
                </div>
              </div>
              <input type="hidden" id="imageQualitySlider" value="3" />
              <span id="imageQualityBadge" style="display:none">Cao</span>
            </div>

            <!-- Mật khẩu số (PIN iPhone) -->
            <div
              style="
                padding: 12px 14px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div
                style="
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <div>
                  <div style="font-size: 0.84rem; font-weight: 700">
                    Mật khẩu số (PIN iPhone)
                  </div>
                  <div
                    style="font-size: 0.65rem; color: var(--text-secondary)"
                    id="pinLockStatusText"
                  >
                    Chưa bật mã PIN bảo vệ
                  </div>
                </div>
                <div style="display: flex; align-items: center; gap: 6px">
                  <button
                    type="button"
                    id="changePinBtn"
                    class="btn-cta-secondary btn-cta-sm"
                    onclick="openPasscodeSettingsModal()"
                    style="display: none; color: var(--primary)"
                  >
                    Đổi PIN
                  </button>
                  <label class="switch">
                    <input
                      type="checkbox"
                      id="pinLockToggleSwitch"
                      onchange="togglePinLockSetting(this.checked)"
                    />
                    <span class="slider"></span>
                  </label>
                </div>
              </div>
              <div
                id="pinLockActiveActions"
                style="
                  display: none;
                  margin-top: 8px;
                  padding-top: 8px;
                  border-top: 1px dashed var(--border-subtle);
                "
              >
                <button
                  type="button"
                  class="btn-cta-secondary btn-cta-sm"
                  onclick="lockAppNow()"
                  style="
                    width: 100%;
                    height: 36px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                    color: var(--primary);
                  "
                >
                  <i data-lucide="lock" style="width: 14px; height: 14px"></i>
                  Khóa màn hình ngay để nhập PIN
                </button>
              </div>
            </div>

            <!-- Face ID / Touch ID (WebAuthn) -->
            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div>
                <div
                  style="
                    font-size: 0.84rem;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                  "
                >
                  <i
                    data-lucide="scan-face"
                    style="width: 15px; height: 15px; color: var(--primary)"
                  ></i>
                  Face ID / Touch ID
                </div>
                <div
                  id="biometricStatusText"
                  style="font-size: 0.65rem; color: var(--text-secondary)"
                >
                  Sinh trắc học phần cứng iPhone / PWA
                </div>
              </div>
              <label class="switch">
                <input
                  type="checkbox"
                  id="biometricFaceIdSwitch"
                  onchange="toggleBiometricFaceId(this.checked)"
                />
                <span class="slider"></span>
              </label>
            </div>

            <!-- Tự khóa khi thoát nền -->
            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Tự khóa khi thoát app
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Thời gian ân hạn khi chuyển ứng dụng
                </div>
              </div>
              <select
                id="autoLockTimeoutSelect"
                class="form-input"
                onchange="setAutoLockTimeoutSetting(this.value)"
                style="
                  width: auto;
                  min-width: 112px;
                  padding: 6px 10px;
                  font-size: 0.74rem;
                  font-weight: 700;
                "
              >
                <option value="0">Ngay lập tức</option>
                <option value="30">Sau 30 giây</option>
                <option value="60">Sau 1 phút</option>
                <option value="300">Sau 5 phút</option>
              </select>
            </div>

            <!-- Privacy Curtain (Che màn hình đa nhiệm iPhone) -->
            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Che màn hình đa nhiệm
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Làm mờ số dư trong App Switcher iOS
                </div>
              </div>
              <label class="switch">
                <input
                  type="checkbox"
                  id="privacyCurtainSwitch"
                  checked
                  onchange="togglePrivacyCurtainSetting(this.checked)"
                />
                <span class="slider"></span>
              </label>
            </div>

            <!-- Sensitive Tab Lock (Mở nhanh Tổng quan, Khóa Tab Nhạy Cảm) -->
            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Khóa riêng tab nhạy cảm
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Mở app vào thẳng Tổng quan; chỉ hỏi PIN khi vào Ví, Sổ GD, Báo cáo
                </div>
              </div>
              <label class="switch">
                <input
                  type="checkbox"
                  id="sensitiveTabLockSwitch"
                  onchange="toggleSensitiveTabLockSetting(this.checked)"
                />
                <span class="slider"></span>
              </label>
            </div>

            <!-- Guest / Decoy PIN Mode -->
            <div
              class="settings-row"
              id="setupDecoyPinRow"
              onclick="promptConfigureDecoyPin()"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                border-bottom: 1px solid var(--border-subtle);
                cursor: pointer;
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  PIN Khách (Ẩn Sổ Cho Vay &amp; Nợ)
                </div>
                <div id="decoyPinStatusText" style="font-size: 0.65rem; color: var(--text-secondary)">
                  Chưa cài — nhập PIN phụ này khi mở khóa để giữ riêng tư
                </div>
              </div>
              <i data-lucide="shield-alert" style="width:16px;height:16px;color:var(--primary)"></i>
            </div>

            <!-- Âm thanh hệ thống (Web Audio API) -->
            <div
              style="
                padding: 12px 14px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div
                style="
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  margin-bottom: 8px;
                "
              >
                <div>
                  <div style="font-size: 0.84rem; font-weight: 700">
                    Hiệu ứng âm thanh
                  </div>
                  <div style="font-size: 0.65rem; color: var(--text-secondary)">
                    Phản hồi thính giác cao cấp khi thao tác
                  </div>
                </div>
                <label class="switch">
                  <input
                    type="checkbox"
                    id="soundMasterSwitch"
                    checked
                    onchange="toggleSoundMaster(this.checked)"
                  />
                  <span class="slider"></span>
                </label>
              </div>

              <!-- Volume Slider -->
              <div
                id="soundSubControls"
                style="
                  display: flex;
                  flex-direction: column;
                  gap: 8px;
                  margin-top: 10px;
                  padding-top: 8px;
                  border-top: 1px dashed var(--border-subtle);
                "
              >
                <div
                  style="
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    font-size: 0.74rem;
                  "
                >
                  <span
                    style="
                      font-weight: 600;
                      color: var(--text-secondary);
                      display: flex;
                      align-items: center;
                      gap: 4px;
                    "
                  >
                    <i
                      data-lucide="volume-2"
                      style="width: 14px; height: 14px"
                    ></i>
                    Âm lượng:
                  </span>
                  <span
                    id="soundVolumeLabel"
                    style="font-weight: 800; color: var(--primary)"
                    >80%</span
                  >
                </div>
                <input
                  type="range"
                  id="soundVolumeSlider"
                  min="0"
                  max="100"
                  value="80"
                  oninput="onSoundVolumeChange(this.value)"
                  style="width: 100%; accent-color: var(--mint)"
                />

                <div
                  style="
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 8px;
                    margin-top: 4px;
                  "
                >
                  <label
                    style="
                      display: flex;
                      align-items: center;
                      gap: 6px;
                      font-size: 0.74rem;
                      font-weight: 600;
                      color: var(--text-secondary);
                      cursor: pointer;
                    "
                  >
                    <input
                      type="checkbox"
                      id="soundClickToggle"
                      checked
                      onchange="saveSoundToggles()"
                    />
                    Nút bấm
                  </label>
                  <label
                    style="
                      display: flex;
                      align-items: center;
                      gap: 6px;
                      font-size: 0.74rem;
                      font-weight: 600;
                      color: var(--text-secondary);
                      cursor: pointer;
                    "
                  >
                    <input
                      type="checkbox"
                      id="soundNotifyToggle"
                      checked
                      onchange="saveSoundToggles()"
                    />
                    Thông báo
                  </label>
                  <label
                    style="
                      display: flex;
                      align-items: center;
                      gap: 6px;
                      font-size: 0.74rem;
                      font-weight: 600;
                      color: var(--text-secondary);
                      cursor: pointer;
                    "
                  >
                    <input
                      type="checkbox"
                      id="soundSuccessToggle"
                      checked
                      onchange="saveSoundToggles()"
                    />
                    Hoàn tất
                  </label>
                  <label
                    style="
                      display: flex;
                      align-items: center;
                      gap: 6px;
                      font-size: 0.74rem;
                      font-weight: 600;
                      color: var(--text-secondary);
                      cursor: pointer;
                    "
                  >
                    <input
                      type="checkbox"
                      id="soundDeleteToggle"
                      checked
                      onchange="saveSoundToggles()"
                    />
                    Xóa
                  </label>
                </div>
              </div>
            </div>

            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Giao diện tối
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Dịu mắt ban đêm
                </div>
              </div>
              <label class="switch">
                <input type="checkbox" id="darkModeSwitch" />
                <span class="slider"></span>
              </label>
            </div>

            <!-- Adaptive Circadian Theme + Midnight OLED -->
            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Thích ứng màu theo giờ (Circadian)
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Sáng dịu · Trưa trong trẻo · Tối tự chuyển ban đêm
                </div>
              </div>
              <label class="switch">
                <input
                  type="checkbox"
                  id="circadianThemeSwitch"
                  onchange="toggleCircadianThemeSetting(this.checked)"
                />
                <span class="slider"></span>
              </label>
            </div>

            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Chế độ OLED Đen sâu (#000)
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Tiết kiệm pin màn hình OLED iPhone &amp; tăng độ tương phản
                </div>
              </div>
              <label class="switch">
                <input
                  type="checkbox"
                  id="oledMidnightSwitch"
                  onchange="toggleOledMidnightSetting(this.checked)"
                />
                <span class="slider"></span>
              </label>
            </div>

            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Hiệu ứng nghiêng không gian 3D
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Chuyển động thị sai nhẹ theo cảm biến nghiêng &amp; con trỏ
                </div>
              </div>
              <label class="switch">
                <input
                  type="checkbox"
                  id="spatialGyroSwitch"
                  onchange="toggleSpatialGyroSetting(this.checked)"
                />
                <span class="slider"></span>
              </label>
            </div>

            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Rung phản hồi xúc giác
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Cảm giác chạm phím chân thực
                </div>
              </div>
              <label class="switch">
                <input type="checkbox" id="hapticFeedbackSwitch" checked />
                <span class="slider"></span>
              </label>
            </div>

            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Ẩn số dư mặc định
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Bảo mật khi mở app
                </div>
              </div>
              <label class="switch">
                <input type="checkbox" id="hideBalanceDefaultSwitch" />
                <span class="slider"></span>
              </label>
            </div>
          </div>

          <h3 class="section-title" style="margin-bottom: 8px">
            <i
              data-lucide="cat"
              style="width: 14px; height: 14px; color: var(--primary)"
            ></i>
            Linh Thú Đồng Hành (Pixel Pal)
          </h3>
          <div class="editorial-card settings-pet-card" id="settingsPetCard" style="padding: 0; margin-bottom: 12px">
            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700; display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                  <span>Bật Linh Thú đồng hành</span>
                  <span id="settingsPetSummaryBadge" class="ppsb-mood-pill">Mèo Mochi · Lv.1</span>
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Phản ánh sức khỏe ví tiền theo thời gian thực &amp; bám mép giao diện
                </div>
              </div>
              <label class="switch">
                <input
                  type="checkbox"
                  id="pixelPalEnabledSwitch"
                  checked
                  onchange="togglePixelPalSetting('enabled', this.checked)"
                />
                <span class="slider"></span>
              </label>
            </div>

            <div class="settings-pet-stage-banner" id="settingsPetStageBanner" style="margin-top: 10px;"></div>
            <div class="settings-pet-grid" id="settingsPetPickerGrid"></div>

            <div id="pixelPalSubOptionsRows">
              <div
                style="
                  padding: 11px 14px;
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  gap: 10px;
                  border-top: 1px solid var(--border-subtle);
                "
              >
                <div>
                  <div style="font-size: 0.82rem; font-weight: 700">Ngồi trên Đầu trang &amp; Dynamic Pill</div>
                  <div style="font-size: 0.64rem; color: var(--text-secondary)">Nhảy vào Dynamic Pill khi bạn cuộn trang xuống</div>
                </div>
                <label class="switch">
                  <input type="checkbox" id="pixelPalHeaderSwitch" checked onchange="togglePixelPalSetting('showHeader', this.checked)" />
                  <span class="slider"></span>
                </label>
              </div>
              <div
                style="
                  padding: 11px 14px;
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  gap: 10px;
                  border-top: 1px solid var(--border-subtle);
                "
              >
                <div>
                  <div style="font-size: 0.82rem; font-weight: 700">Ngồi vắt vẻo mép Thẻ Số dư</div>
                  <div style="font-size: 0.64rem; color: var(--text-secondary)">Đi lại &amp; biểu cảm ngay trên thẻ Số dư Trang chủ</div>
                </div>
                <label class="switch">
                  <input type="checkbox" id="pixelPalCardPerchSwitch" checked onchange="togglePixelPalSetting('showCardPerch', this.checked)" />
                  <span class="slider"></span>
                </label>
              </div>
              <div
                style="
                  padding: 11px 14px;
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  gap: 10px;
                  border-top: 1px solid var(--border-subtle);
                "
              >
                <div>
                  <div style="font-size: 0.82rem; font-weight: 700">Widget Linh Thú trên Trang chủ</div>
                  <div style="font-size: 0.64rem; color: var(--text-secondary)">Kéo thả vị trí &amp; chỉnh cỡ Vuông / Chữ nhật / Lớn</div>
                </div>
                <label class="switch">
                  <input type="checkbox" id="pixelPalWidgetSwitch" checked onchange="togglePixelPalSetting('showWidget', this.checked)" />
                  <span class="slider"></span>
                </label>
              </div>
              <div
                style="
                  padding: 11px 14px;
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  gap: 10px;
                  border-top: 1px solid var(--border-subtle);
                "
              >
                <div>
                  <div style="font-size: 0.82rem; font-weight: 700">Hoạt ảnh đi lại &amp; ngủ khuya (23h–5h)</div>
                  <div style="font-size: 0.64rem; color: var(--text-secondary)">Chớp mắt, nhún nhảy và ngủ khò Zzz vào ban đêm</div>
                </div>
                <label class="switch">
                  <input type="checkbox" id="pixelPalAnimateSwitch" checked onchange="togglePixelPalSetting('animate', this.checked)" />
                  <span class="slider"></span>
                </label>
              </div>
            </div>
          </div>

          <h3 class="section-title" style="margin-bottom: 8px">
            <i
              data-lucide="bot"
              style="width: 14px; height: 14px; color: var(--primary)"
            ></i>
            Chatbot &amp; Trợ lý AI
          </h3>
          <div class="editorial-card" id="settingsChatbotCard" style="padding: 0; margin-bottom: 12px">
            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div style="min-width: 0">
                <div style="font-size: 0.84rem; font-weight: 700">Hiện nút Chatbot nổi góc dưới phải</div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">Kéo-thả tự do quanh mép màn hình, chạm để mở chat ở mọi trang</div>
              </div>
              <label class="switch">
                <input
                  type="checkbox"
                  id="aiChatFabVisibleSwitch"
                  checked
                  onchange="toggleSmartChatFabVisibility(this.checked)"
                />
                <span class="slider"></span>
              </label>
            </div>

            <div
              class="settings-row"
              onclick="resetSmartChatFabPosition()"
              style="
                padding: 11px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid var(--border-subtle);
                cursor: pointer;
              "
            >
              <div>
                <div style="font-size: 0.82rem; font-weight: 700">Đặt lại nút Chatbot về góc dưới phải</div>
                <div style="font-size: 0.64rem; color: var(--text-secondary)">Khôi phục vị trí mặc định nếu đã kéo ra chỗ khác</div>
              </div>
              <i data-lucide="rotate-ccw" style="width: 14px; height: 14px; color: var(--primary)"></i>
            </div>

            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div style="min-width: 0">
                <div style="font-size: 0.84rem; font-weight: 700; display: flex; align-items: center; gap: 6px; flex-wrap: wrap">
                  <span>Mở rộng AI bằng API Key (Hybrid)</span>
                  <span class="ui-style-active-badge" style="font-size: 0.6rem; padding: 1px 7px">Tùy chọn</span>
                </div>
                <div id="aiChatEngineStatusText" style="font-size: 0.65rem; color: var(--text-secondary); margin-top: 2px">
                  100% Offline Intent &amp; NLU Engine (&lt;5ms · Bảo mật)
                </div>
              </div>
              <label class="switch">
                <input
                  type="checkbox"
                  id="aiChatExternalSwitch"
                  onchange="toggleExternalAiChatSetting(this.checked)"
                />
                <span class="slider"></span>
              </label>
            </div>

            <div id="aiChatExternalConfigPanel" style="display: none; padding: 12px 14px; border-bottom: 1px solid var(--border-subtle)">
              <div style="font-size: 0.66rem; color: var(--text-secondary); margin-bottom: 10px; line-height: 1.45">
                Mặc định app xử lý ghi chép, sửa/hoàn tác &amp; hỏi số liệu hoàn toàn Offline trên máy. Chỉ khi hỏi câu tư vấn mở mà có mạng + Key dưới đây, bot mới gửi tóm tắt số liệu sang AI.
              </div>
              <div class="form-row-2" style="gap: 8px; margin-bottom: 8px">
                <div class="form-group" style="margin-bottom: 0">
                  <label class="form-label" style="font-size: 0.7rem">Nhà cung cấp</label>
                  <select class="form-input" id="aiChatProviderSelect" onchange="if(this.value==='openai'){document.getElementById('aiChatModelInput').value='gpt-4o-mini';}else{document.getElementById('aiChatModelInput').value='gemini-2.0-flash';}">
                    <option value="gemini">Google Gemini</option>
                    <option value="openai">OpenAI / GPT</option>
                  </select>
                </div>
                <div class="form-group" style="margin-bottom: 0">
                  <label class="form-label" style="font-size: 0.7rem">Model</label>
                  <input type="text" class="form-input" id="aiChatModelInput" value="gemini-2.0-flash" placeholder="gemini-2.0-flash" />
                </div>
              </div>
              <div class="form-group" style="margin-bottom: 10px">
                <label class="form-label" style="font-size: 0.7rem">API Key (Lưu cục bộ trên máy)</label>
                <input
                  type="password"
                  class="form-input"
                  id="aiChatApiKeyInput"
                  placeholder="Dán API Key Gemini hoặc OpenAI..."
                  autocomplete="off"
                />
              </div>
              <button type="button" class="btn-cta-primary btn-cta-sm" onclick="saveExternalAiChatForm()" style="width: 100%; height: 36px; border-radius: 10px; font-size: 0.78rem">
                Lưu cấu hình AI Hybrid
              </button>
              <div
                style="
                  margin-top: 10px;
                  padding-top: 10px;
                  border-top: 1px dashed var(--border-subtle);
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  gap: 10px;
                "
              >
                <div style="min-width: 0">
                  <div style="font-size: 0.78rem; font-weight: 700">Gửi kèm ngữ cảnh chi tiêu chi tiết</div>
                  <div style="font-size: 0.62rem; color: var(--text-secondary)">Top danh mục, hũ tiết kiệm &amp; định kỳ sắp trừ (ẩn danh)</div>
                </div>
                <label class="switch">
                  <input
                    type="checkbox"
                    id="aiChatRichContextSwitch"
                    checked
                    onchange="toggleSmartChatRichContextSetting(this.checked)"
                  />
                  <span class="slider"></span>
                </label>
              </div>
            </div>

            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div style="min-width: 0">
                <div style="font-size: 0.84rem; font-weight: 700">Tổng kết cuối ngày trong Chatbot</div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">Gợi mở Daily Digest thu/chi buổi tối từ 20h</div>
              </div>
              <label class="switch">
                <input
                  type="checkbox"
                  id="aiChatDigestSwitch"
                  checked
                  onchange="toggleSmartChatDigestSetting(this.checked)"
                />
                <span class="slider"></span>
              </label>
            </div>

            <div
              class="settings-row"
              onclick="clearSmartChatHistory()"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                cursor: pointer;
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">Xóa lịch sử trò chuyện Chatbot</div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">Dọn sạch các bong bóng hội thoại đã lưu</div>
              </div>
              <i data-lucide="trash-2" style="width: 15px; height: 15px; color: var(--expense)"></i>
            </div>
          </div>

          <h3 class="section-title" style="margin-bottom: 8px">
            <i
              data-lucide="bell-ring"
              style="width: 14px; height: 14px; color: var(--primary)"
            ></i>
            Thông báo &amp; Nhắc nhở thông minh
          </h3>
          <div class="editorial-card" style="padding: 0; margin-bottom: 12px">
            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Thông báo đẩy PWA
                </div>
                <div
                  id="notifPermissionStatusText"
                  style="font-size: 0.65rem; color: var(--text-secondary)"
                >
                  Cảnh báo trên màn hình khóa &amp; huy hiệu icon
                </div>
              </div>
              <label class="switch">
                <input
                  type="checkbox"
                  id="notifSystemSwitch"
                  onchange="toggleSystemNotificationsSetting(this.checked)"
                />
                <span class="slider"></span>
              </label>
            </div>

            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Cảnh báo vượt hạn mức (80% / 100%)
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Nhắc ngay khi ngân sách chạm ngưỡng nguy hiểm
                </div>
              </div>
              <label class="switch">
                <input
                  type="checkbox"
                  id="notifBudgetAlertSwitch"
                  checked
                  onchange="saveNotificationSettings()"
                />
                <span class="slider"></span>
              </label>
            </div>

            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Nhắc định kỳ &amp; thói quen 19:00
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Hóa đơn sắp đến hạn (0–3 ngày) &amp; nhắc ghi sổ tối
                </div>
              </div>
              <label class="switch">
                <input
                  type="checkbox"
                  id="notifRecurringRemindSwitch"
                  checked
                  onchange="saveNotificationSettings()"
                />
                <span class="slider"></span>
              </label>
            </div>

            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Khung giờ nhắc mỗi ngày
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Nhắc kỳ Trả góp, Nợ &amp; Định kỳ theo giờ chọn
                </div>
              </div>
              <select
                class="form-input"
                id="notifRemindHourSelect"
                onchange="saveNotificationSettings()"
                style="width: auto; height: 34px; font-size: 0.76rem; padding: 0 10px; border-radius: 10px"
              >
                <option value="8">08:00 Sáng</option>
                <option value="9">09:00 Sáng</option>
                <option value="12">12:00 Trưa</option>
                <option value="19">19:00 Tối</option>
                <option value="20">20:00 Tối</option>
              </select>
            </div>

            <div
              class="settings-row"
              id="testSystemNotifBtn"
              onclick="sendTestSystemNotification()"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                cursor: pointer;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700; color: var(--primary)">
                  Gửi thông báo thử ngay
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Kiểm tra thông báo nổi &amp; quyền đẩy trên thiết bị
                </div>
              </div>
              <i
                data-lucide="send"
                style="width: 16px; height: 16px; color: var(--primary)"
              ></i>
            </div>

            <div
              class="settings-row"
              id="exportRecurringIcsBtn"
              onclick="exportRecurringIcsCalendar()"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                cursor: pointer;
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Xuất lịch nhắc Trả góp, Nợ &amp; Định kỳ (.ics)
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Báo chuông điện thoại 100% đúng ngày dù đã tắt hẳn app
                </div>
              </div>
              <i
                data-lucide="calendar-plus"
                style="width: 16px; height: 16px; color: var(--primary)"
              ></i>
            </div>
          </div>

          <h3 class="section-title" style="margin-bottom: 8px">
            <i
              data-lucide="database"
              style="width: 14px; height: 14px; color: var(--primary)"
            ></i>
            Dữ liệu
          </h3>
          <div class="editorial-card" style="padding: 0; margin-bottom: 12px">
            <!-- Mã hóa AES-256 khi backup -->
            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Mã hóa file sao lưu (AES-256)
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Đặt mật khẩu bảo vệ file JSON xuất ra
                </div>
              </div>
              <label class="switch">
                <input
                  type="checkbox"
                  id="encryptBackupSwitch"
                  onchange="toggleEncryptBackupSetting(this.checked)"
                />
                <span class="slider"></span>
              </label>
            </div>

            <!-- Backup JSON -->
            <div
              class="settings-row"
              id="backupDataBtn"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid var(--border-subtle);
                cursor: pointer;
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Sao lưu JSON
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Xuất file về máy
                </div>
              </div>
              <i
                data-lucide="download"
                style="width: 16px; height: 16px; color: var(--primary)"
              ></i>
            </div>

            <!-- Native iOS Share Sheet Backup -->
            <div
              class="settings-row"
              id="shareBackupIosBtn"
              onclick="shareEncryptedBackupViaOS()"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid var(--border-subtle);
                cursor: pointer;
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Chia sẻ sao lưu (iOS Share Sheet)
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Gửi qua AirDrop, iCloud Drive hoặc Tệp (.finmaster)
                </div>
              </div>
              <i
                data-lucide="share"
                style="width: 16px; height: 16px; color: var(--mint)"
              ></i>
            </div>

            <!-- Restore JSON -->
            <div
              class="settings-row"
              id="restoreDataBtn"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid var(--border-subtle);
                cursor: pointer;
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Khôi phục JSON
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Nhập file sao lưu
                </div>
              </div>
              <i
                data-lucide="upload"
                style="width: 16px; height: 16px; color: var(--mint)"
              ></i>
            </div>
            <input
              type="file"
              id="restoreFileInput"
              accept=".json"
              style="display: none"
            />

            <!-- Export CSV (Multi-Scope) -->
            <div
              class="settings-row"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 8px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div id="exportCsvBtn" style="flex:1;cursor:pointer;">
                <div style="font-size: 0.84rem; font-weight: 700">
                  Xuất báo cáo Excel CSV
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Chọn phạm vi dữ liệu xuất chuẩn UTF-8
                </div>
              </div>
              <select id="exportCsvScopeSelect" class="form-input" style="width:105px;height:30px;font-size:0.7rem;padding:0 6px;">
                <option value="all">Tất cả</option>
                <option value="loans">Cho vay</option>
                <option value="driver">Chạy xe</option>
                <option value="work">Đi làm</option>
              </select>
              <button type="button" class="btn-cta-secondary btn-cta-sm" id="exportCsvScopedBtn" onclick="exportScopedCsvFile()" style="height:30px;padding:0 10px;font-size:0.7rem;">Xuất</button>
            </div>

            <!-- 30-Day Soft Delete Trash Bin -->
            <div
              class="settings-row"
              id="openTrashBinBtn"
              onclick="openTrashBinModal()"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid var(--border-subtle);
                cursor: pointer;
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Thùng rác khôi phục (30 ngày)
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Xem &amp; phục hồi giao dịch hoặc sổ nợ vừa xóa nhầm
                </div>
              </div>
              <i data-lucide="trash-2" style="width: 16px; height: 16px; color: var(--expense)"></i>
            </div>

            <!-- Manual Recurring Approval Toggle -->
            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 10px;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Duyệt định kỳ thủ công (1 chạm)
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Chờ bạn bấm Duyệt trong Thông báo thay vì tự ghi
                </div>
              </div>
              <label class="switch">
                <input
                  type="checkbox"
                  id="recurringManualApproveSwitch"
                  onchange="toggleRecurringManualApproveSetting(this.checked)"
                />
                <span class="slider"></span>
              </label>
            </div>

            <!-- Bank SMS / CSV Bulk Import -->
            <div
              class="settings-row"
              id="settingBankImportRow"
              onclick="openBankImportModal()"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid var(--border-subtle);
                cursor: pointer;
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Nhập SMS Ngân hàng / CSV
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Phân tích &amp; nhập giao dịch hàng loạt offline
                </div>
              </div>
              <i
                data-lucide="file-down"
                style="width: 16px; height: 16px; color: var(--primary)"
              ></i>
            </div>

            <!-- Storage Status & Cleanup -->
            <div
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 8px;
              "
            >
              <div style="min-width: 0; flex: 1">
                <div style="font-size: 0.84rem; font-weight: 700">
                  Bộ nhớ máy &amp; Ảnh hóa đơn
                </div>
                <div
                  style="font-size: 0.65rem; color: var(--text-secondary)"
                  id="dbStorageStatusText"
                >
                  Đang tính toán...
                </div>
              </div>
              <button
                type="button"
                id="cleanupOldReceiptsBtn"
                onclick="cleanupOldReceiptImages()"
                class="btn-cta-secondary"
                style="
                  height: 30px;
                  padding: 0 10px;
                  font-size: 0.68rem;
                  flex-shrink: 0;
                  white-space: nowrap;
                "
              >
                <i data-lucide="sparkles" style="width: 12px; height: 12px; color: var(--primary)"></i>
                <span>Dọn ảnh &gt;6T</span>
              </button>
            </div>
          </div>

          <h3 class="section-title" style="margin-bottom: 8px">
            <i
              data-lucide="smartphone"
              style="width: 14px; height: 14px; color: var(--primary)"
            ></i>
            Ứng dụng & Ngoại tuyến
          </h3>
          <div class="editorial-card" style="padding: 0; margin-bottom: 12px">
            <!-- App Logo & PWA Status -->
            <div
              style="
                padding: 12px 14px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                border-bottom: 1px solid var(--border-subtle);
              "
            >
              <div style="display: flex; align-items: center; gap: 12px">
                <img
                  src="./icon.svg"
                  alt="FinMaster Logo"
                  style="
                    width: 40px;
                    height: 40px;
                    border-radius: 11px;
                    box-shadow: 0 4px 12px rgba(14, 56, 52, 0.2);
                    flex-shrink: 0;
                  "
                />
                <div>
                  <div style="display: flex; align-items: center; gap: 6px">
                    <span
                      style="
                        font-size: 0.88rem;
                        font-weight: 800;
                        color: var(--text-primary);
                      "
                      >FinMaster Pro</span
                    >
                    <span
                      style="
                        font-size: 0.62rem;
                        font-weight: 800;
                        background: var(--income-bg);
                        color: var(--income);
                        padding: 1px 6px;
                        border-radius: 99px;
                      "
                      >PWA</span
                    >
                  </div>
                  <div
                    style="
                      font-size: 0.66rem;
                      color: var(--mint);
                      font-weight: 700;
                      margin-top: 2px;
                    "
                    id="pwaOfflineStatusBadge"
                  >
                    ✓ Hệ thống: Sẵn sàng dùng ngoại tuyến và trực tuyến
                  </div>
                </div>
              </div>
              <button
                id="pwaManualInstallBtn"
                style="
                  padding: 6px 12px;
                  border-radius: var(--radius-full);
                  background: var(--fm-btn-pri-bg, var(--primary-solid, var(--primary)));
                  color: var(--fm-btn-pri-color, var(--primary-ink, #fff));
                  border: none;
                  font-size: 0.72rem;
                  font-weight: 700;
                  cursor: pointer;
                  display: none;
                "
              >
                Cài app
              </button>
            </div>

            <!-- Cache Update Check Row -->
            <div
              class="settings-row"
              id="checkSwUpdateBtn"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                cursor: pointer;
              "
            >
              <div>
                <div style="font-size: 0.84rem; font-weight: 700">
                  Kiểm tra bản cập nhật hệ thống
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Đồng bộ bộ nhớ đệm Service Worker
                </div>
              </div>
              <i
                data-lucide="refresh-cw"
                style="width: 15px; height: 15px; color: var(--mint)"
              ></i>
            </div>
          </div>

          <h3
            class="section-title"
            style="margin-bottom: 8px; color: var(--expense)"
          >
            <i
              data-lucide="alert-triangle"
              style="width: 14px; height: 14px; color: var(--expense)"
            ></i>
            Vùng nguy hiểm
          </h3>
          <div class="editorial-card" style="padding: 0">
            <div
              class="settings-row"
              id="resetAllDataBtn"
              style="
                padding: 12px 14px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                cursor: pointer;
              "
            >
              <div>
                <div
                  style="
                    font-size: 0.84rem;
                    font-weight: 700;
                    color: var(--expense);
                  "
                >
                  Xóa tất cả dữ liệu
                </div>
                <div style="font-size: 0.65rem; color: var(--text-secondary)">
                  Khôi phục trạng thái gốc
                </div>
              </div>
              <i
                data-lucide="trash-2"
                style="width: 16px; height: 16px; color: var(--expense)"
              ></i>
            </div>
          </div>
        </section>

`;
