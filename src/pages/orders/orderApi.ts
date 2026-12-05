import type { OrderHistoryRecord } from './orderHistoryTypes';

export type ServerOrder = OrderHistoryRecord & { id: string; userId: string };

export function createOrderApi(baseUrl: string) {
  const endpoint = `${baseUrl}/orders`;
  const request = async (url: string, init?: RequestInit) => {
    const response = await fetch(url, init);
    if (!response.ok) throw new Error(`Order API error: ${response.status}`);
    return response.json();
  };
  return {
    async list(userId: string): Promise<ServerOrder[]> {
      const orders: ServerOrder[] = await request(`${endpoint}?userId=${encodeURIComponent(userId)}`);
      if (!Array.isArray(orders)) throw new Error('Invalid order response');
      return orders.sort((a, b) => b.createdAt - a.createdAt);
    },
    async create(userId: string, order: OrderHistoryRecord): Promise<ServerOrder> {
      return request(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...order, userId }),
      });
    },
    async cancel(order: ServerOrder, reason: string): Promise<ServerOrder> {
      return request(`${endpoint}/${encodeURIComponent(order.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'cancelled', cancellationReason: reason }),
      });
    },
  };
}
