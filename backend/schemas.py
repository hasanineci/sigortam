from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import date, datetime
from decimal import Decimal

# User Schemas
class UserCreate(BaseModel):
    ad_soyad: str
    email: EmailStr
    sifre: str
    rol: str = 'Personel'

class UserLogin(BaseModel):
    email: EmailStr
    sifre: str

class UserResponse(BaseModel):
    id: int
    ad_soyad: str
    email: str
    rol: str
    kayit_tarihi: datetime
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

# Customer Schemas
class CustomerCreate(BaseModel):
    tc_no: str
    ad_soyad: str
    telefon: Optional[str] = None
    adres: Optional[str] = None
    dogum_tarihi: Optional[date] = None

class CustomerUpdate(BaseModel):
    tc_no: Optional[str] = None
    ad_soyad: Optional[str] = None
    telefon: Optional[str] = None
    adres: Optional[str] = None
    dogum_tarihi: Optional[date] = None

class CustomerResponse(BaseModel):
    id: int
    tc_no: str
    ad_soyad: str
    telefon: Optional[str]
    adres: Optional[str]
    dogum_tarihi: Optional[date]
    kayit_tarihi: datetime
    
    class Config:
        from_attributes = True

# Policy Schemas
class PolicyCreate(BaseModel):
    musteri_id: int
    police_no: str
    urun_tipi: str
    tanzim_tarihi: Optional[date] = None
    baslangic_tarihi: date
    bitis_tarihi: date
    brut_prim: Optional[Decimal] = None
    net_prim: Optional[Decimal] = None
    komisyon: Optional[Decimal] = None
    odeme_tipi: Optional[str] = None
    durum: str = 'Aktif'

class PolicyUpdate(BaseModel):
    police_no: Optional[str] = None
    urun_tipi: Optional[str] = None
    tanzim_tarihi: Optional[date] = None
    baslangic_tarihi: Optional[date] = None
    bitis_tarihi: Optional[date] = None
    brut_prim: Optional[Decimal] = None
    net_prim: Optional[Decimal] = None
    komisyon: Optional[Decimal] = None
    odeme_tipi: Optional[str] = None
    durum: Optional[str] = None

class PolicyResponse(BaseModel):
    id: int
    musteri_id: int
    police_no: str
    urun_tipi: str
    tanzim_tarihi: Optional[date]
    baslangic_tarihi: date
    bitis_tarihi: date
    brut_prim: Optional[Decimal]
    net_prim: Optional[Decimal]
    komisyon: Optional[Decimal]
    odeme_tipi: Optional[str]
    durum: str
    pdf_dosya: Optional[str]
    
    class Config:
        from_attributes = True

# Vehicle Schemas
class VehicleCreate(BaseModel):
    musteri_id: int
    plaka: str
    ruhsat_no: Optional[str] = None
    marka_model: Optional[str] = None
    durum: str = 'Aktif'

class VehicleUpdate(BaseModel):
    plaka: Optional[str] = None
    ruhsat_no: Optional[str] = None
    marka_model: Optional[str] = None
    durum: Optional[str] = None

class VehicleResponse(BaseModel):
    id: int
    musteri_id: int
    plaka: str
    ruhsat_no: Optional[str]
    marka_model: Optional[str]
    durum: str
    
    class Config:
        from_attributes = True

# Agency Schemas
class AgencyCreate(BaseModel):
    acente_adi: str
    yetkili: Optional[str] = None
    telefon: Optional[str] = None
    adres: Optional[str] = None

class AgencyUpdate(BaseModel):
    acente_adi: Optional[str] = None
    yetkili: Optional[str] = None
    telefon: Optional[str] = None
    adres: Optional[str] = None

class AgencyResponse(BaseModel):
    id: int
    acente_adi: str
    yetkili: Optional[str]
    telefon: Optional[str]
    adres: Optional[str]
    
    class Config:
        from_attributes = True

# Payment Schemas
class PaymentCreate(BaseModel):
    police_id: int
    toplam_tutar: Decimal
    odenen_tutar: Decimal
    kalan_tutar: Decimal
    odeme_tarihi: date
    odeme_tipi: str
    taksit_no: Optional[int] = None
    aciklama: Optional[str] = None

class PaymentResponse(BaseModel):
    id: int
    police_id: int
    toplam_tutar: Decimal
    odenen_tutar: Decimal
    kalan_tutar: Decimal
    odeme_tarihi: date
    odeme_tipi: str
    taksit_no: Optional[int]
    aciklama: Optional[str]
    
    class Config:
        from_attributes = True

# Dashboard Schema
class DashboardResponse(BaseModel):
    toplam_musteri: int
    toplam_police: int
    aktif_police: int
    iptal_police: int
    bugun_kesilen: int
    yakinda_bitenler: int
