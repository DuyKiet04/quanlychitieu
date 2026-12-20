/* ==========================================================================
   FINMASTER PRO — APPEARANCE & PERSONALIZATION STUDIO (V83)
   PURE STRUCTURAL SKELETONS (KHUNG XƯƠNG) × 32 THEME SKINS (MÀU & TRANG TRÍ)
   - Group 1: 20 Navigation Bar Skeletons (+ Auto)
   - Group 2: 20 Header Design Skeletons (+ Auto)
   - Group 3: 20 Animated Bottom Divider Skeletons (+ Auto)
   ALL colors, gradients, borders, glows, CTA ornaments (e.g. Noel bauble &
   candy-cane ribbon, Tet vermilion lacquer & gold coin) come from the ACTIVE
   UI Style Theme + Color Theme + Light/Dark via css/ui-theme-skins.css!
   ========================================================================== */
(function () {
  "use strict";

  const LS_KEY = "finmaster_appearance";

  const NAV_STYLES = [
    { id: "minimal-bar", name: "Đáy phẳng tối giản", short: "Phẳng đáy", cat: "classic", desc: "Dính sát mép đáy, gọn nhẹ, chấm báo tab chọn" },
    { id: "floating-pill", name: "Viên thuốc nổi", short: "Viên thuốc", cat: "classic", desc: "Bo tròn mềm nổi cách đáy, nút + giữa tròn" },
    { id: "center-notch", name: "Khung lõm giữa", short: "Lõm giữa", cat: "featured", desc: "Đường cắt lõm Bézier thật ôm trọn nút +" },
    { id: "glassmorphism", name: "Kính mờ nổi", short: "Kính mờ", cat: "featured", desc: "Trong mờ phản quang giữ nguyên màu chủ đề" },
    { id: "active-capsule", name: "Viên nang tab chọn", short: "Nang tab", cat: "classic", desc: "Nền capsule bọc nổi mục đang chọn" },
    { id: "material-nav", name: "Thanh Dock cao (M3)", short: "Dock M3", cat: "classic", desc: "Tràn viền đáy + chỉ báo nang rộng + nút bo M3" },
    { id: "curved-nav", name: "Khung vòm cong lên", short: "Vòm cong", cat: "featured", desc: "Mép trên uốn vòm SVG mượt nâng nút + giữa" },
    { id: "neumorphism", name: "Khối nổi lõm mềm", short: "Nổi lõm", cat: "featured", desc: "Đổ bóng mềm lồi/lõm theo tông chủ đề" },
    { id: "neon-dark", name: "Khung viền phát sáng", short: "Viền sáng", cat: "special", desc: "Viền dày phát hào quang theo màu chủ đề" },
    { id: "transparent-nav", name: "Khung trong suốt", short: "Trong suốt", cat: "classic", desc: "Lớp nền cực mỏng, nhẹ nhàng thoáng mắt" },
    { id: "split-dock", name: "Tách rời nút +", short: "Tách rời", cat: "featured", desc: "Cụm 4 tab riêng bên trái + nút + tách phải" },
    { id: "brutalist-pop", name: "Viền đậm bóng cứng", short: "Bóng cứng", cat: "special", desc: "Bo vuông cá tính, viền dày & bóng lệch cứng" },
    { id: "chamfer-hud", name: "Khung vát góc 45°", short: "Vát góc", cat: "special", desc: "Khung đa giác cắt vát + nút thoi xoay 45°" },
    { id: "royal-gold", name: "Khung vuông nút thoi", short: "Nút thoi", cat: "special", desc: "Góc sắc nét, vạch nhấn trên + nút xoay 45°" },
    { id: "retro-cassette", name: "Bệ nổi nút cao", short: "Bệ nổi 3D", cat: "special", desc: "Đế bóng tầng dưới + nút + nhô cao mép trên" },
    { id: "candy-macaron", name: "Viên bầu nút nổi", short: "Viên bầu", cat: "featured", desc: "Bo tròn mũm mĩm, nút + tròn lớn vươn lên" },
    { id: "monochrome-grid", name: "Lưới ô chia cột", short: "Chia cột", cat: "classic", desc: "Vuông vức sắc gọn với vạch ngăn giữa các tab" },
    { id: "double-bevel", name: "Xếp tầng kép 3D", short: "Tầng kép", cat: "featured", desc: "2 tầng bóng xếp lệch nổi bật kiểu khối thẻ" },
    { id: "top-indicator", name: "Vạch báo đỉnh tab", short: "Vạch đỉnh", cat: "classic", desc: "Sát đáy tối giản với gạch sáng trên tab chọn" },
    { id: "festive-ribbon", name: "Thanh ruy-băng nổi", short: "Ruy-băng", cat: "special", desc: "Dải trang trí theo chủ đề ở mép + huy hiệu +" },
    { id: "island-duo", name: "Đảo kép tách giữa", short: "Đảo kép", cat: "featured", desc: "2 cụm tab trái/phải tách riêng ôm nút + giữa" },
    { id: "wave-scoop", name: "Gợn sóng kép trên", short: "Sóng kép", cat: "special", desc: "Mép trên uốn lượn 2 nhịp sóng SVG thật" },
    { id: "trapezoid-deck", name: "Hình thang vát cạnh", short: "Hình thang", cat: "special", desc: "2 cánh vát nghiêng kiểu bảng điều khiển" },
    { id: "floating-rail", name: "Thanh ray mảnh gọn", short: "Ray mảnh", cat: "classic", desc: "Thanh nổi siêu gọn, chấm tròn phát sáng đáy" },
    { id: "hex-hub", name: "Lục giác trung tâm", short: "Lục giác", cat: "special", desc: "Thanh nổi kèm nút + cắt hình lục giác 6 cạnh" },
    { id: "side-tab-stack", name: "Cạnh phải nút viên nang", short: "Nút nang phải", cat: "featured", desc: "Cụm tab lệch trái, nút + viên nang cao bên phải" },
    { id: "bracket-frame", name: "Khung ngoặc 4 góc", short: "Ngoặc góc", cat: "classic", desc: "Thanh nhẹ điểm 4 góc chữ L sắc nét" },
    { id: "pill-underline", name: "Viên thuốc gạch chân", short: "Gạch chân", cat: "classic", desc: "Viên thuốc nổi có thanh gạch dài dưới tab chọn" },
    { id: "step-pedestal", name: "Bục bậc thang giữa", short: "Bục giữa", cat: "special", desc: "Đường cắt bậc thang SVG nâng nổi nút + trung tâm" },
    { id: "aura-ring-dock", name: "Viền đôi nổi khối", short: "Viền đôi", cat: "featured", desc: "Khung viền kép đồng tâm ôm vòng hào quang +" },
  ];

  const HEADER_STYLES = [
    { id: "minimal", name: "Gọn phẳng 1 dòng", short: "Gọn phẳng", cat: "classic", desc: "Thanh phẳng gọn, chỉ đường kẻ mảnh bên dưới" },
    { id: "large-title", name: "Tiêu đề lớn (cuộn thu gọn)", short: "Tiêu đề lớn", cat: "classic", desc: "Chữ lớn kiểu iOS, tự thu gọn khi cuộn xuống" },
    { id: "gradient", name: "Phủ tràn viền", short: "Tràn viền", cat: "featured", desc: "Phủ kín màu chủ đề nối liền xuống sóng" },
    { id: "glass", name: "Kính mờ", short: "Kính mờ", cat: "featured", desc: "Lớp kính trong mờ giữ nguyên sắc thái chủ đề" },
    { id: "rounded", name: "Bo đáy vòm tròn", short: "Bo đáy", cat: "classic", desc: "Bo cong lớn 2 góc dưới tạo dáng mềm mại" },
    { id: "profile", name: "Avatar nổi bật", short: "Avatar lớn", cat: "featured", desc: "Phóng to khung ảnh đại diện tròn có viền sáng" },
    { id: "centered", name: "Tiêu đề căn giữa", short: "Căn giữa", cat: "classic", desc: "Đưa tên & ngày ra chính giữa cân đối" },
    { id: "illustrated", name: "Vòng sáng trang trí", short: "Vòng sáng", cat: "special", desc: "Điểm họa tiết tròn mờ phủ trên nền chủ đề" },
    { id: "dark", name: "Viền nhấn đáy nổi", short: "Nhấn đáy", cat: "classic", desc: "Thanh đậm gọn với dải viền sáng nổi bật mép dưới" },
    { id: "floating", name: "Thẻ nổi có lề", short: "Thẻ nổi", cat: "featured", desc: "Bo tròn 4 góc tách khỏi mép màn hình như thẻ" },
    { id: "split-pill", name: "2 viên nang tách rời", short: "2 viên nang", cat: "featured", desc: "Tách cụm tiêu đề trái & nút thao tác phải" },
    { id: "editorial-serif", name: "Chữ Serif kẻ chỉ", short: "Chữ Serif", cat: "classic", desc: "Font chữ có chân cổ điển + kẻ nhấn chủ đề" },
    { id: "brutalist-box", name: "Khung viền đậm bóng cứng", short: "Bóng cứng", cat: "special", desc: "Cách lề, viền dày & đổ bóng cứng lệch cạnh" },
    { id: "cyber-hud", name: "Khung viền góc kỹ thuật", short: "Góc sắc nét", cat: "special", desc: "Cạnh sắc nét + vạch sáng nhấn viền đáy" },
    { id: "neumorphic", name: "Khối nổi mềm 3D", short: "Nổi mềm", cat: "featured", desc: "Thẻ nổi bo góc đổ bóng 2 chiều êm dịu" },
    { id: "spotlight-accent", name: "Thanh nhấn cạnh trái", short: "Nhấn trái", cat: "classic", desc: "Dải màu nhấn nổi dọc theo cạnh trái thanh" },
    { id: "double-deck", name: "Xếp 2 tầng gọn", short: "2 tầng", cat: "featured", desc: "Tầng trên chào hỏi, tầng dưới dải nút thao tác" },
    { id: "transparent-hero", name: "Trong suốt hòa sóng", short: "Trong suốt", cat: "classic", desc: "Không nền riêng, nằm trực tiếp trên sóng chủ đề" },
    { id: "aurora-mesh", name: "Phủ ánh sáng đa lớp", short: "Ánh đa lớp", cat: "special", desc: "Chồng vệt sáng mờ trên màu nền của chủ đề" },
    { id: "retro-ticket", name: "Khung tem viền đứt", short: "Tem viền đứt", cat: "special", desc: "Cách lề với đường viền đứt nét hoài cổ" },
    { id: "notch-cutout", name: "Khuyết vòm đáy giữa", short: "Khuyết vòm", cat: "special", desc: "Đáy header khoét vòm cong mềm ở trung tâm" },
    { id: "angled-slash", name: "Cắt chéo hiện đại", short: "Cắt chéo", cat: "special", desc: "Cạnh đáy cắt vát nghiêng chéo đầy năng lượng" },
    { id: "dual-stripe", name: "Song viền kẻ kép", short: "Viền kép", cat: "classic", desc: "Hai đường kẻ song song sắc nét dưới đáy" },
    { id: "badge-left", name: "Cụm huy hiệu nổi trái", short: "Huy hiệu trái", cat: "featured", desc: "Bọc cụm avatar & tên vào thẻ pill nổi bên trái" },
    { id: "compact-ticker", name: "Thanh siêu gọn nổi", short: "Siêu gọn", cat: "classic", desc: "Chiều cao mảnh, bo viên thuốc cách lề gọn gàng" },
    { id: "elevated-tab", name: "Chân vòm nhô giữa", short: "Nhô vòm giữa", cat: "featured", desc: "Phần giữa nhô cong nhẹ xuống như thẻ danh mục" },
    { id: "split-corner", name: "Tách 3 cụm riêng biệt", short: "Tách 3 cụm", cat: "special", desc: "Avatar riêng | tiêu đề riêng | nút phải riêng" },
    { id: "corner-ribbon", name: "Cắt vát góc phải 45°", short: "Vát góc phải", cat: "special", desc: "Cắt chéo dứt khoát góc phải dưới kiểu kỹ thuật" },
    { id: "magazine-rule", name: "Kiểu tạp chí (2 vạch)", short: "Tạp chí", cat: "classic", desc: "Vạch kẻ trên + dưới rõ ràng, khoảng cách chữ rộng" },
    { id: "bubble-cloud", name: "Đáy vòm kép gợn", short: "Vòm kép", cat: "featured", desc: "Bo tròn 2 nhịp đáy kép mềm mại tinh tế" },
  ];

  const WAVE_STYLES = [
    { id: "single-wave", name: "Single Wave", short: "Sóng đơn", cat: "classic", desc: "Một đường sóng uốn nhẹ thanh thoát" },
    { id: "double-wave", name: "Double Wave", short: "Sóng kép", cat: "classic", desc: "Hai lớp sóng chồng mờ có chiều sâu" },
    { id: "multi-wave", name: "Multi Wave", short: "Sóng nhiều lớp", cat: "featured", desc: "Ba tầng sóng nhịp nhàng chồng nhau" },
    { id: "organic-curve", name: "Organic Curve", short: "Cong mềm", cat: "classic", desc: "Đường cong tự nhiên mềm mại uyển chuyển" },
    { id: "diagonal", name: "Diagonal Divider", short: "Đường chéo", cat: "classic", desc: "Đường cắt chéo sắc gọn hiện đại" },
    { id: "zigzag", name: "Zigzag Divider", short: "Răng cưa", cat: "special", desc: "Nhịp răng cưa năng động trẻ trung" },
    { id: "scalloped", name: "Scalloped Divider", short: "Vòm bán nguyệt", cat: "featured", desc: "Dãy vòm tròn nối tiếp nhau đều đặn" },
    { id: "cloud", name: "Cloud Shape", short: "Đám mây", cat: "featured", desc: "Đường mây bồng bềnh mềm mịn" },
    { id: "blob", name: "Blob Shape", short: "Khối hữu cơ", cat: "special", desc: "Mảng khối bất đối xứng nghệ thuật" },
    { id: "straight-shadow", name: "Straight Shadow", short: "Thẳng đổ bóng", cat: "classic", desc: "Mép cắt thẳng + dải bóng mềm tinh tế" },
    { id: "arch-dome", name: "Arch Dome", short: "Vòm cung", cat: "featured", desc: "Vòm kiến trúc đối xứng thanh lịch" },
    { id: "dual-diagonal", name: "Dual Diagonal", short: "Chéo giao cắt", cat: "featured", desc: "Hai lớp cắt chéo ngược chiều tinh tế" },
    { id: "mountain-peaks", name: "Mountain Peaks", short: "Đỉnh núi", cat: "special", desc: "Dãy núi nhấp nhô 2 tầng có chiều sâu" },
    { id: "stepped-pixels", name: "Stepped Pixels", short: "Bậc Pixel", cat: "special", desc: "Rìa bậc thang phong cách 8-bit" },
    { id: "ribbon-notch", name: "Ribbon Notch", short: "Khía chữ V", cat: "special", desc: "Khía nhọn hình đuôi ruy-băng ở giữa" },
    { id: "bubbles", name: "Floating Bubbles", short: "Bong bóng", cat: "featured", desc: "Cụm bong bóng tròn xếp lớp sinh động" },
    { id: "layered-paper", name: "Layered Paper", short: "Giấy xếp lớp", cat: "featured", desc: "3 lớp mép giấy origami gợn nhẹ" },
    { id: "curtain-drape", name: "Curtain Drape", short: "Màn rủ", cat: "special", desc: "2 màn cong mở nhẹ từ trung tâm" },
    { id: "tilt-curve", name: "Tilt Horizon", short: "Chân trời nghiêng", cat: "classic", desc: "Đường chữ S nghiêng hiện đại" },
    { id: "clean-fade", name: "Gradient Fade", short: "Chuyển mờ dần", cat: "classic", desc: "Tan mượt xuống nền không đường cắt" },
    { id: "heartbeat-pulse", name: "Nhịp sóng xung", short: "Nhịp xung", cat: "special", desc: "Đường nhịp tim tài chính sắc nét chuyển động" },
    { id: "aurora-ribbons", name: "Dải lụa cực quang", short: "Lụa 3 lớp", cat: "featured", desc: "Ba dải lụa dài uyển chuyển trôi lệch pha" },
    { id: "drip-drops", name: "Giọt sương rủ mềm", short: "Giọt sương", cat: "special", desc: "Đường rủ giọt tròn mượt mà tinh nghịch" },
    { id: "castle-battlement", name: "Răng tường thành", short: "Tường thành", cat: "special", desc: "Nhịp ô vuông đều phong cách kiến trúc cổ" },
    { id: "lotus-petals", name: "Cánh hoa sen", short: "Hoa sen", cat: "featured", desc: "Chuỗi cánh vòm nhọn nối tiếp thanh thoát" },
    { id: "film-sprocket", name: "Răng thước phim", short: "Thước phim", cat: "special", desc: "Họa tiết rìa răng cưa phim nhựa đều nhịp" },
    { id: "sine-harmonics", name: "Sóng điều hòa", short: "Điều hòa", cat: "classic", desc: "Hai nhịp sóng sin giao thoa mượt mà" },
    { id: "prism-shards", name: "Mảnh pha lê nhọn", short: "Pha lê", cat: "special", desc: "Đường cắt góc cạnh sắc như tinh thể băng" },
    { id: "star-garland", name: "Dây đèn lễ hội", short: "Dây đèn", cat: "featured", desc: "Đường dây võng đều kết hợp chóp sáng nhỏ" },
    { id: "horizon-glow", name: "Chân trời tỏa sáng", short: "Chân trời", cat: "classic", desc: "Vòm ngang rộng kèm lớp hào quang mờ" },
  ];

  // Seamless repeating SVG path geometry for all 20 Bottom Decorations
  const WAVE_PATHS = {
    "single-wave": { mode: "scroll", front: "M0,0 L1440,0 L1440,70 C1080,106 360,34 0,70 Z", back: "", extra: "" },
    "double-wave": { mode: "scroll", front: "M0,0 L1440,0 L1440,74 C1200,102 960,46 720,74 C480,102 240,46 0,74 Z", back: "M0,0 L1440,0 L1440,84 C1200,56 960,110 720,84 C480,56 240,110 0,84 Z", extra: "" },
    "multi-wave": { mode: "scroll", front: "M0,0 L1440,0 L1440,62 C1200,88 960,38 720,62 C480,88 240,38 0,62 Z", back: "M0,0 L1440,0 L1440,76 C1200,52 960,100 720,76 C480,52 240,100 0,76 Z", extra: "M0,0 L1440,0 L1440,88 C1200,108 960,68 720,88 C480,108 240,68 0,88 Z" },
    "organic-curve": { mode: "scroll", front: "M0,0 L1440,0 L1440,74 C1260,104 1020,42 780,74 C540,106 240,44 0,74 Z", back: "M0,0 L1440,0 L1440,84 C1180,54 940,108 700,80 C460,52 220,106 0,84 Z", extra: "" },
    diagonal: { mode: "sway", front: "M0,0 L1440,0 L1440,48 L0,96 Z", back: "M0,0 L1440,0 L1440,62 L0,100 Z", extra: "" },
    zigzag: { mode: "scroll", front: "M0,0 L1440,0 L1440,72 L1350,96 L1260,72 L1170,96 L1080,72 L990,96 L900,72 L810,96 L720,72 L630,96 L540,72 L450,96 L360,72 L270,96 L180,72 L90,96 L0,72 Z", back: "M0,0 L1440,0 L1440,94 L1350,68 L1260,94 L1170,68 L1080,94 L990,68 L900,94 L810,68 L720,94 L630,68 L540,94 L450,68 L360,94 L270,68 L180,94 L90,68 L0,94 Z", extra: "" },
    scalloped: { mode: "scroll", front: "M0,0 L1440,0 L1440,70 A90,28 0 0,1 1260,70 A90,28 0 0,1 1080,70 A90,28 0 0,1 900,70 A90,28 0 0,1 720,70 A90,28 0 0,1 540,70 A90,28 0 0,1 360,70 A90,28 0 0,1 180,70 A90,28 0 0,1 0,70 Z", back: "M0,0 L1440,0 L1440,80 A90,24 0 0,1 1260,80 A90,24 0 0,1 1080,80 A90,24 0 0,1 900,80 A90,24 0 0,1 720,80 A90,24 0 0,1 540,80 A90,24 0 0,1 360,80 A90,24 0 0,1 180,80 A90,24 0 0,1 0,80 Z", extra: "" },
    cloud: { mode: "scroll", front: "M0,0 L1440,0 L1440,72 C1390,98 1310,98 1260,72 C1210,104 1110,104 1060,72 C1000,100 900,100 840,72 C780,104 680,104 620,72 C560,100 460,100 400,72 C340,104 240,104 180,72 C130,98 50,98 0,72 Z", back: "M0,0 L1440,0 L1440,82 C1370,104 1270,104 1200,82 C1120,108 1000,108 920,82 C840,108 720,108 640,82 C560,108 440,108 360,82 C280,108 160,108 80,82 C50,98 20,98 0,82 Z", extra: "" },
    blob: { mode: "scroll", front: "M0,0 L1440,0 L1440,70 C1300,108 1120,34 960,74 C800,112 640,94 480,58 C320,22 140,104 0,70 Z", back: "M0,0 L1440,0 L1440,80 C1280,40 1080,112 900,74 C720,36 520,110 320,74 C160,46 80,100 0,80 Z", extra: "" },
    "straight-shadow": { mode: "breathe", front: "M0,0 L1440,0 L1440,84 L0,84 Z", back: "M0,0 L1440,0 L1440,92 L0,92 Z", extra: "" },
    "arch-dome": { mode: "breathe", front: "M0,0 L1440,0 L1440,60 Q720,124 0,60 Z", back: "M0,0 L1440,0 L1440,74 Q720,118 0,74 Z", extra: "" },
    "dual-diagonal": { mode: "sway", front: "M0,0 L1440,0 L1440,46 L0,90 Z", back: "M0,0 L1440,0 L1440,94 L0,48 Z", extra: "" },
    "mountain-peaks": { mode: "scroll", front: "M0,0 L1440,0 L1440,74 L1240,44 L1020,88 L820,40 L590,88 L370,44 L170,86 L0,74 Z", back: "M0,0 L1440,0 L1440,82 L1180,94 L940,52 L700,94 L460,52 L240,94 L0,82 Z", extra: "" },
    "stepped-pixels": { mode: "scroll", front: "M0,0 L1440,0 L1440,72 L1320,72 L1320,90 L1140,90 L1140,66 L960,66 L960,90 L780,90 L780,68 L600,68 L600,88 L420,88 L420,66 L240,66 L240,90 L120,90 L120,72 L0,72 Z", back: "M0,0 L1440,0 L1440,84 L1260,84 L1260,96 L1050,96 L1050,80 L840,80 L840,96 L630,96 L630,80 L420,80 L420,96 L210,96 L210,84 L0,84 Z", extra: "" },
    "ribbon-notch": { mode: "breathe", front: "M0,0 L1440,0 L1440,94 L720,54 L0,94 Z", back: "M0,0 L1440,0 L1440,82 L720,74 L0,82 Z", extra: "" },
    bubbles: { mode: "scroll", front: "M0,0 L1440,0 L1440,74 C1360,74 1340,96 1260,96 C1180,96 1160,64 1080,64 C1000,64 980,96 890,96 C800,96 780,66 690,66 C600,66 570,96 470,96 C370,96 350,62 260,62 C170,62 150,92 70,92 C30,92 15,78 0,74 Z", back: "M0,0 L1440,0 L1440,84 C1320,100 1220,66 1120,86 C1000,104 880,68 740,88 C620,104 490,64 360,86 C230,104 110,70 0,84 Z", extra: "M0,0 L1440,0 L1440,92 C1250,74 1080,108 900,88 C710,70 530,108 330,90 C170,76 70,104 0,92 Z" },
    "layered-paper": { mode: "scroll", front: "M0,0 L1440,0 L1440,62 Q1080,42 720,62 T0,62 Z", back: "M0,0 L1440,0 L1440,78 Q1080,98 720,78 T0,78 Z", extra: "M0,0 L1440,0 L1440,90 Q1080,74 720,90 T0,90 Z" },
    "curtain-drape": { mode: "breathe", front: "M0,0 L1440,0 L1440,90 Q1080,96 720,46 Q360,96 0,90 Z", back: "M0,0 L1440,0 L1440,78 Q1080,104 720,64 Q360,104 0,78 Z", extra: "" },
    "tilt-curve": { mode: "scroll", front: "M0,0 L1440,0 L1440,70 C1080,30 360,110 0,70 Z", back: "M0,0 L1440,0 L1440,80 C1080,112 360,42 0,80 Z", extra: "" },
    "clean-fade": { mode: "fade", front: "M0,0 L1440,0 L1440,100 L0,100 Z", back: "", extra: "" },
    "heartbeat-pulse": { mode: "scroll", front: "M0,0 L1440,0 L1440,66 L1220,66 L1185,40 L1150,94 L1115,52 L1085,66 L720,66 L500,66 L465,40 L430,94 L395,52 L365,66 L0,66 Z", back: "M0,0 L1440,0 L1440,76 L1120,76 L1080,58 L1045,92 L1010,76 L720,76 L400,76 L360,58 L325,92 L290,76 L0,76 Z", extra: "" },
    "aurora-ribbons": { mode: "scroll", front: "M0,0 L1440,0 L1440,56 Q1260,92 1080,56 T720,56 T360,56 T0,56 Z", back: "M0,0 L1440,0 L1440,72 Q1260,40 1080,72 T720,72 T360,72 T0,72 Z", extra: "M0,0 L1440,0 L1440,86 Q1260,108 1080,86 T720,86 T360,86 T0,86 Z" },
    "drip-drops": { mode: "scroll", front: "M0,0 L1440,0 L1440,52 L1340,52 Q1320,96 1300,52 L1120,52 Q1100,102 1080,52 L900,52 Q880,88 860,52 L720,52 L620,52 Q600,96 580,52 L400,52 Q380,102 360,52 L180,52 Q160,88 140,52 L0,52 Z", back: "M0,0 L1440,0 L1440,66 L1220,66 Q1200,98 1180,66 L800,66 Q780,98 760,66 L480,66 Q460,98 440,66 L0,66 Z", extra: "" },
    "castle-battlement": { mode: "scroll", front: "M0,0 L1440,0 L1440,64 L1320,64 L1320,90 L1200,90 L1200,64 L1080,64 L1080,90 L960,90 L960,64 L840,64 L840,90 L720,90 L720,64 L600,64 L600,90 L480,90 L480,64 L360,64 L360,90 L240,90 L240,64 L120,64 L120,90 L0,90 Z", back: "M0,0 L1440,0 L1440,78 L1260,78 L1260,96 L1140,96 L1140,78 L900,78 L900,96 L780,96 L780,78 L540,78 L540,96 L420,96 L420,78 L180,78 L180,96 L60,96 L60,78 L0,78 Z", extra: "" },
    "lotus-petals": { mode: "scroll", front: "M0,0 L1440,0 L1440,78 Q1350,104 1260,54 Q1170,104 1080,78 Q990,104 900,54 Q810,104 720,78 Q630,104 540,54 Q450,104 360,78 Q270,104 180,54 Q90,104 0,78 Z", back: "M0,0 L1440,0 L1440,86 Q1260,60 1080,88 Q900,60 720,88 Q540,60 360,88 Q180,60 0,86 Z", extra: "" },
    "film-sprocket": { mode: "scroll", front: "M0,0 L1440,0 L1440,70 L1380,70 L1360,92 L1300,92 L1280,70 L1200,70 L1180,92 L1120,92 L1100,70 L1020,70 L1000,92 L940,92 L920,70 L840,70 L820,92 L760,92 L740,70 L660,70 L640,92 L580,92 L560,70 L480,70 L460,92 L400,92 L380,70 L300,70 L280,92 L220,92 L200,70 L120,70 L100,92 L40,92 L20,70 L0,70 Z", back: "M0,0 L1440,0 L1440,82 L0,82 Z", extra: "" },
    "sine-harmonics": { mode: "scroll", front: "M0,0 L1440,0 L1440,68 C1320,38 1200,98 1080,68 C960,38 840,98 720,68 C600,38 480,98 360,68 C240,38 120,98 0,68 Z", back: "M0,0 L1440,0 L1440,76 C1320,104 1200,48 1080,76 C960,104 840,48 720,76 C600,104 480,48 360,76 C240,104 120,48 0,76 Z", extra: "" },
    "prism-shards": { mode: "scroll", front: "M0,0 L1440,0 L1440,60 L1320,96 L1180,48 L1040,92 L900,42 L720,88 L540,44 L380,96 L220,48 L90,90 L0,60 Z", back: "M0,0 L1440,0 L1440,74 L1260,44 L1080,96 L880,52 L720,94 L520,50 L320,96 L160,46 L0,74 Z", extra: "" },
    "star-garland": { mode: "scroll", front: "M0,0 L1440,0 L1440,56 Q1260,102 1080,56 Q900,102 720,56 Q540,102 360,56 Q180,102 0,56 Z", back: "M0,0 L1440,0 L1440,68 Q1260,106 1080,68 Q900,106 720,68 Q540,106 360,68 Q180,106 0,68 Z", extra: "M0,0 L1440,0 L1440,76 L1260,94 L1080,76 L900,94 L720,76 L540,94 L360,76 L180,94 L0,76 Z" },
    "horizon-glow": { mode: "breathe", front: "M0,0 L1440,0 L1440,78 Q720,38 0,78 Z", back: "M0,0 L1440,0 L1440,90 Q720,56 0,90 Z", extra: "" },
  };

  // Pure SVG mask + stroke silhouettes for shaped Bottom Nav skeletons.
  // The fill layer uses CSS `background: var(--fm-nav-bg)` so gradients (Noel,
  // Tet, Aurora, Vaporwave, Pastel Candy, Oceanic, etc.) paint seamlessly!
  const NAV_SHAPE_SPECS = {
    "center-notch": {
      vb: "0 0 400 72",
      d: "M22,14 H140 C158,14 164,19 170,32 C177,47 187,54 200,54 C213,54 223,47 230,32 C236,19 242,14 260,14 H378 Q400,14 400,36 V50 Q400,72 378,72 H22 Q0,72 0,50 V36 Q0,14 22,14 Z",
      strokeWidth: 2.2,
    },
    "curved-nav": {
      vb: "0 0 400 76",
      d: "M0,30 Q105,22 152,9 Q200,-6 248,9 Q295,22 400,30 V76 H0 Z",
      strokeWidth: 2.2,
    },
    "chamfer-hud": {
      vb: "0 0 400 66",
      d: "M16,1 L384,1 L399,16 L399,50 L384,65 L16,65 L1,50 L1,16 Z",
      strokeWidth: 2.6,
    },
    "wave-scoop": {
      vb: "0 0 400 72",
      d: "M0,26 Q65,12 130,24 Q200,38 270,24 Q335,12 400,26 V72 H0 Z",
      strokeWidth: 2.2,
    },
    "trapezoid-deck": {
      vb: "0 0 400 66",
      d: "M28,2 H372 L399,64 H1 Z",
      strokeWidth: 2.4,
    },
    "step-pedestal": {
      vb: "0 0 400 72",
      d: "M18,22 H146 L154,8 H246 L254,22 H382 Q399,22 399,39 V55 Q399,71 382,71 H18 Q1,71 1,55 V39 Q1,22 18,22 Z",
      strokeWidth: 2.2,
    },
  };

  function makeShapeMaskUri(spec) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${spec.vb}' preserveAspectRatio='none'><path fill='black' d='${spec.d}'/></svg>`;
    return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
  }

  function buildNavShapeMarkup(navStyle) {
    const spec = NAV_SHAPE_SPECS[navStyle];
    if (!spec) return "";
    const mask = makeShapeMaskUri(spec).replace(/"/g, "&quot;");
    return `<div class="ap-nav-shape-fill" style="-webkit-mask-image:${mask};mask-image:${mask}"></div>`
      + `<svg class="ap-nav-shape-stroke" viewBox="${spec.vb}" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true">`
      + `<path class="ap-nav-svg-path" d="${spec.d}" fill="none" stroke-width="${spec.strokeWidth}"/></svg>`;
  }

  // Exported map for legacy checks/callers
  const NAV_SHAPE_SVGS = Object.fromEntries(
    Object.keys(NAV_SHAPE_SPECS).map((k) => [k, buildNavShapeMarkup(k)])
  );

  const SHADOW_LABELS = ["Tắt", "Nhẹ", "Vừa", "Đậm"];

  // Style/shape-only configuration (ZERO custom colors — painted by active theme!)
  const DEFAULT_APPEARANCE = {
    navStyle: "auto",
    headerStyle: "auto",
    waveStyle: "auto",
    radius: null,
    shadow: 2,
    glassOpacity: 82,
    effects: true,
    liveApply: true,
  };

  const VALID_NAV = new Set(["auto", ...NAV_STYLES.map((x) => x.id)]);
  const VALID_HDR = new Set(["auto", ...HEADER_STYLES.map((x) => x.id)]);
  const VALID_WAVE = new Set(["auto", ...WAVE_STYLES.map((x) => x.id)]);

  let _draft = null;
  let _savedSnapshot = null;
  const _activeCats = { nav: "all", header: "all", wave: "all" };

  function safeGetLS(k) {
    try { return typeof localStorage !== "undefined" ? localStorage.getItem(k) : null; } catch (_) { return null; }
  }
  function safeSetLS(k, v) {
    try { if (typeof localStorage !== "undefined") localStorage.setItem(k, v); } catch (_) {}
  }

  function normalizeAppearance(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    const shadowRaw = Math.round(Number(src.shadow));
    const glassRaw = Math.round(Number(src.glassOpacity));
    const radRaw = src.radius === null || src.radius === undefined || src.radius === "" ? null : Math.round(Number(src.radius));
    return {
      navStyle: VALID_NAV.has(src.navStyle) ? src.navStyle : "auto",
      headerStyle: VALID_HDR.has(src.headerStyle) ? src.headerStyle : "auto",
      waveStyle: VALID_WAVE.has(src.waveStyle) ? src.waveStyle : "auto",
      radius: radRaw !== null && Number.isFinite(radRaw) ? Math.max(0, Math.min(28, radRaw)) : null,
      shadow: Number.isFinite(shadowRaw) ? Math.max(0, Math.min(3, shadowRaw)) : 2,
      glassOpacity: Number.isFinite(glassRaw) ? Math.max(35, Math.min(100, glassRaw)) : 82,
      effects: src.effects !== false,
      liveApply: src.liveApply !== false,
    };
  }

  function readSavedAppearance() {
    if (typeof State !== "undefined" && State.settings && State.settings.appearance) {
      return normalizeAppearance(State.settings.appearance);
    }
    const raw = safeGetLS(LS_KEY);
    if (raw) {
      try { return normalizeAppearance(JSON.parse(raw)); } catch (_) {}
    }
    return { ...DEFAULT_APPEARANCE };
  }

  function makeMaskDataUri(pathD) {
    if (!pathD) return "none";
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 100' preserveAspectRatio='none'><path fill='black' d='${pathD}'/></svg>`;
    return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
  }

  function setStyleProp(el, prop, val) {
    if (el && el.style && typeof el.style.setProperty === "function") el.style.setProperty(prop, val);
  }
  function delStyleProp(el, prop) {
    if (el && el.style && typeof el.style.removeProperty === "function") el.style.removeProperty(prop);
    else if (el && el.style && el.style._props) delete el.style._props[prop];
  }
  function delAttr(el, attr) {
    if (el && typeof el.removeAttribute === "function") el.removeAttribute(attr);
  }

  function ensureWaveExtraLayer() {
    if (typeof document === "undefined") return;
    const waveRoot = document.getElementById("appWaveHeader");
    if (waveRoot && !waveRoot.querySelector(".wave-layer-extra")) {
      const extra = document.createElement("div");
      extra.className = "wave-layer wave-layer-extra";
      waveRoot.insertBefore(extra, waveRoot.firstChild);
    }
  }

  function ensureNavCustomShapeLayer(navStyle) {
    if (typeof document === "undefined") return;
    const navBar = document.getElementById("appBottomNavBar");
    if (!navBar) return;
    let holder = navBar.querySelector("#navCustomShapeBg");
    const markup = NAV_SHAPE_SVGS[navStyle] || "";
    if (markup) {
      if (!holder) {
        holder = document.createElement("div");
        holder.id = "navCustomShapeBg";
        holder.className = "nav-custom-shape-bg";
        holder.setAttribute("aria-hidden", "true");
        navBar.insertBefore(holder, navBar.firstChild);
      }
      if (holder.dataset.shape !== navStyle) {
        holder.innerHTML = markup;
        holder.dataset.shape = navStyle;
      }
      holder.style.display = "block";
    } else if (holder) {
      holder.style.display = "none";
      holder.dataset.shape = "";
    }
  }

  function applyAppearanceToDom(raw = null) {
    if (typeof document === "undefined" || !document.documentElement) return normalizeAppearance(raw || DEFAULT_APPEARANCE);
    const ap = normalizeAppearance(raw || readSavedAppearance());
    const root = document.documentElement;

    if (ap.navStyle === "auto") delAttr(root, "data-nav-style");
    else root.setAttribute("data-nav-style", ap.navStyle);

    if (ap.headerStyle === "auto") delAttr(root, "data-header-style");
    else root.setAttribute("data-header-style", ap.headerStyle);

    if (ap.waveStyle === "auto") delAttr(root, "data-wave-style");
    else root.setAttribute("data-wave-style", ap.waveStyle);

    root.setAttribute("data-ap-effects", ap.effects ? "1" : "0");
    root.setAttribute("data-ap-shadow", String(ap.shadow));
    setStyleProp(root, "--ap-glass-alpha", (ap.glassOpacity / 100).toFixed(2));
    setStyleProp(root, "--ap-shadow-mult", ap.shadow === 0 ? "0" : ap.shadow === 1 ? "0.45" : ap.shadow === 2 ? "1" : "1.55");

    // Purge any legacy custom color attributes/properties from older versions
    ["data-ap-custom-primary", "data-ap-custom-bg", "data-ap-custom-icon"].forEach((a) => delAttr(root, a));
    ["--ap-primary", "--ap-primary-rgb", "--ap-primary-dark", "--ap-primary-light", "--ap-primary-ink", "--ap-bg", "--ap-card-bg", "--ap-text", "--ap-icon"].forEach((p) => delStyleProp(root, p));

    // Sync exact SVG mask + border stroke for shaped bottom nav skeletons
    ensureNavCustomShapeLayer(ap.navStyle);

    // Wave SVG mask injection + motion mode flag
    if (ap.waveStyle !== "auto" && WAVE_PATHS[ap.waveStyle]) {
      ensureWaveExtraLayer();
      const wp = WAVE_PATHS[ap.waveStyle];
      setStyleProp(root, "--ap-wave-front-mask", makeMaskDataUri(wp.front));
      setStyleProp(root, "--ap-wave-back-mask", makeMaskDataUri(wp.back));
      setStyleProp(root, "--ap-wave-extra-mask", makeMaskDataUri(wp.extra));
      root.setAttribute("data-ap-wave-has-back", wp.back ? "1" : "0");
      root.setAttribute("data-ap-wave-has-extra", wp.extra ? "1" : "0");
      root.setAttribute("data-ap-wave-mode", wp.mode || "scroll");
    } else {
      delStyleProp(root, "--ap-wave-front-mask");
      delStyleProp(root, "--ap-wave-back-mask");
      delStyleProp(root, "--ap-wave-extra-mask");
      delAttr(root, "data-ap-wave-has-back");
      delAttr(root, "data-ap-wave-has-extra");
      delAttr(root, "data-ap-wave-mode");
    }

    // Custom radius override (geometry only, never alters theme colors)
    if (ap.radius !== null) {
      root.setAttribute("data-ap-custom-radius", "1");
      setStyleProp(root, "--ap-radius", `${ap.radius}px`);
      setStyleProp(root, "--fm-card-radius", `${ap.radius}px`);
      setStyleProp(root, "--fm-input-radius", `${Math.max(4, Math.min(20, Math.round(ap.radius * 0.72)))}px`);
      setStyleProp(root, "--radius-md", `${Math.max(4, Math.round(ap.radius * 0.8))}px`);
    } else {
      delAttr(root, "data-ap-custom-radius");
      delStyleProp(root, "--ap-radius");
      delStyleProp(root, "--fm-card-radius");
      delStyleProp(root, "--fm-input-radius");
      delStyleProp(root, "--radius-md");
    }

    if (typeof window.FinMasterMotion?.syncLiquidNavPill === "function") {
      try { window.FinMasterMotion.syncLiquidNavPill(true); } catch (_) {}
    }

    return ap;
  }

  async function saveAppearance(ap) {
    const clean = normalizeAppearance(ap);
    safeSetLS(LS_KEY, JSON.stringify(clean));
    if (typeof State !== "undefined" && State.settings) {
      State.settings.appearance = { ...clean };
    }
    if (typeof DB !== "undefined" && DB.put) {
      try { await DB.put("settings", { key: "appearance", value: { ...clean } }); } catch (_) {}
    }
    return clean;
  }

  /* ------------------------------------------------------------------------
     CRISP PURE-SKELETON SVG THUMBNAILS (60 ILLUSTRATIONS)
     Painted dynamically using active UI Style Theme skin variables!
     ------------------------------------------------------------------------ */
  function buildNavThumbSvg(id) {
    const bar = "var(--fm-nav-bg-solid, var(--bg-card, #ffffff))";
    const bd = "var(--fm-nav-border-col, var(--border-card, #cbd5e1))";
    const item = "var(--fm-nav-item-color, var(--text-secondary, #64748b))";
    const act = "var(--fm-nav-active-col, var(--primary, #0f766e))";
    const actBg = "var(--fm-nav-active-bg, var(--primary-light, rgba(15,118,110,0.16)))";
    const accent = "var(--fm-nav-accent, var(--primary, #0f766e))";
    const cta = "var(--fm-nav-accent, var(--primary, #0f766e))";
    const ctaRim = "var(--fm-nav-cta-border, #ffffff)";
    const bg = "var(--bg-card-subtle, #eef2f6)";
    const dots = (y = 29) => [16, 34, 66, 84].map((x, i) =>
      `<rect x="${x - 4}" y="${y - 4}" width="8" height="5" rx="2" fill="${i === 0 ? act : item}" opacity="${i === 0 ? 1 : 0.62}"/>`
    ).join("");
    let body = "";
    switch (id) {
      case "minimal-bar":
        body = `<rect x="0" y="20" width="100" height="22" fill="${bar}"/><line x1="0" y1="20" x2="100" y2="20" stroke="${bd}" stroke-width="1"/>${dots(31)}<rect x="44" y="24" width="12" height="12" rx="3" fill="${cta}"/>`;
        break;
      case "floating-pill":
        body = `<rect x="6" y="18" width="88" height="20" rx="10" fill="${bar}" stroke="${bd}" stroke-width="1"/>${dots(29)}<circle cx="50" cy="28" r="7" fill="${cta}" stroke="${ctaRim}" stroke-width="1"/>`;
        break;
      case "center-notch":
        body = `<path d="M4,20 H36 Q42,20 44,28 Q50,36 56,28 Q58,20 64,20 H96 Q100,20 100,24 V38 Q100,42 96,42 H4 Q0,42 0,38 V24 Q0,20 4,20 Z" fill="${bar}" stroke="${bd}" stroke-width="1"/>${dots(32)}<circle cx="50" cy="20" r="8" fill="${cta}" stroke="${bg}" stroke-width="1.8"/>`;
        break;
      case "glassmorphism":
        body = `<circle cx="28" cy="28" r="14" fill="${accent}" opacity="0.28"/><circle cx="74" cy="26" r="12" fill="${accent}" opacity="0.2"/><rect x="6" y="17" width="88" height="21" rx="10" fill="${bar}" fill-opacity="0.62" stroke="${bd}" stroke-width="1.2"/>${dots(28)}<circle cx="50" cy="27.5" r="7" fill="${cta}"/>`;
        break;
      case "active-capsule":
        body = `<rect x="6" y="18" width="88" height="20" rx="10" fill="${bar}" stroke="${bd}" stroke-width="0.9"/><rect x="10" y="22" width="16" height="12" rx="6" fill="${actBg}" stroke="${accent}" stroke-width="0.8"/>${dots(29)}<circle cx="50" cy="28" r="6.5" fill="${cta}"/>`;
        break;
      case "material-nav":
        body = `<rect x="0" y="18" width="100" height="24" fill="${bar}"/><line x1="0" y1="18" x2="100" y2="18" stroke="${bd}" stroke-width="0.8"/><rect x="9" y="23" width="16" height="8" rx="4" fill="${actBg}"/>${dots(28)}<rect x="43" y="22" width="14" height="14" rx="4.5" fill="${cta}"/>`;
        break;
      case "curved-nav":
        body = `<path d="M0,28 Q26,25 38,19 Q50,12 62,19 Q74,25 100,28 V42 H0 Z" fill="${bar}" stroke="${bd}" stroke-width="1"/>${dots(33)}<circle cx="50" cy="18" r="8" fill="${cta}" stroke="${ctaRim}" stroke-width="1.6"/>`;
        break;
      case "neumorphism":
        body = `<rect x="7" y="18" width="86" height="19" rx="9" fill="${bar}" stroke="${bd}" stroke-width="1.2"/><rect x="12" y="23" width="10" height="9" rx="3" fill="${actBg}"/>${dots(28)}<circle cx="50" cy="27.5" r="7" fill="${bar}" stroke="${accent}" stroke-width="1.6"/>`;
        break;
      case "neon-dark":
        body = `<rect x="6" y="18" width="88" height="20" rx="10" fill="${bar}" stroke="${accent}" stroke-width="1.8" opacity="0.98"/>${dots(29)}<circle cx="50" cy="28" r="6.8" fill="${cta}" stroke="${ctaRim}" stroke-width="1.1"/>`;
        break;
      case "transparent-nav":
        body = `<line x1="8" y1="14" x2="92" y2="14" stroke="${bd}" stroke-dasharray="3 2" stroke-width="1"/><line x1="8" y1="22" x2="72" y2="22" stroke="${bd}" stroke-width="1" opacity="0.6"/>${dots(30)}<circle cx="50" cy="29" r="6.5" fill="none" stroke="${accent}" stroke-width="1.8"/>`;
        break;
      case "split-dock":
        body = `<rect x="5" y="18" width="66" height="20" rx="10" fill="${bar}" stroke="${bd}" stroke-width="1"/><rect x="11" y="25" width="9" height="6" rx="2" fill="${act}"/><rect x="26" y="25" width="9" height="6" rx="2" fill="${item}" opacity="0.6"/><rect x="41" y="25" width="9" height="6" rx="2" fill="${item}" opacity="0.6"/><rect x="56" y="25" width="9" height="6" rx="2" fill="${item}" opacity="0.6"/><circle cx="85" cy="28" r="10" fill="${cta}" stroke="${ctaRim}" stroke-width="1.2"/>`;
        break;
      case "brutalist-pop":
        body = `<rect x="8" y="20" width="85" height="18" rx="4" fill="${bd}"/><rect x="6" y="18" width="85" height="18" rx="4" fill="${bar}" stroke="${bd}" stroke-width="1.8"/>${dots(28)}<rect x="43" y="20" width="13" height="13" rx="2" fill="${cta}" stroke="${bd}" stroke-width="1.4"/>`;
        break;
      case "chamfer-hud":
        body = `<polygon points="12,18 88,18 94,24 94,34 88,40 12,40 6,34 6,24" fill="${bar}" stroke="${bd}" stroke-width="1.5"/>${dots(30)}<rect x="44" y="23" width="12" height="12" rx="2" transform="rotate(45 50 29)" fill="${cta}" stroke="${ctaRim}" stroke-width="1"/>`;
        break;
      case "royal-gold":
        body = `<rect x="6" y="18" width="88" height="20" rx="2" fill="${bar}" stroke="${bd}" stroke-width="1.2"/><line x1="6" y1="18" x2="94" y2="18" stroke="${accent}" stroke-width="2"/>${dots(29)}<rect x="44" y="22" width="12" height="12" rx="2" transform="rotate(45 50 28)" fill="${cta}" stroke="${ctaRim}" stroke-width="1"/>`;
        break;
      case "retro-cassette":
        body = `<rect x="6" y="22" width="88" height="17" rx="5" fill="${bd}" opacity="0.55"/><rect x="6" y="18" width="88" height="18" rx="5" fill="${bar}" stroke="${bd}" stroke-width="1.2"/>${dots(29)}<circle cx="50" cy="18" r="8" fill="${cta}" stroke="${ctaRim}" stroke-width="1.5"/>`;
        break;
      case "candy-macaron":
        body = `<rect x="6" y="18" width="88" height="20" rx="10" fill="${bar}" stroke="${bd}" stroke-width="1.4"/>${dots(29)}<circle cx="50" cy="18" r="8" fill="${cta}" stroke="${ctaRim}" stroke-width="1.5"/>`;
        break;
      case "monochrome-grid":
        body = `<rect x="6" y="18" width="88" height="20" rx="2" fill="${bar}" stroke="${bd}" stroke-width="1.4"/><line x1="25" y1="18" x2="25" y2="38" stroke="${bd}" stroke-width="0.8"/><line x1="41" y1="18" x2="41" y2="38" stroke="${bd}" stroke-width="0.8"/><line x1="59" y1="18" x2="59" y2="38" stroke="${bd}" stroke-width="0.8"/><line x1="75" y1="18" x2="75" y2="38" stroke="${bd}" stroke-width="0.8"/>${dots(29)}<rect x="44" y="22" width="12" height="12" rx="2" fill="${cta}"/>`;
        break;
      case "double-bevel":
        body = `<rect x="6" y="22" width="88" height="16" rx="5" fill="${bd}" opacity="0.5"/><rect x="6" y="19" width="88" height="16" rx="5" fill="${accent}" opacity="0.35"/><rect x="6" y="16" width="88" height="16" rx="5" fill="${bar}" stroke="${bd}" stroke-width="1"/>${dots(25)}<rect x="44" y="18" width="12" height="12" rx="3" fill="${cta}"/>`;
        break;
      case "top-indicator":
        body = `<rect x="0" y="19" width="100" height="23" fill="${bar}"/><line x1="0" y1="19" x2="100" y2="19" stroke="${bd}" stroke-width="1"/><rect x="9" y="19" width="14" height="3" rx="1.5" fill="${accent}"/>${dots(31)}<circle cx="50" cy="30" r="6.5" fill="${cta}"/>`;
        break;
      case "festive-ribbon":
        body = `<rect x="6" y="18" width="88" height="20" rx="8" fill="${bar}" stroke="${bd}" stroke-width="1.2"/><rect x="12" y="18" width="76" height="3.2" fill="${accent}"/>${dots(30)}<circle cx="50" cy="18" r="7.5" fill="${cta}" stroke="${ctaRim}" stroke-width="1.4"/>`;
        break;
      case "island-duo":
        body = `<rect x="4" y="19" width="32" height="19" rx="9" fill="${bar}" stroke="${bd}" stroke-width="1"/><rect x="64" y="19" width="32" height="19" rx="9" fill="${bar}" stroke="${bd}" stroke-width="1"/><rect x="10" y="26" width="8" height="5" rx="2" fill="${act}"/><rect x="23" y="26" width="8" height="5" rx="2" fill="${item}" opacity="0.6"/><rect x="70" y="26" width="8" height="5" rx="2" fill="${item}" opacity="0.6"/><rect x="83" y="26" width="8" height="5" rx="2" fill="${item}" opacity="0.6"/><circle cx="50" cy="28" r="9.5" fill="${cta}" stroke="${ctaRim}" stroke-width="1.3"/>`;
        break;
      case "wave-scoop":
        body = `<path d="M0,26 Q18,18 36,24 Q50,30 64,24 Q82,18 100,26 V42 H0 Z" fill="${bar}" stroke="${bd}" stroke-width="1"/>${dots(33)}<circle cx="50" cy="19" r="7" fill="${cta}" stroke="${ctaRim}" stroke-width="1.2"/>`;
        break;
      case "trapezoid-deck":
        body = `<polygon points="10,19 90,19 98,40 2,40" fill="${bar}" stroke="${bd}" stroke-width="1.2"/>${dots(30)}<circle cx="50" cy="29" r="7" fill="${cta}" stroke="${ctaRim}" stroke-width="1.2"/>`;
        break;
      case "floating-rail":
        body = `<rect x="10" y="23" width="80" height="13" rx="6.5" fill="${bar}" stroke="${bd}" stroke-width="0.9"/>${dots(29)}<circle cx="16" cy="36" r="1.8" fill="${accent}"/><circle cx="50" cy="29.5" r="5.5" fill="${cta}"/>`;
        break;
      case "hex-hub":
        body = `<rect x="6" y="19" width="88" height="19" rx="10" fill="${bar}" stroke="${bd}" stroke-width="1"/>${dots(29)}<polygon points="50,15 59,20 59,30 50,35 41,30 41,20" fill="${cta}" stroke="${ctaRim}" stroke-width="1.2"/>`;
        break;
      case "side-tab-stack":
        body = `<rect x="5" y="20" width="60" height="18" rx="9" fill="${bar}" stroke="${bd}" stroke-width="1"/><rect x="10" y="26" width="8" height="5" rx="2" fill="${act}"/><rect x="24" y="26" width="8" height="5" rx="2" fill="${item}" opacity="0.6"/><rect x="38" y="26" width="8" height="5" rx="2" fill="${item}" opacity="0.6"/><rect x="52" y="26" width="8" height="5" rx="2" fill="${item}" opacity="0.6"/><rect x="70" y="14" width="25" height="24" rx="12" fill="${cta}" stroke="${ctaRim}" stroke-width="1.2"/>`;
        break;
      case "bracket-frame":
        body = `<rect x="7" y="18" width="86" height="20" fill="${bar}" fill-opacity="0.6"/><path d="M6,24 V17 H14 M86,17 H94 V24 M6,32 V39 H14 M86,39 H94 V32" fill="none" stroke="${accent}" stroke-width="1.6"/>${dots(29)}<circle cx="50" cy="28" r="6.5" fill="${cta}"/>`;
        break;
      case "pill-underline":
        body = `<rect x="6" y="18" width="88" height="20" rx="10" fill="${bar}" stroke="${bd}" stroke-width="1"/><rect x="10" y="34" width="14" height="2.5" rx="1.2" fill="${accent}"/>${dots(28)}<circle cx="50" cy="28" r="6.8" fill="${cta}"/>`;
        break;
      case "step-pedestal":
        body = `<path d="M6,24 H37 L40,16 H60 L63,24 H94 Q97,24 97,28 V38 Q97,41 94,41 H6 Q3,41 3,38 V28 Q3,24 6,24 Z" fill="${bar}" stroke="${bd}" stroke-width="1"/>${dots(32)}<circle cx="50" cy="20" r="6.5" fill="${cta}" stroke="${ctaRim}" stroke-width="1.2"/>`;
        break;
      case "aura-ring-dock":
        body = `<rect x="4" y="16" width="92" height="24" rx="12" fill="none" stroke="${accent}" stroke-width="1.1" opacity="0.65"/><rect x="7" y="19" width="86" height="18" rx="9" fill="${bar}" stroke="${bd}" stroke-width="1"/>${dots(29)}<circle cx="50" cy="28" r="8.5" fill="none" stroke="${accent}" stroke-width="1.2" opacity="0.7"/><circle cx="50" cy="28" r="6" fill="${cta}"/>`;
        break;
      default:
        body = `<rect x="6" y="18" width="88" height="20" rx="10" fill="${bar}" stroke="${bd}"/>${dots(29)}<circle cx="50" cy="28" r="7" fill="${cta}"/>`;
    }
    return `<svg viewBox="0 0 100 42" width="100%" height="42" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="100" height="42" rx="7" fill="${bg}"/>${body}</svg>`;
  }

  function buildHeaderThumbSvg(id) {
    const p = "var(--primary-solid, var(--primary, #0f766e))";
    const accent = "var(--fm-nav-accent, var(--primary, #0f766e))";
    const bd = "var(--fm-nav-border-col, rgba(255,255,255,0.4))";
    const bg = "var(--bg-card-subtle, #eef2f6)";
    const icons = (c = "#ffffff") => `<circle cx="76" cy="14" r="3" fill="${c}" opacity="0.65"/><circle cx="84" cy="14" r="3" fill="${c}" opacity="0.65"/><circle cx="92" cy="14" r="3" fill="${c}" opacity="0.65"/>`;
    let b = "";
    switch (id) {
      case "minimal":
        b = `<rect width="100" height="24" fill="${p}"/><line x1="0" y1="24" x2="100" y2="24" stroke="${bd}" stroke-width="1.4"/><circle cx="12" cy="12" r="4.5" fill="#fff" opacity="0.88"/><rect x="21" y="9" width="30" height="5" rx="2.5" fill="#fff"/>${icons()}`;
        break;
      case "large-title":
        b = `<rect width="100" height="36" fill="${p}"/><rect x="8" y="6" width="14" height="4" rx="2" fill="#fff" opacity="0.65"/>${icons()}<rect x="8" y="18" width="46" height="9" rx="3" fill="#fff"/>`;
        break;
      case "gradient":
        b = `<rect width="100" height="28" fill="${p}"/><circle cx="12" cy="14" r="5" fill="#fff" opacity="0.88"/><rect x="21" y="11" width="30" height="5" rx="2.5" fill="#fff"/>${icons()}`;
        break;
      case "glass":
        b = `<circle cx="24" cy="10" r="16" fill="${p}" opacity="0.48"/><circle cx="78" cy="20" r="16" fill="${accent}" opacity="0.38"/><rect x="0" y="0" width="100" height="27" fill="${p}" fill-opacity="0.72" stroke="#fff" stroke-width="0.9"/><circle cx="12" cy="13" r="5" fill="#fff" opacity="0.9"/><rect x="21" y="10" width="28" height="5" rx="2.5" fill="#fff"/>${icons()}`;
        break;
      case "rounded":
        b = `<path d="M0,0 H100 V19 Q100,31 88,31 H12 Q0,31 0,19 Z" fill="${p}"/><circle cx="14" cy="14" r="5" fill="#fff" opacity="0.9"/><rect x="23" y="11" width="28" height="5" rx="2.5" fill="#fff"/>${icons()}`;
        break;
      case "profile":
        b = `<rect width="100" height="32" fill="${p}"/><circle cx="15" cy="16" r="9" fill="#fff" fill-opacity="0.28" stroke="#fff" stroke-width="2"/><rect x="28" y="10" width="30" height="5" rx="2.5" fill="#fff"/><rect x="28" y="18" width="20" height="3.5" rx="1.5" fill="#fff" opacity="0.65"/>${icons()}`;
        break;
      case "centered":
        b = `<rect width="100" height="26" fill="${p}"/><circle cx="10" cy="13" r="3.5" fill="#fff" opacity="0.5"/><rect x="35" y="10" width="30" height="6" rx="3" fill="#fff"/><circle cx="88" cy="13" r="3.5" fill="#fff" opacity="0.5"/>`;
        break;
      case "illustrated":
        b = `<rect width="100" height="34" fill="${p}"/><circle cx="86" cy="8" r="14" fill="#fff" opacity="0.18"/><circle cx="62" cy="28" r="11" fill="#fff" opacity="0.12"/><path d="M0,26 Q28,16 54,28 T100,22 V34 H0 Z" fill="#fff" opacity="0.2"/><rect x="10" y="11" width="32" height="5.5" rx="2.5" fill="#fff"/>${icons()}`;
        break;
      case "dark":
        b = `<rect width="100" height="28" fill="${p}"/><line x1="0" y1="28" x2="100" y2="28" stroke="${accent}" stroke-width="2.6"/><circle cx="12" cy="14" r="5" fill="#fff" opacity="0.88"/><rect x="21" y="11" width="30" height="5" rx="2.5" fill="#fff"/>${icons()}`;
        break;
      case "floating":
        b = `<rect x="6" y="6" width="88" height="24" rx="10" fill="${p}" stroke="${bd}" stroke-width="1"/><circle cx="17" cy="18" r="5" fill="#fff" opacity="0.88"/><rect x="25" y="15" width="26" height="5" rx="2.5" fill="#fff"/>${icons()}`;
        break;
      case "split-pill":
        b = `<rect x="6" y="8" width="48" height="20" rx="10" fill="${p}" stroke="${bd}" stroke-width="0.9"/><rect x="58" y="8" width="36" height="20" rx="10" fill="${p}" stroke="${bd}" stroke-width="0.9"/><circle cx="16" cy="18" r="4.5" fill="#fff" opacity="0.88"/><rect x="24" y="16" width="22" height="4" rx="2" fill="#fff"/>${icons()}`;
        break;
      case "editorial-serif":
        b = `<rect width="100" height="29" fill="${p}"/><line x1="0" y1="29" x2="100" y2="29" stroke="${accent}" stroke-width="2.2"/><text x="10" y="19" font-family="Georgia,serif" font-size="11" font-weight="bold" fill="#fff">FinMaster</text>${icons()}`;
        break;
      case "brutalist-box":
        b = `<rect x="8" y="8" width="86" height="22" rx="3" fill="${bd}"/><rect x="6" y="6" width="86" height="22" rx="3" fill="${p}" stroke="${bd}" stroke-width="1.8"/><rect x="13" y="13" width="32" height="6" rx="1" fill="#fff"/>${icons()}`;
        break;
      case "cyber-hud":
        b = `<rect width="100" height="30" fill="${p}"/><path d="M5,11 V5 H12 M88,5 H95 V11 M5,19 V25 H12 M88,25 H95 V19" fill="none" stroke="${accent}" stroke-width="1.8"/><rect x="15" y="12" width="30" height="5" fill="#fff"/>${icons()}`;
        break;
      case "neumorphic":
        b = `<rect x="6" y="7" width="88" height="24" rx="10" fill="${p}" stroke="#fff" stroke-opacity="0.3" stroke-width="1.2"/><circle cx="17" cy="19" r="5" fill="#fff" opacity="0.88"/><rect x="26" y="16" width="28" height="5" rx="2.5" fill="#fff"/>${icons()}`;
        break;
      case "spotlight-accent":
        b = `<rect width="100" height="28" fill="${p}"/><rect x="0" y="0" width="6" height="28" fill="${accent}"/><rect x="12" y="9" width="34" height="5" rx="2" fill="#fff"/><rect x="12" y="17" width="20" height="3" rx="1.5" fill="#fff" opacity="0.72"/>${icons()}`;
        break;
      case "double-deck":
        b = `<rect width="100" height="36" fill="${p}"/><rect x="8" y="6" width="34" height="6" rx="2" fill="#fff"/><rect x="8" y="19" width="52" height="10" rx="5" fill="#fff" opacity="0.22"/><circle cx="80" cy="24" r="3.5" fill="#fff"/><circle cx="90" cy="24" r="3.5" fill="#fff" opacity="0.7"/>`;
        break;
      case "transparent-hero":
        b = `<rect width="100" height="40" fill="${p}" opacity="0.86"/><circle cx="12" cy="15" r="5" fill="#fff" opacity="0.9"/><rect x="21" y="12" width="30" height="5" rx="2.5" fill="#fff"/>${icons()}<path d="M0,34 Q50,24 100,36 V40 H0 Z" fill="#fff" opacity="0.4"/>`;
        break;
      case "aurora-mesh":
        b = `<rect width="100" height="30" fill="${p}"/><circle cx="18" cy="6" r="18" fill="#fff" opacity="0.2"/><circle cx="82" cy="26" r="18" fill="#fff" opacity="0.12"/><circle cx="12" cy="15" r="5" fill="#fff"/><rect x="21" y="12" width="30" height="5" rx="2.5" fill="#fff"/>${icons()}`;
        break;
      case "retro-ticket":
        b = `<rect x="5" y="6" width="90" height="25" rx="4" fill="${p}" stroke="${accent}" stroke-width="1.6" stroke-dasharray="4 2"/><rect x="12" y="15" width="32" height="5.5" rx="1.5" fill="#fff"/>${icons()}`;
        break;
      case "notch-cutout":
        b = `<path d="M0,0 H100 V28 H64 Q50,15 36,28 H0 Z" fill="${p}"/><circle cx="12" cy="13" r="4.5" fill="#fff" opacity="0.9"/><rect x="21" y="10" width="26" height="5" rx="2.5" fill="#fff"/>${icons()}`;
        break;
      case "angled-slash":
        b = `<polygon points="0,0 100,0 100,20 0,34" fill="${p}"/><circle cx="12" cy="14" r="4.5" fill="#fff" opacity="0.9"/><rect x="21" y="11" width="28" height="5" rx="2.5" fill="#fff"/>${icons()}`;
        break;
      case "dual-stripe":
        b = `<rect width="100" height="24" fill="${p}"/><line x1="0" y1="27" x2="100" y2="27" stroke="${accent}" stroke-width="2"/><line x1="0" y1="31" x2="100" y2="31" stroke="${p}" stroke-width="1.4"/><circle cx="12" cy="12" r="4.5" fill="#fff"/><rect x="21" y="9" width="28" height="5" rx="2.5" fill="#fff"/>${icons()}`;
        break;
      case "badge-left":
        b = `<rect width="100" height="28" fill="${p}" opacity="0.88"/><rect x="5" y="6" width="54" height="16" rx="8" fill="#fff" fill-opacity="0.22" stroke="#fff" stroke-width="0.9"/><circle cx="14" cy="14" r="4.5" fill="#fff"/><rect x="22" y="12" width="26" height="4" rx="2" fill="#fff"/>${icons()}`;
        break;
      case "compact-ticker":
        b = `<rect x="8" y="10" width="84" height="18" rx="9" fill="${p}" stroke="${bd}" stroke-width="0.9"/><circle cx="18" cy="19" r="3.8" fill="#fff"/><rect x="26" y="17" width="24" height="4" rx="2" fill="#fff"/><circle cx="80" cy="19" r="2.5" fill="#fff" opacity="0.7"/>`;
        break;
      case "elevated-tab":
        b = `<path d="M0,0 H100 V24 H66 Q50,36 34,24 H0 Z" fill="${p}"/><circle cx="12" cy="12" r="4.5" fill="#fff"/><rect x="21" y="9" width="28" height="5" rx="2.5" fill="#fff"/>${icons()}`;
        break;
      case "split-corner":
        b = `<circle cx="14" cy="19" r="8" fill="${p}"/><rect x="27" y="10" width="38" height="18" rx="9" fill="${p}"/><rect x="70" y="10" width="25" height="18" rx="9" fill="${p}"/>`;
        break;
      case "corner-ribbon":
        b = `<polygon points="0,0 100,0 100,16 84,32 0,32" fill="${p}"/><circle cx="12" cy="15" r="4.5" fill="#fff"/><rect x="21" y="12" width="28" height="5" rx="2.5" fill="#fff"/>${icons()}`;
        break;
      case "magazine-rule":
        b = `<line x1="6" y1="6" x2="94" y2="6" stroke="${accent}" stroke-width="2"/><rect x="6" y="9" width="88" height="20" fill="${p}"/><line x1="6" y1="32" x2="94" y2="32" stroke="${accent}" stroke-width="2"/><rect x="24" y="16" width="52" height="5" rx="2" fill="#fff"/>`;
        break;
      case "bubble-cloud":
        b = `<path d="M0,0 H100 V22 Q75,34 50,22 Q25,34 0,22 Z" fill="${p}"/><circle cx="12" cy="12" r="4.5" fill="#fff"/><rect x="21" y="9" width="28" height="5" rx="2.5" fill="#fff"/>${icons()}`;
        break;
      default:
        b = `<rect width="100" height="26" fill="${p}"/><rect x="12" y="10" width="34" height="6" rx="2" fill="#fff"/>`;
    }
    return `<svg viewBox="0 0 100 40" width="100%" height="40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="100" height="40" rx="7" fill="${bg}"/>${b}</svg>`;
  }

  function buildWaveThumbSvg(id) {
    const p = "var(--primary-solid, var(--primary, #0f766e))";
    const bg = "var(--bg-card-subtle, #f1f5f9)";
    if (id === "clean-fade") {
      return `<svg viewBox="0 0 1440 100" preserveAspectRatio="none" width="100%" height="34" xmlns="http://www.w3.org/2000/svg" style="border-radius:7px;display:block" aria-hidden="true"><defs><linearGradient id="wfFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p}" stop-opacity="0.92"/><stop offset="1" stop-color="${p}" stop-opacity="0"/></linearGradient></defs><rect width="1440" height="100" fill="${bg}"/><rect width="1440" height="100" fill="url(#wfFade)"/></svg>`;
    }
    const wp = WAVE_PATHS[id] || WAVE_PATHS["single-wave"];
    const shadow = id === "straight-shadow"
      ? `<defs><linearGradient id="stSh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f172a" stop-opacity="0.28"/><stop offset="1" stop-color="#0f172a" stop-opacity="0"/></linearGradient></defs><rect x="0" y="84" width="1440" height="16" fill="url(#stSh)"/>`
      : "";
    return `<svg viewBox="0 0 1440 100" preserveAspectRatio="none" width="100%" height="34" xmlns="http://www.w3.org/2000/svg" style="border-radius:7px;display:block" aria-hidden="true">
      <rect width="1440" height="100" fill="${bg}"/>
      ${wp.extra ? `<path d="${wp.extra}" fill="${p}" opacity="0.24"/>` : ""}
      ${wp.back ? `<path d="${wp.back}" fill="${p}" opacity="0.45"/>` : ""}
      <path d="${wp.front}" fill="${p}" opacity="0.95"/>
      ${shadow}
    </svg>`;
  }

  /* ------------------------------------------------------------------------
     RENDER STUDIO UI (60 PURE-SKELETON CARDS + LIVE PREVIEW + EFFECTS)
     ------------------------------------------------------------------------ */
  function buildCardHtml(group, item, isActive) {
    const thumb = group === "nav" ? buildNavThumbSvg(item.id) : group === "header" ? buildHeaderThumbSvg(item.id) : buildWaveThumbSvg(item.id);
    return `
      <button type="button" class="ap-style-card ${isActive ? "active" : ""}" data-ap-group="${group}" data-ap-id="${item.id}" data-ap-cat="${item.cat}" onclick="FinMasterAppearance.selectStyle('${group}', '${item.id}')">
        <div class="ap-thumb-wrap">${thumb}<span class="ap-active-check" aria-hidden="true">✓</span></div>
        <div class="ap-card-name">${item.name}</div>
        <div class="ap-card-sub">${item.short}</div>
      </button>
    `;
  }

  function renderGroupGrid(group, items, currentVal) {
    const grid = document.getElementById(group === "nav" ? "apNavGrid" : group === "header" ? "apHeaderGrid" : "apWaveGrid");
    if (!grid) return;
    const autoBtn = `
      <button type="button" class="ap-style-card ap-auto-card ${currentVal === "auto" ? "active" : ""}" data-ap-group="${group}" data-ap-id="auto" data-ap-cat="all" onclick="FinMasterAppearance.selectStyle('${group}', 'auto')">
        <div class="ap-thumb-wrap ap-auto-thumb"><span>AUTO</span><span class="ap-active-check" aria-hidden="true">✓</span></div>
        <div class="ap-card-name">Theo chủ đề gốc</div>
        <div class="ap-card-sub">Giữ nguyên 32 UI Style</div>
      </button>
    `;
    const activeCat = _activeCats[group] || "all";
    grid.innerHTML = autoBtn + items.map((item) => {
      const hidden = activeCat !== "all" && item.cat !== activeCat;
      const html = buildCardHtml(group, item, currentVal === item.id);
      return hidden ? html.replace('class="ap-style-card', 'class="ap-style-card is-hidden') : html;
    }).join("");
  }

  function renderLivePreview(ap) {
    const previewRoot = document.getElementById("apLivePreviewPhone");
    if (!previewRoot) return;
    const navVal = ap.navStyle === "auto" ? "floating-pill" : ap.navStyle;
    const hdrVal = ap.headerStyle === "auto" ? "gradient" : ap.headerStyle;
    const waveVal = ap.waveStyle === "auto" ? "double-wave" : ap.waveStyle;
    previewRoot.setAttribute("data-pv-nav", navVal);
    previewRoot.setAttribute("data-pv-hdr", hdrVal);
    previewRoot.setAttribute("data-pv-wave", waveVal);

    const wp = WAVE_PATHS[waveVal] || WAVE_PATHS["double-wave"];
    const pvWave = document.getElementById("apPreviewWave");
    if (pvWave) {
      pvWave.setAttribute("data-pv-mode", wp.mode || "scroll");
      pvWave.setAttribute("data-pv-fx", ap.effects ? "1" : "0");
      if (waveVal === "clean-fade") {
        pvWave.innerHTML = `<div class="ap-pv-fade-fill"></div>`;
      } else if (wp.mode === "scroll") {
        pvWave.innerHTML = `<div class="ap-pv-wave-track"><svg viewBox="0 0 1440 100" preserveAspectRatio="none" width="50%" height="100%" aria-hidden="true">${wp.extra ? `<path d="${wp.extra}" fill="currentColor" opacity="0.24"/>` : ""}${wp.back ? `<path d="${wp.back}" fill="currentColor" opacity="0.45"/>` : ""}<path d="${wp.front}" fill="currentColor" opacity="0.96"/></svg><svg viewBox="0 0 1440 100" preserveAspectRatio="none" width="50%" height="100%" aria-hidden="true">${wp.extra ? `<path d="${wp.extra}" fill="currentColor" opacity="0.24"/>` : ""}${wp.back ? `<path d="${wp.back}" fill="currentColor" opacity="0.45"/>` : ""}<path d="${wp.front}" fill="currentColor" opacity="0.96"/></svg></div>`;
      } else {
        pvWave.innerHTML = `<svg class="ap-pv-wave-static" viewBox="0 0 1440 100" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true">${wp.extra ? `<path d="${wp.extra}" fill="currentColor" opacity="0.24"/>` : ""}${wp.back ? `<path d="${wp.back}" fill="currentColor" opacity="0.45"/>` : ""}<path d="${wp.front}" fill="currentColor" opacity="0.96"/></svg>`;
      }
    }

    const pvNavBar = document.querySelector("#apPreviewNav .ap-pv-nav-bar");
    if (pvNavBar) {
      let pvShape = pvNavBar.querySelector(".ap-pv-nav-shape");
      const nMarkup = NAV_SHAPE_SVGS[navVal] || "";
      if (nMarkup) {
        if (!pvShape) {
          pvShape = document.createElement("div");
          pvShape.className = "ap-pv-nav-shape";
          pvShape.setAttribute("aria-hidden", "true");
          pvNavBar.insertBefore(pvShape, pvNavBar.firstChild);
        }
        pvShape.innerHTML = nMarkup;
        pvShape.style.display = "block";
      } else if (pvShape) {
        pvShape.style.display = "none";
      }
    }

    setStyleProp(previewRoot, "--pv-radius", `${ap.radius !== null ? ap.radius : 14}px`);
    setStyleProp(previewRoot, "--pv-glass", (ap.glassOpacity / 100).toFixed(2));
    setStyleProp(previewRoot, "--pv-shadow", String(ap.shadow));

    const findName = (arr, id) => id === "auto" ? "Auto" : (arr.find((x) => x.id === id)?.short || id);
    const sumNav = document.getElementById("apSumNav");
    const sumHdr = document.getElementById("apSumHdr");
    const sumWave = document.getElementById("apSumWave");
    if (sumNav) sumNav.textContent = `Khung Nav: ${findName(NAV_STYLES, ap.navStyle)}`;
    if (sumHdr) sumHdr.textContent = `Khung Header: ${findName(HEADER_STYLES, ap.headerStyle)}`;
    if (sumWave) sumWave.textContent = `Đáy: ${findName(WAVE_STYLES, ap.waveStyle)}`;
  }

  function syncControlsUI(ap) {
    const radSl = document.getElementById("apRadiusSlider");
    const radVal = document.getElementById("apRadiusVal");
    if (radSl) radSl.value = String(ap.radius !== null ? ap.radius : 14);
    if (radVal) radVal.textContent = ap.radius !== null ? `${ap.radius}px` : "Tự động";

    const shSl = document.getElementById("apShadowSlider");
    const shVal = document.getElementById("apShadowVal");
    if (shSl) shSl.value = String(ap.shadow);
    if (shVal) shVal.textContent = SHADOW_LABELS[ap.shadow] || "Vừa";

    const glSl = document.getElementById("apGlassSlider");
    const glVal = document.getElementById("apGlassVal");
    if (glSl) glSl.value = String(ap.glassOpacity);
    if (glVal) glVal.textContent = `${ap.glassOpacity}%`;

    const fxSw = document.getElementById("apEffectsSwitch");
    if (fxSw) fxSw.checked = Boolean(ap.effects);
    const liveSw = document.getElementById("apLiveApplySwitch");
    if (liveSw) liveSw.checked = Boolean(ap.liveApply);

    const badge = document.getElementById("settingsAppearanceBadge");
    if (badge) {
      const customCount = (ap.navStyle !== "auto" ? 1 : 0) + (ap.headerStyle !== "auto" ? 1 : 0) + (ap.waveStyle !== "auto" ? 1 : 0);
      badge.textContent = customCount ? `${customCount}/3 khung riêng` : "90 khung";
    }

    const dirtyBar = document.getElementById("apDirtyIndicator");
    if (dirtyBar && _savedSnapshot) {
      const isDirty = JSON.stringify(ap) !== JSON.stringify(_savedSnapshot);
      dirtyBar.classList.toggle("is-dirty", isDirty);
      dirtyBar.textContent = isDirty ? "Chưa lưu thay đổi" : "Đã đồng bộ";
    }
  }

  function refreshStudioView(ap) {
    renderGroupGrid("nav", NAV_STYLES, ap.navStyle);
    renderGroupGrid("header", HEADER_STYLES, ap.headerStyle);
    renderGroupGrid("wave", WAVE_STYLES, ap.waveStyle);
    renderLivePreview(ap);
    syncControlsUI(ap);
  }

  function renderAppearanceStudioScreen() {
    _savedSnapshot = readSavedAppearance();
    _draft = { ..._savedSnapshot };
    refreshStudioView(_draft);
    if (typeof refreshIcons === "function") refreshIcons(document.getElementById("screen-appearance"));
  }

  function ensureDraft() {
    if (!_draft) {
      _savedSnapshot = readSavedAppearance();
      _draft = { ..._savedSnapshot };
    }
    return _draft;
  }

  function commitLiveDraft() {
    const d = ensureDraft();
    renderLivePreview(d);
    syncControlsUI(d);
    if (d.liveApply) applyAppearanceToDom(d);
  }

  function selectStyle(group, id) {
    const d = ensureDraft();
    if (group === "nav" && VALID_NAV.has(id)) d.navStyle = id;
    else if (group === "header" && VALID_HDR.has(id)) d.headerStyle = id;
    else if (group === "wave" && VALID_WAVE.has(id)) d.waveStyle = id;
    else return;
    if (typeof triggerHaptic === "function") triggerHaptic("light");
    const gridId = group === "nav" ? "apNavGrid" : group === "header" ? "apHeaderGrid" : "apWaveGrid";
    document.querySelectorAll(`#${gridId} .ap-style-card`).forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.apId === id);
    });
    commitLiveDraft();
  }

  function filterGroupCategory(group, cat) {
    _activeCats[group] = cat || "all";
    const barId = group === "nav" ? "apNavCatBar" : group === "header" ? "apHeaderCatBar" : "apWaveCatBar";
    document.querySelectorAll(`#${barId} .ap-cat-pill`).forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.cat === _activeCats[group]);
    });
    const gridId = group === "nav" ? "apNavGrid" : group === "header" ? "apHeaderGrid" : "apWaveGrid";
    document.querySelectorAll(`#${gridId} .ap-style-card`).forEach((btn) => {
      const match = _activeCats[group] === "all" || btn.dataset.apId === "auto" || btn.dataset.apCat === _activeCats[group];
      btn.classList.toggle("is-hidden", !match);
    });
  }

  function setEffectValue(key, rawVal) {
    const d = ensureDraft();
    if (key === "radius") d.radius = rawVal === null ? null : Math.max(0, Math.min(28, Math.round(Number(rawVal) || 0)));
    else if (key === "shadow") d.shadow = Math.max(0, Math.min(3, Math.round(Number(rawVal) || 0)));
    else if (key === "glassOpacity") d.glassOpacity = Math.max(35, Math.min(100, Math.round(Number(rawVal) || 82)));
    else if (key === "effects") d.effects = Boolean(rawVal);
    else if (key === "liveApply") {
      d.liveApply = Boolean(rawVal);
      if (d.liveApply) applyAppearanceToDom(d);
      else if (_savedSnapshot) applyAppearanceToDom(_savedSnapshot);
    }
    commitLiveDraft();
  }

  function randomizeCombo() {
    const d = ensureDraft();
    d.navStyle = NAV_STYLES[Math.floor(Math.random() * NAV_STYLES.length)].id;
    d.headerStyle = HEADER_STYLES[Math.floor(Math.random() * HEADER_STYLES.length)].id;
    d.waveStyle = WAVE_STYLES[Math.floor(Math.random() * WAVE_STYLES.length)].id;
    if (typeof triggerHaptic === "function") triggerHaptic("light");
    refreshStudioView(d);
    if (d.liveApply) applyAppearanceToDom(d);
    if (typeof showToast === "function") showToast("Đã phối ngẫu nhiên 1 trong 27.000 khung giao diện!");
  }

  async function applyAndSave() {
    const d = ensureDraft();
    const saved = await saveAppearance(d);
    _savedSnapshot = { ...saved };
    _draft = { ...saved };
    applyAppearanceToDom(saved);
    syncControlsUI(saved);
    if (typeof triggerHaptic === "function") triggerHaptic("success");
    if (typeof showToast === "function") showToast("Đã áp dụng & lưu khung giao diện!");
  }

  function cancelDraft() {
    if (!_savedSnapshot) _savedSnapshot = readSavedAppearance();
    _draft = { ..._savedSnapshot };
    applyAppearanceToDom(_savedSnapshot);
    refreshStudioView(_draft);
    if (typeof showToast === "function") showToast("Đã hủy các thay đổi chưa lưu.");
  }

  async function resetDefaults() {
    const reset = await saveAppearance(DEFAULT_APPEARANCE);
    _savedSnapshot = { ...reset };
    _draft = { ...reset };
    applyAppearanceToDom(reset);
    refreshStudioView(_draft);
    if (typeof triggerHaptic === "function") triggerHaptic("medium");
    if (typeof showToast === "function") showToast("Đã khôi phục khung giao diện mặc định!");
  }

  window.FinMasterAppearance = {
    NAV_STYLES,
    HEADER_STYLES,
    WAVE_STYLES,
    WAVE_PATHS,
    NAV_SHAPE_SVGS,
    NAV_SHAPE_SPECS,
    DEFAULT_APPEARANCE,
    normalizeAppearance,
    readSavedAppearance,
    applyAppearanceToDom,
    saveAppearance,
    buildNavThumbSvg,
    buildHeaderThumbSvg,
    buildWaveThumbSvg,
    renderAppearanceStudioScreen,
    selectStyle,
    filterGroupCategory,
    setEffectValue,
    randomizeCombo,
    applyAndSave,
    cancelDraft,
    resetDefaults,
  };
  window.renderAppearanceStudioScreen = renderAppearanceStudioScreen;

  // Apply immediately on script execution to prevent FOUC
  if (typeof document !== "undefined") {
    applyAppearanceToDom(readSavedAppearance());
  }
})();
