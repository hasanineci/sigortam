import React, { useState } from 'react';
import { searchAPI } from '../services/api';

const Search = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      const response = await searchAPI.search(query);
      setResults(response.data);
    } catch (error) {
      console.error('Arama hatası:', error);
      alert('Arama sırasında bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Arama</h1>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <form onSubmit={handleSearch} className="flex gap-4">
          <input
            type="text"
            placeholder="TC No, Plaka, Poliçe No veya Ad Soyad ile arama yapın..."
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            data-testid="search-input"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400"
            data-testid="search-btn"
          >
            {loading ? 'Aranıyor...' : 'Ara'}
          </button>
        </form>
      </div>

      {results && (
        <div className="space-y-6">
          {results.customers?.length > 0 && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">👥 Müşteriler ({results.customers.length})</h2>
              <div className="space-y-3">
                {results.customers.map((customer) => (
                  <div key={customer.id} className="border-l-4 border-blue-500 pl-4 py-2">
                    <div className="font-semibold text-gray-800">{customer.ad_soyad}</div>
                    <div className="text-sm text-gray-600">TC: {customer.tc_no} | Telefon: {customer.telefon}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {results.policies?.length > 0 && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">📝 Poliçeler ({results.policies.length})</h2>
              <div className="space-y-3">
                {results.policies.map((policy) => (
                  <div key={policy.id} className="border-l-4 border-green-500 pl-4 py-2">
                    <div className="font-semibold text-gray-800">Poliçe No: {policy.police_no}</div>
                    <div className="text-sm text-gray-600">
                      {policy.urun_tipi} | {policy.baslangic_tarihi} - {policy.bitis_tarihi} | 
                      <span className={`ml-2 px-2 py-1 rounded-full text-xs font-semibold ${
                        policy.durum === 'Aktif' ? 'bg-green-100 text-green-800' :
                        policy.durum === 'İptal' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {policy.durum}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {results.vehicles?.length > 0 && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">🚗 Araçlar ({results.vehicles.length})</h2>
              <div className="space-y-3">
                {results.vehicles.map((vehicle) => (
                  <div key={vehicle.id} className="border-l-4 border-purple-500 pl-4 py-2">
                    <div className="font-semibold text-gray-800">Plaka: {vehicle.plaka}</div>
                    <div className="text-sm text-gray-600">
                      {vehicle.marka_model} | Ruhsat: {vehicle.ruhsat_no} | Durum: {vehicle.durum}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {results.customers?.length === 0 && results.policies?.length === 0 && results.vehicles?.length === 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
              <p className="text-yellow-800 font-semibold">Sonuç bulunamadı</p>
              <p className="text-yellow-600 text-sm mt-2">Lütfen farklı bir arama terimi deneyin</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Search;
