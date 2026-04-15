import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  UserPlus,
  Search,
  Users,
  Shield,
  Trash2,
  X,
  Eye,
  EyeOff,
  UserCheck,
  Package,
  ShoppingCart,
  Wrench,
  Settings
} from 'lucide-react';

const AdminManagement = () => {
  const { users, addUser, deleteUser, currentUser, updateSelf } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showPasswords, setShowPasswords] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({ name: '', password: '', role: 'admin' });

  const [profileData, setProfileData] = useState({ name: currentUser?.name || '', password: '' });
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [showProfilePassword, setShowProfilePassword] = useState(false);

  const handleProfileSave = (e) => {
    e.preventDefault();
    const updates = {};
    if (profileData.name.trim()) updates.name = profileData.name.trim();
    if (profileData.password.trim()) updates.password = profileData.password.trim();
    if (Object.keys(updates).length > 0) {
      updateSelf(updates);
      setProfileSuccess(true);
      setProfileData(prev => ({ ...prev, password: '' }));
      setTimeout(() => setProfileSuccess(false), 3000);
    }
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const togglePasswordVisibility = (id) => {
    setShowPasswords(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    addUser(formData);
    setIsModalOpen(false);
    setFormData({ name: '', password: '', role: 'admin' });
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'superadmin': return <Shield className="text-yellow-500" size={20} />;
      case 'admin': return <ShoppingCart className="text-blue-500" size={20} />;
      case 'assembler': return <Wrench className="text-green-500" size={20} />;
      case 'warehouse': return <Package className="text-orange-500" size={20} />;
      default: return <User className="text-gray-500" size={20} />;
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'superadmin': return 'Главный Админ';
      case 'admin': return 'Админ Заказов';
      case 'assembler': return 'Сборщик';
      case 'warehouse': return 'Склад';
      default: return 'Сотрудник';
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter">Управление персоналом</h1>
          <p className="text-gray-500 mt-2 font-medium uppercase tracking-[0.2em] text-xs">Личный кабинет Асхьаба</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-4 rounded-[20px] transition-all shadow-xl shadow-indigo-500/20 flex items-center gap-3 group"
        >
          <UserPlus size={20} className="group-hover:scale-110 transition-transform" />
          Создать аккаунт
        </button>
      </div>

      {/* My Profile Card */}
      <div className="bg-[#111114]/80 backdrop-blur-xl border border-white/5 rounded-[32px] overflow-hidden">
        <div className="p-8 border-b border-white/5 flex items-center gap-4">
          <div className="p-3 bg-yellow-500/10 rounded-2xl">
            <Settings size={22} className="text-yellow-500" />
          </div>
          <div>
            <h2 className="text-xl font-black tracking-tight">Мой профиль</h2>
            <p className="text-gray-500 text-xs font-medium uppercase tracking-widest mt-0.5">Изменить свои данные</p>
          </div>
        </div>
        <form onSubmit={handleProfileSave} className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Имя входа</label>
              <input
                type="text"
                value={profileData.name}
                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-5 focus:outline-none focus:ring-2 focus:ring-yellow-500/20 focus:border-yellow-500/30 transition-all font-medium text-white"
                placeholder="Новое имя..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Новый пароль</label>
              <div className="relative">
                <input
                  type={showProfilePassword ? 'text' : 'password'}
                  value={profileData.password}
                  onChange={(e) => setProfileData({ ...profileData, password: e.target.value })}
                  className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-5 pr-12 focus:outline-none focus:ring-2 focus:ring-yellow-500/20 focus:border-yellow-500/30 transition-all font-medium text-white"
                  placeholder="Новый пароль..."
                />
                <button
                  type="button"
                  onClick={() => setShowProfilePassword(v => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                >
                  {showProfilePassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>
          <div className="mt-6 flex items-center gap-4">
            <button
              type="submit"
              className="bg-yellow-500 hover:bg-yellow-400 text-black font-black px-8 py-3 rounded-2xl transition-all shadow-xl shadow-yellow-500/20"
            >
              Сохранить изменения
            </button>
            {profileSuccess && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-green-400 text-sm font-bold"
              >
                ✓ Данные обновлены
              </motion.span>
            )}
          </div>
        </form>
      </div>

      <div className="bg-[#111114]/80 backdrop-blur-xl border border-white/5 rounded-[32px] overflow-hidden">
        <div className="p-8 border-b border-white/5 flex items-center justify-between flex-wrap gap-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input
              type="text"
              placeholder="Поиск сотрудника..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/5 border border-white/5 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium"
            />
          </div>
          <div className="flex items-center gap-4 text-xs font-black uppercase tracking-widest text-gray-500">
            <span>Всего сотрудников: {users.length}</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/[0.02]">
                <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Сотрудник</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Роль / Доступ</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Пароль</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest text-right">Управление</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredUsers.map((u, idx) => (
                <motion.tr
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  key={u.id}
                  className="hover:bg-white/[0.02] transition-colors group"
                >
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-gray-400 font-black text-lg border border-white/5 group-hover:border-indigo-500/30 transition-all">
                        {u.name[0]}
                      </div>
                      <span className="font-bold text-lg">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg bg-white/5 ${u.role === 'superadmin' ? 'bg-yellow-500/10' : ''}`}>
                        {getRoleIcon(u.role)}
                      </div>
                      <span className={`text-sm font-bold uppercase tracking-widest ${u.role === 'superadmin' ? 'text-yellow-500' : 'text-gray-400'}`}>
                        {getRoleLabel(u.role)}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <code className="bg-white/5 px-3 py-1.5 rounded-lg font-mono text-sm text-indigo-400">
                        {showPasswords[u.id] ? u.password : '••••••••'}
                      </code>
                      <button
                        onClick={() => togglePasswordVisibility(u.id)}
                        className="text-gray-500 hover:text-white transition-colors p-1"
                      >
                        {showPasswords[u.id] ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    {u.role !== 'superadmin' && (
                      <button
                        onClick={() => deleteUser(u.id)}
                        className="p-3 bg-white/5 hover:bg-red-600/20 rounded-xl text-gray-500 hover:text-red-400 transition-all border border-transparent hover:border-red-500/30"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 50 }}
              className="w-full max-w-lg bg-[#111114] border border-white/10 rounded-[40px] shadow-2xl relative z-10 overflow-hidden"
            >
              <form onSubmit={handleSubmit}>
                <div className="p-8 border-b border-white/5 flex items-center justify-between">
                  <h2 className="text-2xl font-black tracking-tight">Новый пользователь</h2>
                  <button type="button" onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/5 rounded-xl">
                    <X size={24} />
                  </button>
                </div>
                <div className="p-8 space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Имя входа</label>
                    <input
                      required
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                      placeholder="Напр. Сборщик Иван"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Пароль</label>
                    <input
                      required
                      type="text"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                      placeholder="Напр. pass123"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Роль доступа</label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({...formData, role: e.target.value})}
                      className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 appearance-none text-gray-300"
                    >
                      <option value="admin">Админ (Заказы)</option>
                      <option value="assembler">Сборщик (Производство)</option>
                      <option value="warehouse">Склад (Учет)</option>
                    </select>
                  </div>
                </div>
                <div className="p-8 border-t border-white/5 bg-white/[0.02] flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 bg-white/5 hover:bg-white/10 text-white font-black py-4 rounded-2xl transition-all"
                  >
                    ОТМЕНА
                  </button>
                  <button
                    type="submit"
                    className="flex-[2] bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-indigo-500/20 transition-all"
                  >
                    СОЗДАТЬ
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminManagement;
