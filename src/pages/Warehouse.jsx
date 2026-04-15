import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOrders } from '../context/OrderContext';
import { useAuth } from '../context/AuthContext';
import {
  Plus,
  Search,
  Warehouse,
  Package,
  Trash2,
  Edit2,
  X,
  FileDown,
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
  DollarSign
} from 'lucide-react';
import * as XLSX from 'xlsx';

const WarehousePage = () => {
  const { inventory, addInventoryItem, updateInventoryItem, deleteInventoryItem } = useOrders();
  const { currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [formData, setFormData] = useState({ name: '', qty: 0, price: 0 });

  const isSuperAdmin = currentUser?.role === 'superadmin';

  const filteredInventory = inventory.filter(i =>
    i.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(inventory);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Склад");
    XLSX.writeFile(wb, `DOORMAN_Склад_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingItem) {
      updateInventoryItem(editingItem.id, formData);
    } else {
      addInventoryItem(formData);
    }
    setIsModalOpen(false);
    setEditingItem(null);
    setFormData({ name: '', qty: 0, price: 0 });
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter">Склад</h1>
          <p className="text-gray-500 mt-2 font-medium uppercase tracking-[0.2em] text-xs">Управление остатками и товарами</p>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={handleExportExcel}
            className="bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 font-bold px-6 py-4 rounded-[20px] transition-all flex items-center gap-3"
          >
            <FileDown size={20} />
            Экспорт в Excel
          </button>
          <button
            onClick={() => {
              setEditingItem(null);
              setFormData({ name: '', qty: 0, price: 0 });
              setIsModalOpen(true);
            }}
            className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-4 rounded-[20px] transition-all shadow-xl shadow-blue-500/20 flex items-center gap-3 group"
          >
            <Plus size={20} className="group-hover:rotate-90 transition-transform" />
            Добавить товар
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-blue-600/10 border border-blue-500/20 rounded-[24px] p-6 flex items-center gap-6">
          <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
            <Package size={28} />
          </div>
          <div>
            <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Всего товаров</p>
            <p className="text-3xl font-black">{inventory.length}</p>
          </div>
        </div>
        <div className="bg-green-600/10 border border-green-500/20 rounded-[24px] p-6 flex items-center gap-6">
          <div className="w-14 h-14 bg-green-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
            <DollarSign size={28} />
          </div>
          <div>
            <p className="text-[10px] font-black text-green-400 uppercase tracking-widest">Стоимость остатков</p>
            <p className="text-3xl font-black">{inventory.reduce((acc, i) => acc + (i.price * i.qty), 0).toLocaleString()} ₽</p>
          </div>
        </div>
        <div className="bg-orange-600/10 border border-orange-500/20 rounded-[24px] p-6 flex items-center gap-6">
          <div className="w-14 h-14 bg-orange-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
            <TrendingUp size={28} />
          </div>
          <div>
            <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest">Общее кол-во</p>
            <p className="text-3xl font-black">{inventory.reduce((acc, i) => acc + i.qty, 0)}</p>
          </div>
        </div>
      </div>

      <div className="bg-[#111114]/80 backdrop-blur-xl border border-white/5 rounded-[32px] overflow-hidden">
        <div className="p-8 border-b border-white/5 flex items-center justify-between flex-wrap gap-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input
              type="text"
              placeholder="Поиск товара..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/5 border border-white/5 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-medium"
            />
          </div>
          <div className="flex gap-4">
            <span className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500 bg-white/5 px-3 py-1.5 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              В наличии
            </span>
            <span className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500 bg-white/5 px-3 py-1.5 rounded-full">
              <div className="w-2 h-2 bg-red-500 rounded-full" />
              Мало
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/[0.02]">
                <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Наименование</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Количество</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest">Цена за ед.</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-500 uppercase tracking-widest text-right">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredInventory.map((item, idx) => (
                <motion.tr
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  key={item.id}
                  className="hover:bg-white/[0.02] transition-colors group"
                >
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-gray-500 group-hover:text-blue-500 group-hover:bg-blue-500/10 transition-colors">
                        <Package size={20} />
                      </div>
                      <span className="font-bold text-lg">{item.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <span className={`text-xl font-black ${item.qty < 5 ? 'text-red-500' : 'text-white'}`}>{item.qty}</span>
                      {item.qty < 5 && (
                        <div className="p-1.5 bg-red-500/10 rounded-lg text-red-500 animate-pulse">
                          <AlertTriangle size={14} />
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-8 py-6 font-black text-gray-300">{item.price.toLocaleString()} ₽</td>
                  <td className="px-8 py-6 text-right space-x-2">
                    <button
                      onClick={() => {
                        setEditingItem(item);
                        setFormData({ name: item.name, qty: item.qty, price: item.price });
                        setIsModalOpen(true);
                      }}
                      className="p-3 bg-white/5 hover:bg-blue-600/20 rounded-xl text-gray-500 hover:text-blue-400 transition-all border border-transparent hover:border-blue-500/30"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => deleteInventoryItem(item.id)}
                      className="p-3 bg-white/5 hover:bg-red-600/20 rounded-xl text-gray-500 hover:text-red-400 transition-all border border-transparent hover:border-red-500/30"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Modal */}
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
                  <h2 className="text-2xl font-black tracking-tight">{editingItem ? 'Редактировать товар' : 'Новый товар'}</h2>
                  <button type="button" onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/5 rounded-xl">
                    <X size={24} />
                  </button>
                </div>
                <div className="p-8 space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Наименование</label>
                    <input
                      required
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      placeholder="Напр. Дверь стальная"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Количество</label>
                      <input
                        required
                        type="number"
                        value={formData.qty}
                        onChange={(e) => setFormData({...formData, qty: parseInt(e.target.value)})}
                        className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Цена за ед.</label>
                      <input
                        required
                        type="number"
                        value={formData.price}
                        onChange={(e) => setFormData({...formData, price: parseInt(e.target.value)})}
                        className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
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
                    className="flex-[2] bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-500/20 transition-all"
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

export default WarehousePage;
