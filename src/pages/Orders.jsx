import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOrders } from '../context/OrderContext';
import { useAuth } from '../context/AuthContext';
import {
  Plus,
  Search,
  Filter,
  ShoppingCart,
  Clock,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Printer,
  ChevronRight,
  MoreVertical,
  X,
  Package,
  Trash2,
  Edit2,
  Send,
  User,
  Truck
} from 'lucide-react';

const Orders = () => {
  const { orders, inventory, wholesalers, createOrder, updateOrderStatus, addResponse, markShipped, nextOrderNumber } = useOrders();
  const { currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const isSuperAdmin = currentUser?.role === 'superadmin';
  const isAssembler = currentUser?.role === 'assembler';
  const isAdmin = currentUser?.role === 'admin' || isSuperAdmin;

  // Filter logic
  const visibleOrders = isSuperAdmin ? orders : orders.filter(o => o.adminId === currentUser?.id || isAssembler);

  const filteredOrders = visibleOrders.filter(o =>
    o.code.toString().includes(searchTerm) ||
    o.client?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.wholesaler?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Add Order Form State
  const [newOrder, setNewOrder] = useState({
    client: { name: '', phone: '' },
    items: [],
    wholesalerId: '',
    note: '',
    isUrgent: false
  });

  const handleCreateOrder = (e) => {
    e.preventDefault();
    const total = newOrder.items.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const wholesaler = wholesalers.find(w => w.id === newOrder.wholesalerId);

    createOrder({
      ...newOrder,
      wholesaler,
      total,
      status: newOrder.isUrgent ? '🚨 Срочное' : '💭 В процессе'
    });

    setIsAddModalOpen(false);
    setNewOrder({ client: { name: '', phone: '' }, items: [], wholesalerId: '', note: '', isUrgent: false });
  };

  const addItemToOrder = (productId) => {
    const product = inventory.find(p => p.id === productId);
    if (!product) return;

    setNewOrder(prev => {
      const existing = prev.items.find(i => i.id === productId);
      if (existing) {
        return {
          ...prev,
          items: prev.items.map(i => i.id === productId ? { ...i, qty: i.qty + 1 } : i)
        };
      }
      return {
        ...prev,
        items: [...prev.items, { ...product, qty: 1 }]
      };
    });
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter">Заказы</h1>
          <p className="text-gray-500 mt-2 font-medium uppercase tracking-[0.2em] text-xs">Управление торговыми данными</p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-4 rounded-[20px] transition-all shadow-xl shadow-blue-500/20 flex items-center gap-3 group"
          >
            <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center group-hover:rotate-90 transition-transform">
              <Plus size={20} />
            </div>
            Создать новый заказ
          </button>
        )}
      </div>

      {/* Filters & Search */}
      <div className="bg-[#111114]/80 backdrop-blur-xl border border-white/5 rounded-[28px] p-4 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <input
            type="text"
            placeholder="Поиск по коду заказа, имени клиента или оптовика..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/5 border border-white/5 rounded-[18px] py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all font-medium"
          />
        </div>
        <button className="bg-white/5 border border-white/5 hover:bg-white/10 text-gray-300 font-bold px-6 py-4 rounded-[18px] transition-all flex items-center gap-3">
          <Filter size={20} />
          Фильтры
        </button>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredOrders.map((order, idx) => (
            <motion.div
              layout
              key={order.id}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => setSelectedOrder(order)}
              className="bg-[#111114]/80 backdrop-blur-xl border border-white/5 rounded-[32px] p-6 hover:border-blue-500/30 transition-all cursor-pointer group relative overflow-hidden"
            >
              {/* Card status accent */}
              <div className={`absolute top-0 right-0 w-32 h-32 blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2 opacity-10 transition-colors ${
                order.status?.includes('✅') ? 'bg-green-500' :
                order.status?.includes('🚨') ? 'bg-red-500' : 'bg-blue-500'
              }`} />

              <div className="flex items-start justify-between relative z-10">
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl shadow-lg ${
                    order.status?.includes('✅') ? 'bg-green-500/10 text-green-500' :
                    order.status?.includes('🚨') ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'
                  }`}>
                    #{order.code}
                  </div>
                  <div>
                    <h3 className="text-lg font-black tracking-tight group-hover:text-blue-400 transition-colors">
                      {order.client?.name || 'Безымянный клиент'}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        order.wholesaler ? 'bg-purple-500/10 text-purple-400' : 'bg-orange-500/10 text-orange-400'
                      }`}>
                        {order.wholesaler ? `Оптовик: ${order.wholesaler.name}` : 'Розничный'}
                      </span>
                      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">• {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                </div>
                <div className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                  order.status?.includes('✅') ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                  order.status?.includes('🚨') ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                }`}>
                  {order.status}
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-white/5 pt-6 relative z-10">
                <div className="flex -space-x-3">
                  {order.items.slice(0, 3).map((item, i) => (
                    <div key={i} className="w-10 h-10 bg-[#1a1a20] border-2 border-[#111114] rounded-full flex items-center justify-center text-[10px] font-black overflow-hidden relative group/item">
                      <Package size={16} className="text-gray-500" />
                      <div className="absolute inset-0 bg-blue-600 opacity-0 group-hover/item:opacity-100 transition-opacity flex items-center justify-center text-white">
                        {item.qty}
                      </div>
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <div className="w-10 h-10 bg-white/5 border-2 border-[#111114] rounded-full flex items-center justify-center text-[10px] font-black text-gray-400">
                      +{order.items.length - 3}
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Итого к оплате</p>
                  <p className="text-2xl font-black text-white">{order.total?.toLocaleString()} ₽</p>
                </div>
              </div>

              {/* Response room summary */}
              {order.responseRoom.length > 0 && (
                <div className="mt-4 px-4 py-2 bg-blue-500/5 rounded-xl border border-blue-500/10 flex items-center gap-3 relative z-10">
                  <MessageSquare size={14} className="text-blue-500" />
                  <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest truncate">
                    {order.responseRoom[order.responseRoom.length - 1].userName}: {order.responseRoom[order.responseRoom.length - 1].message}
                  </p>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Order Details Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrder(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 50 }}
              className="w-full max-w-4xl bg-[#111114] border border-white/10 rounded-[40px] shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-blue-600 rounded-[20px] flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-blue-500/30">
                    #{selectedOrder.code}
                  </div>
                  <div>
                    <h2 className="text-2xl font-black tracking-tight">{selectedOrder.client?.name}</h2>
                    <p className="text-blue-400 text-sm font-bold uppercase tracking-widest">Создано: {selectedOrder.adminName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button className="p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-colors text-gray-400 hover:text-white">
                    <Printer size={20} />
                  </button>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-colors text-gray-400 hover:text-white"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-8 custom-scrollbar grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-8">
                  <section>
                    <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-4">Данные заказа</h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl">
                        <span className="text-gray-500 font-medium">Статус</span>
                        <div className="flex gap-2">
                          {['🚨 Срочное', '💭 В процессе', '✅ Сделано'].map(s => (
                            <button
                              key={s}
                              onClick={() => updateOrderStatus(selectedOrder.id, s, currentUser.id, currentUser.name)}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                                selectedOrder.status === s
                                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                                  : 'bg-white/5 text-gray-500 hover:text-gray-300'
                              }`}
                            >
                              {s.split(' ')[1]}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl">
                        <span className="text-gray-500 font-medium">Тип</span>
                        <span className="font-bold text-purple-400">{selectedOrder.wholesaler ? 'Оптовый' : 'Розничный'}</span>
                      </div>
                      {selectedOrder.note && (
                        <div className="p-4 bg-orange-500/5 border border-orange-500/10 rounded-2xl">
                          <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-1">Примечание</p>
                          <p className="text-sm font-medium">{selectedOrder.note}</p>
                        </div>
                      )}
                    </div>
                  </section>

                  <section>
                    <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-4">Товары ({selectedOrder.items.length})</h4>
                    <div className="space-y-3">
                      {selectedOrder.items.map((item, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                              <Package size={18} className="text-gray-500" />
                            </div>
                            <div>
                              <p className="font-bold text-sm">{item.name}</p>
                              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">{item.price.toLocaleString()} ₽ за ед.</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-black">x{item.qty}</p>
                            <p className="text-[10px] text-blue-400 font-bold">{(item.price * item.qty).toLocaleString()} ₽</p>
                          </div>
                        </div>
                      ))}
                      <div className="mt-6 flex items-center justify-between p-6 bg-blue-600/5 border border-blue-500/20 rounded-[24px]">
                        <span className="text-lg font-black tracking-tight">Общая сумма</span>
                        <span className="text-3xl font-black text-white">{selectedOrder.total?.toLocaleString()} ₽</span>
                      </div>
                    </div>
                  </section>
                </div>

                <div className="space-y-8 flex flex-col h-full">
                  <section className="flex-1 flex flex-col">
                    <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <MessageSquare size={14} />
                      Комната ответа
                    </h4>
                    <div className="flex-1 bg-white/[0.02] border border-white/5 rounded-[28px] p-6 flex flex-col gap-4 overflow-hidden mb-4">
                      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-2">
                        {selectedOrder.responseRoom.map((resp, i) => (
                          <div key={i} className={`flex flex-col ${resp.userId === currentUser.id ? 'items-end' : 'items-start'}`}>
                            <div className={`max-w-[80%] p-4 rounded-2xl ${
                              resp.userId === currentUser.id
                                ? 'bg-blue-600 text-white rounded-tr-none'
                                : 'bg-white/5 text-gray-300 rounded-tl-none border border-white/5'
                            }`}>
                              <p className="text-xs font-bold mb-1 opacity-70">{resp.userName}</p>
                              <p className="text-sm font-medium">{resp.message}</p>
                            </div>
                            <span className="text-[8px] font-bold text-gray-600 uppercase mt-1 px-1">
                              {new Date(resp.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))}
                        {selectedOrder.responseRoom.length === 0 && (
                          <div className="h-full flex flex-col items-center justify-center text-gray-600 opacity-30">
                            <MessageSquare size={40} className="mb-2" />
                            <p className="text-[10px] font-black uppercase tracking-widest">Нет сообщений</p>
                          </div>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Ваше сообщение..."
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && e.target.value.trim()) {
                              addResponse(selectedOrder.id, e.target.value, currentUser.id, currentUser.name);
                              e.target.value = '';
                            }
                          }}
                          className="w-full bg-white/5 border border-white/5 rounded-[18px] py-4 pl-4 pr-12 focus:outline-none focus:border-blue-500/50 transition-all text-sm"
                        />
                        <button className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center text-white hover:bg-blue-500 transition-colors">
                          <Send size={16} />
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* Assembler Actions */}
                  {isAssembler && selectedOrder.status?.includes('💭') && (
                    <button
                      onClick={() => updateOrderStatus(selectedOrder.id, '✅ Сделано', currentUser.id, currentUser.name)}
                      className="w-full bg-green-600 hover:bg-green-500 text-white font-black py-5 rounded-2xl shadow-xl shadow-green-500/20 flex items-center justify-center gap-3 group transition-all"
                    >
                      <CheckCircle2 size={24} className="group-hover:scale-125 transition-transform" />
                      ОТМЕТИТЬ КАК ГОТОВО
                    </button>
                  )}

                  {/* Admin Final Actions */}
                  {isAdmin && selectedOrder.status?.includes('✅') && (
                    <button
                      onClick={() => {
                        markShipped(selectedOrder.id);
                        setSelectedOrder(null);
                      }}
                      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-5 rounded-2xl shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-3 group transition-all"
                    >
                      <Truck size={24} className="group-hover:translate-x-2 transition-transform" />
                      ОТГРУЗИТЬ СО СКЛАДА
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Order Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 50 }}
              className="w-full max-w-2xl bg-[#111114] border border-white/10 rounded-[40px] shadow-2xl relative z-10 overflow-hidden"
            >
              <form onSubmit={handleCreateOrder} className="flex flex-col max-h-[90vh]">
                <div className="p-8 border-b border-white/5 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-black tracking-tight">Новый заказ</h2>
                    <p className="text-blue-500 text-[10px] font-black uppercase tracking-widest mt-1">Ожидаемый код: #{nextOrderNumber}</p>
                  </div>
                  <button type="button" onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-white/5 rounded-xl transition-colors">
                    <X size={24} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-8">
                  {/* Client Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Имя клиента</label>
                      <input
                        required
                        type="text"
                        value={newOrder.client.name}
                        onChange={(e) => setNewOrder({...newOrder, client: {...newOrder.client, name: e.target.value}})}
                        className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        placeholder="ФИО клиента"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Телефон</label>
                      <input
                        type="text"
                        value={newOrder.client.phone}
                        onChange={(e) => setNewOrder({...newOrder, client: {...newOrder.client, phone: e.target.value}})}
                        className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        placeholder="+7 (___) ___ __ __"
                      />
                    </div>
                  </div>

                  {/* Wholesaler Select */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Оптовик (если есть)</label>
                    <select
                      value={newOrder.wholesalerId}
                      onChange={(e) => setNewOrder({...newOrder, wholesalerId: e.target.value})}
                      className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none text-gray-300"
                    >
                      <option value="">Розничный заказ</option>
                      {wholesalers.map(w => (
                        <option key={w.id} value={w.id}>{w.name} - {w.phone}</option>
                      ))}
                    </select>
                  </div>

                  {/* Items selection */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Добавить товары</label>
                      <span className="text-[10px] font-bold text-blue-500">{newOrder.items.length} выбрано</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {inventory.map(item => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => addItemToOrder(item.id)}
                          className="px-4 py-3 bg-white/5 hover:bg-blue-600/20 border border-white/5 hover:border-blue-500/30 rounded-xl transition-all text-sm font-bold flex items-center gap-2"
                        >
                          <Plus size={14} />
                          {item.name}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-2">
                      {newOrder.items.map((item, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-blue-600/5 rounded-2xl border border-blue-500/10">
                          <span className="font-bold">{item.name}</span>
                          <div className="flex items-center gap-4">
                            <span className="text-sm font-bold opacity-60">{item.price.toLocaleString()} ₽</span>
                            <div className="flex items-center bg-black/20 rounded-lg p-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setNewOrder(prev => ({
                                    ...prev,
                                    items: prev.items.map(it => it.id === item.id ? {...it, qty: Math.max(1, it.qty - 1)} : it)
                                  }));
                                }}
                                className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded-md"
                              >-</button>
                              <span className="w-10 text-center font-black">{item.qty}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setNewOrder(prev => ({
                                    ...prev,
                                    items: prev.items.map(it => it.id === item.id ? {...it, qty: it.qty + 1} : it)
                                  }));
                                }}
                                className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded-md"
                              >+</button>
                            </div>
                            <button
                              type="button"
                              onClick={() => setNewOrder(prev => ({...prev, items: prev.items.filter(it => it.id !== item.id)}))}
                              className="text-red-400 p-2 hover:bg-red-400/10 rounded-lg transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Примечание (необязательно)</label>
                    <textarea
                      value={newOrder.note}
                      onChange={(e) => setNewOrder({...newOrder, note: e.target.value})}
                      className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20 h-24 resize-none"
                      placeholder="Особенности замера, пожелания..."
                    />
                  </div>

                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={newOrder.isUrgent}
                        onChange={(e) => setNewOrder({...newOrder, isUrgent: e.target.checked})}
                        className="sr-only"
                      />
                      <div className={`w-12 h-6 rounded-full transition-colors ${newOrder.isUrgent ? 'bg-red-600' : 'bg-white/10'}`} />
                      <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${newOrder.isUrgent ? 'translate-x-6' : 'translate-x-0'}`} />
                    </div>
                    <span className={`text-sm font-bold uppercase tracking-widest ${newOrder.isUrgent ? 'text-red-500' : 'text-gray-500'}`}>
                      {newOrder.isUrgent ? '🚨 Срочный заказ' : 'Обычный заказ'}
                    </span>
                  </label>
                </div>

                <div className="p-8 border-t border-white/5 bg-white/[0.02] flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Итоговая сумма</p>
                    <p className="text-2xl font-black">{newOrder.items.reduce((acc, item) => acc + (item.price * item.qty), 0).toLocaleString()} ₽</p>
                  </div>
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-500 text-white font-black px-10 py-5 rounded-2xl shadow-xl shadow-blue-500/20 transition-all active:scale-95"
                  >
                    СОЗДАТЬ ЗАКАЗ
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

export default Orders;
