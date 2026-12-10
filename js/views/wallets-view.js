/* ==========================================================================
   FINMASTER SPA VIEW: WALLETS MANAGEMENT SCREEN
   UI Layer cleanly separated from logic modules
   ========================================================================== */
window.FinMasterViews = window.FinMasterViews || {};
window.FinMasterViews["wallets"] = () => `        <!-- ======================================================================
           TAB 2: VÍ TÀI KHOẢN CHUYÊN BIỆT (WALLETS MANAGEMENT)
           ====================================================================== -->
        <section class="screen-view" id="screen-wallets">
          <div class="subpage-bar">
            <button type="button" class="subpage-back-btn" onclick="switchActiveScreen('overview')" title="Trang chủ">
              <i data-lucide="chevron-left" style="width: 15px; height: 15px"></i>
              <span>Trang chủ</span>
            </button>
            <div class="subpage-title">Ví tiền</div>
          </div>
          <!-- Stacked Wallet Cards Deck + Hero Assets Card -->
          <div class="wallets-stacked-deck">
            <div id="walletsStackedDeck"></div>
            <div
              class="wallet-hero-card"
              style="padding: 15px 16px; margin-bottom: 10px"
            >
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                margin-bottom: 4px;
              "
            >
              <div>
                <span
                  style="
                    font-size: 0.68rem;
                    font-weight: 700;
                    color: rgba(255, 255, 255, 0.75);
                    display: flex;
                    align-items: center;
                    gap: 4px;
                  "
                >
                  <i data-lucide="coins" style="width: 12px; height: 12px"></i>
                  Tài sản
                </span>
                <div
                  style="
                    font-size: 1.85rem;
                    font-weight: 800;
                    letter-spacing: -0.03em;
                    margin-top: 2px;
                  "
                  id="walletsTotalAssetsAmount"
                >
                  0 ₫
                </div>
              </div>
              <span
                class="icon-3d-badge"
                style="
                  width: 32px;
                  height: 32px;
                  border-radius: 10px;
                  background: rgba(255, 255, 255, 0.18);
                  color: #fff;
                "
              >
                <i
                  data-lucide="credit-card"
                  style="width: 16px; height: 16px"
                ></i>
              </span>
            </div>

            <!-- Assets Allocation Track Bar -->
            <div
              class="wallet-pill-bar"
              id="walletsAllocationBar"
              style="margin: 8px 0 10px"
            ></div>

            <!-- Quick Action inside Wallets Screen -->
            <div>
              <button
                class="hero-action-btn"
                onclick="openTransferModal()"
                style="
                  width: 100%;
                  padding: 8px 12px;
                  background: rgba(255, 255, 255, 0.18);
                  justify-content: center;
                  font-weight: 700;
                  flex-direction: row;
                  gap: 6px;
                "
              >
                <i
                  data-lucide="arrow-left-right"
                  style="width: 14px; height: 14px"
                ></i>
                <span>Chuyển ví</span>
              </button>
            </div>
          </div>
          </div>

          <!-- Focused Deck Wallet Insights Panel -->
          <div id="walletFocusedInsightsPanel" class="wallet-focused-panel" style="display: none"></div>

          <!-- Wallets List Header -->
          <div class="section-header">
            <div class="section-title">
              <i
                data-lucide="wallet"
                style="width: 14px; height: 14px; color: var(--primary)"
              ></i>
              <span>Ví (<span id="walletsCountBadge">0</span>)</span>
            </div>
            <button type="button" class="btn-cta-primary btn-cta-sm" onclick="openAddWalletModal()" style="height:30px;padding:0 11px;border-radius:10px;font-size:0.72rem;">
              <i data-lucide="plus" style="width:13px;height:13px"></i>
              <span>Thêm ví</span>
            </button>
          </div>

          <!-- Wallets Grid / Cards -->
          <div id="walletsCardsContainer"></div>

          <!-- Internal Transfers History -->
          <div class="section-header" style="margin-top: 10px">
            <div class="section-title">
              <i
                data-lucide="history"
                style="width: 14px; height: 14px; color: var(--primary)"
              ></i>
              <span>Chuyển ví</span>
            </div>
          </div>
          <div id="walletsTransferHistoryList"></div>
        </section>

`;
