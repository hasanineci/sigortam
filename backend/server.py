from fastapi import FastAPI, APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from fastapi.responses import FileResponse
from starlette.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
import os
import logging
from pathlib import Path
from typing import List, Optional
from datetime import date, datetime, timedelta
import shutil

from database import get_db, engine, Base
from models import User, Customer, Policy, Vehicle, Agency, Payment
from schemas import (
    UserCreate, UserLogin, UserResponse, Token,
    CustomerCreate, CustomerUpdate, CustomerResponse,
    PolicyCreate, PolicyUpdate, PolicyResponse,
    VehicleCreate, VehicleUpdate, VehicleResponse,
    AgencyCreate, AgencyUpdate, AgencyResponse,
    PaymentCreate, PaymentResponse,
    DashboardResponse
)
from auth import get_password_hash, verify_password, create_access_token, get_current_user, require_admin

ROOT_DIR = Path(__file__).parent

# Create tables
Base.metadata.create_all(bind=engine)

# Create the main app
app = FastAPI(title="Sigorta Takip Sistemi")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register", response_model=UserResponse)
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    # Check if email exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Bu email zaten kayıtlı")
    
    # Create new user
    hashed_password = get_password_hash(user_data.sifre)
    new_user = User(
        ad_soyad=user_data.ad_soyad,
        email=user_data.email,
        sifre=hashed_password,
        rol=user_data.rol
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return new_user

@api_router.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == user_data.email).first()
    
    if not user or not verify_password(user_data.sifre, user.sifre):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email veya şifre hatalı"
        )
    
    access_token = create_access_token(data={"sub": user.email})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# ==================== CUSTOMER ROUTES ====================

@api_router.get("/customers", response_model=List[CustomerResponse])
async def get_customers(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    customers = db.query(Customer).offset(skip).limit(limit).all()
    return customers

@api_router.post("/customers", response_model=CustomerResponse)
async def create_customer(
    customer_data: CustomerCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Check if TC exists
    existing = db.query(Customer).filter(Customer.tc_no == customer_data.tc_no).first()
    if existing:
        raise HTTPException(status_code=400, detail="Bu TC kimlik numarası zaten kayıtlı")
    
    new_customer = Customer(**customer_data.model_dump())
    db.add(new_customer)
    db.commit()
    db.refresh(new_customer)
    
    return new_customer

@api_router.get("/customers/{customer_id}", response_model=CustomerResponse)
async def get_customer(
    customer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Müşteri bulunamadı")
    return customer

@api_router.put("/customers/{customer_id}", response_model=CustomerResponse)
async def update_customer(
    customer_id: int,
    customer_data: CustomerUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Müşteri bulunamadı")
    
    for key, value in customer_data.model_dump(exclude_unset=True).items():
        setattr(customer, key, value)
    
    db.commit()
    db.refresh(customer)
    return customer

@api_router.delete("/customers/{customer_id}")
async def delete_customer(
    customer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Müşteri bulunamadı")
    
    db.delete(customer)
    db.commit()
    return {"message": "Müşteri silindi"}

# ==================== POLICY ROUTES ====================

@api_router.get("/policies", response_model=List[PolicyResponse])
async def get_policies(
    skip: int = 0,
    limit: int = 100,
    durum: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Policy)
    if durum:
        query = query.filter(Policy.durum == durum)
    
    policies = query.offset(skip).limit(limit).all()
    return policies

@api_router.post("/policies", response_model=PolicyResponse)
async def create_policy(
    musteri_id: int = Form(...),
    police_no: str = Form(...),
    urun_tipi: str = Form(...),
    baslangic_tarihi: str = Form(...),
    bitis_tarihi: str = Form(...),
    tanzim_tarihi: Optional[str] = Form(None),
    brut_prim: Optional[float] = Form(None),
    net_prim: Optional[float] = Form(None),
    komisyon: Optional[float] = Form(None),
    odeme_tipi: Optional[str] = Form(None),
    durum: str = Form("Aktif"),
    pdf_file: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Check if policy number exists
    existing = db.query(Policy).filter(Policy.police_no == police_no).first()
    if existing:
        raise HTTPException(status_code=400, detail="Bu poliçe numarası zaten kayıtlı")
    
    # Handle PDF upload
    pdf_path = None
    if pdf_file:
        upload_dir = ROOT_DIR / "uploads" / "pdfs"
        upload_dir.mkdir(parents=True, exist_ok=True)
        
        file_extension = pdf_file.filename.split('.')[-1]
        filename = f"{police_no}.{file_extension}"
        file_path = upload_dir / filename
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(pdf_file.file, buffer)
        
        pdf_path = f"uploads/pdfs/{filename}"
    
    # Create policy
    new_policy = Policy(
        musteri_id=int(musteri_id),
        police_no=police_no,
        urun_tipi=urun_tipi,
        tanzim_tarihi=datetime.strptime(tanzim_tarihi, "%Y-%m-%d").date() if tanzim_tarihi else None,
        baslangic_tarihi=datetime.strptime(baslangic_tarihi, "%Y-%m-%d").date(),
        bitis_tarihi=datetime.strptime(bitis_tarihi, "%Y-%m-%d").date(),
        brut_prim=brut_prim,
        net_prim=net_prim,
        komisyon=komisyon,
        odeme_tipi=odeme_tipi,
        durum=durum,
        pdf_dosya=pdf_path
    )
    
    db.add(new_policy)
    db.commit()
    db.refresh(new_policy)
    
    return new_policy

@api_router.get("/policies/{policy_id}", response_model=PolicyResponse)
async def get_policy(
    policy_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    policy = db.query(Policy).filter(Policy.id == policy_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Poliçe bulunamadı")
    return policy

@api_router.put("/policies/{policy_id}", response_model=PolicyResponse)
async def update_policy(
    policy_id: int,
    policy_data: PolicyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    policy = db.query(Policy).filter(Policy.id == policy_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Poliçe bulunamadı")
    
    for key, value in policy_data.model_dump(exclude_unset=True).items():
        setattr(policy, key, value)
    
    db.commit()
    db.refresh(policy)
    return policy

@api_router.delete("/policies/{policy_id}")
async def delete_policy(
    policy_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    policy = db.query(Policy).filter(Policy.id == policy_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Poliçe bulunamadı")
    
    # Delete PDF file if exists
    if policy.pdf_dosya:
        file_path = ROOT_DIR / policy.pdf_dosya
        if file_path.exists():
            file_path.unlink()
    
    db.delete(policy)
    db.commit()
    return {"message": "Poliçe silindi"}

@api_router.get("/policies/pdf/{policy_id}")
async def get_policy_pdf(
    policy_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    policy = db.query(Policy).filter(Policy.id == policy_id).first()
    if not policy or not policy.pdf_dosya:
        raise HTTPException(status_code=404, detail="PDF bulunamadı")
    
    file_path = ROOT_DIR / policy.pdf_dosya
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="PDF dosyası bulunamadı")
    
    return FileResponse(file_path)

@api_router.get("/policies/customer/{customer_id}", response_model=List[PolicyResponse])
async def get_customer_policies(
    customer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    policies = db.query(Policy).filter(Policy.musteri_id == customer_id).all()
    return policies

# ==================== VEHICLE ROUTES ====================

@api_router.get("/vehicles", response_model=List[VehicleResponse])
async def get_vehicles(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    vehicles = db.query(Vehicle).offset(skip).limit(limit).all()
    return vehicles

@api_router.post("/vehicles", response_model=VehicleResponse)
async def create_vehicle(
    vehicle_data: VehicleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Check if plaka exists
    existing = db.query(Vehicle).filter(Vehicle.plaka == vehicle_data.plaka).first()
    if existing:
        raise HTTPException(status_code=400, detail="Bu plaka zaten kayıtlı")
    
    new_vehicle = Vehicle(**vehicle_data.model_dump())
    db.add(new_vehicle)
    db.commit()
    db.refresh(new_vehicle)
    
    return new_vehicle

@api_router.put("/vehicles/{vehicle_id}", response_model=VehicleResponse)
async def update_vehicle(
    vehicle_id: int,
    vehicle_data: VehicleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    vehicle = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Araç bulunamadı")
    
    for key, value in vehicle_data.model_dump(exclude_unset=True).items():
        setattr(vehicle, key, value)
    
    db.commit()
    db.refresh(vehicle)
    return vehicle

@api_router.delete("/vehicles/{vehicle_id}")
async def delete_vehicle(
    vehicle_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    vehicle = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Araç bulunamadı")
    
    db.delete(vehicle)
    db.commit()
    return {"message": "Araç silindi"}

# ==================== AGENCY ROUTES ====================

@api_router.get("/agencies", response_model=List[AgencyResponse])
async def get_agencies(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    agencies = db.query(Agency).offset(skip).limit(limit).all()
    return agencies

@api_router.post("/agencies", response_model=AgencyResponse)
async def create_agency(
    agency_data: AgencyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_agency = Agency(**agency_data.model_dump())
    db.add(new_agency)
    db.commit()
    db.refresh(new_agency)
    
    return new_agency

@api_router.put("/agencies/{agency_id}", response_model=AgencyResponse)
async def update_agency(
    agency_id: int,
    agency_data: AgencyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    agency = db.query(Agency).filter(Agency.id == agency_id).first()
    if not agency:
        raise HTTPException(status_code=404, detail="Acente bulunamadı")
    
    for key, value in agency_data.model_dump(exclude_unset=True).items():
        setattr(agency, key, value)
    
    db.commit()
    db.refresh(agency)
    return agency

@api_router.delete("/agencies/{agency_id}")
async def delete_agency(
    agency_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    agency = db.query(Agency).filter(Agency.id == agency_id).first()
    if not agency:
        raise HTTPException(status_code=404, detail="Acente bulunamadı")
    
    db.delete(agency)
    db.commit()
    return {"message": "Acente silindi"}

# ==================== PAYMENT ROUTES ====================

@api_router.get("/payments", response_model=List[PaymentResponse])
async def get_payments(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    payments = db.query(Payment).offset(skip).limit(limit).all()
    return payments

@api_router.post("/payments", response_model=PaymentResponse)
async def create_payment(
    payment_data: PaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_payment = Payment(**payment_data.model_dump())
    db.add(new_payment)
    db.commit()
    db.refresh(new_payment)
    
    return new_payment

@api_router.get("/payments/policy/{policy_id}", response_model=List[PaymentResponse])
async def get_policy_payments(
    policy_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    payments = db.query(Payment).filter(Payment.police_id == policy_id).all()
    return payments

# ==================== SEARCH ROUTE ====================

@api_router.get("/search")
async def search(
    q: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Search in customers (TC, Name)
    customers = db.query(Customer).filter(
        or_(
            Customer.tc_no.ilike(f"%{q}%"),
            Customer.ad_soyad.ilike(f"%{q}%")
        )
    ).all()
    
    # Search in policies (Policy No)
    policies = db.query(Policy).filter(
        Policy.police_no.ilike(f"%{q}%")
    ).all()
    
    # Search in vehicles (Plaka)
    vehicles = db.query(Vehicle).filter(
        Vehicle.plaka.ilike(f"%{q}%")
    ).all()
    
    return {
        "customers": [CustomerResponse.model_validate(c) for c in customers],
        "policies": [PolicyResponse.model_validate(p) for p in policies],
        "vehicles": [VehicleResponse.model_validate(v) for v in vehicles]
    }

# ==================== DASHBOARD ROUTE ====================

@api_router.get("/dashboard", response_model=DashboardResponse)
async def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    toplam_musteri = db.query(Customer).count()
    toplam_police = db.query(Policy).count()
    aktif_police = db.query(Policy).filter(Policy.durum == 'Aktif').count()
    iptal_police = db.query(Policy).filter(Policy.durum == 'İptal').count()
    
    # Bugün kesilen poliçeler
    today = date.today()
    bugun_kesilen = db.query(Policy).filter(Policy.tanzim_tarihi == today).count()
    
    # 30 gün içinde bitecek poliçeler
    thirty_days_later = today + timedelta(days=30)
    yakinda_bitenler = db.query(Policy).filter(
        and_(
            Policy.bitis_tarihi >= today,
            Policy.bitis_tarihi <= thirty_days_later,
            Policy.durum == 'Aktif'
        )
    ).count()
    
    return {
        "toplam_musteri": toplam_musteri,
        "toplam_police": toplam_police,
        "aktif_police": aktif_police,
        "iptal_police": iptal_police,
        "bugun_kesilen": bugun_kesilen,
        "yakinda_bitenler": yakinda_bitenler
    }

# Include the router in the main app
app.include_router(api_router)

@app.get("/")
async def root():
    return {"message": "Sigorta Takip Sistemi API"}
