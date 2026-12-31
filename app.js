const stMap = { PENDING: '待派工', IN_PROGRESS: '處理中', DONE: '已完工' };
const rlMap = { USER: '一般同仁', STAFF: '總務人員', ADMIN: '主管' };

const equipmentData = {
    "生產機台": {
        "本廠": ["MALS-01 雷射切割機", "MALS-16 集塵器", "MALS-03 空壓機", "MALS-07 固定式起重機", "MALS-08 固定式起重機", "MALS-09 吊掛用具", "MALS-10 吊掛用具", "MALS-11 高壓氣體鋼瓶及管路", "MALS-17 光纖雷射加工機", "MALS-18 自動倉儲控制系統", "LT01 堆高機", "DC07 水廉式水冷扇", "MASF-01 折床機", "MASF-02 折床機", "MASF-06 折床機", "MASF-09 自動折床機", "MASF-011 液壓鉚釘機", "LT02 堆高機", "DC01 水廉式水冷扇", "MASF-04 雷射光纖切管機", "MASF-15 雷射光纖切管機", "MASF-10 集塵機", "MASF-07 固定式起重機", "MASF-08 吊掛用具", "MASF-16 集塵機", "DC-08 水簾式水冷扇", "MAGD-01 切管機", "MAGD-02 攻牙機1", "MAGD-03 攻牙機2", "MAGD-04 鑽孔機1", "MAGD-05 鑽孔機2", "MAGD-06 去毛邊機", "MAGD-07 多功能刀具磨床", "MAGD-08 三角拉絲機", "MAGD-09 空壓機", "MAGD-13 集塵器", "MAGD-14 集塵器", "MAGD-16 拉絲機", "MAGD-17 拋圓管機", "MAGD-19 自動拋紋機", "MASF-05 滾圓機", "DC-03 水廉式水冷扇", "MAGD-01 切管機", "MAPK-01 超音波洗淨機", "MAPK-02 焊道處理機", "MAPK-07 焊道處理機", "MAPK-08 抽風機", "MAPK-09 抽風機", "MAPK-10 抽風機", "MAPK-11 抽風機", "MAPK-12 抽風機", "MAPK-13 抽風機", "MAPK-14 有機溶劑作業", "MAPK-16 離子潔淨機", "DC02 水簾式水冷扇","LT07 電動堆高機","其他(請在報修狀況中詳細說明)"],
        "焊接廠": ["MAAR1-01 氬銲機-日製", "MAAR1-02 氬銲機-日製", "MAAR1-03 氬銲機-日製", "MAAR1-04 氬銲機-日製", "MAAR1-05 氬銲機-日製", "MAAR1-06 氬銲機-日製", "MAAR1-07 氬銲機-日製", "MAAR1-08 氬銲機-日製", "MAAR1-10 氬銲機-台製(半自動焊接)", "MAAR1-11 氬銲機-台製(直線焊接)", "MAAR1-12 機械手臂", "MAAR1-13 空壓點焊機-台製", "MAAR1-16 固定式起重機", "MAAR1-17 吊掛手臂", "MAAR1-18 高壓氣體特定設備", "MAAR1-19 手持激光焊接機", "MAAR1-20 雙驅雷射焊接機", "MASF-03 植釘機", "DC05 水簾式水冷扇", "DC09 水簾式水冷扇", "MAAR1-21 雷射精密補膜機", "MAAR2-01 氬銲機-台製", "MAAR2-02 氬銲機-日製", "MAAR2-03 氬銲機-台製", "MAAR2-04 氬銲機-台製", "MAAR2-05 氬銲機-台製", "MAAR2-06 氬銲機-台製", "MAAR2-07 氬銲機-日製", "MAAR2-08 焊接機", "MACO2-01 CO2焊接機", "MACO2-02 CO2焊接機", "MACO2-03 CO2焊接機", "MACO2-04 數位式電漿切割機", "MACO2-05 機械式手臂", "MACO2-06 油壓整平機", "MACO2-07 CO2焊接機", "MACO2-08 機械式手臂", "MACO2-09 數位變頻式CO2焊機S-2", "MACO2-10 立式半自動焊接專用機", "MACO2-11 數位變頻式CO2焊機", "MACO2-12 空壓機", "MACO2-15 固定式起重機", "MACO2-16 吊掛用具", "MACO2-17 固定式起重機", "MACO2-18 吊掛用具", "MACO2-19 氧氣/乙炔熔接裝置", "MACO2-20 CO2焊接機", "MACO2-21 CO2焊接機", "MACO2-22 CO2焊接機", "MACO2-23 懸吊式點焊機-變頻直流", "MACO2-24 手持連續雷射焊接機", "MACO2-25 手持連續雷射焊接機", "MACO2-27 空壓式點焊機", "MACO2-29 激光水冷機", "MACO2-31 手持連續雷射焊接機", "MACO2-32 手持式激光焊接機", "MALS-12 CNC加工機", "MALS-13 立式綜合加工機", "MALS-14 CNC加工機", "MALS-15 CNC加工機", "DC10 水簾式水冷扇", "DC11 水簾式水冷扇","其他(請在報修狀況中詳細說明)"],
        "組立廠": ["MAAP-02 冷凍式乾燥機", "MAAP-05 空壓機","其他(請在報修狀況中詳細說明)"],
        "大倉": ["MAPK-15 有機溶劑作業", "MAPK-05 空壓機", "MAPK-06 封膜機", "MAPK-18 自動攻牙機", "MAPK-19 空壓機", "LT03 堆高機", "DC06 水簾式水冷扇","其他(請在報修狀況中詳細說明)"],
        "美港廠": ["MAAP-03 空壓機", "MAAP-04 冷凍式乾燥機", "LT04 堆高機", "發電機","其他(請在報修狀況中詳細說明)"],
        "錫安廠": ["LT06 電動堆高機","LT08 電動堆高機","其他(請在報修狀況中詳細說明)"]
    },
    "水電修繕": {
        "本廠": [],
        "焊接廠": ["廠房高天井燈不亮", "動力電源箱異常", "焊接冷卻水管漏水", "洗手台排水阻塞"],
        "組立廠": ["作業線照明燈管", "工業壁扇/吊扇故障", "空壓氣管漏氣", "茶水間/廁所漏水"],
        "大倉": ["倉庫走道照明", "電動鐵捲門馬達/開關", "堆高機充電樁異常", "消防水管滲水"],
        "美港廠": ["廠區照明燈具", "空壓管路接頭漏氣", "配電箱異常", "廁所給排水故障"],
        "錫安廠": ["廠房照明設備", "廢水處理泵浦/管路", "動力配電盤", "休息室水電修繕"]
    },
    "空調設備": {
        "本廠": ["1F 大廳中央空調不冷", "2F 會議室冷氣滴水", "主管室分離式冷氣", "業務部箱型冷氣異音"],
        "焊接廠": ["現場移動式水冷扇 #1", "現場移動式水冷扇 #2", "廠長室冷氣故障"],
        "組立廠": ["組立線中央空調", "品保室分離式冷氣", "廠房抽排風系統"],
        "大倉": ["倉管辦公室冷氣", "倉庫大型排風扇"],
        "美港廠": ["辦公室分離式冷氣", "現場水冷氣系統"],
        "錫安廠": ["現場降溫水冷扇", "辦公室冷氣濾網/不冷"]
    },
    "庶務支援": {
        "本廠": ["大門門禁/電子鎖故障", "辦公桌椅/OA屏風修繕", "會議室白板/投影設備", "地板/天花板破損"],
        "焊接廠": ["廠區大門/鐵捲門卡住", "安全防護圍籬修繕", "員工置物櫃損壞"],
        "組立廠": ["作業工作桌檯面修繕", "物料推車輪子損壞", "門窗/紗窗破損"],
        "大倉": ["重型物料架調整", "卸貨碼頭防撞墊脫落", "倉庫門窗修繕"],
        "美港廠": ["廠區大門/圍牆修繕", "員工休息室桌椅", "廠區環境清潔支援"],
        "錫安廠": ["廠房門窗修繕", "置物架/工具櫃", "廠區環境整理支援"]
    }
};

function updateMachineList() {
    const searchBox = document.getElementById('machine_search');
    if (searchBox) searchBox.value = '';
    const category = document.getElementById('category').value;
    const site = document.getElementById('site_area').value;
    const box = document.getElementById('machine_box');
    const list = document.getElementById('machine_list');
    const title = document.getElementById('machine_box_title');

    // 只有當分類為「生產機台」且已選擇「廠域」時，才顯示複選窗格
    if (category !== "生產機台" || !site) {
        box.style.display = 'none';
        list.innerHTML = '';
        return;
    }

    const siteDict = equipmentData["生產機台"] || {};
const items = siteDict[site] || new Array();

    title.innerText = '請勾選【' + site + ' - 生產機台】項目（共 ' + items.length + ' 項，可複選）：';

    if (items.length === 0) {
        list.innerHTML = '<span style="font-size:12px; color:#64748b; padding:4px;">此廠域尚無預設機台，請直接在下方欄位輸入</span>';
    } else {
        list.innerHTML = items.map(function(m) {
            return '<label class="cb-item">' +
                '<input type="checkbox" name="machine_cb" value="' + m + '">' +
                '<span>' + m + '</span>' +
            '</label>';
        }).join('');
    }
    box.style.display = 'block';
}

function filterMachineCheckboxes(keyword) {
    const kw = keyword.trim().toLowerCase();
    const labels = document.querySelectorAll('#machine_list .cb-item');
    labels.forEach(function(label) {
        const text = label.innerText.toLowerCase();
        label.style.display = text.includes(kw) ? 'flex' : 'none';
    });
}

function openEmp() {
    document.getElementById('empModal').style.display = 'flex';
    loadUsers();
}

function closeEmp() {
    document.getElementById('empModal').style.display = 'none';
}
function openDoneModal() {
    const modal = document.getElementById('doneModal');
    if (modal) modal.style.display = 'flex';
    const searchBox = document.getElementById('done_search');
    if (searchBox) searchBox.value = '';
    loadOrders();
}

function closeDoneModal() {
    const modal = document.getElementById('doneModal');
    if (modal) modal.style.display = 'none';
}


async function loadUsers() {
    const res = await fetch('/api/users');
    const users = await res.json();
    const tbody = document.getElementById('empTbody');
    tbody.innerHTML = '';

    users.forEach(function(u) {
        const tr = document.createElement('tr');
        tr.innerHTML = '<td>' + u.id + '</td>' +
            '<td><b>' + u.employee_code + '</b></td>' +
            '<td>' + u.name + '</td>' +
            '<td>' + u.department + '</td>' +
            '<td>' + (rlMap[u.role] || u.role) + '</td>' +
            '<td>' +
                '<button class="btn-sm" style="background:#2563eb; margin-right:4px;" onclick="editUser(' + u.id + ', \'' + u.name + '\', \'' + u.department + '\', \'' + u.role + '\')">編輯</button>' +
                '<button class="btn-sm" style="background:#dc2626;" onclick="delUser(' + u.id + ')">刪除</button>' +
            '</td>';
        tbody.appendChild(tr);
    });
}

document.getElementById('addEmpForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            employee_code: document.getElementById('n_code').value,
            name: document.getElementById('n_name').value,
            department: document.getElementById('n_dept').value,
            role: document.getElementById('n_role').value
        })
    });
    if (res.ok) {
        e.target.reset();
        loadUsers();
    } else {
        const err = await res.json();
        alert('新增失敗：' + (err.detail || '員編可能重複'));
    }
});

async function editUser(id, name, dept, role) {
    const n = prompt('修改姓名：', name);
    if (!n) return;
    const d = prompt('修改部門：', dept);
    if (!d) return;
    const r = prompt('修改角色（USER=一般同仁, STAFF=總務人員, ADMIN=主管）：', role);
    if (!r) return;

    const res = await fetch('/api/users/' + id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: n, department: d, role: r.toUpperCase() })
    });
    if (res.ok) loadUsers();
}

async function delUser(id) {
    if (!confirm('確定要刪除此員工嗎？')) return;
    const res = await fetch('/api/users/' + id, { method: 'DELETE' });
    if (res.ok) loadUsers();
}

async function importExcel() {
    const fileInput = document.getElementById('excel_file');
    const selectedFile = fileInput.files.item(0);
    if (!selectedFile) {
        alert('請先選擇要匯入的 .xlsx 檔案！');
        return;
    }

    const fd = new FormData();
    fd.append('file', selectedFile);

    try {
        const res = await fetch('/api/users/import-excel', {
            method: 'POST',
            body: fd
        });
        const text = await res.text();
        let data;
        try {
            data = JSON.parse(text);
        } catch (err) {
            alert('伺服器回傳異常：' + text.substring(0, 150));
            return;
        }

        if (res.ok) {
            alert(data.message);
            fileInput.value = '';
            loadUsers();
        } else {
            alert('匯入失敗：' + (data.detail || '未知錯誤'));
        }
    } catch (err) {
        alert('瀏覽器連線錯誤 (' + err.message + ')：請重新點選選擇檔案後再按匯入。');
    }
}

document.getElementById('emp_code').addEventListener('blur', async function() {
    const c = this.value.trim();
    if (!c) return;
    const res = await fetch('/api/users/by-code/' + encodeURIComponent(c));
    const nameEl = document.getElementById('emp_name');
    if (res.ok) {
        const u = await res.json();
        nameEl.value = u.name;
        nameEl.readOnly = true;
        document.getElementById('department').value = u.department;
        document.getElementById('emp-hint').innerText = '已帶入';
    } else {
        nameEl.value = '';
        nameEl.readOnly = false;
        document.getElementById('emp-hint').innerText = '查無此人請手填';
    }
});

// 產生單張工單卡片 HTML 的共用函式
function renderOrderCard(o) {
    const beforeHtml = o.before_photo_url ? '<div><div style="font-size:11px; color:#64748b;">報修前：</div><img src="' + o.before_photo_url + '" alt="報修前照片" style="cursor:pointer;" onclick="openImgModal(this.src)"></div>' : '';
    const afterHtml = o.after_photo_url ? '<div><div style="font-size:11px; color:#15803d;">完工後：</div><img src="' + o.after_photo_url + '" alt="完工後照片" style="cursor:pointer;" onclick="openImgModal(this.src)"></div>' : '';


    let completedHtml = '';
    if (o.completed_at) {
        const str = String(o.completed_at);
        const hasTz = str.endsWith('Z') || str.indexOf('+') !== -1;
        const dt = new Date(hasTz ? str : str + 'Z');
        const twTime = isNaN(dt.getTime()) ? str : dt.toLocaleString('zh-TW', {
            timeZone: 'Asia/Taipei',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
        completedHtml = '<div style="margin-top:6px; font-size:13px; color:#15803d; font-weight:bold;">✅ 完工時間：' + twTime + '</div>';
    }

    const vendorHtml = o.vendor_name
        ? '<div style="margin-top:4px; font-size:13px; color:#0369a1; font-weight:bold;">🔧 修繕廠商：' + o.vendor_name + '</div>'
        : '';

    const doneBtn = (o.status !== 'DONE')
        ? '<button class="btn-sm" style="background:#e11d48;" onclick="endW(' + o.id + ')">⏹️ 結束/完工</button>'
        : '';
    const photoBtn = '<button class="btn-sm" style="background:#0284c7;" onclick="upAfter(' + o.id + ')">📷 上傳完工照</button>';
    const delBtn = '<button class="btn-sm" style="background:#64748b;" onclick="delOrder(' + o.id + ', \'' + (o.order_number || '') + '\')">🗑️ 刪除</button>';

    return '<div class="card done-card-item">' +
        '<div class="card-top">' +
            '<b>' + (o.order_number || '') + ' ｜ [' + (o.category || '') + '] ' + (o.machine_name || '') + '</b>' +
            '<span class="badge badge-' + (o.status || 'PENDING') + '">' + (stMap[o.status] || o.status || '待派工') + '</span>' +
        '</div>' +
        '<div class="info-box">' +
            '<div>👤 申請：' + (o.requester_name || '') + ' (' + (o.requester_emp_code || '') + ')</div>' +
            '<div>🏢 單位：' + (o.department || '') + '</div>' +
            '<div>🗺️ 廠域：' + (o.site_area || '') + '</div>' +
            '<div>⚙️ 設備：' + (o.machine_name || '') + '</div>' +
        '</div>' +
        '<div style="font-size:13px;">⚠️ 狀況：' + (o.condition_status || '') + '</div>' +
        completedHtml +
        vendorHtml +
        '<div class="photos">' + beforeHtml + afterHtml + '</div>' +
        '<div class="actions">' + doneBtn + photoBtn + delBtn + '</div>' +
    '</div>';
}


async function loadOrders() {
    const activeList = document.getElementById('orderList');
    const doneList = document.getElementById('doneOrderList');
    try {
        const res = await fetch('/api/orders?t=' + new Date().getTime(), { cache: 'no-store' });
        if (!res.ok) {
            activeList.innerHTML = '<p style="color:#dc2626;">讀取工單失敗（狀態碼：' + res.status + '）</p>';
            return;
        }
        const orders = await res.json();

        // 依據狀態自動分成「未完工」與「已完工」兩組
        const activeOrders = orders.filter(function(o) { return o.status !== 'DONE'; });
        const doneOrders = orders.filter(function(o) { return o.status === 'DONE'; });

        activeList.innerHTML = activeOrders.length
            ? activeOrders.map(renderOrderCard).join('')
            : '<p style="color:#64748b;">目前無待處理的報修單</p>';

        doneList.innerHTML = doneOrders.length
            ? doneOrders.map(renderOrderCard).join('')
            : '<p style="color:#64748b;">尚無已完工紀錄</p>';

        // 若搜尋框有文字，重新套用過濾
        const searchBox = document.getElementById('done_search');
        if (searchBox && searchBox.value) {
            filterDoneOrders(searchBox.value);
        }
    } catch (err) {
        activeList.innerHTML = '<p style="color:#dc2626;">載入清單發生錯誤：' + err.message + '</p>';
    }
}

// 即時搜尋已完工紀錄
function filterDoneOrders(keyword) {
    const kw = keyword.trim().toLowerCase();
    const cards = document.querySelectorAll('#doneOrderList .done-card-item');
    cards.forEach(function(card) {
        const text = card.innerText.toLowerCase();
        card.style.display = text.includes(kw) ? 'block' : 'none';
    });
}






document.getElementById('orderForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    const categoryVal = document.getElementById('category').value;
    let finalMachineName = categoryVal;

    if (categoryVal === "生產機台") {
        const checkedMachines = Array.from(document.querySelectorAll('input[name="machine_cb"]:checked')).map(function(cb) {
            return cb.value;
        });
        const otherMachine = document.getElementById('other_machine').value.trim();
        if (otherMachine) {
            checkedMachines.push(otherMachine);
        }

        if (checkedMachines.length === 0) {
            alert('請至少勾選一項報修機台，或在補充欄填寫名稱！');
            return;
        }
        finalMachineName = checkedMachines.join('、');
    }

    const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            requester_emp_code: document.getElementById('emp_code').value,
            requester_name: document.getElementById('emp_name').value,
            department: document.getElementById('department').value,
            site_area: document.getElementById('site_area').value,
            machine_name: finalMachineName,
            category: categoryVal,
            condition_status: document.getElementById('condition_status').value
        })
    });

    if (res.ok) {
        const created = await res.json();
        const f = document.getElementById('before_photo').files.item(0);
        if (f) {
            const fd = new FormData();
            fd.append('file', f);
            await fetch('/api/orders/' + created.id + '/upload-before', {
                method: 'POST',
                body: fd
            });
        }
        alert('報修單送出成功！');
        e.target.reset();
        document.getElementById('machine_box').style.display = 'none';
        loadOrders();
    } else {
        const err = await res.json();
        alert('送出失敗：' + (err.detail || '請檢查欄位'));
    }
});

async function assign(id) {
    const s = prompt('請輸入指派總務人員 ID（可在員工名單查看 ID，例如 2）：', '2');
    if (!s) return;
    await fetch('/api/orders/' + id + '/assign', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignee_id: parseInt(s) })
    });
    loadOrders();
}

async function startW(id) {
    const w = prompt('請輸入執行人員 ID（例如 2）：', '2');
    if (!w) return;
    const res = await fetch('/api/orders/' + id + '/logs/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ worker_id: parseInt(w) })
    });
    const d = await res.json();
    if (res.ok) {
        alert('已開始計時！報工紀錄編號為：' + d.id);
        loadOrders();
    } else {
        alert(d.detail);
    }
}

async function endW(orderId) {
    const vendor = prompt('請輸入負責修繕的廠商名稱（若無外包請填「廠內自修」）：', '廠內自修');
    if (vendor === null) return; // 按取消則中斷
    if (!vendor.trim()) {
        alert('⚠️ 請務必填寫修繕廠商名稱！');
        return;
    }

    const n = prompt('請輸入處理說明（確認後即完成結案）：', '已完成修繕');
    if (n === null) return;

    const res = await fetch('/api/orders/' + orderId + '/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            vendor_name: vendor.trim(),
            action_note: n || '已完成修繕',
            mark_order_done: true
        })
    });
    const d = await res.json();
    if (res.ok) {
        alert('✅ ' + d.message);
        loadOrders();
    } else {
        alert('❌ ' + (d.detail || '操作失敗'));
    }
}



function upAfter(id) {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.onchange = async function() {
        const selectedImg = inp.files.item(0);
        if (!selectedImg) return;
        const fd = new FormData();
        fd.append('file', selectedImg);
        const res = await fetch('/api/orders/' + id + '/upload-after', {
            method: 'POST',
            body: fd
        });
        if (res.ok) {
            alert('完工照片上傳成功！');
            loadOrders();
        }
    };
    inp.click();
}

loadOrders();
async function delOrder(id, orderNum) {
    if (!confirm('⚠️ 確定要永久刪除工單【' + orderNum + '】嗎？刪除後無法復原！')) {
        return;
    }
    const res = await fetch('/api/orders/' + id, { method: 'DELETE' });
    if (res.ok) {
        alert('已成功刪除工單！');
        loadOrders();
    } else {
        alert('刪除失敗，請稍後再試');
    }
}
// ==========================================
// 修繕廠商電話簿功能（支援同廠商多組聯絡人與電話）
// ==========================================
function addContactRow(personVal, phoneVal) {
    const container = document.getElementById('v_contacts_container');
    if (!container) return;
    const row = document.createElement('div');
    row.className = 'v-contact-row';
    row.style.cssText = 'display:grid; grid-template-columns: 1fr 1.3fr auto; gap:8px; align-items:center;';
    row.innerHTML = '<input type="text" class="vc-person" placeholder="聯絡人" value="' + (personVal || '') + '" style="background:white; padding:6px 8px; font-size:13px;">' +
        '<input type="text" class="vc-phone" placeholder="電話 / 手機 (必填)" value="' + (phoneVal || '') + '" required style="background:white; padding:6px 8px; font-size:13px;">' +
        '<button type="button" onclick="removeContactRow(this)" style="background:#fee2e2; color:#dc2626; border:1px solid #fca5a5; border-radius:6px; padding:5px 8px; cursor:pointer; font-size:12px;">✕</button>';
    container.appendChild(row);
}

function removeContactRow(btn) {
    const container = document.getElementById('v_contacts_container');
    if (container.children.length <= 1) {
        alert('至少需保留一組聯絡人與電話！');
        return;
    }
    btn.parentElement.remove();
}

function resetContactRows() {
    const container = document.getElementById('v_contacts_container');
    if (!container) return;
    container.innerHTML = '';
    addContactRow('', '');
}

function openVendorModal() {
    const modal = document.getElementById('vendorModal');
    if (modal) modal.style.display = 'flex';
    const searchBox = document.getElementById('vendor_search');
    if (searchBox) searchBox.value = '';
    cancelEditVendor();
    loadVendors();
}

function closeVendorModal() {
    const modal = document.getElementById('vendorModal');
    if (modal) modal.style.display = 'none';
    cancelEditVendor();
}

async function loadVendors() {
    const res = await fetch('/api/vendors?t=' + new Date().getTime(), { cache: 'no-store' });
    const vendors = await res.json();
    const tbody = document.getElementById('vendorTbody');
    tbody.innerHTML = '';

    if (!vendors || vendors.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#64748b; padding:16px;">目前尚無廠商資料，請從上方新增</td></tr>';
        return;
    }

    vendors.forEach(function(v) {
        const tr = document.createElement('tr');
        tr.className = 'vendor-row';

        // 依換行符號拆解多組聯絡人與電話（相容舊資料）
        const persons = String(v.contact_person || '').split('\n');
        const phones = String(v.phone || '').split('\n');
        const maxLen = Math.max(persons.length, phones.length);

        let personHtmlList = [];
        let phoneHtmlList = [];

        for (let i = 0; i < maxLen; i++) {
            const pName = (persons[i] || '').trim() || '-';
            const pNum = (phones[i] || '').trim();
            if (!pNum && pName === '-') continue;

            personHtmlList.push('<div style="padding:2px 0;">' + pName + '</div>');

            // 單一聯絡人若有多支電話（用 / 或空格隔開）也能個別撥號
            const splitter = new RegExp('[/、,\\s]+');
            const subLinks = pNum.split(splitter).filter(Boolean).map(function(num) {
                return '<a href="tel:' + num + '" style="color:#0284c7; font-weight:bold; text-decoration:none; margin-right:6px;">📞 ' + num + '</a>';
            }).join(' ');
            phoneHtmlList.push('<div style="padding:2px 0;">' + (subLinks || '-') + '</div>');
        }

        // 將資料暫存於按鈕 dataset，避免多行換行符號造成 onclick 語法錯誤
        tr.innerHTML = '<td><b>' + v.name + '</b></td>' +
            '<td>' + (personHtmlList.join('') || '-') + '</td>' +
            '<td>' + (phoneHtmlList.join('') || '-') + '</td>' +
            '<td>' + (v.category || '-') + '</td>' +
            '<td>' +
                '<button class="btn-sm edit-v-btn" style="background:#2563eb; margin-right:4px;">編輯</button>' +
                '<button class="btn-sm del-v-btn" style="background:#dc2626;">刪除</button>' +
            '</td>';

        tr.querySelector('.edit-v-btn').onclick = function() {
            editVendor(v.id, v.name, v.contact_person || '', v.phone || '', v.category || '');
        };
        tr.querySelector('.del-v-btn').onclick = function() {
            delVendor(v.id, v.name);
        };

        tbody.appendChild(tr);
    });
}

document.getElementById('addVendorForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    const editId = document.getElementById('v_edit_id').value;

    const rows = document.querySelectorAll('#v_contacts_container .v-contact-row');
    let personArr = [];
    let phoneArr = [];

    rows.forEach(function(r) {
        const p = r.querySelector('.vc-person').value.trim();
        const ph = r.querySelector('.vc-phone').value.trim();
        if (p || ph) {
            personArr.push(p);
            phoneArr.push(ph);
        }
    });

    const payload = {
        name: document.getElementById('v_name').value,
        contact_person: personArr.join('\n'),
        phone: phoneArr.join('\n'),
        category: document.getElementById('v_cat').value
    };

    const url = editId ? ('/api/vendors/' + editId) : '/api/vendors';
    const method = editId ? 'PUT' : 'POST';

    const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (res.ok) {
        cancelEditVendor();
        loadVendors();
    } else {
        alert('❌ 儲存廠商資料失敗，請檢查輸入內容');
    }
});

function editVendor(id, name, contactStr, phoneStr, cat) {
    document.getElementById('v_edit_id').value = id;
    document.getElementById('v_name').value = name;
    document.getElementById('v_cat').value = cat;

    const container = document.getElementById('v_contacts_container');
    container.innerHTML = '';

    const persons = String(contactStr || '').split('\n');
    const phones = String(phoneStr || '').split('\n');
    const maxLen = Math.max(persons.length, phones.length, 1);

    for (let i = 0; i < maxLen; i++) {
        addContactRow(persons[i] || '', phones[i] || '');
    }

    const btn = document.getElementById('v_submit_btn');
    btn.innerText = '儲存修改';
    btn.style.background = '#2563eb';
    document.getElementById('v_cancel_btn').style.display = 'inline-block';
    document.getElementById('v_name').focus();
}

function cancelEditVendor() {
    document.getElementById('addVendorForm').reset();
    document.getElementById('v_edit_id').value = '';
    resetContactRows();
    const btn = document.getElementById('v_submit_btn');
    btn.innerText = '＋儲存廠商';
    btn.style.background = '#d97706';
    document.getElementById('v_cancel_btn').style.display = 'none';
}

async function delVendor(id, name) {
    if (!confirm('確定要刪除廠商【' + name + '】嗎？')) return;
    const res = await fetch('/api/vendors/' + id, { method: 'DELETE' });
    if (res.ok) loadVendors();
}

function filterVendors(keyword) {
    const kw = keyword.trim().toLowerCase();
    const rows = document.querySelectorAll('#vendorTbody .vendor-row');
    rows.forEach(function(row) {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(kw) ? '' : 'none';
    });
}
// 圖片放大燈箱開關
function openImgModal(imgSrc) {
    const modal = document.getElementById('imgModal');
    const preview = document.getElementById('imgModalPreview');
    if (modal && preview) {
        preview.src = imgSrc;
        modal.style.display = 'flex';
    }
}

function closeImgModal() {
    const modal = document.getElementById('imgModal');
    if (modal) modal.style.display = 'none';
}

