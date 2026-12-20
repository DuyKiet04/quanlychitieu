/* ==========================================================================
   FINMASTER PRO — SECURITY CORE (SHA-256 SALTED PIN, WEBAUTHN FACE ID,
   IPHONE APP SWITCHER PRIVACY CURTAIN & AES-256 BACKUP CRYPTO)
   ========================================================================== */
let passcodeSetupStage = 1; // 1: Enter new PIN, 2: Confirm PIN
let passcodeSetupFirstPin = "";
let passcodeSetupConfirmPin = "";
let currentEnteredPin = "";
let failedPinAttempts = 0;
let lockoutUntilMs = 0;
let lastBackgroundTimestamp = 0;
let biometricPromptInFlight = false;
let sensitiveTabsUnlockedUntil = 0;
let pendingSensitiveTabCallback = null;
const SENSITIVE_LOCK_TABS = new Set(["wallets", "transactions", "analytics", "journal", "savings", "loans", "driver", "installments"]);

function timingSafeEqualStr(a, b) {
  const sa = String(a ?? "");
  const sb = String(b ?? "");
  if (sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

function bytesToBase64Url(bytes) {
  let bin = "";
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(b64u) {
  const b64 = (b64u || "").replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4 ? "=".repeat(4 - (b64.length % 4)) : "";
  const bin = atob(b64 + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function randomHex(byteLen = 16) {
  const buf = new Uint8Array(byteLen);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(buf);
  } else {
    for (let i = 0; i < byteLen; i++) buf[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(buf, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function hashPinWithSalt(pin, saltHex) {
  const input = `${saltHex}:finmaster_v3:${pin}`;
  if (typeof crypto !== "undefined" && crypto.subtle && typeof TextEncoder !== "undefined") {
    const data = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  // Deterministic fallback if running in non-secure HTTP context without crypto.subtle
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + ((h1 >>> 0) & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0).toString(16).padStart(8, "0")}`;
}

async function migratePlaintextPinIfNeeded() {
  if (!State.settings || !State.settings.passcode_pin) return;
  const rawPin = String(State.settings.passcode_pin);
  const salt = randomHex(16);
  const hash = await hashPinWithSalt(rawPin, salt);
  State.settings.passcode_salt = salt;
  State.settings.passcode_hash = hash;
  delete State.settings.passcode_pin;
  if (typeof DB !== "undefined" && DB.put) {
    await DB.put("settings", { key: "passcode_salt", value: salt });
    await DB.put("settings", { key: "passcode_hash", value: hash });
    await DB.put("settings", { key: "passcode_pin", value: null });
  }
}

async function verifyPinMatch(rawPin) {
  await migratePlaintextPinIfNeeded();
  if (State.settings?.passcode_hash && State.settings?.passcode_salt) {
    const candidate = await hashPinWithSalt(rawPin, State.settings.passcode_salt);
    return timingSafeEqualStr(candidate, State.settings.passcode_hash);
  }
  if (State.settings?.passcode_pin) {
    return timingSafeEqualStr(String(rawPin), String(State.settings.passcode_pin));
  }
  return false;
}

function hasPinConfigured() {
  return Boolean(
    State.settings &&
      (State.settings.passcode_hash || State.settings.passcode_pin)
  );
}

/* ---------- WebAuthn iPhone Face ID / Touch ID Support ---------- */
async function checkBiometricSupport() {
  if (
    typeof window === "undefined" ||
    !window.isSecureContext ||
    !window.PublicKeyCredential ||
    typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable !== "function"
  ) {
    return { supported: false, reason: "requires_https" };
  }
  try {
    const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    return { supported: Boolean(available), reason: available ? "ready" : "no_sensor" };
  } catch (_) {
    return { supported: false, reason: "unavailable" };
  }
}

async function registerBiometricFaceId() {
  const support = await checkBiometricSupport();
  if (!support.supported) {
    const msg =
      support.reason === "requires_https"
        ? "Face ID trên iPhone yêu cầu chạy qua HTTPS (hoặc localhost). Hãy deploy lên HTTPS để kích hoạt sinh trắc học!"
        : "Thiết bị hiện tại chưa hỗ trợ Face ID / Touch ID trên trình duyệt.";
    showToast(msg, true);
    return false;
  }

  try {
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    const userId = new Uint8Array(16);
    crypto.getRandomValues(userId);
    const rpId = location.hostname || "localhost";

    const cred = await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: {
          name: "FinMaster Pro",
          id: rpId,
        },
        user: {
          id: userId,
          name: "finmaster_owner",
          displayName: State.settings.user_name || "Chủ tài khoản FinMaster",
        },
        pubKeyCredParams: [
          { type: "public-key", alg: -7 },
          { type: "public-key", alg: -257 },
        ],
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          userVerification: "required",
          residentKey: "preferred",
        },
        timeout: 60000,
        attestation: "none",
      },
    });

    if (!cred || !cred.rawId) return false;
    const credId = bytesToBase64Url(cred.rawId);
    State.settings.biometric_credential_id = credId;
    State.settings.biometric_enabled = true;
    await DB.put("settings", { key: "biometric_credential_id", value: credId });
    await DB.put("settings", { key: "biometric_enabled", value: true });
    if (typeof triggerHaptic === "function") triggerHaptic("success");
    showToast("Đã kích hoạt mở khóa Face ID / Sinh trắc học!");
    updatePinLockUI();
    return true;
  } catch (err) {
    console.warn("WebAuthn Face ID registration failed:", err);
    showToast("Chưa hoàn tất đăng ký Face ID. Vui lòng thử lại!", true);
    return false;
  }
}

async function toggleBiometricFaceId(enabled) {
  if (!enabled) {
    State.settings.biometric_enabled = false;
    await DB.put("settings", { key: "biometric_enabled", value: false });
    updatePinLockUI();
    showToast("Đã tắt mở khóa Face ID!");
    return;
  }
  if (!hasPinConfigured() || !State.settings.passcode_enabled) {
    const sw = document.getElementById("biometricFaceIdSwitch");
    if (sw) sw.checked = false;
    showToast("Hãy bật mã PIN dự phòng trước khi bật Face ID!", true);
    openPasscodeSettingsModal();
    return;
  }
  const ok = await registerBiometricFaceId();
  if (!ok) {
    const sw = document.getElementById("biometricFaceIdSwitch");
    if (sw) sw.checked = false;
  }
}
window.toggleBiometricFaceId = toggleBiometricFaceId;

async function unlockWithBiometricFaceId() {
  if (biometricPromptInFlight) return false;
  const credId = State.settings?.biometric_credential_id;
  if (!credId || !State.settings?.biometric_enabled) return false;
  const support = await checkBiometricSupport();
  if (!support.supported) return false;

  biometricPromptInFlight = true;
  try {
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        rpId: location.hostname || "localhost",
        allowCredentials: [
          {
            id: base64UrlToBytes(credId),
            type: "public-key",
            transports: ["internal"],
          },
        ],
        userVerification: "required",
        timeout: 60000,
      },
    });
    if (assertion && assertion.response && assertion.response.authenticatorData) {
      const authData = new Uint8Array(assertion.response.authenticatorData);
      const flags = authData[32] || 0;
      const userPresent = (flags & 0x01) !== 0;
      const userVerified = (flags & 0x04) !== 0;
      if (userPresent && userVerified) {
        if (typeof State !== "undefined") State.isGuestDecoyMode = false;
        dismissPasscodeOverlayUnlocked();
        return true;
      }
    }
    return false;
  } catch (err) {
    console.warn("Face ID verification cancelled/failed:", err);
    return false;
  } finally {
    biometricPromptInFlight = false;
  }
}
window.unlockWithBiometricFaceId = unlockWithBiometricFaceId;

/* ---------- Passcode Setup Modal & Lock Overlay ---------- */
function openPasscodeSettingsModal() {
  const modal = document.getElementById("passcodeSettingsModal");
  if (!modal) return;
  passcodeSetupStage = 1;
  passcodeSetupFirstPin = "";
  passcodeSetupConfirmPin = "";
  updatePasscodeSetupUI();
  modal.classList.add("active");
  if (typeof refreshIcons === "function") refreshIcons(modal);
}
window.openPasscodeSettingsModal = openPasscodeSettingsModal;

function closePasscodeSettingsModal() {
  const modal = document.getElementById("passcodeSettingsModal");
  if (modal) modal.classList.remove("active");
  passcodeSetupStage = 1;
  passcodeSetupFirstPin = "";
  passcodeSetupConfirmPin = "";
  updatePinLockUI();
}
window.closePasscodeSettingsModal = closePasscodeSettingsModal;

function updatePasscodeSetupUI() {
  const titleEl = document.getElementById("passcodeSetupTitle");
  const descEl = document.getElementById("passcodeSetupDesc");
  const errorMsg = document.getElementById("passcodeSetupErrorMsg");
  const dots = document.querySelectorAll("#passcodeSetupDots .passcode-dot");

  if (passcodeSetupStage === 1) {
    if (titleEl) titleEl.textContent = "Thiết lập mã PIN";
    if (descEl) descEl.textContent = "Nhập 4 chữ số mã PIN mới";
    if (errorMsg) errorMsg.textContent = "";
    dots.forEach((dot, idx) => dot.classList.toggle("filled", idx < passcodeSetupFirstPin.length));
  } else {
    if (titleEl) titleEl.textContent = "Xác nhận mã PIN";
    if (descEl) descEl.textContent = "Nhập lại 4 chữ số để xác nhận";
    if (errorMsg) errorMsg.textContent = "";
    dots.forEach((dot, idx) => dot.classList.toggle("filled", idx < passcodeSetupConfirmPin.length));
  }
}

async function onPasscodeSetupKey(key) {
  if (typeof SoundEngine !== "undefined") SoundEngine.play("click");
  if (typeof triggerHaptic === "function") triggerHaptic("light");

  const errorMsg = document.getElementById("passcodeSetupErrorMsg");
  if (errorMsg) errorMsg.textContent = "";

  if (key === "back") {
    if (passcodeSetupStage === 1) {
      if (passcodeSetupFirstPin.length > 0) {
        passcodeSetupFirstPin = passcodeSetupFirstPin.slice(0, -1);
        updatePasscodeSetupUI();
      }
    } else if (passcodeSetupConfirmPin.length > 0) {
      passcodeSetupConfirmPin = passcodeSetupConfirmPin.slice(0, -1);
      updatePasscodeSetupUI();
    }
    return;
  }

  if (passcodeSetupStage === 1) {
    if (passcodeSetupFirstPin.length < 4) {
      passcodeSetupFirstPin += key;
      updatePasscodeSetupUI();
      if (passcodeSetupFirstPin.length === 4) {
        setTimeout(() => {
          passcodeSetupStage = 2;
          passcodeSetupConfirmPin = "";
          updatePasscodeSetupUI();
        }, 180);
      }
    }
  } else if (passcodeSetupConfirmPin.length < 4) {
    passcodeSetupConfirmPin += key;
    updatePasscodeSetupUI();

    if (passcodeSetupConfirmPin.length === 4) {
      setTimeout(async () => {
        if (passcodeSetupConfirmPin === passcodeSetupFirstPin) {
          const salt = randomHex(16);
          const hash = await hashPinWithSalt(passcodeSetupFirstPin, salt);
          State.settings.passcode_salt = salt;
          State.settings.passcode_hash = hash;
          State.settings.passcode_enabled = true;
          delete State.settings.passcode_pin;

          await DB.put("settings", { key: "passcode_salt", value: salt });
          await DB.put("settings", { key: "passcode_hash", value: hash });
          await DB.put("settings", { key: "passcode_pin", value: null });
          await DB.put("settings", { key: "passcode_enabled", value: true });

          if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
          if (typeof triggerHaptic === "function") triggerHaptic("success");
          showToast("Đã thiết lập mã PIN mã hóa SHA-256 thành công!");
          updatePinLockUI();
          closePasscodeSettingsModal();
        } else {
          if (typeof SoundEngine !== "undefined") SoundEngine.play("delete");
          if (typeof triggerHaptic === "function") triggerHaptic("warning");
          const dotsContainer = document.getElementById("passcodeSetupDots");
          if (dotsContainer) {
            dotsContainer.classList.add("shake-error");
            setTimeout(() => dotsContainer.classList.remove("shake-error"), 450);
          }
          if (errorMsg) errorMsg.textContent = "Mã PIN không khớp, vui lòng thử lại!";
          setTimeout(() => {
            passcodeSetupStage = 1;
            passcodeSetupFirstPin = "";
            passcodeSetupConfirmPin = "";
            updatePasscodeSetupUI();
          }, 500);
        }
      }, 180);
    }
  }
}
window.onPasscodeSetupKey = onPasscodeSetupKey;

async function togglePinLockSetting(enabled) {
  if (enabled) {
    if (!hasPinConfigured()) {
      openPasscodeSettingsModal();
    } else {
      State.settings.passcode_enabled = true;
      await DB.put("settings", { key: "passcode_enabled", value: true });
      updatePinLockUI();
      showToast("Đã kích hoạt bảo vệ mã PIN!");
    }
  } else {
    State.settings.passcode_enabled = false;
    State.settings.biometric_enabled = false;
    await DB.put("settings", { key: "passcode_enabled", value: false });
    await DB.put("settings", { key: "biometric_enabled", value: false });
    updatePinLockUI();
    showToast("Đã tắt khóa màn hình bảo mật!");
  }
}
window.togglePinLockSetting = togglePinLockSetting;

async function setAutoLockTimeoutSetting(seconds) {
  const val = Number(seconds) || 0;
  State.settings.passcode_auto_lock_sec = val;
  if (typeof DB !== "undefined" && DB.put) {
    await DB.put("settings", { key: "passcode_auto_lock_sec", value: val });
  }
  showToast(val === 0 ? "Đã chọn: Tự khóa ngay khi thoát nền" : `Tự khóa sau ${val} giây`);
}
window.setAutoLockTimeoutSetting = setAutoLockTimeoutSetting;

async function togglePrivacyCurtainSetting(enabled) {
  State.settings.privacy_curtain = Boolean(enabled);
  if (typeof DB !== "undefined" && DB.put) {
    await DB.put("settings", { key: "privacy_curtain", value: Boolean(enabled) });
  }
  showToast(enabled ? "Đã bật che màn hình khi chuyển app!" : "Đã tắt màn che đa nhiệm");
}
window.togglePrivacyCurtainSetting = togglePrivacyCurtainSetting;

async function toggleSensitiveTabLockSetting(enabled) {
  State.settings.sensitive_tab_lock = Boolean(enabled);
  if (Boolean(enabled) && !hasPinConfigured()) {
    await DB.put("settings", { key: "sensitive_tab_lock", value: true });
    openPasscodeSettingsModal();
    showToast("Thiết lập PIN 4 số để bảo vệ các tab nhạy cảm!");
    return;
  }
  if (typeof DB !== "undefined" && DB.put) {
    await DB.put("settings", { key: "sensitive_tab_lock", value: Boolean(enabled) });
  }
  if (!enabled) sensitiveTabsUnlockedUntil = Date.now() + 3600000;
  else sensitiveTabsUnlockedUntil = 0;
  updatePinLockUI();
  showToast(
    enabled
      ? "Đã bật khóa riêng tab nhạy cảm (Mở nhanh Tổng quan)"
      : "Đã tắt khóa từng tab (khóa toàn ứng dụng)",
  );
}
window.toggleSensitiveTabLockSetting = toggleSensitiveTabLockSetting;

function requireSensitiveTabUnlock(tabName, onGranted) {
  if (!State.settings?.sensitive_tab_lock) return true;
  if (!hasPinConfigured() || !SENSITIVE_LOCK_TABS.has(tabName)) return true;
  if (sensitiveTabsUnlockedUntil > Date.now()) return true;
  pendingSensitiveTabCallback = typeof onGranted === "function" ? onGranted : null;
  showPasscodeLockScreen(true);
  return false;
}
window.requireSensitiveTabUnlock = requireSensitiveTabUnlock;

async function updatePinLockUI() {
  const sw = document.getElementById("pinLockToggleSwitch");
  const changeBtn = document.getElementById("changePinBtn");
  const statusText = document.getElementById("pinLockStatusText");
  const activeActions = document.getElementById("pinLockActiveActions");
  const bioSw = document.getElementById("biometricFaceIdSwitch");
  const bioStatus = document.getElementById("biometricStatusText");
  const autoLockSel = document.getElementById("autoLockTimeoutSelect");
  const curtainSw = document.getElementById("privacyCurtainSwitch");
  const sensitiveTabSw = document.getElementById("sensitiveTabLockSwitch");

  const isEnabled = Boolean(State.settings?.passcode_enabled && hasPinConfigured());
  if (sw) sw.checked = isEnabled;
  if (changeBtn) changeBtn.style.display = isEnabled ? "inline-block" : "none";
  if (activeActions) activeActions.style.display = isEnabled ? "block" : "none";
  if (statusText) {
    statusText.textContent = isEnabled ? "Đã bật mã PIN (SHA-256 + Salt)" : "Chưa bật mã PIN bảo vệ";
  }

  if (autoLockSel) {
    autoLockSel.value = String(State.settings?.passcode_auto_lock_sec ?? 0);
  }
  if (curtainSw) {
    curtainSw.checked = State.settings?.privacy_curtain !== false;
  }
  if (sensitiveTabSw) {
    sensitiveTabSw.checked = Boolean(State.settings?.sensitive_tab_lock);
  }

  const bioSupport = await checkBiometricSupport();
  const isBioEnabled = Boolean(isEnabled && State.settings?.biometric_enabled && State.settings?.biometric_credential_id);
  if (bioSw) {
    bioSw.checked = isBioEnabled;
  }
  if (bioStatus) {
    if (!bioSupport.supported) {
      bioStatus.textContent =
        bioSupport.reason === "requires_https"
          ? "Yêu cầu HTTPS/localhost trên Safari iPhone"
          : "Trình duyệt chưa hỗ trợ Face ID / Touch ID";
    } else {
      bioStatus.textContent = isBioEnabled
        ? "✓ Đã bật Face ID / Touch ID (Secure Enclave)"
        : "Sẵn sàng — Chạm công tắc để quét Face ID";
    }
  }

  if (typeof refreshIcons === "function") refreshIcons();
}
window.updatePinLockUI = updatePinLockUI;

function lockAppNow() {
  if (typeof triggerHaptic === "function") triggerHaptic("medium");
  if (hasPinConfigured()) {
    showPasscodeLockScreen(false);
  } else {
    openPasscodeSettingsModal();
  }
}
window.lockAppNow = lockAppNow;

function checkPasscodeOnLaunch() {
  migratePlaintextPinIfNeeded();
  if (State.settings?.passcode_enabled && hasPinConfigured() && !State.settings?.sensitive_tab_lock) {
    showPasscodeLockScreen(true);
  }
}

let _curtainHideTimer = null;

function setPrivacyCurtainVisible(show) {
  const curtain = document.getElementById("privacyCurtainOverlay");
  if (!curtain) return;
  if (_curtainHideTimer) {
    clearTimeout(_curtainHideTimer);
    _curtainHideTimer = null;
  }
  const shouldProtect =
    State.settings?.privacy_curtain !== false &&
    (Boolean(State.settings?.passcode_enabled && hasPinConfigured()) || Boolean(State.isBalanceHidden));
  if (show && shouldProtect) {
    curtain.classList.remove("is-hiding");
    curtain.classList.add("active");
  } else if (curtain.classList.contains("active")) {
    curtain.classList.add("is-hiding");
    _curtainHideTimer = setTimeout(() => {
      curtain.classList.remove("active", "is-hiding");
      _curtainHideTimer = null;
    }, 200);
  }
}

// Active foreground idle auto-lock watcher (locks even if screen stays on)
let _activeIdleLockTimer = null;
function bumpActiveIdleAutoLock() {
  if (_activeIdleLockTimer) clearTimeout(_activeIdleLockTimer);
  if (typeof State === "undefined" || !State.settings?.passcode_enabled || !hasPinConfigured()) return;
  const sec = Number(State.settings?.passcode_auto_lock_sec ?? 0);
  if (sec <= 0) return;
  _activeIdleLockTimer = setTimeout(() => {
    if (document.getElementById("passcodeLockOverlay")?.classList?.contains("active")) return;
    sensitiveTabsUnlockedUntil = 0;
    if (!State.settings?.sensitive_tab_lock) {
      showPasscodeLockScreen(false);
    }
  }, sec * 1000);
}
if (typeof document !== "undefined") {
  ["pointerdown", "keydown", "touchstart"].forEach((ev) => {
    document.addEventListener(ev, bumpActiveIdleAutoLock, { passive: true });
  });
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    lastBackgroundTimestamp = Date.now();
    setPrivacyCurtainVisible(true);
  } else {
    setPrivacyCurtainVisible(false);
    if (State.settings?.passcode_enabled && hasPinConfigured()) {
      const autoSec = Number(State.settings?.passcode_auto_lock_sec ?? 0);
      const awaySec = lastBackgroundTimestamp ? (Date.now() - lastBackgroundTimestamp) / 1000 : autoSec;
      if (awaySec >= autoSec) {
        sensitiveTabsUnlockedUntil = 0;
        if (!State.settings?.sensitive_tab_lock) {
          showPasscodeLockScreen(true);
        }
      }
    }
  }
});

window.addEventListener("pagehide", () => setPrivacyCurtainVisible(true));
window.addEventListener("pageshow", () => setPrivacyCurtainVisible(false));
window.addEventListener("blur", () => setPrivacyCurtainVisible(true));
window.addEventListener("focus", () => setPrivacyCurtainVisible(false));

function showPasscodeLockScreen(autoPromptBiometric = true) {
  const overlay = document.getElementById("passcodeLockOverlay");
  if (!overlay) return;
  currentEnteredPin = "";
  updatePasscodeDotsDisplay();
  const errorMsg = document.getElementById("passcodeErrorMessage");
  if (errorMsg) errorMsg.textContent = "";

  const faceIdBtn = document.getElementById("passcodeFaceIdBtn");
  const canFaceId = Boolean(State.settings?.biometric_enabled && State.settings?.biometric_credential_id);
  if (faceIdBtn) {
    faceIdBtn.style.display = canFaceId ? "inline-flex" : "none";
  }

  overlay.classList.add("active");
  if (typeof refreshIcons === "function") refreshIcons(overlay);

  if (autoPromptBiometric && canFaceId && !document.hidden) {
    setTimeout(() => {
      if (overlay.classList.contains("active")) unlockWithBiometricFaceId();
    }, 240);
  }
}

function dismissPasscodeOverlayUnlocked() {
  const overlay = document.getElementById("passcodeLockOverlay");
  failedPinAttempts = 0;
  lockoutUntilMs = 0;
  sensitiveTabsUnlockedUntil = Date.now() + 5 * 60 * 1000;
  if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
  if (typeof triggerHaptic === "function") triggerHaptic("success");
  if (overlay) {
    overlay.style.transition = "opacity 0.28s ease, transform 0.28s ease";
    overlay.style.opacity = "0";
    overlay.style.transform = "scale(0.96)";
    setTimeout(() => {
      overlay.classList.remove("active");
      overlay.style.opacity = "";
      overlay.style.transform = "";
    }, 300);
  }
  currentEnteredPin = "";
  const cb = pendingSensitiveTabCallback;
  pendingSensitiveTabCallback = null;
  if (typeof cb === "function") {
    setTimeout(() => cb(), 120);
  }
}

function updatePasscodeDotsDisplay() {
  const dots = document.querySelectorAll("#passcodeDots .passcode-dot");
  dots.forEach((dot, idx) => dot.classList.toggle("filled", idx < currentEnteredPin.length));
}

function onPasscodeKeypadPress(key) {
  if (Date.now() < lockoutUntilMs) {
    const remain = Math.ceil((lockoutUntilMs - Date.now()) / 1000);
    const errorMsg = document.getElementById("passcodeErrorMessage");
    if (errorMsg) errorMsg.textContent = `Quá nhiều lần sai, thử lại sau ${remain}s`;
    return;
  }

  if (typeof SoundEngine !== "undefined") SoundEngine.play("click");
  if (typeof triggerHaptic === "function") triggerHaptic("light");

  const errorMsg = document.getElementById("passcodeErrorMessage");
  if (errorMsg) errorMsg.textContent = "";

  if (key === "back") {
    if (currentEnteredPin.length > 0) {
      currentEnteredPin = currentEnteredPin.slice(0, -1);
      updatePasscodeDotsDisplay();
    }
    return;
  }

  if (key === "cancel") {
    currentEnteredPin = "";
    updatePasscodeDotsDisplay();
    return;
  }

  if (currentEnteredPin.length < 4) {
    currentEnteredPin += key;
    updatePasscodeDotsDisplay();
    if (currentEnteredPin.length === 4) {
      setTimeout(verifyPasscodeAttempt, 110);
    }
  }
}
window.onPasscodeKeypadPress = onPasscodeKeypadPress;

async function verifyPasscodeAttempt() {
  const dotsContainer = document.getElementById("passcodeDots");
  const errorMsg = document.getElementById("passcodeErrorMessage");

  const matched = await verifyPinMatch(currentEnteredPin);
  if (matched) {
    if (typeof State !== "undefined") State.isGuestDecoyMode = false;
    dismissPasscodeOverlayUnlocked();
    if (typeof renderAllScreens === "function") renderAllScreens();
    return;
  }

  if (typeof verifyDecoyPinMatch === "function") {
    const decoyMatch = await verifyDecoyPinMatch(currentEnteredPin);
    if (decoyMatch) {
      if (typeof State !== "undefined") State.isGuestDecoyMode = true;
      dismissPasscodeOverlayUnlocked();
      if (typeof renderAllScreens === "function") renderAllScreens();
      if (typeof showToast === "function") showToast("Đã mở khóa chế độ Khách (riêng tư)!");
      return;
    }
  }

  failedPinAttempts++;
  if (typeof SoundEngine !== "undefined") SoundEngine.play("delete");
  if (typeof triggerHaptic === "function") triggerHaptic("warning");
  if (dotsContainer) {
    dotsContainer.classList.add("shake-error");
    setTimeout(() => dotsContainer.classList.remove("shake-error"), 450);
  }

  if (failedPinAttempts >= 5) {
    lockoutUntilMs = Date.now() + 30000;
    if (errorMsg) errorMsg.textContent = "Nhập sai 5 lần! Tạm khóa 30 giây.";
  } else if (errorMsg) {
    errorMsg.textContent = `Mật khẩu không đúng (${failedPinAttempts}/5)`;
  }
  currentEnteredPin = "";
  setTimeout(updatePasscodeDotsDisplay, 280);
}

/* ---------- AES-256-GCM Encrypted JSON Backup Crypto Helpers ---------- */
async function deriveAesKeyFromPassword(password, saltBytes) {
  const keyMat = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: saltBytes, iterations: 100000, hash: "SHA-256" },
    keyMat,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function encryptBackupPayload(plainObj, password) {
  if (!crypto?.subtle) throw new Error("HTTPS_REQUIRED_CRYPTO");
  const salt = new Uint8Array(16);
  const iv = new Uint8Array(12);
  crypto.getRandomValues(salt);
  crypto.getRandomValues(iv);
  const key = await deriveAesKeyFromPassword(password, salt);
  const encoded = new TextEncoder().encode(JSON.stringify(plainObj));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoded);
  return {
    fmEncrypted: true,
    version: 1,
    alg: "PBKDF2-AES-GCM-256",
    salt: bytesToBase64Url(salt),
    iv: bytesToBase64Url(iv),
    cipher: bytesToBase64Url(new Uint8Array(cipher)),
  };
}

async function decryptBackupPayload(encObj, password) {
  if (!crypto?.subtle) throw new Error("HTTPS_REQUIRED_CRYPTO");
  const salt = base64UrlToBytes(encObj.salt);
  const iv = base64UrlToBytes(encObj.iv);
  const cipher = base64UrlToBytes(encObj.cipher);
  const key = await deriveAesKeyFromPassword(password, salt);
  const plainBuf = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, cipher);
  return JSON.parse(new TextDecoder().decode(plainBuf));
}

window.encryptBackupPayload = encryptBackupPayload;
window.decryptBackupPayload = decryptBackupPayload;
window.checkBiometricSupport = checkBiometricSupport;
