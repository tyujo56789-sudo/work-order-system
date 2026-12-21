const stMap = { PENDING: '待派工', IN_PROGRESS: '處理中', DONE: '已完工' };
const rlMap = { USER: '一般同仁', STAFF: '總務人員', ADMIN: '主管' };

function openEmp() {
    document.getElementById('empModal').style.display = 'flex';
    loadUsers();
}

function closeEmp() {
    document.getElementById('empModal').style.display = 'none';
}

async function loadUsers() {
    const res = await fetch('/api/users');
    const users = await res.json();
    const tbody = document.getElementById('empTbody');
    tbody.innerHTML = '';

    users.forEach(u => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${u.id}</td>
            <td><b>${u.employee_code}</b></td>
            <td>${u.name}</td>
            <td>${u.department}</td>
            <td>${rlMap[u.role] || u.role}</td>
            <td>
                <button class="btn-sm" style="background:#2563eb;" onclick="editUser(${u.id}, '${u.name}', '${u.department}', '${u.role}')">編輯</button>
                <button class="btn-sm" style="background:#dc2626;" onclick="delUser(${u.id})">刪除</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

document.getElementById('addEmpForm').addEventListener('submit', async (e) => {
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
    if (!fileInput.files || fileInput.files.length === 0) {
        alert('⚠️ 請先選擇要匯入的 .xlsx 檔案！');
        return;
    }

    const fd = new FormData();
    fd.append('file', fileInput.files[0]);

    try {
        const res = await fetch('/api/users/import-excel', {
            method: 'POST',
            body: fd
        });
        const text = await res.text();
        let data;
        try {
            data = JSON.parse(text);
        } catch {
            alert('❌ 伺服器回傳異常：' + text.substring(0, 150));
            return;
        }

        if (res.ok) {
            alert('✅ ' + data.message);
            fileInput.value = '';
            loadUsers();
        } else {
            alert('❌ 匯入失敗：' + (data.detail || '未知錯誤'));
        }
    } catch (err) {
        alert('⚠️ 瀏覽器連線錯誤 (' + err.message + ')：請重新點選「選擇檔案」後再按匯入。');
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
        document.getElementById('emp-hint').innerText = '✅已帶入';
    } else {
        nameEl.value = '';
        nameEl.readOnly = false;
        document.getElementById('emp-hint').innerText = '⚠️查無此人請手填';
    }
});

async function loadOrders() {
    const res = await fetch('/api/orders');
    const orders = await res.json();
    const list = document.getElementById('orderList');
    if (!orders.length) {
        list.innerHTML = '<p style="color:#64748b;">目前尚無報修單</p>';
        return;
    }
    list.innerHTML = orders.map(o => `
        <div class="card">
            <div class="card-top">
                <b>${o.order_number} ｜ [${o.category}] ${o.machine_name}</b>
                <span class="badge badge-${o.status}">${stMap[o.status] || o.status}</span>
            </div>
            <div class="info-box">
                <div>👤 申請：${o.requester_name} (${o.requester_emp_code})</div>
                <div>🏢 單位：${o.department}</div>
                <div>⚙️ 機械：${o.machine_name}</div>
                <div>🗺️ 場域：${o.site_area}</div>
            </div>
            <div style="font-size:13px;">⚠️ 狀況：${o.condition_status}</div>
            <div class="photos">
                ${o.before_photo_url ? `<a href="${o.before_photo_url}" target="_blank"><img src="${o.before_photo_url}" title="報修前照片"></a>` : ''}
                ${o.after_photo_url ? `<a href="${o.after_photo_url}" target="_blank"><img src="${o.after_photo_url}" title="完工後照片"></a>` : ''}
            </div>
            <div class="actions">
                <button class="btn-sm" style="background:#4f46e5;" onclick="assign(${o.id})">👷 派工</button>
                <button class="btn-sm" style="background:#059669;" onclick="startW(${o.id})">▶️ 開始計時</button>
                <button class="btn-sm" style="background:#e11d48;" onclick="endW()">⏹️ 結束/完工</button>
                <button class="btn-sm" style="background:#0284c7;" onclick="upAfter(${o.id})">📷 上傳完工照</button>
            </div>
        </div>
    `).join('');
}

document.getElementById('orderForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            requester_emp_code: document.getElementById('emp_code').value,
            requester_name: document.getElementById('emp_name').value,
            department: document.getElementById('department').value,
            machine_name: document.getElementById('machine_name').value,
            site_area: document.getElementById('site_area').value,
            category: document.getElementById('category').value,
            condition_status: document.getElementById('condition_status').value
        })
    });
    if (res.ok) {
        const created = await res.json();
        const f = document.getElementById('before_photo').files[0];
        if (f) {
            const fd = new FormData();
            fd.append('file', f);
            await fetch('/api/orders/' + created.id + '/upload-before', { method: 'POST', body: fd });
        }
        alert('✅ 報修單送出成功！');
        e.target.reset();
        loadOrders();
    } else {
        const err = await res.json();
        alert('❌ 送出失敗：' + (err.detail || '請檢查欄位'));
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
        alert('⏱️ 已開始計時！報工紀錄編號為：' + d.id);
        loadOrders();
    } else {
        alert(d.detail);
    }
}

async function endW() {
    const l = prompt('請輸入要結束的【報工紀錄編號】：');
    if (!l) return;
    const n = prompt('請輸入處理說明：', '已完成修繕');
    if (!n) return;
    const res = await fetch('/api/logs/' + l + '/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action_note: n, mark_order_done: confirm('是否標記為已完工？') })
    });
    const d = await res.json();
    if (res.ok) {
        alert('✅ 完工結算！工時：' + d.duration_minutes + ' 分鐘');
        loadOrders();
    } else {
        alert(d.detail);
    }
}

function upAfter(id) {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.onchange = async () => {
        const fd = new FormData();
        fd.append('file', inp.files[0]);
        const res = await fetch('/api/orders/' + id + '/upload-after', { method: 'POST', body: fd });
        if (res.ok) {
            alert('📷 完工照片上傳成功！');
            loadOrders();
        }
    };
    inp.click();
}

loadOrders();
