/* ==========================================================================
 15. APP BOOTSTRAP (MODULAR PARTIALS + MOTION + INDEXEDDB)
 ========================================================================== */
window.addEventListener("DOMContentLoaded", async () => {
  initSplashScreen();
  if (typeof document !== "undefined") {
    document.body.classList.add("is-overview-screen");
  }
  if (typeof mountSpaViews === "function") {
    mountSpaViews();
  } else if (typeof loadAppPartials === "function") {
    await loadAppPartials();
  }
  if (window.FinMasterMotion && typeof window.FinMasterMotion.init === "function") {
    window.FinMasterMotion.init();
  }
  if (typeof initVisualEffectsV52 === "function") {
    initVisualEffectsV52();
  }
  if (typeof initExperienceV53 === "function") {
    initExperienceV53();
  }
  initSwipeToApply();
  initEventListeners();
  await seedDefaultData();
  await loadAllDataFromIndexedDB();
  if (typeof handleLaunchUrlShortcuts === "function") {
    await handleLaunchUrlShortcuts();
  }
  if (typeof refreshNotificationsCenter === "function") {
    refreshNotificationsCenter(false);
  }
  if (typeof startSmartNotificationScheduler === "function") {
    startSmartNotificationScheduler();
  }
  if (window.FinMasterSystemV88 && typeof window.FinMasterSystemV88.init === "function") {
    window.FinMasterSystemV88.init();
  }
  if (navigator.storage && typeof navigator.storage.persist === "function") {
    navigator.storage.persist().catch(() => {});
  }
  initServiceWorker();
});

      /* ==========================================================================
       16. SERVICE WORKER & 100% OFFLINE PWA CONTROLLER
       ========================================================================== */
      let deferredPwaInstallPrompt = null;
      let swRegistration = null;

      async function initServiceWorker() {
        if (!("serviceWorker" in navigator)) {
          const badge = document.getElementById("pwaOfflineStatusBadge");
          if (badge)
            badge.textContent = "Trình duyệt không hỗ trợ Service Worker";
          return;
        }

        try {
          let hadSwController = Boolean(navigator.serviceWorker.controller);
          navigator.serviceWorker.addEventListener("controllerchange", () => {
            if (!hadSwController) return;
            hadSwController = false;
            try {
              const k = "fm_sw_reload_ts";
              const last = Number(sessionStorage.getItem(k) || 0);
              if (Date.now() - last < 8000) return;
              sessionStorage.setItem(k, String(Date.now()));
            } catch {}
            window.location.reload();
          });

          // Register sw.js (primary) or workers.js (fallback) with updateViaCache disabled
          swRegistration = await navigator.serviceWorker.register("./sw.js", {
            scope: "./",
            updateViaCache: "none",
          });
          if (hadSwController && typeof swRegistration.update === "function") {
            swRegistration.update().catch(() => {});
          }
          if (swRegistration.periodicSync && typeof swRegistration.periodicSync.register === "function") {
            swRegistration.periodicSync.register("finmaster-daily-check", { minInterval: 12 * 3600 * 1000 }).catch(() => {});
          }
          navigator.serviceWorker.addEventListener("message", (event) => {
            const msg = event?.data;
            if (!msg) return;
            if (msg.type === "FM_OPEN_TAB" && msg.tab && typeof switchActiveScreen === "function") {
              switchActiveScreen(msg.tab);
            } else if (msg.type === "FM_RUN_NOTIF_CHECK" && typeof refreshNotificationsCenter === "function") {
              refreshNotificationsCenter(true);
            }
          });
          console.log(
            "[FinMaster SW] Service Worker đăng ký thành công! Scope:",
            swRegistration.scope,
          );

          // Update status badge in Settings
          const badge = document.getElementById("pwaOfflineStatusBadge");
          if (badge) {
            badge.textContent = "✓ Service Worker: Sẵn sàng dùng 100% Offline";
          }

          // Listen for updates
          swRegistration.onupdatefound = () => {
            const installingWorker = swRegistration.installing;
            if (installingWorker) {
              installingWorker.onstatechange = () => {
                if (
                  installingWorker.state === "installed" &&
                  navigator.serviceWorker.controller
                ) {
                  if (window.FinMasterSystemV88?.showSwUpdateBanner) {
                    window.FinMasterSystemV88.showSwUpdateBanner();
                  } else {
                    showToast("Đã có bản cập nhật offline mới! Đang đồng bộ...", false);
                  }
                }
              };
            }
          };
        } catch (err) {
          console.warn("[FinMaster SW] Thử lại với workers.js:", err);
          try {
            swRegistration = await navigator.serviceWorker.register(
              "./workers.js",
              { scope: "./" },
            );
            console.log("[FinMaster SW] workers.js đã đăng ký thành công!");
          } catch (e2) {
            console.error("[FinMaster SW] Lỗi khi đăng ký Service Worker:", e2);
          }
        }

        // Check online / offline status
        window.addEventListener("online", () => {
          showToast("Đã kết nối mạng trở lại");
          const badge = document.getElementById("pwaOfflineStatusBadge");
          if (badge)
            badge.textContent = "✓ Trực tuyến · Service Worker sẵn sàng";
        });

        window.addEventListener("offline", () => {
          showToast("Đang hoạt động ngoại tuyến (Offline)");
          const badge = document.getElementById("pwaOfflineStatusBadge");
          if (badge)
            badge.textContent =
              "⚡ Đang ngoại tuyến · Dữ liệu lưu cục bộ an toàn";
        });

        // PWA Install Prompt Capture (BeforeInstallPrompt)
        window.addEventListener("beforeinstallprompt", (e) => {
          e.preventDefault();
          deferredPwaInstallPrompt = e;
          const installBtn = document.getElementById("pwaManualInstallBtn");
          if (installBtn) {
            installBtn.style.display = "inline-flex";
            installBtn.onclick = async () => {
              if (!deferredPwaInstallPrompt) return;
              deferredPwaInstallPrompt.prompt();
              const { outcome } = await deferredPwaInstallPrompt.userChoice;
              if (outcome === "accepted") {
                showToast("Đang cài đặt FinMaster lên màn hình chính!");
              }
              deferredPwaInstallPrompt = null;
              installBtn.style.display = "none";
            };
          }
        });

        // Manual Cache Update Check Button
        document
          .getElementById("checkSwUpdateBtn")
          ?.addEventListener("click", async () => {
            if (swRegistration) {
              showToast("Đang kiểm tra bản cập nhật offline...");
              try {
                await swRegistration.update();
                showToast(
                  "Bộ nhớ đệm Service Worker đã được đồng bộ mới nhất!",
                );
              } catch {
                showToast("Đang dùng phiên bản ngoại tuyến hiện tại!");
              }
            } else {
              showToast("Đang kích hoạt Service Worker...");
              initServiceWorker();
            }
          });
      }

