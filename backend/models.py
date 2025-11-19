from sqlalchemy import Column, Integer, String, Text, Date, DECIMAL, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class User(Base):
    __tablename__ = 'users'
    
    id = Column(Integer, primary_key=True, index=True)
    ad_soyad = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    sifre = Column(String(255), nullable=False)
    rol = Column(String(20), default='Personel')  # Admin veya Personel
    kayit_tarihi = Column(DateTime, default=datetime.utcnow)

class Customer(Base):
    __tablename__ = 'customers'
    
    id = Column(Integer, primary_key=True, index=True)
    tc_no = Column(String(11), unique=True, index=True)
    ad_soyad = Column(String(100), nullable=False)
    telefon = Column(String(15))
    adres = Column(Text)
    dogum_tarihi = Column(Date)
    kayit_tarihi = Column(DateTime, default=datetime.utcnow)
    
    # İlişkiler
    policies = relationship('Policy', back_populates='customer', cascade='all, delete-orphan')
    vehicles = relationship('Vehicle', back_populates='customer', cascade='all, delete-orphan')

class Policy(Base):
    __tablename__ = 'policies'
    
    id = Column(Integer, primary_key=True, index=True)
    musteri_id = Column(Integer, ForeignKey('customers.id', ondelete='CASCADE'), nullable=False)
    police_no = Column(String(50), unique=True, nullable=False, index=True)
    urun_tipi = Column(String(50), nullable=False)  # Trafik, Kasko, DASK, Sağlık vb.
    tanzim_tarihi = Column(Date)
    baslangic_tarihi = Column(Date, nullable=False)
    bitis_tarihi = Column(Date, nullable=False)
    brut_prim = Column(DECIMAL(10, 2))
    net_prim = Column(DECIMAL(10, 2))
    komisyon = Column(DECIMAL(10, 2))
    odeme_tipi = Column(String(20))  # Nakit, Kredi Kartı, Havale vb.
    durum = Column(String(20), default='Aktif')  # Aktif, İptal, Zeyil
    pdf_dosya = Column(String(255))
    
    # İlişkiler
    customer = relationship('Customer', back_populates='policies')
    payments = relationship('Payment', back_populates='policy', cascade='all, delete-orphan')

class Vehicle(Base):
    __tablename__ = 'vehicles'
    
    id = Column(Integer, primary_key=True, index=True)
    musteri_id = Column(Integer, ForeignKey('customers.id', ondelete='CASCADE'), nullable=False)
    plaka = Column(String(20), unique=True, index=True)
    ruhsat_no = Column(String(50))
    marka_model = Column(String(100))
    durum = Column(String(20), default='Aktif')  # Aktif, Satıldı vb.
    
    # İlişkiler
    customer = relationship('Customer', back_populates='vehicles')

class Agency(Base):
    __tablename__ = 'agencies'
    
    id = Column(Integer, primary_key=True, index=True)
    acente_adi = Column(String(100), nullable=False)
    yetkili = Column(String(100))
    telefon = Column(String(15))
    adres = Column(Text)

class Payment(Base):
    __tablename__ = 'payments'
    
    id = Column(Integer, primary_key=True, index=True)
    police_id = Column(Integer, ForeignKey('policies.id', ondelete='CASCADE'), nullable=False)
    toplam_tutar = Column(DECIMAL(10, 2))
    odenen_tutar = Column(DECIMAL(10, 2))
    kalan_tutar = Column(DECIMAL(10, 2))
    odeme_tarihi = Column(Date, nullable=False)
    odeme_tipi = Column(String(20))  # Nakit, Kredi Kartı, Havale, Çek vb.
    taksit_no = Column(Integer)
    aciklama = Column(Text)
    
    # İlişkiler
    policy = relationship('Policy', back_populates='payments')
