import React from 'react';
import { motion } from 'framer-motion';
import { useOrders } from '../context/OrderContext';
import { useAuth } from '../context/AuthContext';
import * as XLSX from 'xlsx';
import {
  TrendingUp,
  Package,
  ShoppingCart,
  Users,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  CheckCircle2,
  AlertCircle,
  FileDown
} from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color, trend, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    className="bg-[#111114]/80 backdrop-blur-xl border border-white/5 rounded-[24px] p-6 hover:border-white/10 transition-colors group relative overflow-hidden"
  >
    {/* Background glow */}
    <div className={`absolute top-0 right-0 w-32 h-32 bg-${color}-600/5 blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-${color}-600/10 transition-colors duration-500`} />

    <div className="flex items-start justify-between relative z-10">
      <div className={`w-12 h-12 bg-${color}-600/10 rounded-2xl flex items-center justify-center text-${color}-500 group-hover:scale-110 transition-transform duration-500`}>
        <Icon size={24} />
      </div>
      {trend && (
        <div className={`flex items-center gap-1 text-xs font-bold ${trend > 0 ? 'text-green-500' : 'text-red-500'} bg-white/5 px-2 py-1 rounded-full`}>
          {trend > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {Math.abs(trend)}%
        </div>
      )}
    </div>

    <div className="mt-6 relative z-10">
      <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">{title}</p>
      <h3 className="text-3xl font-black mt-1 tracking-tight">{value}</h3>
    </div>
  </motion.div>
);

const Dashboard = () => {
  const { orders, salesHistory, inventory, wholesalers, backupConfig } = useOrders();
  const { currentUser } = useAuth();

  const isSuperAdmin = currentUser?.role === 'superadmin';

  const handleManualBackup = () => {
    const wsOrders = XLSX.utils.json_to_sheet(orders);
    const wsSales = XLSX.utils.json_to_sheet(salesHistory);
    const wsInventory = XLSX.utils.json_to_sheet(inventory);
    const wsWholesalers = XLSX.utils.json_to_sheet(wholesalers);

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, wsOrders, "Активные заказы");
    XLSX.utils.book_append_sheet(wb, wsSales, "История продаж");
    XLSX.utils.book_append_sheet(wb, wsInventory, "Склад");
    XLSX.utils.book_append_sheet(wb, wsWholesalers, "Оптовики");

    XLSX.writeFile(wb, `DOORMAN_FullBackup_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Filter orders for non-superadmins
  const visibleOrders = isSuperAdmin ? orders : orders.filter(o => o.adminId === currentUser?.id);

  // Total sales includes active orders total and history total
  const activeSalesTotal = visibleOrders.reduce((acc, o) => acc + (o.total || 0), 0);
  const historySalesTotal = isSuperAdmin
    ? salesHistory.reduce((acc, s) => acc + (s.total || 0), 0)
    : 0; // History usually visible to Superadmin/Askhab

  const totalSales = activeSalesTotal + historySalesTotal;
  const urgentOrders = visibleOrders.filter(o => o.status?.includes('🚨')).length;
  const inProgressOrders = visibleOrders.filter(o => o.status?.includes('💭')).length;
  const doneOrders = visibleOrders.filter(o => o.status?.includes('✅')).length;

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter">Добро пожаловать, {currentUser?.name}</h1>
          <p className="text-gray-500 mt-2 font-medium">Обзор вашей деятельности в системе DOORMAN на сегодня.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-white/5 border border-white/5 rounded-2xl flex items-center gap-3">
            <Clock size={18} className="text-blue-500" />
            <span className="text-sm font-bold text-gray-300">
              {new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
          </div>
          {isSuperAdmin && (
            <button
              onClick={handleManualBackup}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-indigo-500/20 flex items-center gap-2 group"
            >
              <FileDown size={18} className="group-hover:translate-y-0.5" />
              Бэкап (Excel)
            </button>
          )}
          <button className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2 group">
            <Zap size={18} className="group-hover:animate-pulse" />
            Быстрый отчет
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Всего заказов"
          value={visibleOrders.length}
          icon={ShoppingCart}
          color="blue"
          trend={12}
          delay={0.1}
        />
        <StatCard
          title="Сумма продаж"
          value={`${totalSales.toLocaleString()} ₽`}
          icon={TrendingUp}
          color="green"
          trend={8}
          delay={0.2}
        />
        <StatCard
          title="Товары в наличии"
          value={inventory.reduce((acc, i) => acc + i.qty, 0)}
          icon={Package}
          color="indigo"
          trend={-2}
          delay={0.3}
        />
        <StatCard
          title="База оптовиков"
          value={wholesalers.length}
          icon={Users}
          color="purple"
          trend={5}
          delay={0.4}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders Table */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="lg:col-span-2 bg-[#111114]/80 backdrop-blur-xl border border-white/5 rounded-[32px] overflow-hidden"
        >
          <div className="p-8 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-xl font-black tracking-tight flex items-center gap-3">
              Последние заказы
              <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 text-[10px] rounded-full font-bold uppercase tracking-widest">
                LIVE
              </span>
            </h3>
            <button className="text-sm font-bold text-blue-500 hover:text-blue-400 transition-colors uppercase tracking-widest">Смотреть все</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white/[0.02]">
                  <th className="px-8 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest">Код</th>
                  <th className="px-8 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest">Клиент</th>
                  <th className="px-8 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest">Статус</th>
                  <th className="px-8 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest">Сумма</th>
                  <th className="px-8 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest text-right">Дата</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {visibleOrders.slice(0, 6).map((order, idx) => (
                  <tr key={order.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-8 py-5 font-black text-blue-400 group-hover:scale-105 transition-transform origin-left">#{order.code}</td>
                    <td className="px-8 py-5">
                      <p className="font-bold text-sm">{order.client?.name || 'Без имени'}</p>
                      <p className="text-[10px] text-gray-500 uppercase font-medium">{order.wholesaler ? 'Оптовик' : 'Розница'}</p>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        order.status?.includes('✅') ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                        order.status?.includes('🚨') ? 'bg-red-500/10 text-red-500 border border-red-400/20' :
                        'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-8 py-5 font-black">{order.total?.toLocaleString()} ₽</td>
                    <td className="px-8 py-5 text-[10px] text-gray-500 font-bold text-right">
                      {new Date(order.createdAt).toLocaleDateString('ru-RU')}
                    </td>
                  </tr>
                ))}
                {visibleOrders.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-8 py-20 text-center">
                      <div className="flex flex-col items-center gap-4 text-gray-600">
                        <ShoppingCart size={40} className="opacity-20" />
                        <p className="font-bold uppercase tracking-widest text-sm">Нет активных заказов</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Status Distribution */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-[#111114]/80 backdrop-blur-xl border border-white/5 rounded-[32px] p-8 flex flex-col justify-between"
        >
          <div>
            <h3 className="text-xl font-black tracking-tight mb-8">Состояние заказов</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-gray-500">
                  <span>В процессе</span>
                  <span className="text-blue-400">{inProgressOrders}</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: visibleOrders.length ? `${(inProgressOrders / visibleOrders.length) * 100}%` : 0 }}
                    className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-gray-500">
                  <span>Срочные</span>
                  <span className="text-red-500">{urgentOrders}</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: visibleOrders.length ? `${(urgentOrders / visibleOrders.length) * 100}%` : 0 }}
                    className="h-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-gray-500">
                  <span>Сделано</span>
                  <span className="text-green-500">{doneOrders}</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: visibleOrders.length ? `${(doneOrders / visibleOrders.length) * 100}%` : 0 }}
                    className="h-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 bg-blue-600/10 rounded-2xl p-6 border border-blue-500/20">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white shrink-0">
                <Zap size={24} />
              </div>
              <div>
                <p className="text-sm font-black tracking-tight">Эффективность +14%</p>
                <p className="text-[10px] text-blue-400/80 font-bold uppercase tracking-widest">К прошлой неделе</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
