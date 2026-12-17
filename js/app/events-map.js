/* ==========================================================================
   SPENDING MAP & FLOATING FAB EVENT LISTENERS
   ========================================================================== */
function initMapEventListeners() {
        // ==========================================
        // SPENDING MAP & CIRCULAR FAB EVENT LISTENERS
        // ==========================================
        // Circular FAB 1: Điểm nóng & Bộ lọc (Mở Bottom Sheet)
        const hotspotsSheet = document.getElementById("mapHotspotsSheetModal");
        document
          .getElementById("mapFabHotspotsBtn")
          ?.addEventListener("click", () => {
            if (hotspotsSheet) hotspotsSheet.classList.add("active");
          });

        document
          .getElementById("closeMapHotspotsSheetBtn")
          ?.addEventListener("click", () => {
            if (hotspotsSheet) hotspotsSheet.classList.remove("active");
          });

        hotspotsSheet?.addEventListener("click", (e) => {
          if (e.target === hotspotsSheet) {
            hotspotsSheet.classList.remove("active");
          }
        });

        // Circular FAB 2: Thu phóng toàn bộ điểm (dùng chung fitAllMarkersOnMap để tránh xung đột với locateUserOnMap)
        document
          .getElementById("mapFabFitBoundsBtn")
          ?.addEventListener("click", () => {
            if (typeof fitAllMarkersOnMap === "function") {
              fitAllMarkersOnMap();
            } else {
              State.mapSelectedTxId = null;
              State.mapSelectedJournalId = null;
              renderSpendingMapScreen();
            }
          });

        // Quick Add transaction right at current view / GPS center
        document
          .getElementById("mapFabQuickAddBtn")
          ?.addEventListener("click", () => {
            if (typeof window.promptMapQuickAddAtCurrentView === "function") {
              window.promptMapQuickAddAtCurrentView();
            }
          });

        // Compact Zoom In / Zoom Out buttons
        document
          .getElementById("mapFabZoomInBtn")
          ?.addEventListener("click", () => {
            if (spendingMap) spendingMap.zoomIn();
          });
        document
          .getElementById("mapFabZoomOutBtn")
          ?.addEventListener("click", () => {
            if (spendingMap) spendingMap.zoomOut();
          });

        // Circular FAB 3: Vòng quét bán kính Gần tôi (Xoay vòng: Tắt -> 1km -> 3km -> 5km -> 10km -> Tắt)
        const radiusSteps = [0, 1, 3, 5, 10];
        document
          .getElementById("mapFabRadiusBtn")
          ?.addEventListener("click", () => {
            let cur = Number(State.mapRadius) || 0;
            let idx = radiusSteps.indexOf(cur);
            if (idx === -1) idx = 0;
            let next = radiusSteps[(idx + 1) % radiusSteps.length];
            State.mapRadius = next;

            if (next > 0) {
              if (!State.userGpsCoords) {
                if (typeof updateMapRadiusCircle === "function") updateMapRadiusCircle();
                locateUserOnMap({ fromRadius: true });
              } else {
                if (typeof updateMapRadiusCircle === "function") updateMapRadiusCircle();
                renderSpendingMapScreen({ autoFit: false });
                if (typeof fitMapToRadiusCircle === "function") fitMapToRadiusCircle();
                showToast(`📡 Đang lọc giao dịch trong bán kính ≤ ${next} km quanh bạn`);
              }
            } else {
              if (typeof updateMapRadiusCircle === "function") updateMapRadiusCircle();
              renderSpendingMapScreen({ autoFit: true });
              showToast("Đã tắt bộ lọc bán kính khoảng cách");
            }
          });

        // Circular FAB 4: Định vị GPS của tôi
        document
          .getElementById("mapFabGpsBtn")
          ?.addEventListener("click", () => locateUserOnMap({ fromRadius: false }));

        // Map Layer Picker Button + Google Maps Popover
        const layersPopover = document.getElementById("mapLayersPopover");
        document
          .getElementById("mapFabGoogleLayerBtn")
          ?.addEventListener("click", (e) => {
            e.stopPropagation();
            if (layersPopover) {
              const willOpen = layersPopover.classList.contains("hidden");
              layersPopover.classList.toggle("hidden");
              if (willOpen && typeof refreshMapLayerPreviews === "function") {
                refreshMapLayerPreviews();
              }
            } else {
              switchGoogleMapLayer();
            }
          });

        document.querySelectorAll("#mapLayersPopover .gmap-layer-tile").forEach((tile) => {
          tile.addEventListener("click", () => {
            if (typeof setGoogleMapLayer === "function") {
              setGoogleMapLayer(tile.dataset.mlayer);
            }
            if (layersPopover) layersPopover.classList.add("hidden");
          });
        });

        document.addEventListener("click", (e) => {
          if (layersPopover && !layersPopover.classList.contains("hidden")) {
            if (!e.target.closest("#mapLayersPopover") && !e.target.closest("#mapFabGoogleLayerBtn")) {
              layersPopover.classList.add("hidden");
            }
          }
          const srPop = document.getElementById("mapSearchResultsPopover");
          if (srPop && !srPop.classList.contains("hidden")) {
            if (!e.target.closest("#mapSearchResultsPopover") && !e.target.closest("#mapSearchInput")) {
              srPop.classList.add("hidden");
            }
          }
        });

        // Search This Area pill + Geo-Budget Pulse pill + Heatmap V2 Legend Controls
        document.getElementById("mapSearchAreaBtn")?.addEventListener("click", () => {
          if (typeof window.refreshCurrentMapViewportSearch === "function") {
            window.refreshCurrentMapViewportSearch();
          }
        });
        document.getElementById("mapBudgetAlertPill")?.addEventListener("click", (e) => {
          const cid = e.currentTarget?.dataset?.catId;
          if (cid && typeof window.setMapCategoryFilter === "function") {
            window.setMapCategoryFilter(cid);
          }
        });
        document.getElementById("mapHeatmapLegend")?.addEventListener("click", (e) => {
          const mBtn = e.target.closest("[data-heat-metric]");
          if (mBtn && typeof window.setMapHeatmapMetric === "function") {
            window.setMapHeatmapMetric(mBtn.dataset.heatMetric);
            return;
          }
          const sBtn = e.target.closest("[data-heat-slot]");
          if (sBtn && typeof window.setMapHeatmapTimeSlot === "function") {
            window.setMapHeatmapTimeSlot(sBtn.dataset.heatSlot);
            return;
          }
          const tBtn = e.target.closest("[data-heat-tier]");
          if (tBtn && typeof window.setMapHeatmapTierFilter === "function") {
            window.setMapHeatmapTierFilter(tBtn.dataset.heatTier);
          }
        });

        // Quick Type Filter Chips on Google Maps Chip Bar
        document.querySelectorAll(".gmap-type-chip[data-gmap-type]").forEach((chip) => {
          chip.addEventListener("click", () => {
            const t = chip.dataset.gmapType;
            const prevType = State.mapType;
            State.mapType = State.mapType === t ? "all" : t;
            if (prevType !== State.mapType && typeof closeMapSelectedTxCard === "function") {
              closeMapSelectedTxCard();
            }
            if (typeof syncMapTypeChipsActive === "function") {
              syncMapTypeChipsActive(State.mapType);
            } else {
              document.querySelectorAll(".gmap-type-chip[data-gmap-type]").forEach((c) => {
                c.classList.toggle("active", c.dataset.gmapType === State.mapType);
              });
              document.querySelectorAll("#mapTypeFilter .sheet-segmented-btn").forEach((b) => {
                b.classList.toggle("active", b.dataset.mtype === State.mapType);
              });
            }
            renderSpendingMapScreen();
          });
        });

        // Google Maps 3-Detent Explore Bottom Sheet (Peek <-> Mid <-> Full by hand)
        const exploreSheet = document.getElementById("mapExploreSheet");
        const bottomFabs = document.getElementById("gmapBottomFabs");
        const syncMapFloatingWithSheet = (sheetH, stops, isLiveDrag) => {
          const dock = document.getElementById("mapBottomDock");
          const card = document.getElementById("mapSelectedTxCard");
          const s = stops || {
            peek: 158,
            mid: Math.round((window.innerHeight || 844) * 0.48),
            full: Math.round((window.innerHeight || 844) * 0.88),
          };
          const clampedH = Math.max(120, Number(sheetH) || s.peek);
          const fadeStart = s.mid + 12;
          const fadeEnd = Math.max(fadeStart + 60, Math.min(s.full - 18, s.mid + 155));
          const progress = Math.max(0, Math.min(1, (clampedH - fadeStart) / (fadeEnd - fadeStart)));
          const opacity = Math.max(0, 1 - progress);
          const tucked = opacity <= 0.12;
          const fadeOffsetPx = Math.round(progress * 14);
          const smoothTrans = isLiveDrag
            ? "none"
            : "bottom 340ms cubic-bezier(0.22, 1.24, 0.36, 1), opacity 240ms ease, transform 240ms ease, right 240ms ease, max-width 240ms ease";

          if (card && !card.classList.contains("is-dragging")) {
            if (clampedH > s.peek + 36) {
              if (card.classList.contains("is-expanded") && typeof window.setMapCardExpanded === "function") {
                window.setMapCardExpanded(false);
              }
              const availH = Math.max(150, Math.round((window.innerHeight || 844) - 114 - (clampedH + 14)));
              card.style.maxHeight = `${availH}px`;
            } else if (!card.classList.contains("is-expanded")) {
              card.style.maxHeight = "";
            }
          }

          if (dock) {
            dock.style.transition = smoothTrans;
            dock.style.bottom = `${Math.round(clampedH + 10)}px`;
            dock.style.opacity = opacity.toFixed(3);
            dock.style.transform = `translate3d(0, ${-fadeOffsetPx}px, 0)`;
            dock.classList.toggle("is-dock-tucked", tucked);
          }
          document.getElementById("screen-map")?.classList.toggle("is-sheet-full", clampedH >= s.full - 36);
          if (bottomFabs) {
            bottomFabs.style.transition = smoothTrans;
            bottomFabs.style.bottom = `${Math.round(clampedH + 12)}px`;
            bottomFabs.style.opacity = opacity.toFixed(3);
            bottomFabs.style.transform = `translate3d(0, ${-fadeOffsetPx}px, 0)`;
            bottomFabs.style.pointerEvents = tucked ? "none" : "auto";
          }
        };
        window.syncMapFloatingWithSheet = syncMapFloatingWithSheet;

        if (exploreSheet && window.FinMasterMotion?.createDetentSheet) {
          window.FinMasterMotion.createDetentSheet(exploreSheet, {
            supportsPeek: true,
            allowDismiss: false,
            bodySelector: ".gmap-explore-body",
            getStops: (vh) => ({
              peek: 158,
              mid: Math.round(vh * 0.48),
              full: Math.round(vh * 0.88),
            }),
            onHeightChange: syncMapFloatingWithSheet,
            onDetentChange: (detent, targetH) => {
              const vh = window.innerHeight || 800;
              syncMapFloatingWithSheet(
                targetH || (detent === "full" ? Math.round(vh * 0.88) : detent === "mid" ? Math.round(vh * 0.48) : 158),
                { peek: 158, mid: Math.round(vh * 0.48), full: Math.round(vh * 0.88) },
                false
              );
            },
          });
          syncMapFloatingWithSheet(158, null, false);
        }

        // Heatmap Toggle Button
        document
          .getElementById("mapHeatmapToggleBtn")
          ?.addEventListener("click", toggleMapHeatmap);

        // Area Summary Pill
        document.getElementById("mapAreaSummaryPill")?.addEventListener("click", () => {
          const sheet = document.getElementById("mapHotspotsSheetModal");
          if (sheet) sheet.classList.add("active");
        });

        // Filter Sheet Button
        document
          .getElementById("mapFilterSheetBtn")
          ?.addEventListener("click", () => {
            const sheet = document.getElementById("mapHotspotsSheetModal");
            if (sheet) sheet.classList.add("active");
          });

        // Time Filter Chips Bar (Image 3)
        document
          .querySelectorAll("#mapTimeChipsBar .map-chip-btn")
          .forEach((btn) => {
            btn.addEventListener("click", () => {
              document
                .querySelectorAll("#mapTimeChipsBar .map-chip-btn")
                .forEach((b) => b.classList.remove("active"));
              btn.classList.add("active");
              State.mapPeriod = btn.dataset.mperiod;
              renderSpendingMapScreen();
            });
          });

        // Map Period Tabs inside Sheet
        document
          .querySelectorAll(
            "#mapPeriodTabs .sheet-segmented-btn, #mapPeriodTabs .pill-tab-btn"
          )
          .forEach((btn) => {
            btn.addEventListener("click", () => {
              document
                .querySelectorAll(
                  "#mapPeriodTabs .sheet-segmented-btn, #mapPeriodTabs .pill-tab-btn"
                )
                .forEach((b) => b.classList.remove("active"));
              btn.classList.add("active");
              State.mapPeriod = btn.dataset.mperiod;
              renderSpendingMapScreen();
            });
          });

        // Map Type Filter Tabs inside Sheet
        document
          .querySelectorAll(
            "#mapTypeFilter .sheet-segmented-btn, #mapTypeFilter .pill-tab-btn"
          )
          .forEach((btn) => {
            btn.addEventListener("click", () => {
              document
                .querySelectorAll(
                  "#mapTypeFilter .sheet-segmented-btn, #mapTypeFilter .pill-tab-btn"
                )
                .forEach((b) => b.classList.remove("active"));
              btn.classList.add("active");
              State.mapType = btn.dataset.mtype;
              renderSpendingMapScreen();
            });
          });

        // Map Search Input + 2-way Omnibox Place Autocomplete
        const mapSearch = document.getElementById("mapSearchInput");
        const mapClearSearch = document.getElementById("mapClearSearchBtn");
        const mapSearchPop = document.getElementById("mapSearchResultsPopover");
        let _nominatimTimer = null;

        const renderSearchDropdown = (queryStr, onlineList = []) => {
          if (!mapSearchPop || typeof searchMapOmniboxPlaces !== "function") return;
          const q = String(queryStr || "").trim();
          const hits = searchMapOmniboxPlaces(q, onlineList);
          if (!hits.length) {
            mapSearchPop.classList.add("hidden");
            mapSearchPop.innerHTML = "";
            return;
          }
          mapSearchPop.classList.remove("hidden");
          mapSearchPop.innerHTML = hits
            .map((h) => {
              const nm = String(h.name || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
              const sub = String(h.subtitle || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
              const bdg = String(h.badge || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
              const enc = encodeURIComponent(h.name || "");
              const tid = String(h.txId || "").replace(/'/g, "");
              return `<button type="button" class="gmap-sr-item" onclick="flyToOmniboxPlace(${h.lat},${h.lng},'${enc}','${tid}')">
                <div class="gmap-sr-main">
                  <div class="gmap-sr-title">${nm}</div>
                  <div class="gmap-sr-sub">${sub}</div>
                </div>
                <span class="gmap-sr-badge">${bdg}</span>
              </button>`;
            })
            .join("");
        };

        if (mapSearch) {
          mapSearch.addEventListener("focus", () => {
            renderSearchDropdown(mapSearch.value);
          });
          mapSearch.addEventListener("input", (e) => {
            const val = e.target.value.trim();
            State.mapSearch = val;
            if (mapClearSearch)
              mapClearSearch.style.display = State.mapSearch ? "block" : "none";
            renderSpendingMapScreen();
            renderSearchDropdown(val);
            clearTimeout(_nominatimTimer);
            if (val.length >= 3 && navigator.onLine !== false) {
              _nominatimTimer = setTimeout(async () => {
                try {
                  const res = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=vn&limit=4&accept-language=vi&q=${encodeURIComponent(val)}`);
                  if (!res.ok) return;
                  const rows = await res.json();
                  const onlineHits = (Array.isArray(rows) ? rows : []).map((r) => ({
                    name: String(r.display_name || val).split(",").slice(0, 2).join(", ").trim(),
                    subtitle: String(r.display_name || "").split(",").slice(2, 4).join(", ").trim() || "Việt Nam",
                    lat: Number(r.lat),
                    lng: Number(r.lon),
                  }));
                  if (document.activeElement === mapSearch && mapSearch.value.trim() === val) {
                    renderSearchDropdown(val, onlineHits);
                  }
                } catch {}
              }, 420);
            }
          });
        }

        if (mapClearSearch) {
          mapClearSearch.addEventListener("click", () => {
            if (mapSearch) mapSearch.value = "";
            State.mapSearch = "";
            mapClearSearch.style.display = "none";
            mapSearchPop?.classList.add("hidden");
            renderSpendingMapScreen();
          });
        }

        // Map Auto Assign Coords Button
        document
          .getElementById("mapAutoAssignCoordsBtn")
          ?.addEventListener("click", autoAssignSampleCoordinates);

}
