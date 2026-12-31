import io
import os
import shutil
import base64
from datetime import datetime, timezone
from typing import Optional
import openpyxl
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, StreamingResponse
from pydantic import BaseModel
from sqlalchemy import create_engine, func, text
from sqlalchemy.orm import sessionmaker, Session
import requests
import models

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./test_work_order.db")
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
models.Base.metadata.create_all(bind=engine)

# 自動升級雲端與本地資料庫欄位
try:
    with engine.begin() as conn:
        conn.execute(text("ALTER TABLE work_orders ADD COLUMN vendor_name VARCHAR(100);"))
except Exception:
    pass

# 自動安全升級雲端資料庫欄位（每條指令獨立執行，互不干擾）
if not DATABASE_URL.startswith("sqlite"):
    alter_sqls = [
        "ALTER TABLE work_orders ALTER COLUMN before_photo_url TYPE TEXT;",
        "ALTER TABLE work_orders ALTER COLUMN after_photo_url TYPE TEXT;",
        "ALTER TABLE work_orders ADD COLUMN vendor_name VARCHAR(100);",
        "ALTER TABLE vendors ALTER COLUMN contact_person TYPE TEXT;",
        "ALTER TABLE vendors ALTER COLUMN phone TYPE TEXT;"
    ]
    for sql in alter_sqls:
        try:
            with engine.begin() as conn:
                conn.execute(text(sql))
        except Exception:
            pass


UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def init_default_data():
    db = SessionLocal()
    if db.query(models.User).count() == 0:
        db.add_all([
            models.User(employee_code="0001", name="張宏年", department="總經理室", role=models.UserRole.USER),
        ])
        db.commit()
    db.close()

init_default_data()
def send_line_notify(message_text: str):
    token = os.getenv("LINE_CHANNEL_TOKEN", "").strip()
    target_id = os.getenv("LINE_TARGET_ID", "").strip()
    if not token or not target_id:
        print("⚠️ 尚未設定 LINE_CHANNEL_TOKEN 或 LINE_TARGET_ID")
        return

    url = "https://api." + "line.me/v2/bot/message/push"
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {token}"
    }
    payload = {
        "to": target_id,
        "messages": [{"type": "text", "text": message_text}]
    }
    try:
        res = requests.post(url, headers=headers, json=payload, timeout=5)
        print("LINE 推播狀態碼:", res.status_code, "回傳內容:", res.text)
    except Exception as e:
        print("LINE 推播發送失敗:", e)


app = FastAPI(title="總務報工系統 API", version="3.0.0")
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

@app.get("/", include_in_schema=False)
def read_index():
    return FileResponse("index.html", media_type="text/html; charset=utf-8")

@app.get("/app.js", include_in_schema=False)
def read_js():
    return FileResponse("app.js", media_type="application/javascript; charset=utf-8")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class UserCreate(BaseModel):
    employee_code: str
    name: str
    department: str
    role: models.UserRole = models.UserRole.USER

class UserUpdate(BaseModel):
    name: str
    department: str
    role: models.UserRole

class OrderCreate(BaseModel):
    requester_emp_code: str
    requester_name: Optional[str] = None
    department: Optional[str] = None
    machine_name: str
    site_area: str
    category: str
    condition_status: str
    priority: models.OrderPriority = models.OrderPriority.MEDIUM

class OrderAssign(BaseModel):
    assignee_id: int

class WorkLogStart(BaseModel):
    worker_id: int
    action_note: str = "開始現場處理"

class WorkLogEnd(BaseModel):
    action_note: str
    mark_order_done: bool = False
    vendor_name: Optional[str] = "廠內自修"
class VendorCreate(BaseModel):
    name: str
    contact_person: Optional[str] = ""
    phone: str
    category: Optional[str] = ""


def generate_order_number(db: Session) -> str:
    today_str = datetime.now().strftime("%Y%m%d")
    prefix = f"WO-{today_str}-"
    count = db.query(func.count(models.WorkOrder.id)).filter(
        models.WorkOrder.order_number.like(f"{prefix}%")
    ).scalar()
    return f"{prefix}{str(count + 1).zfill(4)}"


def save_uploaded_image(file: UploadFile, prefix: str) -> str:
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in [".jpg", ".jpeg", ".png", ".webp", ".gif"]:
        raise HTTPException(
            status_code=400,
            detail="僅支援上傳 jpg, jpeg, png, webp, gif 圖片格式"
        )

    content_type = file.content_type or "image/jpeg"
    file_bytes = file.file.read()
    b64_str = base64.b64encode(file_bytes).decode("utf-8")
    return f"data:{content_type};base64,{b64_str}"


@app.get("/api/users")
def list_users(db: Session = Depends(get_db)):
    return db.query(models.User).order_by(models.User.employee_code.asc()).all()

@app.post("/api/users")
def create_user(user_in: UserCreate, db: Session = Depends(get_db)):
    code = user_in.employee_code.strip().upper()
    if db.query(models.User).filter(func.upper(models.User.employee_code) == code).first():
        raise HTTPException(status_code=400, detail="此員工編號已存在")
    new_user = models.User(
        employee_code=code,
        name=user_in.name.strip(),
        department=user_in.department.strip(),
        role=user_in.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.put("/api/users/{user_id}")
def update_user(user_id: int, user_in: UserUpdate, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="找不到該員工")
    user.name = user_in.name.strip()
    user.department = user_in.department.strip()
    user.role = user_in.role
    db.commit()
    db.refresh(user)
    return user

@app.delete("/api/users/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="找不到該員工")
    db.delete(user)
    db.commit()
    return {"message": "已刪除"}

@app.get("/api/users/by-code/{emp_code}")
def get_user_by_code(emp_code: str, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(func.upper(models.User.employee_code) == emp_code.strip().upper()).first()
    if not user:
        raise HTTPException(status_code=404, detail="查無此員工編號")
    return user

@app.get("/api/users/template/excel")
def download_user_template():
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "員工名單"
    ws.append(["員編", "姓名", "部門"])

    stream = io.BytesIO()
    wb.save(stream)
    stream.seek(0)
    headers = {"Content-Disposition": "attachment; filename=employee_template.xlsx"}
    return StreamingResponse(
        stream,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers=headers
    )

@app.post("/api/users/import-excel")
async def import_users_excel(file: UploadFile = File(...), db: Session = Depends(get_db)):
    try:
        if not file.filename.lower().endswith((".xlsx", ".xlsm")):
            raise HTTPException(status_code=400, detail="請上傳 .xlsx 格式的 Excel 檔案")

        contents = await file.read()
        wb = openpyxl.load_workbook(io.BytesIO(contents), data_only=True)
        ws = wb.active

        added_count = 0
        updated_count = 0

        for row in ws.iter_rows(min_row=2, values_only=True):
            if not row or row[0] is None or row[1] is None:
                continue

            raw_code = row[0]
            if isinstance(raw_code, float) and raw_code.is_integer():
                emp_code = str(int(raw_code))
            else:
                emp_code = str(raw_code).strip().upper()

            name = str(row[1]).strip()
            if not emp_code or not name:
                continue

            dept = str(row[2]).strip() if len(row) > 2 and row[2] is not None else "未分類"

            existing = db.query(models.User).filter(func.upper(models.User.employee_code) == emp_code).first()
            if existing:
                existing.name = name
                existing.department = dept
                updated_count += 1
            else:
                db.add(models.User(
                    employee_code=emp_code,
                    name=name,
                    department=dept,
                    role=models.UserRole.USER
                ))
                added_count += 1

        db.commit()
        return {
            "message": f"Excel 匯入完成！新增 {added_count} 筆，更新 {updated_count} 筆。",
            "added": added_count,
            "updated": updated_count
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"伺服器讀取 Excel 發生錯誤：{str(e)}")

@app.post("/api/orders")
def create_work_order(order_in: OrderCreate, db: Session = Depends(get_db)):
    emp_code = order_in.requester_emp_code.strip().upper()
    user = db.query(models.User).filter(func.upper(models.User.employee_code) == emp_code).first()

    if user:
        final_name = user.name
        final_dept = order_in.department.strip() if order_in.department else user.department
    else:
        if not order_in.requester_name or not order_in.department:
            raise HTTPException(status_code=400, detail="查無此員編，請提供申請人姓名與單位")
        final_name = order_in.requester_name.strip()
        final_dept = order_in.department.strip()

    new_order = models.WorkOrder(
        order_number=generate_order_number(db),
        requester_emp_code=emp_code,
        requester_name=final_name,
        department=final_dept,
        machine_name=order_in.machine_name.strip(),
        site_area=order_in.site_area.strip(),
        category=order_in.category.strip(),
        condition_status=order_in.condition_status.strip(),
        priority=order_in.priority
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    msg = (
        f"🚨【新報修通知】\n"
        f"單號：{new_order.order_number}\n"
        f"廠域：{new_order.site_area}\n"
        f"分類：{new_order.category}\n"
        f"設備：{new_order.machine_name}\n"
        f"申請人：{new_order.requester_name} ({new_order.department})\n"
        f"狀況：{new_order.condition_status}\n"
        f"👉 請至報修系統查看並安排修繕"
    )
    send_line_notify(msg)
    return new_order

@app.post("/api/orders/{order_id}/upload-before")
def upload_before_photo(order_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    order = db.query(models.WorkOrder).filter(models.WorkOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="找不到該工單")
    photo_url = save_uploaded_image(file, prefix=f"{order.order_number}_BEFORE")
    order.before_photo_url = photo_url
    db.commit()
    return {"message": "報修照片上傳成功", "before_photo_url": photo_url}

@app.post("/api/orders/{order_id}/upload-after")
def upload_after_photo(order_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    order = db.query(models.WorkOrder).filter(models.WorkOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="找不到該工單")
    photo_url = save_uploaded_image(file, prefix=f"{order.order_number}_AFTER")
    order.after_photo_url = photo_url
    db.commit()
    return {"message": "完工照片上傳成功", "after_photo_url": photo_url}

@app.get("/api/orders")
def list_work_orders(db: Session = Depends(get_db)):
    return db.query(models.WorkOrder).order_by(models.WorkOrder.created_at.desc()).all()

@app.patch("/api/orders/{order_id}/assign")
def assign_work_order(order_id: int, assign_in: OrderAssign, db: Session = Depends(get_db)):
    order = db.query(models.WorkOrder).filter(models.WorkOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="找不到該工單")
    order.assignee_id = assign_in.assignee_id
    order.status = models.OrderStatus.IN_PROGRESS
    db.commit()
    return order

@app.post("/api/orders/{order_id}/logs/start")
def start_work_log(order_id: int, log_in: WorkLogStart, db: Session = Depends(get_db)):
    order = db.query(models.WorkOrder).filter(models.WorkOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="找不到該工單")
    active_log = db.query(models.WorkLog).filter(
        models.WorkLog.work_order_id == order_id,
        models.WorkLog.worker_id == log_in.worker_id,
        models.WorkLog.end_time.is_(None)
    ).first()
    if active_log:
        raise HTTPException(status_code=400, detail="已有進行中的計時紀錄，請先結束")
    new_log = models.WorkLog(
        work_order_id=order_id,
        worker_id=log_in.worker_id,
        start_time=datetime.now(timezone.utc),
        action_note=log_in.action_note
    )
    order.status = models.OrderStatus.IN_PROGRESS
    db.add(new_log)
    db.commit()
    db.refresh(new_log)
    return new_log

@app.post("/api/logs/{log_id}/end")
def end_work_log(log_id: int, end_in: WorkLogEnd, db: Session = Depends(get_db)):
    log = db.query(models.WorkLog).filter(models.WorkLog.id == log_id).first()
    if not log:
        raise HTTPException(status_code=404, detail="找不到該報工紀錄")
    if log.end_time is not None:
        raise HTTPException(status_code=400, detail="該筆報工已經結束")
    now = datetime.now(timezone.utc)
    log.end_time = now
    diff_seconds = (now - log.start_time).total_seconds()
    log.duration_minutes = max(1, round(diff_seconds / 60))
    log.action_note = end_in.action_note
    if end_in.mark_order_done:
        log.work_order.status = models.OrderStatus.DONE
        log.work_order.completed_at = now
    db.commit()
    return log


@app.post("/api/orders/{order_id}/complete")
def complete_order_directly(order_id: int, end_in: WorkLogEnd, db: Session = Depends(get_db)):
    order = db.query(models.WorkOrder).filter(models.WorkOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="找不到該工單")

    now = datetime.now(timezone.utc)
    order.status = models.OrderStatus.DONE
    order.completed_at = now
    order.vendor_name = end_in.vendor_name.strip() if end_in.vendor_name else "廠內自修"
    db.commit()
    return {"message": "已成功標記為已完工！"}

@app.delete("/api/orders/{order_id}")
def delete_work_order(order_id: int, db: Session = Depends(get_db)):
    order = db.query(models.WorkOrder).filter(models.WorkOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="找不到該工單")
    db.delete(order)
    db.commit()
    return {"message": "工單已刪除"}
# ==========================================
# 修繕廠商電話簿 API
# ==========================================
@app.get("/api/vendors")
def list_vendors(db: Session = Depends(get_db)):
    return db.query(models.Vendor).order_by(models.Vendor.id.desc()).all()

@app.post("/api/vendors")
def create_vendor(v_in: VendorCreate, db: Session = Depends(get_db)):
    new_v = models.Vendor(
        name=v_in.name.strip(),
        contact_person=v_in.contact_person.strip() if v_in.contact_person else "",
        phone=v_in.phone.strip(),
        category=v_in.category.strip() if v_in.category else ""
    )
    db.add(new_v)
    db.commit()
    db.refresh(new_v)
    return new_v

@app.put("/api/vendors/{vendor_id}")
def update_vendor(vendor_id: int, v_in: VendorCreate, db: Session = Depends(get_db)):
    v = db.query(models.Vendor).filter(models.Vendor.id == vendor_id).first()
    if not v:
        raise HTTPException(status_code=404, detail="找不到該廠商")
    v.name = v_in.name.strip()
    v.contact_person = v_in.contact_person.strip() if v_in.contact_person else ""
    v.phone = v_in.phone.strip()
    v.category = v_in.category.strip() if v_in.category else ""
    db.commit()
    db.refresh(v)
    return v

@app.delete("/api/vendors/{vendor_id}")
def delete_vendor(vendor_id: int, db: Session = Depends(get_db)):
    v = db.query(models.Vendor).filter(models.Vendor.id == vendor_id).first()
    if not v:
        raise HTTPException(status_code=404, detail="找不到該廠商")
    db.delete(v)
    db.commit()
    return {"message": "已刪除廠商"}
