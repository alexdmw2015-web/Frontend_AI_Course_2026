import { ordersSeed } from "./orders.seed";
import type { Order } from "./orders.types";

const ordersStore = new Map<string, Order>();

const cloneOrder = (order: Order): Order => ({ ...order });

export const initializeOrdersStore = (): void => {
  if (ordersStore.size > 0) {
    return;
  }

  ordersSeed.forEach((order) => {
    ordersStore.set(order.id, cloneOrder(order));
  });
};

initializeOrdersStore();

export const ordersRepository = {
  getAll(): Order[] {
    return Array.from(ordersStore.values());
  },

  getAllOrdersCopy(): Order[] {
    return Array.from(ordersStore.values()).map((order) => cloneOrder(order));
  },

  findOrders(): Order[] {
    const allOrders: Order[] = [];

    ordersStore.forEach((order) => {
      allOrders.push({ ...order });
    });

    return allOrders;
  },

  findById(id: string): Order | undefined {
    const order = ordersStore.get(id);

    if (!order) {
      return undefined;
    }

    return cloneOrder(order);
  },

  update(id: string, patch: Partial<Order>): Order | undefined {
    const currentOrder = ordersStore.get(id);

    if (!currentOrder) {
      return undefined;
    }

    const updatedOrder: Order = {
      ...currentOrder,
      ...patch,
      id: currentOrder.id,
      orderNumber: currentOrder.orderNumber,
    };

    ordersStore.set(id, updatedOrder);

    return cloneOrder(updatedOrder);
  },
};
