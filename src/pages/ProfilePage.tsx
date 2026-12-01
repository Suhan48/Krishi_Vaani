import React, { useState } from 'react';
import { Phone, Mail, MapPin, Edit2, Lock, Globe, Bell, LogOut, ChevronRight, Check } from 'lucide-react';
import Card from '../components/Card';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

const ProfilePage: React.FC = () => {
  const { user, setIsLoggedIn } = useApp();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);

  const menuItems = [
    { icon: Edit2,  label: 'Edit Profile',           action: () => setEditing(true) },
    { icon: Lock,   label: 'Change Password',         action: () => {} },
    { icon: Globe,  label: 'Change Language',         action: () => navigate('/settings') },
    { icon: Bell,   label: 'Notification Settings',   action: () => navigate('/settings') },
  ];

  return (
    <div className="space-y-5 max-w-xl mx-auto">
      <h1 className="text-2xl font-black text-green-900">My Profile</h1>

      {/* Profile header */}
      <Card>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-green-800 flex items-center justify-center text-white font-black text-2xl flex-shrink-0">
            {user.name.charAt(0)}
          </div>
          <div className="flex-1">
            {editing ? (
              <input value={name} onChange={e => setName(e.target.value)}
                className="text-lg font-black text-gray-900 border-b-2 border-green-400 outline-none w-full mb-1" />
            ) : (
              <h2 className="text-xl font-black text-gray-900">{name}</h2>
            )}
            <div className="flex items-center gap-1 text-green-700 text-sm font-medium">
              <MapPin size={13} /> {user.district}, {user.state}
            </div>
          </div>
          {editing ? (
            <button onClick={() => setEditing(false)}
              className="w-9 h-9 bg-green-600 rounded-xl flex items-center justify-center">
              <Check size={16} className="text-white" />
            </button>
          ) : (
            <button onClick={() => setEditing(true)}
              className="w-9 h-9 border-2 border-gray-200 rounded-xl flex items-center justify-center hover:border-green-400 transition">
              <Edit2 size={16} className="text-gray-500" />
            </button>
          )}
        </div>
      </Card>

      {/* Contact info */}
      <Card>
        <h3 className="font-bold text-gray-700 mb-3 text-sm">Contact Information</h3>
        <div className="space-y-3">
          {[
            { icon: Phone, label: 'Mobile', value: user.phone },
            { icon: Mail,  label: 'Email',  value: editing ? email : user.email, editable: true, setter: setEmail },
            { icon: MapPin, label: 'Village', value: user.village },
          ].map(({ icon: Icon, label, value, editable, setter }) => (
            <div key={label} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Icon size={15} className="text-green-600" />
              </div>
              <div className="flex-1">
                <div className="text-xs text-gray-400 font-medium">{label}</div>
                {editing && editable && setter ? (
                  <input value={value as string} onChange={e => setter(e.target.value)}
                    className="text-sm font-semibold text-gray-800 border-b border-green-400 outline-none w-full" />
                ) : (
                  <div className="text-sm font-semibold text-gray-800">{value}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Farm info */}
      <Card>
        <h3 className="font-bold text-gray-700 mb-3 text-sm">Location Details</h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'State', value: user.state },
            { label: 'District', value: user.district },
            { label: 'Language', value: user.language },
          ].map(({ label, value }) => (
            <div key={label} className="bg-green-50 rounded-xl p-3 text-center">
              <div className="text-xs text-gray-500">{label}</div>
              <div className="text-sm font-bold text-green-800 mt-0.5">{value}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Menu */}
      <Card className="divide-y divide-gray-100 !p-0">
        {menuItems.map(({ icon: Icon, label, action }) => (
          <button key={label} onClick={action}
            className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition text-left first:rounded-t-2xl last:rounded-b-2xl">
            <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <Icon size={17} className="text-green-600" />
            </div>
            <span className="flex-1 text-sm font-semibold text-gray-700">{label}</span>
            <ChevronRight size={16} className="text-gray-400" />
          </button>
        ))}
      </Card>

      {/* Logout */}
      <button onClick={() => { setIsLoggedIn(false); navigate('/'); }}
        className="w-full flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 font-bold py-3.5 rounded-2xl transition border-2 border-red-200">
        <LogOut size={18} /> Logout
      </button>
    </div>
  );
};

export default ProfilePage;
