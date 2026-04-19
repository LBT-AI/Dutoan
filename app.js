document.addEventListener('DOMContentLoaded', () => {
    // DOM elements
    const width = document.getElementById('width');
    const length = document.getElementById('length');
    const floorsSlider = document.getElementById('floorsSlider');
    const floorsValueSpan = document.getElementById('floorsValue');
    const foundationSelect = document.getElementById('foundationType');
    const toggleBasic = document.getElementById('toggleBasic');
    const toggleMedium = document.getElementById('toggleMedium');
    const togglePremium = document.getElementById('togglePremium');
    let currentPackage = 'medium';
    const floorAreaInput = document.getElementById('floorArea');
    const wcTileAreaInput = document.getElementById('wcTileArea');
    const ceilingAreaInput = document.getElementById('ceilingArea');
    const paintAreaInput = document.getElementById('paintArea');
    const autoPaintCheck = document.getElementById('autoPaint');
    const acQty = document.getElementById('acQty');
    const acPower = document.getElementById('acPower');
    const totalSpan = document.getElementById('totalCostDisplay');
    const costBody = document.getElementById('costBreakdownBody');

    const unitPrices = {
        structureBase: 4000000,
        paint: 0,
        ceiling: 0,
        tile: 0,
        electrical: 350000,
        plumbing: 150000,
        xingfaDoor: 2500000,
        acUnit: { '1HP': 8500000, '1.5HP': 11500000, '2HP': 16500000 },
        furnitureBasic: 0,
        toiletItem: { 'bồn cầu': 4500000, 'lavabo': 2000000, 'vòi sen': 2500000, 'bộ WC trọn gói': 9000000 }
    };
    const foundationPercent = { don_gian:0.25, bang:0.50, coc:0.45, be:0.90 };
    const packageFactor = { basic:1.0, medium:1.3, premium:1.6 };

    function formatMoney(amount){ return new Intl.NumberFormat('vi-VN',{style:'currency',currency:'VND',maximumFractionDigits:0}).format(amount); }
    function formatMoneyShort(amount){ return `${((amount||0)/1000000).toLocaleString('vi-VN',{minimumFractionDigits:0,maximumFractionDigits:3})}tr`; }
    function getFloorArea(){ return (parseFloat(width.value)||0)*(parseFloat(length.value)||0); }
    function getTotalFloorArea(){ return getFloorArea()*(parseInt(floorsSlider.value)||1); }
    function getGroundArea(){ return getFloorArea(); }
    function packageRate(){ return unitPrices.structureBase * packageFactor[currentPackage]; }

    function calcFoundationCost(){
        return getGroundArea() * foundationPercent[foundationSelect.value] * packageRate();
    }
    function calcBodyCost(){
        let area = getTotalFloorArea();
        let structure = area * packageRate();
        let paintArea = (parseFloat(paintAreaInput.value)||0);
        let ceilingArea = (parseFloat(ceilingAreaInput.value)||0);
        let floorTileArea = (parseFloat(floorAreaInput.value)||getTotalFloorArea());
        let wcTileArea = (parseFloat(wcTileAreaInput.value)||0);
        let finish = (paintArea * 350000) + (ceilingArea * 180000) + (floorTileArea * 250000) + (wcTileArea * 300000);
        let mep = getTotalFloorArea()*unitPrices.electrical + getTotalFloorArea()*unitPrices.plumbing;
        return structure + finish + mep;
    }
    function calcFurnitureCost(){
        let cost = 0;
        const furnitureMap = [3500000, 2800000, 2200000, 25000000];
        document.querySelectorAll('.furniture:checked').forEach((el, idx)=> cost += (furnitureMap[idx] || 0));
        document.querySelectorAll('.fixture').forEach(chk => {
            if(chk.checked){
                let qtyInput = chk.parentElement.nextElementSibling;
                if(qtyInput && qtyInput.classList.contains('fixture-qty')){
                    let qty = parseFloat(qtyInput.value)||0;
                    cost += qty * (unitPrices.toiletItem[chk.getAttribute('data-item')]||0);
                }
            }
        });
        cost += (parseInt(acQty.value)||0) * (unitPrices.acUnit[acPower.value]||8000000);
        return cost;
    }
    function calcDoorCost(){
        let total=0, totalArea=0;
        document.querySelectorAll('.door-item').forEach(door=>{
            if(!door.querySelector('.door-check').checked) return;
            let qty = parseFloat(door.querySelector('.door-qty').value)||0;
            let w = parseFloat(door.querySelector('.door-width').value)||0;
            let h = parseFloat(door.querySelector('.door-height').value)||0;
            let area = qty*w*h;
            totalArea += area;
            let mat = door.querySelector('.door-material').value;
            let price = mat==='Xingfa'?2500000:(mat==='Composite'?4200000:(mat==='Gỗ HDF'?2500000:(mat==='Nhôm thường'?1000000:1600000)));
            total += area * price;
        });
        return { cost:total, area:totalArea };
    }
    function calculateTotal(){
        return Math.round(calcFoundationCost() + calcBodyCost() + calcFurnitureCost() + calcDoorCost().cost);
    }
    function estimateBreakdown(total){
        let base = calcFoundationCost()+calcBodyCost();
        let material = base*0.70;
        let labor = base*0.20;
        let other = base*0.10;
        let sum = material+labor+other;
        let ratio = total/sum;
        return { material:material*ratio, labor:labor*ratio, other:other*ratio };
    }

    let donutChart, barChart;
    function updateAll(){
        let total = calculateTotal();
        totalSpan.innerText = formatMoney(total);

        let foundation = calcFoundationCost();
        let body = calcBodyCost();
        let furniture = calcFurnitureCost();
        let door = calcDoorCost();
        let breakdown = estimateBreakdown(total);

        let floors = parseInt(floorsSlider.value);
        let totalArea = getTotalFloorArea();
        let ground = getGroundArea();
        let foundationArea = ground * foundationPercent[foundationSelect.value];

        costBody.innerHTML = '';
        let rows = [
            [`Tổng sàn (${floors} tầng)`, `${totalArea.toFixed(1)} m²`, '—', '—'],
            ['🏗️ Phần móng', `${foundationArea.toFixed(1)} m²`, formatMoneyShort(packageRate()), formatMoneyShort(foundation)],
            ['🏢 Kết cấu thân & hoàn thiện', `${totalArea.toFixed(1)} m²`, formatMoneyShort(packageRate()), formatMoneyShort(body)],
            ['🧱 Vật tư chính', `hệ số ${(breakdown.material/(foundation+body)).toFixed(2)}`, '—', formatMoneyShort(breakdown.material)],
            ['👷 Nhân công', 'theo định mức', '—', formatMoneyShort(breakdown.labor)],
            ['⚙️ Chi phí khác', '~10%', '—', formatMoneyShort(breakdown.other)]
        ];
        if(furniture>0) rows.push(['🛋️ Nội thất & thiết bị', '—', '—', formatMoneyShort(furniture)]);
        if(door.cost>0) rows.push(['🚪 Hệ cửa', `${door.area.toFixed(1)} m²`, formatMoneyShort(unitPrices.xingfaDoor), formatMoneyShort(door.cost)]);
        rows.forEach(r=>{ let tr=document.createElement('tr'); tr.innerHTML=`<td class="py-2">${r[0]}</td><td class="text-right">${r[1]}</td><td class="text-right">${r[2]}</td><td class="text-right text-green-400">${r[3]}</td>`; costBody.appendChild(tr); });

        if(donutChart){
            donutChart.data.datasets[0].data = [breakdown.material, breakdown.labor, breakdown.other];
            donutChart.update();
        }
        if(barChart){
            barChart.data.datasets[0].data = [foundation/1e9, body/1e9, breakdown.material/1e9, breakdown.labor/1e9, breakdown.other/1e9];
            barChart.update();
        }
    }

    function setPackage(level){
        currentPackage = level;
        [toggleBasic,toggleMedium,togglePremium].forEach(btn=>{ btn.classList.remove('toggle-active'); btn.classList.add('toggle-inactive'); });
        if(level==='basic') toggleBasic.classList.add('toggle-active');
        else if(level==='medium') toggleMedium.classList.add('toggle-active');
        else togglePremium.classList.add('toggle-active');
        let detail = level==='basic' ? 'Basic: Vật tư tiêu chuẩn, mốc gốc x1 = 4.000.000 đ/m².' : (level==='medium' ? 'Pro: Basic + 30%, tương đương 5.200.000 đ/m².' : 'Expert: Basic + 60%, tương đương 6.400.000 đ/m².');
        document.getElementById('packageDetail').innerText = detail;
        updateAll();
    }

    function createDoorInputs(){
        let container = document.getElementById('doorList');
        let types = ['Cửa cổng','Cửa chính','Cửa sổ','Cửa WC','Cửa phòng'];
        container.innerHTML = '';
        types.forEach(type=>{
            let div = document.createElement('div');
            div.className='door-item border border-gray-700 p-2 rounded-lg mb-2';
            div.innerHTML = `<label class="flex items-center gap-2"><input type="checkbox" class="door-check"> ${type}</label>
                <div class="grid grid-cols-3 gap-2 mt-1 text-xs">
                    <input type="number" placeholder="Số lượng (cánh)" class="door-qty w-full p-1" value="1">
                    <input type="number" placeholder="Rộng (m)" class="door-width w-full p-1" value="1.2">
                    <input type="number" placeholder="Cao (m)" class="door-height w-full p-1" value="2.2">
                </div>
                <select class="door-material w-full mt-1 text-sm">
                    <option value="Xingfa">Xingfa</option><option value="Composite">Composite</option><option value="Gỗ HDF">Gỗ HDF</option><option value="Nhôm thường">Nhôm thường</option>
                </select>`;
            container.appendChild(div);
        });
    }

    function initFixtureLogic(){
        let checkboxes = document.querySelectorAll('.fixture');
        let bundle = Array.from(checkboxes).find(c=>c.getAttribute('data-item')==='bộ WC trọn gói');
        if(bundle){
            function toggle(){
                let any = Array.from(checkboxes).some(c=>c!==bundle && c.checked);
                bundle.closest('label').style.display = any ? 'none' : 'block';
                if(any) bundle.checked = false;
            }
            checkboxes.forEach(c=>c.addEventListener('change',toggle));
            toggle();
        }
        document.querySelectorAll('.fixture').forEach(chk=>{
            chk.addEventListener('change',function(){
                let qtyInput = this.parentElement.nextElementSibling;
                if(qtyInput && qtyInput.classList.contains('fixture-qty')) qtyInput.classList.toggle('hidden', !this.checked);
            });
        });
    }

    function bindEvents(){
        [width,length,floorsSlider,foundationSelect,floorAreaInput,wcTileAreaInput,ceilingAreaInput,paintAreaInput,acQty,acPower].forEach(i=>i.addEventListener('input',updateAll));
        document.querySelectorAll('.furniture, .fixture, .door-check, .door-qty, .door-width, .door-height, .door-material').forEach(el=>el.addEventListener('change',updateAll));
        document.getElementById('doorList').addEventListener('change',updateAll);
        document.getElementById('doorList').addEventListener('input',updateAll);
        floorsSlider.addEventListener('input',()=>floorsValueSpan.innerText=floorsSlider.value);
        toggleBasic.addEventListener('click',()=>setPackage('basic'));
        toggleMedium.addEventListener('click',()=>setPackage('medium'));
        togglePremium.addEventListener('click',()=>setPackage('premium'));
        autoPaintCheck.addEventListener('change',()=>{
            if(autoPaintCheck.checked) paintAreaInput.value = getTotalFloorArea() * 3.5;
            updateAll();
        });
    }

    function initCharts(){
        let donutCtx = document.getElementById('donutChart').getContext('2d');
        donutChart = new Chart(donutCtx,{
            type:'doughnut',
            data:{ labels:['Vật tư','Nhân công','Khác'], datasets:[{ data:[0,0,0], backgroundColor:['#FFD700','#00FF7F','#FF6B6B'], borderWidth:0, borderRadius:8 }] },
            options:{ cutout:'60%', plugins:{ legend:{ position:'bottom', labels:{ color:'#ddd' } } } }
        });
        let barCtx = document.getElementById('barChart').getContext('2d');
        barChart = new Chart(barCtx,{
            type:'bar',
            data:{ labels:['Móng','Thân+HT','Vật tư','Nhân công','Khác'], datasets:[{ label:'Tỷ VNĐ', data:[0,0,0,0,0], backgroundColor:'rgba(255,215,0,0.7)', borderRadius:12 }] },
            options:{ scales:{ y:{ beginAtZero:true } } }
        });
    }

    function exportToExcel(){
        let wsData = [['BẢNG DỰ TOÁN XÂY DỰNG & NỘI THẤT'],[],
            ['Hạng mục','Khối lượng','Đơn giá','Thành tiền']];
        let total = calculateTotal();
        let foundation = calcFoundationCost();
        let body = calcBodyCost();
        let furniture = calcFurnitureCost();
        let door = calcDoorCost();
        let breakdown = estimateBreakdown(total);
        let floors = parseInt(floorsSlider.value);
        let totalArea = getTotalFloorArea();
        let foundationArea = getGroundArea() * foundationPercent[foundationSelect.value];
        wsData.push(['Tổng sàn xây dựng', `${totalArea.toFixed(1)} m²`, '—', '—']);
        wsData.push(['Phần móng', `${foundationArea.toFixed(1)} m²`, formatMoney(packageRate()), formatMoney(foundation)]);
        wsData.push(['Kết cấu thân & hoàn thiện', `${totalArea.toFixed(1)} m²`, formatMoney(packageRate()), formatMoney(body)]);
        wsData.push(['Vật tư chính', '—', '—', formatMoney(breakdown.material)]);
        wsData.push(['Nhân công xây dựng', '—', '—', formatMoney(breakdown.labor)]);
        wsData.push(['Chi phí khác', '—', '—', formatMoney(breakdown.other)]);
        if(furniture>0) wsData.push(['Nội thất & thiết bị', '—', '—', formatMoney(furniture)]);
        if(door.cost>0) wsData.push(['Hệ cửa', `${door.area.toFixed(1)} m²`, formatMoney(unitPrices.xingfaDoor), formatMoney(door.cost)]);
        wsData.push([],['TỔNG CỘNG', '', '', formatMoney(total)]);
        wsData.push(['Bằng chữ:', '—', '—', '']);
        wsData.push(['Gói thầu:', currentPackage==='basic'?'Basic':(currentPackage==='medium'?'Pro':'Expert'), 'Giải thích:', 'Đơn giá đã bao gồm vật tư, nhân công; tham khảo, xác nhận trước thi công.']);
        wsData.push(['Chưa bao gồm:', 'Phát sinh do thay đổi thiết kế, thiết bị điện lạnh chưa có, rèm cửa, cây cảnh...']);

        let ws = XLSX.utils.aoa_to_sheet(wsData);
        ws['!cols'] = [{wch:25},{wch:15},{wch:15},{wch:20}];
        let wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Dự toán');
        XLSX.writeFile(wb, `DuToan_BMT_${new Date().toISOString().slice(0,19)}.xlsx`);
    }

    function exportToPDF(){
        let element = document.querySelector('.lg\\:col-span-2');
        html2pdf().set({ margin:0.5, filename:`DuToan_BMT_${Date.now()}.pdf`, image:{type:'jpeg',quality:0.98}, html2canvas:{scale:2}, jsPDF:{unit:'in',format:'a4',orientation:'portrait'} }).from(element).save();
    }

    createDoorInputs();
    initFixtureLogic();
    bindEvents();
    initCharts();
    setPackage('medium');
    updateAll();

    document.getElementById('exportExcelBtn').addEventListener('click', exportToExcel);
    document.getElementById('exportPdfBtn').addEventListener('click', exportToPDF);
});