import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOrders } from '../context/OrderContext';
import { useAuth } from '../context/AuthContext';
import {
  PackageCheck,
  Truck,
  Calendar,
  User,
  AlertCircle,
  Clock,
  ChevronRight,
  MapPin,
  ArrowRight
} from 'lucide-react';

const ReservedWarehouse = () => {
  const { orders, markShipped } = useOrders();
  const { currentUser } = useAuth();

  // "Заказной склад" are orders that are "Done" but not yet shipped
  const reservedOrders = orders.filter(o => o.status?.includes('✅'));

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter flex items-center gap-4">
            Заказной склад
            <span className="px-3 py-1 bg-blue-500/10 text-blue-500 text-sm rounded-full border border-blue-500/20">
              {reservedOrders.length}
            </span>
          </h1>
          <p className="text-gray-500 mt-2 font-medium uppercase tracking-[0.2em] text-xs">Товары готовые к выдаче клиенту</p>
        </div>

        {reservedOrders.length > 0 && (
          <div className="px-6 py-4 bg-orange-500/10 border border-orange-500/20 rounded-2xl flex items-center gap-4 animate-float">
            <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-white shrink-0">
              <AlertCircle size={24} />
            </div>
            <div>
              <p className="text-sm font-black text-orange-500 tracking-tight">Внимание!</p>
              <p className="text-[10px] font-bold text-orange-500/80 uppercase tracking-widest">Ожидают отгрузки: {reservedOrders.length}</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6">
        <AnimatePresence mode="popLayout">
          {reservedOrders.map((order, idx) => (
            <motion.div
              layout
              key={order.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-[#111114]/80 backdrop-blur-xl border border-white/5 rounded-[32px] p-8 hover:border-blue-500/30 transition-all group relative overflow-hidden"
            >
              {/* Animated background arrow */}
              <div className="absolute top-1/2 right-10 -translate-y-1/2 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity pointer-events-none">
                <Truck size={300} />
              </div>

              <div className="flex flex-col lg:flex-row items-center gap-10 relative z-10">
                <div className="flex items-center gap-8 w-full lg:w-auto">
                  <div className="w-24 h-24 bg-green-500/10 rounded-[32px] flex flex-col items-center justify-center text-green-500 border border-green-500/20 shadow-2xl shadow-green-500/10 group-hover:scale-105 transition-transform">
                    <PackageCheck size={32} />
                    <span className="text-xs font-black mt-1">ГОТОВ</span>
                  </div>
                  <div className="flex-1 lg:min-w-[240px]">
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Заказ #{order.code}</p>
                    <h3 className="text-2xl font-black tracking-tight">{order.client?.name}</h3>
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/5 rounded-full text-[10px] font-bold text-gray-400">
                        <Calendar size={12} />
                        {new Date(order.createdAt).toLocaleDateString('ru-RU')}
                      </div>
                      <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/5 rounded-full text-[10px] font-bold text-gray-400">
                        <Clock size={12} />
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="h-px lg:h-12 w-full lg:w-px bg-white/10" />

                <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-6 w-full">
                  <div>
                    <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-2">Товары</p>
                    <div className="space-y-1">
                      {order.items.map((item, i) => (
                        <p key={i} className="text-sm font-bold text-gray-300 truncate">• {item.name} ({item.qty})</p>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-2">Админ</p>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-[10px] font-bold uppercase">{order.adminName?.[0]}</div>
                      <p className="text-sm font-bold">{order.adminName}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-2">Тип выдачи</p>
                    <p className="text-sm font-bold text-purple-400">{order.wholesaler ? 'ОПТОВИК' : 'САМОВЫВОЗ'}</p>
                  </div>
                </div>

                <div className="w-full lg:w-auto">
                  <button
                    onClick={() => markShipped(order.id)}
                    className="w-full lg:w-48 bg-blue-600 hover:bg-blue-500 text-white font-black py-5 rounded-3xl shadow-xl shadow-blue-500/20 transition-all flex items-center justify-center gap-3 group/btn hover:scale-105 active:scale-95"
                  >
                    ОТГРУЗИТЬ
                    <ArrowRight size={20} className="group-hover/btn:translate-x-2 transition-transform" />
                  </button>
                </div>
              </div>

              {/* Progress bar simulation */}
              <div className="absolute bottom-0 left-0 w-full h-1 bg-white/5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 2 }}
                  className="h-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"
                />
              </div>
            </motion.div>
          ))}

          {reservedOrders.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-32 flex flex-col items-center text-center space-y-6"
            >
              <div className="w-24 h-24 bg-white/5 rounded-[40px] flex items-center justify-center text-gray-700">
                <Warehouse size={48} />
              </div>
              <div>
                <h3 className="text-2xl font-black tracking-tight text-gray-500">Заказной склад пуст</h3>
                <p className="text-gray-600 mt-2 max-w-sm mx-auto font-medium">Здесь появятся заказы после того, как сборщики отметят их как готовые.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ReservedWarehouse;
