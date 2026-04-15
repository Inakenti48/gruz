import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOrders } from '../context/OrderContext';
import { useAuth } from '../context/AuthContext';
import {
  Plus,
  Search,
  Users,
  User,
  Phone,
  Info,
  Edit2,
  Trash2,
  X,
  Star,
  Package,
  ChevronRight,
  TrendingUp,
  CreditCard
} from 'lucide-react';

const Wholesalers = () => {
  const { wholesalers, addWholesaler, updateWholesaler, deleteWholesaler, orders } = useOrders();
  const { currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [formData, setFormData] = useState({ name: '', phone: '', info: '' });

  const isSuperAdmin = currentUser?.role === 'superadmin';

  const filteredWholesalers = wholesalers.filter(w =>
    w.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.phone.includes(searchTerm)
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingItem) {
      updateWholesaler(editingItem.id, formData);
    } else {
      addWholesaler(formData);
    }
    setIsModalOpen(false);
    setEditingItem(null);
    setFormData({ name: '', phone: '', info: '' });
  };

  const getOrderCount = (wid) => orders.filter(o => o.wholesaler?.id === wid).length;
  const getTotalSpent = (wid) => orders.filter(o => o.wholesaler?.id === wid).reduce((acc, o) => acc + (o.total || 0), 0);

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter">Оптовики</h1>
          <p className="text-gray-500 mt-2 font-medium uppercase tracking-[0.2em] text-xs">База постоянных и крупных клиентов</p>
        </div>

        <button
          onClick={() => {
            setEditingItem(null);
            setFormData({ name: '', phone: '', info: '' });
            setIsModalOpen(true);
          }}
          className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-6 py-4 rounded-[20px] transition-all shadow-xl shadow-purple-500/20 flex items-center gap-3 group"
        >
          <Plus size={20} className="group-hover:rotate-90 transition-transform" />
          Добавить оптовика
        </button>
      </div>

      <div className="bg-[#111114]/80 backdrop-blur-xl border border-white/5 rounded-[32px] overflow-hidden">
        <div className="p-8 border-b border-white/5 flex items-center justify-between flex-wrap gap-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input
              type="text"
              placeholder="Поиск по имени или телефону..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/5 border border-white/5 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all font-medium"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-8">
          <AnimatePresence mode="popLayout">
            {filteredWholesalers.map((w, idx) => (
              <motion.div
                layout
                key={w.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white/5 border border-white/10 rounded-[28px] p-6 hover:border-purple-500/30 transition-all group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-purple-600/10 blur-[40px] rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-purple-600/20 transition-colors" />

                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-purple-500/20 group-hover:rotate-6 transition-transform">
                    <User size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-black tracking-tight truncate group-hover:text-purple-400 transition-colors">{w.name}</h3>
                    <p className="text-sm font-bold text-gray-400 flex items-center gap-1.5 mt-0.5">
                      <Phone size={12} className="text-purple-500" />
                      {w.phone}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="p-3 bg-white/5 rounded-2xl border border-white/5">
                    <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest mb-1">Заказов</p>
                    <div className="flex items-center gap-2">
                      <Package size={12} className="text-purple-400" />
                      <span className="font-black">{getOrderCount(w.id)}</span>
                    </div>
                  </div>
                  <div className="p-3 bg-white/5 rounded-2xl border border-white/5">
                    <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest mb-1">Сумма</p>
                    <div className="flex items-center gap-2">
                      <TrendingUp size={12} className="text-green-400" />
                      <span className="font-black text-xs truncate">{getTotalSpent(w.id).toLocaleString()} ₽</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-purple-500/5 rounded-2xl border border-purple-500/10 mb-6">
                  <p className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-2">
                    <Info size={12} /> Информация
                  </p>
                  <p className="text-xs text-gray-400 font-medium mt-1 leading-relaxed">{w.info || 'Нет примечаний'}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditingItem(w);
                      setFormData({ name: w.name, phone: w.phone, info: w.info });
                      setIsModalOpen(true);
                    }}
                    className="flex-1 bg-white/5 hover:bg-purple-600/20 text-[10px] font-black uppercase tracking-widest py-2.5 rounded-xl border border-white/5 hover:border-purple-500/30 transition-all text-gray-500 hover:text-purple-400 flex items-center justify-center gap-2"
                  >
                    <Edit2 size={12} /> Изменить
                  </button>
                  <button
                    onClick={() => deleteWholesaler(w.id)}
                    className="p-2.5 bg-white/5 hover:bg-red-600/20 text-gray-600 hover:text-red-400 rounded-xl border border-white/5 hover:border-red-500/30 transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Wholesaler Modal */}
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
                  <h2 className="text-2xl font-black tracking-tight">{editingItem ? 'Редактировать оптовика' : 'Новый оптовик'}</h2>
                  <button type="button" onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/5 rounded-xl">
                    <X size={24} />
                  </button>
                </div>
                <div className="p-8 space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Имя (ФИО)</label>
                    <input
                      required
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all"
                      placeholder="Напр. Андрей Алексеевич"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Телефон</label>
                    <input
                      required
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all"
                      placeholder="+7 (___) ___ __ __"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Информация</label>
                    <textarea
                      value={formData.info}
                      onChange={(e) => setFormData({...formData, info: e.target.value})}
                      className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-purple-500/20 h-24 resize-none transition-all"
                      placeholder="Оптовая скидка, адрес доставки..."
                    />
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
                    className="flex-[2] bg-purple-600 hover:bg-purple-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-purple-500/20 transition-all"
                  >
                    {editingItem ? 'СОХРАНИТЬ' : 'ДОБАВИТЬ'}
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

export default Wholesalers;
