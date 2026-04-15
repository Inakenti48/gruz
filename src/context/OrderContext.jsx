import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const OrderContext = createContext();

export const useOrders = () => useContext(OrderContext);

export const OrderProvider = ({ children }) => {
  const { currentUser } = useAuth();

  // Base data initialization
  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem('doorman_orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [salesHistory, setSalesHistory] = useState(() => {
    const saved = localStorage.getItem('doorman_salesHistory');
    return saved ? JSON.parse(saved) : [];
  });

  const [inventory, setInventory] = useState(() => {
    const saved = localStorage.getItem('doorman_inventory');
    return saved ? JSON.parse(saved) : [
      { id: 'p1', name: 'Дверь Стандарт', qty: 100, price: 15000 },
      { id: 'p2', name: 'Дверь Люкс', qty: 50, price: 25000 },
      { id: 'p3', name: 'Замок Мастер', qty: 200, price: 2000 },
    ];
  });

  const [wholesalers, setWholesalers] = useState(() => {
    const saved = localStorage.getItem('doorman_wholesalers');
    return saved ? JSON.parse(saved) : [
      { id: 'w1', name: 'Андрей', phone: '+79001234567', info: 'Постоянный клиент' },
      { id: 'w2', name: 'Магомед', phone: '+79007654321', info: 'Оптовик 10%' },
    ];
  });

  const [notifications, setNotifications] = useState([]);
  const [nextOrderNumber, setNextOrderNumber] = useState(() => {
    const saved = localStorage.getItem('doorman_nextOrderNumber');
    return saved ? parseInt(saved) : 370;
  });

  const [backupConfig, setBackupConfig] = useState(() => {
    const saved = localStorage.getItem('doorman_backupConfig');
    return saved ? JSON.parse(saved) : { intervalDays: 1, lastBackup: null };
  });

  // Persistence
  useEffect(() => {
    localStorage.setItem('doorman_orders', JSON.stringify(orders));
    localStorage.setItem('doorman_salesHistory', JSON.stringify(salesHistory));
    localStorage.setItem('doorman_inventory', JSON.stringify(inventory));
    localStorage.setItem('doorman_wholesalers', JSON.stringify(wholesalers));
    localStorage.setItem('doorman_nextOrderNumber', nextOrderNumber.toString());
    localStorage.setItem('doorman_backupConfig', JSON.stringify(backupConfig));
  }, [orders, salesHistory, inventory, wholesalers, nextOrderNumber, backupConfig]);

  // Order logic
  const createOrder = (orderData) => {
    const newOrder = {
      ...orderData,
      id: Date.now().toString(),
      code: nextOrderNumber,
      status: '💭 В процессе', // Initial status
      createdAt: new Date().toISOString(),
      adminId: currentUser?.id,
      adminName: currentUser?.name,
      responseRoom: [],
    };

    setOrders(prev => [newOrder, ...prev]);
    setNextOrderNumber(prev => prev + 1);

    // If it's a sale, deduct from inventory immediately or when "Done"?
    // Prompt says: "При продажу он уходит из склада" (Upon sale it leaves warehouse)
    // and "Заказной склад - где хранится товар но не забрали" (Reserved warehouse - where goods are stored but not picked up)
    // I'll deduct from Inventory and move to "Reserved" on creation.
    deductFromInventory(orderData.items);

    return newOrder;
  };

  const deductFromInventory = (items) => {
    setInventory(prev => prev.map(invItem => {
      const orderItem = items.find(oi => oi.id === invItem.id);
      if (orderItem) {
        return { ...invItem, qty: Math.max(0, invItem.qty - orderItem.qty) };
      }
      return invItem;
    }));
  };

  const updateOrderStatus = (orderId, newStatus, userId, userName) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        const updated = { ...o, status: newStatus };

        // Notification logic
        if (newStatus === '✅ Сделано') {
          addNotification({
            id: Date.now(),
            title: `Заказ #${o.code} готов!`,
            message: `Сборщик ${userName} завершил работу над заказом.`,
            targetAdminId: o.adminId,
            type: 'success'
          });
        }

        return updated;
      }
      return o;
    }));
  };

  const addResponse = (orderId, message, userId, userName, extra = {}) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          responseRoom: [...o.responseRoom, {
            userId,
            userName,
            message,
            image: extra.image || null,
            type: extra.type || 'message', // 'message', 'reaction', 'photo'
            timestamp: new Date().toISOString()
          }]
        };
      }
      return o;
    }));
  };

  const markShipped = (orderId) => {
    // При отгрузке:
    // 1. Находим заказ
    const orderToShip = orders.find(o => o.id === orderId);
    if (orderToShip) {
      // 2. Добавляем в историю продаж (только нужные данные: клиент, сумма, товары, дата)
      const saleRecord = {
        id: orderToShip.id,
        code: orderToShip.code,
        clientName: orderToShip.client?.name,
        clientPhone: orderToShip.client?.phone,
        total: orderToShip.total,
        items: orderToShip.items.map(i => ({ name: i.name, qty: i.qty, price: i.price })),
        shippedAt: new Date().toISOString()
      };
      setSalesHistory(prev => [saleRecord, ...prev]);
    }
    // 3. Удаляем из активных заказов (Склад - данные удаляются оттуда)
    setOrders(prev => prev.filter(o => o.id !== orderId));
  };

  const addNotification = (notif) => {
    setNotifications(prev => [...prev, notif]);
    // Auto-remove after 5s
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notif.id));
    }, 5000);
  };

  const addInventoryItem = (item) => {
    setInventory(prev => [...prev, { ...item, id: Date.now().toString() }]);
  };

  const updateInventoryItem = (id, updates) => {
    setInventory(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const deleteInventoryItem = (id) => {
    setInventory(prev => prev.filter(item => item.id !== id));
  };

  const addWholesaler = (wholesaler) => {
    setWholesalers(prev => [...prev, { ...wholesaler, id: Date.now().toString() }]);
  };

  const updateWholesaler = (id, updates) => {
    setWholesalers(prev => prev.map(w => w.id === id ? { ...w, ...updates } : w));
  };

  const deleteWholesaler = (id) => {
    setWholesalers(prev => prev.filter(w => w.id !== id));
  };

  return (
    <OrderContext.Provider value={{
      orders, salesHistory, inventory, wholesalers, notifications, nextOrderNumber,
      createOrder, updateOrderStatus, addResponse, markShipped,
      addInventoryItem, updateInventoryItem, deleteInventoryItem,
      addWholesaler, updateWholesaler, deleteWholesaler,
      setBackupConfig, backupConfig, addNotification
    }}>
      {children}
    </OrderContext.Provider>
  );
};
