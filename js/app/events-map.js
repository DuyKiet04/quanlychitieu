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

        // Circular FAB 2: Thu phóng toàn bộ điểm
        document
          .getElementById("mapFabFitBoundsBtn")
          ?.addEventListener("click", () => {
            State.mapSelectedTxId = null;
            State.mapSelectedJournalId = null;
            renderSpendingMapScreen();
            showToast("Đã mở rộng bao quát toàn bộ điểm");
          });

        // Circular FAB 3: Vòng quét bán kính Gần tôi (Xoay vòng: Tắt -> 1km -> 3km -> 5km -> 10km -> Tắt)
        const radiusSteps = [0, 1, 3, 5, 10];
        const radiusBadge = document.getElementById("mapFabRadiusBadge");
        document
          .getElementById("mapFabRadiusBtn")
          ?.addEventListener("click", () => {
            let cur = Number(State.mapRadius) || 0;
            let idx = radiusSteps.indexOf(cur);
            if (idx === -1) idx = 0;
            let next = radiusSteps[(idx + 1) % radiusSteps.length];
            State.mapRadius = next;

            if (radiusBadge) {
              radiusBadge.textContent = next === 0 ? "Tắt" : `${next}km`;
            }

            if (next > 0) {
              if (!State.userGpsCoords) {
                locateUserOnMap();
              } else {
                updateMapRadiusCircle();
                renderSpendingMapScreen();
                showToast(`Bán kính quét: ${next} km`);
              }
            } else {
              updateMapRadiusCircle();
              renderSpendingMapScreen();
              showToast("Đã tắt quét bán kính");
            }
          });

        // Circular FAB 4: Định vị GPS của tôi
        document
          .getElementById("mapFabGpsBtn")
          ?.addEventListener("click", locateUserOnMap);

        // Map Layer Picker Button + Google Maps Popover
        const layersPopover = document.getElementById("mapLayersPopover");
        document
          .getElementById("mapFabGoogleLayerBtn")
          ?.addEventListener("click", (e) => {
            e.stopPropagation();
            if (layersPopover) {
              layersPopover.classList.toggle("hidden");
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

        // Map Search Input
        const mapSearch = document.getElementById("mapSearchInput");
        const mapClearSearch = document.getElementById("mapClearSearchBtn");
        if (mapSearch) {
          mapSearch.addEventListener("input", (e) => {
            State.mapSearch = e.target.value.trim();
            if (mapClearSearch)
              mapClearSearch.style.display = State.mapSearch ? "block" : "none";
            renderSpendingMapScreen();
          });
        }

        if (mapClearSearch) {
          mapClearSearch.addEventListener("click", () => {
            if (mapSearch) mapSearch.value = "";
            State.mapSearch = "";
            mapClearSearch.style.display = "none";
            renderSpendingMapScreen();
          });
        }

        // Map Auto Assign Coords Button
        document
          .getElementById("mapAutoAssignCoordsBtn")
          ?.addEventListener("click", autoAssignSampleCoordinates);

}
