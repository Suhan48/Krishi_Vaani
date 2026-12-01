import React, { useState } from 'react';
import { Plus, MapPin, Leaf, Cpu, Eye, Edit2, X } from 'lucide-react';
import Card from '../components/Card';
import StatusBadge from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

const CROPS = ['Sugarcane', 'Rice', 'Wheat', 'Cotton', 'Maize', 'Tomato', 'Onion', 'Potato'];
const STATES = ['Karnataka', 'Maharashtra', 'Punjab', 'Uttar Pradesh', 'Tamil Nadu', 'Andhra Pradesh'];

const FarmsPage: React.FC = () => {
  const { farms, addFarm, setSelectedFarmId } = useApp();
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '', state: 'Karnataka', district: '', village: '',
    crop: 'Sugarcane', cropVariety: '', area: '', sensorCount: '4',
    lat: '13.9299', lng: '75.5681',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addFarm({
        name: form.name,
        location: `${form.district}, ${form.state}`,
        state: form.state, district: form.district, village: form.village,
        crop: form.crop, cropVariety: form.cropVariety,
        area: parseFloat(form.area) || 1,
        sensorCount: parseInt(form.sensorCount) || 1,
        coordinates: { lat: parseFloat(form.lat) || 13.3161, lng: parseFloat(form.lng) || 75.772 },
      });
      setShowModal(false);
      setForm({ name: '', state: 'Karnataka', district: '', village: '', crop: 'Sugarcane', cropVariety: '', area: '', sensorCount: '4', lat: '13.9299', lng: '75.5681' });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to add farm');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-green-900">My Farms</h1>
          <p className="text-gray-500 text-sm mt-0.5">{farms.length} farm{farms.length !== 1 ? 's' : ''} registered</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition">
          <Plus size={18} /> Add New Farm
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {farms.map(farm => (
          <Card key={farm.id} className="hover:shadow-md transition-shadow">
            {/* Farm header */}
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-black text-gray-900 text-base">{farm.name.toUpperCase()}</h3>
                <div className="flex items-center gap-1 text-gray-500 text-xs mt-0.5">
                  <MapPin size={11} /> {farm.location}
                </div>
              </div>
              <StatusBadge status={farm.status} size="sm" />
            </div>

            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="bg-green-50 rounded-xl p-2 text-center">
                <Leaf size={14} className="text-green-600 mx-auto mb-0.5" />
                <div className="text-xs font-semibold text-gray-700">{farm.crop}</div>
              </div>
              <div className="bg-blue-50 rounded-xl p-2 text-center">
                <div className="text-sm font-black text-blue-700">{farm.area}</div>
                <div className="text-xs text-gray-500">Acres</div>
              </div>
              <div className="bg-purple-50 rounded-xl p-2 text-center">
                <Cpu size={14} className="text-purple-600 mx-auto mb-0.5" />
                <div className="text-xs font-semibold text-gray-700">{farm.sensorCount} sensors</div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => { setSelectedFarmId(farm.id); navigate('/dashboard'); }}
                className="flex-1 flex items-center justify-center gap-1.5 bg-green-700 hover:bg-green-800 text-white font-semibold py-2 rounded-xl text-sm transition">
                <Eye size={15} /> View Farm
              </button>
              <button className="flex items-center justify-center gap-1.5 border-2 border-gray-200 hover:border-green-400 text-gray-600 font-semibold py-2 px-3 rounded-xl text-sm transition">
                <Edit2 size={15} />
              </button>
            </div>
          </Card>
        ))}

        {/* Add farm card */}
        <button onClick={() => setShowModal(true)}
          className="border-2 border-dashed border-green-300 rounded-2xl p-8 flex flex-col items-center justify-center gap-2 hover:border-green-500 hover:bg-green-50 transition text-green-600">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
            <Plus size={24} className="text-green-600" />
          </div>
          <span className="font-semibold text-sm">Add New Farm</span>
        </button>
      </div>

      {/* Add Farm Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="font-black text-gray-900 text-xl">Add New Farm</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-xl">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {[
                { label: 'Farm Name', key: 'name', type: 'text', placeholder: 'e.g. Varsha Farm' },
                { label: 'District', key: 'district', type: 'text', placeholder: 'e.g. Shimoga' },
                { label: 'Village', key: 'village', type: 'text', placeholder: 'e.g. Bhadravathi' },
                { label: 'Crop Variety', key: 'cropVariety', type: 'text', placeholder: 'e.g. Co-86032' },
                { label: 'Farm Area (Acres)', key: 'area', type: 'number', placeholder: 'e.g. 5' },
                { label: 'Number of Sensor Nodes', key: 'sensorCount', type: 'number', placeholder: 'e.g. 4' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">{f.label}</label>
                  <input
                    type={f.type} value={(form as any)[f.key]}
                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={f.placeholder} required={f.key === 'name'}
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-green-500"
                  />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">State</label>
                  <select value={form.state} onChange={e => setForm(p => ({ ...p, state: e.target.value }))}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-green-500 bg-white">
                    {STATES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Crop</label>
                  <select value={form.crop} onChange={e => setForm(p => ({ ...p, crop: e.target.value }))}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-green-500 bg-white">
                    {CROPS.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Latitude</label>
                  <input value={form.lat} onChange={e => setForm(p => ({ ...p, lat: e.target.value }))}
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-green-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Longitude</label>
                  <input value={form.lng} onChange={e => setForm(p => ({ ...p, lng: e.target.value }))}
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-green-500" />
                </div>
              </div>
              <div className="bg-green-50 rounded-xl p-3 text-xs text-green-700">
                📍 Map location selection: Enter coordinates above or use GPS in the field.
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 border-2 border-gray-200 text-gray-600 font-bold py-3 rounded-xl hover:bg-gray-50 transition">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 bg-green-700 hover:bg-green-800 text-white font-bold py-3 rounded-xl transition">
                  Save Farm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmsPage;
