import React, { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await dashboardAPI.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Stats yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-xl text-gray-600">Yükleniyor...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Hoş Geldiniz, {user?.ad_soyad}
        </h1>
        <p className="text-gray-600">Emre Sigorta Acenteliği Yönetim Paneli</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Toplam Müşteri</p>
              <h3 className="text-3xl font-bold text-gray-800 mt-2">
                {stats?.toplam_musteri || 0}
              </h3>
            </div>
            <div className="text-blue-500 text-4xl">
              👥
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Toplam Poliçe</p>
              <h3 className="text-3xl font-bold text-gray-800 mt-2">
                {stats?.toplam_police || 0}
              </h3>
            </div>
            <div className="text-green-500 text-4xl">
              📝
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Aktif Poliçe</p>
              <h3 className="text-3xl font-bold text-gray-800 mt-2">
                {stats?.aktif_police || 0}
              </h3>
            </div>
            <div className="text-purple-500 text-4xl">
              ✅
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">İptal Poliçe</p>
              <h3 className="text-3xl font-bold text-gray-800 mt-2">
                {stats?.iptal_police || 0}
              </h3>
            </div>
            <div className="text-red-500 text-4xl">
              ❌
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Bugün Kesilen</p>
              <h3 className="text-3xl font-bold text-gray-800 mt-2">
                {stats?.bugun_kesilen || 0}
              </h3>
            </div>
            <div className="text-yellow-500 text-4xl">
              🎉
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Yakında Bitenler</p>
              <h3 className="text-3xl font-bold text-gray-800 mt-2">
                {stats?.yakinda_bitenler || 0}
              </h3>
            </div>
            <div className="text-orange-500 text-4xl">
              ⏰
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-md p-8 text-white">
        <h2 className="text-2xl font-bold mb-4">Hızlı İşlemler</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <a
            href="/customers"
            className="bg-white bg-opacity-20 rounded-lg p-4 hover:bg-opacity-30 transition text-center"
          >
            <div className="text-3xl mb-2">👤</div>
            <div className="font-semibold">Müşteri Ekle</div>
          </a>
          <a
            href="/policies"
            className="bg-white bg-opacity-20 rounded-lg p-4 hover:bg-opacity-30 transition text-center"
          >
            <div className="text-3xl mb-2">📝</div>
            <div className="font-semibold">Poliçe Ekle</div>
          </a>
          <a
            href="/vehicles"
            className="bg-white bg-opacity-20 rounded-lg p-4 hover:bg-opacity-30 transition text-center"
          >
            <div className="text-3xl mb-2">🚗</div>
            <div className="font-semibold">Araç Ekle</div>
          </a>
          <a
            href="/search"
            className="bg-white bg-opacity-20 rounded-lg p-4 hover:bg-opacity-30 transition text-center"
          >
            <div className="text-3xl mb-2">🔍</div>
            <div className="font-semibold">Arama Yap</div>
          </a>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
