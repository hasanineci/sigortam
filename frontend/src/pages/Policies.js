import React, { useState, useEffect } from 'react';
import { policyAPI, customerAPI } from '../services/api';

const Policies = () => {
  const [policies, setPolicies] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    musteri_id: '',
    police_no: '',
    urun_tipi: 'Trafik',
    tanzim_tarihi: '',
    baslangic_tarihi: '',
    bitis_tarihi: '',
    brut_prim: '',
    net_prim: '',
    komisyon: '',
    odeme_tipi: 'Nakit',
    durum: 'Aktif',
  });
  const [pdfFile, setPdfFile] = useState(null);

  useEffect(() => {
    fetchPolicies();
    fetchCustomers();
  }, []);

  const fetchPolicies = async () => {
    try {
      const response = await policyAPI.getAll();
      setPolicies(response.data);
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
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        data.append(key, formData[key]);
      });
      if (pdfFile) {
        data.append('pdf_file', pdfFile);
      }
      
      await policyAPI.create(data);
      alert('Poliçe eklendi!');
      fetchPolicies();
      handleCloseModal();
    } catch (error) {
      alert(error.response?.data?.detail || 'İşlem başarısız');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bu poliçeyi silmek istediğinize emin misiniz?')) {
      try {
        await policyAPI.delete(id);
        alert('Poliçe silindi!');
        fetchPolicies();
      } catch (error) {
        alert('Silme işlemi başarısız');
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setPdfFile(null);
    setFormData({
      musteri_id: '',
      police_no: '',
      urun_tipi: 'Trafik',
      tanzim_tarihi: '',
      baslangic_tarihi: '',
      bitis_tarihi: '',
      brut_prim: '',
      net_prim: '',
      komisyon: '',
      odeme_tipi: 'Nakit',
      durum: 'Aktif',
    });
  };

  const getDurumClass = (durum) => {
    switch (durum) {
      case 'Aktif':
        return 'bg-green-100 text-green-800';
      case 'İptal':
        return 'bg-red-100 text-red-800';
      case 'Zeyil':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <div className="text-center py-8">Yükleniyor...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Poliçeler</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          data-testid="add-policy-btn"
        >
          + Yeni Poliçe
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Poliçe No</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ürün Tipi</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Başlangıç</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bitiş</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Brüt Prim</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durum</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">İşlemler</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {policies.map((policy) => (
              <tr key={policy.id} data-testid={`policy-row-${policy.id}`}>
                <td className="px-6 py-4 whitespace-nowrap font-semibold">{policy.police_no}</td>
                <td className="px-6 py-4 whitespace-nowrap">{policy.urun_tipi}</td>
                <td className="px-6 py-4 whitespace-nowrap">{policy.baslangic_tarihi}</td>
                <td className="px-6 py-4 whitespace-nowrap">{policy.bitis_tarihi}</td>
                <td className="px-6 py-4 whitespace-nowrap">{policy.brut_prim} TL</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getDurumClass(policy.durum)}`}>
                    {policy.durum}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button
                    onClick={() => handleDelete(policy.id)}
                    className="text-red-600 hover:text-red-800"
                    data-testid={`delete-policy-${policy.id}`}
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg p-8 max-w-2xl w-full m-4">
            <h2 className="text-2xl font-bold mb-4">Yeni Poliçe Ekle</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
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
                  <label className="block text-sm font-medium text-gray-700 mb-1">Poliçe No</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    value={formData.police_no}
                    onChange={(e) => setFormData({ ...formData, police_no: e.target.value })}
                    data-testid="police-no-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ürün Tipi</label>
                  <select
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    value={formData.urun_tipi}
                    onChange={(e) => setFormData({ ...formData, urun_tipi: e.target.value })}
                    data-testid="urun-tipi-select"
                  >
                    <option>Trafik</option>
                    <option>Kasko</option>
                    <option>DASK</option>
                    <option>Sağlık</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tanzim Tarihi</label>
                  <input
                    type="date"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    value={formData.tanzim_tarihi}
                    onChange={(e) => setFormData({ ...formData, tanzim_tarihi: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Başlangıç Tarihi</label>
                  <input
                    type="date"
                    required
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    value={formData.baslangic_tarihi}
                    onChange={(e) => setFormData({ ...formData, baslangic_tarihi: e.target.value })}
                    data-testid="baslangic-tarihi-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bitiş Tarihi</label>
                  <input
                    type="date"
                    required
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    value={formData.bitis_tarihi}
                    onChange={(e) => setFormData({ ...formData, bitis_tarihi: e.target.value })}
                    data-testid="bitis-tarihi-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Brüt Prim (TL)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    value={formData.brut_prim}
                    onChange={(e) => setFormData({ ...formData, brut_prim: e.target.value })}
                    data-testid="brut-prim-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ödeme Tipi</label>
                  <select
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    value={formData.odeme_tipi}
                    onChange={(e) => setFormData({ ...formData, odeme_tipi: e.target.value })}
                  >
                    <option>Nakit</option>
                    <option>Kredi Kartı</option>
                    <option>Havale</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">PDF Yükle (İsteğe bağlı)</label>
                  <input
                    type="file"
                    accept=".pdf"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    onChange={(e) => setPdfFile(e.target.files[0])}
                  />
                </div>
              </div>
              <div className="flex gap-2 mt-6">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                  data-testid="submit-policy-btn"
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

export default Policies;
