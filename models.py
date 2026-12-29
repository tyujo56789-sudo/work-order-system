import enum
from datetime import datetime, timezone
from sqlalchemy import Column, \
    Integer, \
    String, \
    Text, \
    Boolean, \
    DateTime, \
    Enum, \
    ForeignKey
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()


class UserRole(str, enum.Enum):
    ADMIN = "ADMIN"
    STAFF = "STAFF"
    USER = "USER"


class OrderPriority(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    URGENT = "URGENT"


class OrderStatus(str, enum.Enum):
    PENDING = "PENDING"
    IN_PROGRESS = "IN_PROGRESS"
    WAITING_PARTS = "WAITING_PARTS"
    DONE = "DONE"
    CLOSED = "CLOSED"
    CANCELLED = "CANCELLED"


def utc_now():
    return datetime.now(timezone.utc)


# 1. 員工名冊資料表
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    employee_code = Column(String(50), unique=True, nullable=False, index=True)  # 員編
    name = Column(String(100), nullable=False)  # 姓名
    department = Column(String(100), nullable=False)  # 預設單位
    role = Column(
        Enum(UserRole, name="user_role"),
        default=UserRole.USER,
        nullable=False
    )
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)


# 2. 報修工單主表（精簡欄位版）
class WorkOrder(Base):
    __tablename__ = "work_orders"

    id = Column(Integer, primary_key=True, index=True)
    order_number = Column(String(30), unique=True, nullable=False, index=True)

    # 申請人資訊（依員編自動帶入）
    requester_emp_code = Column(String(50), nullable=False)  # 員工編號
    requester_name = Column(String(100), nullable=False)  # 自動帶入的姓名
    department = Column(String(100), nullable=False)  # 單位

    # 報修設備與狀況資訊
    machine_name = Column(String(150), nullable=False)  # 報修機械名稱
    site_area = Column(String(100), nullable=False)  # 場域
    category = Column(String(100), nullable=False)  # 報修分類
    condition_status = Column(Text, nullable=False)  # 報修狀況

    # 照片欄位（改為 Text 支援直接存入資料庫永久保存）
    before_photo_url = Column(Text)  # 報修前照片
    after_photo_url = Column(Text)  # 完工後照片

    assignee_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"))
    priority = Column(
        Enum(OrderPriority, name="order_priority"),
        default=OrderPriority.MEDIUM,
        nullable=False
    )
    status = Column(
        Enum(OrderStatus, name="order_status"),
        default=OrderStatus.PENDING,
        nullable=False
    )
    completed_at = Column(DateTime)  # 完工時間
    vendor_name = Column(String(100))  # 負責修繕廠商

    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(
        DateTime(timezone=True),
        default=utc_now,
        onupdate=utc_now,
        nullable=False
    )

    logs = relationship(
        "WorkLog",
        back_populates="work_order",
        cascade="all, delete-orphan"
    )


# 3. 報工明細表
class WorkLog(Base):
    __tablename__ = "work_logs"

    id = Column(Integer, primary_key=True, index=True)
    work_order_id = Column(
        Integer,
        ForeignKey("work_orders.id", ondelete="CASCADE"),
        nullable=False
    )
    worker_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False
    )
    start_time = Column(DateTime(timezone=True), nullable=False)
    end_time = Column(DateTime(timezone=True))
    duration_minutes = Column(Integer, default=0)
    action_note = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    work_order = relationship("WorkOrder", back_populates="logs")
class Vendor(Base):
    __tablename__ = "vendors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)          # 廠商名稱
    contact_person = Column(String(50))                 # 聯絡人
    phone = Column(String(50), nullable=False)          # 聯絡電話
    category = Column(String(50))                       # 負責項目/備註（如：空壓機、水電）
