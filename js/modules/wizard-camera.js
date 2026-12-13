      /* ==========================================================================
       11. FULL-SCREEN 4-STEP TRANSACTION WIZARD CONTROLLER & LIVE CAMERA SCANNER
       ========================================================================== */
      let cameraMediaStream = null;
      let cameraFacingMode = "environment"; // 'environment' (sau) hoặc 'user' (trước)
      let isCameraStarting = false;
      let cameraSessionToken = 0; // Token chống race condition và rò rỉ camera nền
      let cameraIdleTimer = null;
      let cameraVisibilityBound = false;
      const CAMERA_IDLE_SLEEP_MS = 45000;

      function clearCameraIdleTimer() {
        if (cameraIdleTimer) {
          clearTimeout(cameraIdleTimer);
          cameraIdleTimer = null;
        }
      }

      function resetCameraIdleTimer() {
        clearCameraIdleTimer();
        if (!cameraMediaStream) return;
        cameraIdleTimer = setTimeout(() => {
          stopLiveCamera({ reason: "idle-sleep" });
        }, CAMERA_IDLE_SLEEP_MS);
      }

      function bindCameraPowerGuards() {
        if (cameraVisibilityBound || typeof document === "undefined") return;
        cameraVisibilityBound = true;
        document.addEventListener("visibilitychange", () => {
          if (document.hidden && (cameraMediaStream || isCameraStarting)) {
            stopLiveCamera({ reason: "tab-hidden" });
          }
        });
        const liveSec = document.getElementById("cameraLiveSection");
        if (liveSec && !liveSec._camWakeBound) {
          liveSec._camWakeBound = true;
          liveSec.addEventListener("pointerdown", () => resetCameraIdleTimer(), { passive: true });
        }
      }

      async function startLiveCamera() {
        const currentToken = ++cameraSessionToken;
        const video = document.getElementById("cameraVideo");
        const fallbackBox = document.getElementById("cameraFallbackBox");
        const laser = document.getElementById("cameraScanLaser");
        const statusText = document.getElementById("cameraStatusText");

        // Nếu không còn ở bước 1 hoặc form đã đóng thì không khởi động camera
        const wizardOverlay = document.getElementById("txWizardOverlay");
        if (
          State.wizardStep !== 1 ||
          !wizardOverlay?.classList.contains("active")
        ) {
          stopLiveCamera();
          return;
        }

        // Nếu camera đang chạy mượt mà đúng luồng rồi thì không cần xin lại quyền
        if (
          cameraMediaStream &&
          cameraMediaStream.active &&
          video &&
          video.srcObject === cameraMediaStream
        ) {
          if (fallbackBox) fallbackBox.style.display = "none";
          if (laser) laser.style.display = "block";
          if (statusText) statusText.textContent = "Camera trực tiếp";
          return;
        }

        // Dừng luồng cũ trước khi tạo luồng mới
        if (cameraMediaStream) {
          try {
            cameraMediaStream.getTracks().forEach((t) => t.stop());
          } catch (e) {}
          cameraMediaStream = null;
        }

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          if (fallbackBox) fallbackBox.style.display = "flex";
          if (laser) laser.style.display = "none";
          if (statusText) statusText.textContent = "Camera không hỗ trợ";
          const msg = document.getElementById("cameraFallbackMsg");
          if (msg)
            msg.textContent =
              "Thiết bị hoặc trình duyệt không hỗ trợ mở camera trực tiếp. Bạn hãy chọn ảnh từ thư viện.";
          return;
        }

        isCameraStarting = true;
        if (fallbackBox) fallbackBox.style.display = "none";
        if (laser) laser.style.display = "block";
        if (statusText) statusText.textContent = "Đang mở camera...";

        try {
          const constraints = {
            video: {
              facingMode: { ideal: cameraFacingMode },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          };

          let stream = null;
          try {
            stream = await navigator.mediaDevices.getUserMedia(constraints);
          } catch (errConstraints) {
            // Dự phòng: Nếu webcam máy tính không hỗ trợ facingMode hoặc độ phân giải cao
            console.warn(
              "Detailed camera constraints failed, falling back to simple video: true",
              errConstraints,
            );
            if (
              errConstraints.name === "NotAllowedError" ||
              errConstraints.name === "PermissionDeniedError"
            ) {
              throw errConstraints;
            }
            stream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: false,
            });
          }

          // KIỂM TRA QUAN TRỌNG: Nếu người dùng đã bấm "Bỏ qua", chụp ảnh hoặc chuyển sang Bước 2 trong khi camera đang load
          if (
            currentToken !== cameraSessionToken ||
            State.wizardStep !== 1 ||
            !wizardOverlay?.classList.contains("active")
          ) {
            // Ngay lập tức tắt toàn bộ luồng camera phần cứng để không bao giờ chạy ngầm!
            stream.getTracks().forEach((t) => {
              try {
                t.stop();
              } catch (e) {}
            });
            isCameraStarting = false;
            return;
          }

          cameraMediaStream = stream;

          if (video) {
            video.muted = true;
            video.playsInline = true;
            video.setAttribute("playsinline", "true");
            video.setAttribute("muted", "true");
            video.srcObject = stream;

            // Chờ video sẵn sàng metadata trước khi play để tránh lỗi AbortError
            await new Promise((resolve) => {
              if (video.readyState >= 1) {
                resolve();
              } else {
                video.onloadedmetadata = () => resolve();
                setTimeout(resolve, 800);
              }
            });

            // Kiểm tra lại trạng thái trước khi phát
            if (currentToken !== cameraSessionToken || State.wizardStep !== 1) {
              stopLiveCamera();
              return;
            }

            try {
              await video.play();
            } catch (playErr) {
              if (playErr.name === "AbortError") {
                // Bị gián đoạn bởi điều hướng mới, không phải lỗi quyền
                isCameraStarting = false;
                return;
              }
              console.warn("Live camera play warning:", playErr);
            }

            if (statusText) statusText.textContent = "Camera trực tiếp";
            if (fallbackBox) fallbackBox.style.display = "none";
            bindCameraPowerGuards();
            resetCameraIdleTimer();
          }
        } catch (err) {
          // Nếu phiên camera đã bị hủy do user chuyển bước thì bỏ qua không báo lỗi
          if (currentToken !== cameraSessionToken || State.wizardStep !== 1) {
            isCameraStarting = false;
            return;
          }

          console.warn("Live camera stream error:", err);
          if (err.name === "AbortError") {
            // Lỗi do tải mới ngắt quãng, không hiển thị hộp báo lỗi
            isCameraStarting = false;
            return;
          }

          if (fallbackBox) {
            fallbackBox.style.display = "flex";
            const msg = document.getElementById("cameraFallbackMsg");
            const localhostBtn = document.getElementById("switchLocalhostBtn");
            if (localhostBtn) {
              localhostBtn.style.display =
                window.location.hostname === "127.0.0.1" ? "flex" : "none";
            }
            if (msg) {
              if (
                err.name === "NotAllowedError" ||
                err.name === "PermissionDeniedError"
              ) {
                msg.innerHTML =
                  'Quyền Camera đang bị <b>chặn trên trình duyệt</b>.<br>1. Nhấn biểu tượng ⚙️ hoặc 🔒 ở đầu thanh địa chỉ URL.<br>2. Bật <b>Cho phép (Allow)</b> Camera.<br><i>Hoặc bấm "Chụp ảnh trực tiếp" bên dưới để dùng máy ảnh máy tính/điện thoại!</i>';
              } else if (
                err.name === "NotFoundError" ||
                err.name === "DevicesNotFoundError"
              ) {
                msg.textContent =
                  "Không tìm thấy thiết bị camera trên máy. Bạn có thể chụp ảnh hoặc chọn ảnh từ thư viện.";
              } else if (
                err.name === "NotReadableError" ||
                err.name === "TrackStartError"
              ) {
                msg.textContent =
                  "Camera đang bị ứng dụng khác sử dụng (Zoom, Teams...). Vui lòng tắt app đó hoặc chụp ảnh trực tiếp.";
              } else {
                msg.textContent =
                  'Không thể mở luồng camera. Bạn có thể bấm "Chụp ảnh trực tiếp" hoặc chọn ảnh từ thư viện.';
              }
            }
          }
          if (laser) laser.style.display = "none";
          if (statusText) statusText.textContent = "Chưa mở được camera";
        } finally {
          isCameraStarting = false;
        }
      }

      function stopLiveCamera(opts = {}) {
        cameraSessionToken++;
        isCameraStarting = false;
        clearCameraIdleTimer();

        if (cameraMediaStream) {
          try {
            cameraMediaStream.getTracks().forEach((track) => {
              try {
                track.stop();
              } catch (e) {}
            });
          } catch (e) {
            console.warn("Error stopping camera tracks:", e);
          }
          cameraMediaStream = null;
        }

        const video = document.getElementById("cameraVideo");
        if (video) {
          try {
            video.pause();
          } catch (e) {}
          video.srcObject = null;
        }

        const laser = document.getElementById("cameraScanLaser");
        if (laser) laser.style.display = "none";

        if (opts && (opts.reason === "idle-sleep" || opts.reason === "tab-hidden")) {
          const wizardOverlay = document.getElementById("txWizardOverlay");
          const fallbackBox = document.getElementById("cameraFallbackBox");
          const msg = document.getElementById("cameraFallbackMsg");
          const statusText = document.getElementById("cameraStatusText");
          if (wizardOverlay?.classList?.contains("active") && State.wizardStep === 1) {
            if (fallbackBox) fallbackBox.style.display = "flex";
            if (statusText) statusText.textContent = "Camera đang nghỉ";
            if (msg) {
              msg.textContent = "Camera tự tạm nghỉ để tránh nóng máy & tiết kiệm pin — bấm Thử mở lại camera hoặc Chụp ảnh!";
            }
          }
        }
      }

      async function flipCameraFacingMode() {
        cameraFacingMode =
          cameraFacingMode === "environment" ? "user" : "environment";
        stopLiveCamera();
        await startLiveCamera();
      }

      async function takeLiveCameraSnapshot() {
        const video = document.getElementById("cameraVideo");
        if (!video || !video.videoWidth || !video.videoHeight) {
          stopLiveCamera();
          const cam = document.getElementById("cameraFileInput");
          if (cam) cam.click();
          return;
        }

        try {
          if (navigator.vibrate) navigator.vibrate(30);
          const flashEl = document.getElementById("cameraShutterFlash");
          if (flashEl) {
            flashEl.style.opacity = "0.9";
            setTimeout(() => {
              flashEl.style.opacity = "0";
            }, 180);
          }

          const canvas = document.createElement("canvas");
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

          // KHÓA VÀ TẮT NGAY CAMERA PHẦN CỨNG sau khi đã chụp xong khung hình!
          stopLiveCamera();

          const exportBlobOrFallback = () => {
            return new Promise((resolve) => {
              if (canvas.toBlob) {
                canvas.toBlob(
                  (b) => {
                    if (b) resolve(b);
                    else {
                      try {
                        const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
                        fetch(dataUrl)
                          .then((r) => r.blob())
                          .then(resolve)
                          .catch(() => resolve(null));
                      } catch (e) {
                        resolve(null);
                      }
                    }
                  },
                  "image/jpeg",
                  0.92,
                );
              } else {
                try {
                  const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
                  fetch(dataUrl)
                    .then((r) => r.blob())
                    .then(resolve)
                    .catch(() => resolve(null));
                } catch (e) {
                  resolve(null);
                }
              }
            });
          };

          const blob = await exportBlobOrFallback();
          if (blob) {
            await handleReceiptImageSelected(blob);
          } else {
            goToWizardStep(2);
          }
        } catch (err) {
          console.error("Snapshot capture error:", err);
          stopLiveCamera();
          goToWizardStep(2);
        }
      }
      window.stopLiveCamera = stopLiveCamera;

