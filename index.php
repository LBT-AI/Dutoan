<?php
require_once __DIR__ . '/../../includes/config.php';
require_once __DIR__ . '/../../includes/functions.php';
requireLogin();
?>
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=yes">
    <title>BMT DECOR – Công cụ dự toán xây dựng</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
    <script src="https://cdn.sheetjs.com/xlsx-0.20.2/package/dist/xlsx.full.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css">
    <link rel="stylesheet" href="style.css">
</head>
<body class="bg-black text-white">

<div class="container mx-auto px-4 py-8">
    <h1 class="text-3xl font-bold text-center mb-2 text-[#FF6600]">Công cụ dự toán xây dựng</h1>
    <p class="text-center text-gray-400 mb-8">Nhập thông số công trình để nhận bảng dự toán chi tiết, bao gồm vật tư, nhân công và các hạng mục thi công.</p>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Sidebar nhập liệu -->
        <div class="lg:col-span-1 space-y-6">
            <!-- Quy mô -->
            <div class="glass-card p-5">
                <h3 class="font-bold text-lg border-b border-yellow-500/30 pb-2 mb-4">📐 Quy mô công trình</h3>
                <div class="grid grid-cols-2 gap-4">
                    <div><label class="text-sm">Chiều ngang (m)</label><input type="number" id="width" value="8" step="0.5" class="w-full input-glow"></div>
                    <div><label class="text-sm">Chiều dài (m)</label><input type="number" id="length" value="12" step="0.5" class="w-full input-glow"></div>
                </div>
                <div class="mt-3">
                    <label class="text-sm">Số tầng</label>
                    <input type="range" id="floorsSlider" min="1" max="5" value="2" class="w-full accent-yellow-400">
                    <div class="text-right text-yellow-300"><span id="floorsValue">2</span> tầng</div>
                </div>
                <div class="mt-2">
                    <label class="text-sm">🏗️ Loại móng</label>
                    <select id="foundationType" class="w-full">
                        <option value="don_gian">Móng đơn giản (10% DT sàn) – phù hợp nhà 1-2 tầng, nền đất tốt</option>
                        <option value="bang" selected>Móng băng (25% DT sàn) – phổ biến cho nhà phố, đất nền trung bình</option>
                        <option value="coc">Móng cọc (35% DT sàn) – khi đất yếu, cần ép cọc</option>
                        <option value="be">Móng bè (45% DT sàn) – nhà cao tầng, đất quá yếu</option>
                    </select>
                    <p class="text-xs text-gray-500 mt-1">*Gợi ý: Chọn móng phù hợp với số tầng và điều kiện đất nền</p>
                </div>
            </div>

            <!-- Gói thầu -->
            <div class="glass-card p-5">
                <h3 class="font-bold text-lg border-b border-yellow-500/30 pb-2 mb-4">🏗️ Gói thầu thi công</h3>
                <div class="flex gap-3">
                    <div id="toggleBasic" class="toggle-btn toggle-inactive flex-1 text-center py-2">Basic</div>
                    <div id="toggleMedium" class="toggle-btn toggle-active flex-1 text-center py-2">Pro</div>
                    <div id="togglePremium" class="toggle-btn toggle-inactive flex-1 text-center py-2">Expert</div>
                </div>
                <p class="text-xs text-gray-400 mt-3" id="packageDetail">Pro: Vật tư cao cấp hơn (sơn Jotun Easyclean, gỗ HDF), thi công tỉ mỉ, đơn giá cao hơn ~15%.</p>
            </div>

            <!-- Vật liệu -->
            <div class="glass-card p-5">
                <h3 class="font-bold text-lg border-b border-yellow-500/30 pb-2 mb-4">🧱 Vật liệu</h3>
                <div class="grid grid-cols-2 gap-3">
                    <div><label>Xi măng</label><select id="cementBrand"><option>Insee</option><option selected>Hà Tiên</option><option>Nghi Sơn</option></select></div>
                    <div><label>Thép</label><select id="steelBrand"><option>Hòa Phát</option><option>Việt Úc</option><option>Pomina</option><option>Việt Nhật</option></select></div>
                    <div><label>Gạch</label><select id="finishBrand"><option>Gạch Đồng Tâm</option><option>Bột trét Việt Mỹ</option><option>Sơn Jotun</option><option>Chống thấm Kova</option></select></div>
                    <div><label>Ống nước</label><select id="pipeBrand"><option>Bình Minh</option><option>Tiền Phong</option></select></div>
                    <div><label>Dây điện</label><select id="wireBrand"><option>Cadivi</option><option>Daphaco</option></select></div>
                    <div><label>Cáp mạng</label><select id="cableBrand"><option>CAT6 Goldenlink</option><option>AMP</option></select></div>
                    <div><label>Trần thạch cao</label><select id="ceilingMaterial"><option>Vĩnh Tường + Yosino</option><option>Khung thường</option></select></div>
                    <div><label>Gỗ nội thất</label><select id="woodMaterial"><option>HDF kháng ẩm</option><option>MDF thường</option></select></div>
                    <div><label>Công tắc/ổ cắm</label><select id="switchBrand"><option>Seno</option><option>Xeno</option><option>Panasonic</option></select></div>
                    <div><label>Cửa nhôm</label><select id="doorBrand"><option>Xingfa</option><option>Việt Pháp</option></select></div>
                </div>
            </div>

            <!-- Chi tiết định lượng -->
            <div class="glass-card p-5">
                <h3 class="font-bold text-lg border-b border-yellow-500/30 pb-2 mb-4">📏 Chi tiết định lượng</h3>
                <div><label>Lót sàn (m²)</label><input type="number" id="floorArea" class="w-full" value="96" placeholder="VD: 96 m²"></div>
                <div class="mt-2"><label>Ốp WC (m²)</label><input type="number" id="wcTileArea" class="w-full" value="30" placeholder="Ước tính 15m²/WC"></div>
                <div class="mt-2"><label>Trần (m²)</label><input type="number" id="ceilingArea" class="w-full" value="96"></div>
                <div class="mt-2"><label>Sơn (m²)</label><input type="number" id="paintArea" class="w-full" value="280"></div>
                <div class="mt-2 flex items-center gap-2"><input type="checkbox" id="autoPaint"> <label>Tự động tính sơn (xây mới)</label></div>
            </div>

            <!-- Nội thất & thiết bị -->
            <div class="glass-card p-5">
                <h3 class="font-bold text-lg border-b border-yellow-500/30 pb-2 mb-4">🛋️ Nội thất & thiết bị</h3>
                <div class="grid grid-cols-2 gap-2">
                    <label><input type="checkbox" class="furniture"> Tủ bếp</label>
                    <label><input type="checkbox" class="furniture"> Tủ quần áo</label>
                    <label><input type="checkbox" class="furniture"> Kệ TV</label>
                    <label><input type="checkbox" class="furniture"> Phòng ngủ</label>
                </div>
                <div class="mt-3"><label class="text-sm">Thiết bị vệ sinh</label>
                    <div class="grid grid-cols-2 gap-2 text-sm">
                        <label><input type="checkbox" class="fixture" data-item="bồn cầu"> Bồn cầu</label> <input type="number" placeholder="số bộ" class="fixture-qty hidden">
                        <label><input type="checkbox" class="fixture" data-item="lavabo"> Lavabo</label> <input type="number" placeholder="số bộ" class="fixture-qty hidden">
                        <label><input type="checkbox" class="fixture" data-item="vòi sen"> Vòi sen</label> <input type="number" placeholder="số bộ" class="fixture-qty hidden">
                        <label><input type="checkbox" class="fixture" data-item="bộ WC trọn gói"> Bộ WC trọn gói</label> <input type="number" placeholder="số bộ" class="fixture-qty hidden">
                    </div>
                </div>
                <div class="mt-3"><label>Máy lạnh</label><div class="flex gap-2"><input type="number" id="acQty" value="2" class="w-1/2"><select id="acPower" class="w-1/2"><option>1HP</option><option>1.5HP</option><option>2HP</option></select></div></div>
            </div>

            <!-- Hệ cửa -->
            <div class="glass-card p-5">
                <h3 class="font-bold text-lg border-b border-yellow-500/30 pb-2 mb-4">🚪 Hệ cửa</h3>
                <div id="doorList"></div>
                <p class="text-xs text-gray-500 mt-2">* Kích thước nhập theo mét (m), số lượng là số cánh</p>
            </div>

            <!-- Phong cách & ghi chú -->
            <div class="glass-card p-5">
                <h3 class="font-bold text-lg border-b border-yellow-500/30 pb-2 mb-4">🎨 Phong cách & yêu cầu</h3>
                <select id="designStyle" class="w-full mb-2">
                    <option>Hiện đại</option><option>Luxury</option><option>Indochine</option><option>Japandi</option><option>Tối giản</option>
                </select>
                <textarea id="specialNote" rows="2" placeholder="Ghi chú thêm..." class="w-full input-glow"></textarea>
            </div>
        </div>

        <!-- Dashboard phải -->
        <div class="lg:col-span-2 space-y-6">
            <div class="glass-card p-6 flex justify-between items-center">
                <div><p class="text-gray-300">TỔNG KINH PHÍ DỰ KIẾN</p><div id="totalCostDisplay" class="text-5xl font-extrabold gold-text">0 ₫</div></div>
                <i class="fas fa-coins text-5xl text-yellow-500"></i>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div class="glass-card p-4">
                    <h3 class="font-bold text-lg"><i class="fas fa-table-list text-yellow-400"></i> Chi tiết khối lượng</h3>
                    <div class="overflow-x-auto"><table class="w-full text-sm" id="detailTable"><thead class="border-b border-yellow-500/30"><tr><th class="text-left py-2">Hạng mục</th><th class="text-right py-2">Khối lượng</th><th class="text-right py-2">Đơn giá</th><th class="text-right py-2">Thành tiền</th></tr></thead><tbody id="costBreakdownBody"></tbody></table></div>
                </div>
                <div class="glass-card p-4"><h3 class="font-bold text-lg"><i class="fas fa-chart-pie text-yellow-400"></i> Phân bổ ngân sách</h3><canvas id="donutChart" height="180"></canvas></div>
            </div>
            <div class="glass-card p-4"><h3 class="font-bold text-lg"><i class="fas fa-chart-column text-yellow-400"></i> So sánh chi phí hạng mục</h3><canvas id="barChart" height="220"></canvas></div>
            <div class="flex gap-3 justify-end">
                <button id="exportExcelBtn" class="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-full text-sm font-semibold"><i class="fas fa-file-excel"></i> Xuất Excel</button>
                <button id="exportPdfBtn" class="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-full text-sm font-semibold"><i class="fas fa-file-pdf"></i> Xuất PDF</button>
            </div>
        </div>
    </div>
</div>

<script>
window.DU_TOAN_CONFIG = {
    toolId: 4,
    useToolApi: '../../api/use_tool.php',
    loginUrl: '../../login.php'
};
</script>
<script src="app.js"></script>
</body>
</html>