import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { OrderProvider, useOrders } from './context/OrderContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ShoppingCart,
  Warehouse,
  Users,
  Settings,
  LogOut,
  Bell,
  Search,
  Plus,
  Truck,
  FileText,
  Package,
  AlertCircle,
  Menu,
  X,
  UserCheck,
  ChevronRight,
  PackageCheck
} from 'lucide-react';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import WarehousePage from './pages/Warehouse';
import ReservedWarehouse from './pages/ReservedWarehouse';
import AdminManagement from './pages/AdminManagement';
import Wholesalers from './pages/Wholesalers';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/" replace />;
  }
  return children;
};

const SidebarItem = ({ to, icon: Icon, label, active }) => (
  <Link to={to} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
    active
      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 translate-x-1'
      : 'text-gray-400 hover:text-white hover:bg-white/5'
  }`}>
    <Icon size={20} />
    <span className="font-medium">{label}</span>
    {active && <motion.div layoutId="active" className="ml-auto w-1 h-1 bg-white rounded-full" />}
  </Link>
);

const Layout = ({ children }) => {
  const { currentUser, logout } = useAuth();
  const { notifications, orders } = useOrders();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);

  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'superadmin';
  const isSuperAdmin = currentUser?.role === 'superadmin';
  const isAssembler = currentUser?.role === 'assembler';
  const isWarehouse = currentUser?.role === 'warehouse';

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white flex overflow-hidden">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="relative bg-[#111114] border-r border-white/5 flex flex-col z-50 transition-all duration-300 ease-in-out"
      >
        <div className="p-6 mb-8 flex items-center justify-between overflow-hidden">
          <div className={`flex items-center gap-3 ${!isSidebarOpen && 'hidden'}`}>
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Package size={24} className="text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">DOORMAN</span>
          </div>
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-white/5 rounded-lg text-gray-400 transition-colors"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 overflow-y-auto custom-scrollbar">
          <SidebarItem to="/" icon={LayoutDashboard} label="Обзор" active={location.pathname === '/'} />

          {(isAdmin || isSuperAdmin) && (
            <>
              <SidebarItem to="/orders" icon={ShoppingCart} label="Заказы" active={location.pathname === '/orders'} />
              <SidebarItem to="/wholesalers" icon={Users} label="Оптовики" active={location.pathname === '/wholesalers'} />
            </>
          )}

          {(isWarehouse || isSuperAdmin) && (
            <SidebarItem to="/warehouse" icon={Warehouse} label="Склад" active={location.pathname === '/warehouse'} />
          )}

          <SidebarItem to="/reserved" icon={PackageCheck} label="Заказной склад" active={location.pathname === '/reserved'} />

          {isSuperAdmin && (
            <SidebarItem to="/admins" icon={UserCheck} label="Управление" active={location.pathname === '/admins'} />
          )}
        </nav>

        <div className="p-4 border-t border-white/5 space-y-4">
          <div className={`px-4 flex items-center gap-3 ${!isSidebarOpen && 'justify-center'}`}>
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-xs font-bold border-2 border-white/10">
              {currentUser?.name?.[0]}
            </div>
            {isSidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{currentUser?.name}</p>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest">{currentUser?.role}</p>
              </div>
            )}
          </div>
          <button
            onClick={logout}
            className={`w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-xl transition-all duration-300 ${!isSidebarOpen && 'justify-center px-0'}`}
          >
            <LogOut size={20} />
            {isSidebarOpen && <span className="font-medium">Выйти</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-[radial-gradient(circle_at_50%_0%,_#1a1a2e_0%,_#0a0a0c_50%)]">
        {/* Top Header */}
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-[#0a0a0c]/80 backdrop-blur-xl z-40 sticky top-0">
          <div className="flex items-center gap-6 flex-1 max-w-xl">
            <div className="relative w-full group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-blue-500 transition-colors" size={18} />
              <input
                type="text"
                placeholder="Поиск по коду или имени..."
                className="w-full bg-white/5 border border-white/5 rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Reserved Warehouse Alert */}
            {orders.filter(o => o.status?.includes('✅')).length > 0 && (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex items-center gap-3 px-4 py-2 bg-orange-500/10 border border-orange-500/20 rounded-2xl animate-pulse"
              >
                <AlertCircle size={18} className="text-orange-500" />
                <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest whitespace-nowrap">
                  {orders.filter(o => o.status?.includes('✅')).length} НА ГРУЗ
                </span>
              </motion.div>
            )}

            <div className="relative">
              <button className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl transition-colors relative">
                <Bell size={20} className="text-gray-300" />
                {notifications.length > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.5)]"></span>
                )}
              </button>

              {/* Notification Dropdown (simplified) */}
              <AnimatePresence>
                {notifications.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute right-0 mt-3 w-80 bg-[#16161a] border border-white/10 rounded-2xl shadow-2xl p-4 space-y-3 z-50 backdrop-blur-2xl"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-sm">Уведомления</h3>
                      <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-[10px] rounded-full font-bold uppercase tracking-wider">
                        {notifications.length} Новых
                      </span>
                    </div>
                    {notifications.map(notif => (
                      <div key={notif.id} className="p-3 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors cursor-pointer">
                        <p className="text-sm font-semibold text-blue-400">{notif.title}</p>
                        <p className="text-xs text-gray-400 mt-1 line-clamp-2">{notif.message}</p>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="h-8 w-px bg-white/10 mx-2" />

            <div className="flex flex-col items-end">
              <span className="text-xs text-gray-500 uppercase font-bold tracking-widest leading-none mb-1">Статус сервера</span>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-bold text-green-500/80">ОНЛАЙН (50/50)</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Floating Notification Portal */}
        <div className="fixed top-6 right-6 z-[9999] flex flex-col gap-3">
          {notifications.map(n => (
            <motion.div
              key={n.id}
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              className="bg-[#1a1a2e]/90 backdrop-blur-md border border-blue-500/20 rounded-2xl p-4 shadow-2xl flex items-start gap-4 min-w-[320px]"
            >
              <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center text-blue-500">
                <Bell size={20} />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-sm text-white">{n.title}</h4>
                <p className="text-xs text-gray-400 mt-1">{n.message}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <OrderProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={
              <ProtectedRoute>
                <Layout><Dashboard /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/orders" element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
                <Layout><Orders /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/warehouse" element={
              <ProtectedRoute allowedRoles={['warehouse', 'superadmin']}>
                <Layout><WarehousePage /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/reserved" element={
              <ProtectedRoute>
                <Layout><ReservedWarehouse /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/admins" element={
              <ProtectedRoute allowedRoles={['superadmin']}>
                <Layout><AdminManagement /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/wholesalers" element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
                <Layout><Wholesalers /></Layout>
              </ProtectedRoute>
            } />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </OrderProvider>
    </AuthProvider>
  );
};

export default App;
