import React, { useState, useEffect } from 'react';
import { vehicleAPI, customerAPI } from '../services/api';

const Vehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    musteri_id: '',
    plaka: '',
    ruhsat_no: '',
    marka_model: '',
    durum: 'Aktif',
  });

  useEffect(() => {
    fetchVehicles();
    fetchCustomers();
  }, []);

  const fetchVehicles = async () => {
    try {
      const response = await vehicleAPI.getAll();
      setVehicles(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await customerAPI.getAll();
      setCustomers(response.data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await vehicleAPI.create(formData);
      alert('Araç eklendi!');
      fetchVehicles();
      handleCloseModal();
    } catch (error) {
      alert(error.response?.data?.detail || 'İşlem başarısız');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bu araç kaydını silmek istediğinize emin misiniz?')) {
      try {
        await vehicleAPI.delete(id);
        alert('Araç silindi!');
        fetchVehicles();
      } catch (error) {
        alert('Silme işlemi başarısız');
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setFormData({
      musteri_id: '',
      plaka: '',
      ruhsat_no: '',
      marka_model: '',
      durum: 'Aktif',
    });
  };

  if (loading) {
    return <div className="text-center py-8">Yükleniyor...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Araçlar</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          data-testid="add-vehicle-btn"
        >
          + Yeni Araç
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Plaka</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ruhsat No</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Marka Model</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durum</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">İşlemler</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {vehicles.map((vehicle) => (
              <tr key={vehicle.id} data-testid={`vehicle-row-${vehicle.id}`}>
                <td className="px-6 py-4 whitespace-nowrap font-semibold">{vehicle.plaka}</td>
                <td className="px-6 py-4 whitespace-nowrap">{vehicle.ruhsat_no}</td>
                <td className="px-6 py-4 whitespace-nowrap">{vehicle.marka_model}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    vehicle.durum === 'Aktif' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {vehicle.durum}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button
                    onClick={() => handleDelete(vehicle.id)}
                    className="text-red-600 hover:text-red-800"
                    data-testid={`delete-vehicle-${vehicle.id}`}
                  >
                    Sil
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Yeni Araç Ekle</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Müşteri</label>
                <select
                  required
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={formData.musteri_id}
                  onChange={(e) => setFormData({ ...formData, musteri_id: e.target.value })}
                  data-testid="musteri-select"
                >
                  <option value="">Müşteri Seçin</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.ad_soyad} - {c.tc_no}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Plaka</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={formData.plaka}
                  onChange={(e) => setFormData({ ...formData, plaka: e.target.value.toUpperCase() })}
                  data-testid="plaka-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ruhsat No</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={formData.ruhsat_no}
                  onChange={(e) => setFormData({ ...formData, ruhsat_no: e.target.value })}
                  data-testid="ruhsat-no-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Marka Model</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={formData.marka_model}
                  onChange={(e) => setFormData({ ...formData, marka_model: e.target.value })}
                  data-testid="marka-model-input"
                />
              </div>
              <div className="flex gap-2 mt-6">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                  data-testid="submit-vehicle-btn"
                >
                  Ekle
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                >
                  İptal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Vehicles;
