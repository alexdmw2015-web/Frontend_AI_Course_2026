import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  Order,
  OrderData,
  OrderItem,
  OrderPriority,
  OrderStatus,
  UpdateOrderPriorityRequest,
  UpdateOrderStatusRequest
} from '../../models/order.model';
import { OrderStats } from '../../models/order-stats.model';
import { normalizePriority, normalizeStatus } from '../../shared/helpers/order.helpers';

type ApiOrderResponse = Record<string, unknown>;

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;
  private readonly requestOptions = {
    headers: new HttpHeaders({
      'Cache-Control': 'no-cache',
      Pragma: 'no-cache'
    })
  };

  getOrders(): Observable<OrderData[]> {
    return this.http.get<unknown>(`${this.apiUrl}/orders`, this.requestOptions).pipe(
      map((response) => this.unwrapList(response).map((ord) => this.toDisplayOrder(ord)))
    );
  }

  getOrder(id: string): Observable<OrderData> {
    return this.http.get<unknown>(`${this.apiUrl}/orders/${id}`, this.requestOptions).pipe(
      map((response) => this.toDisplayOrder(this.unwrapEntity(response)))
    );
  }

  updateStatus(id: string, status: OrderStatus): Observable<OrderData> {
    const body: UpdateOrderStatusRequest = { status };

    return this.http
      .patch<unknown>(`${this.apiUrl}/orders/${id}/status`, body, this.requestOptions)
      .pipe(map((response) => this.toDisplayOrder(this.unwrapEntity(response))));
  }

  updatePriority(id: string, priority: OrderPriority): Observable<OrderData> {
    const body: UpdateOrderPriorityRequest = { priority };

    return this.http
      .patch<unknown>(`${this.apiUrl}/orders/${id}/priority`, body, this.requestOptions)
      .pipe(map((response) => this.toDisplayOrder(this.unwrapEntity(response))));
  }

  getStats(): Observable<OrderStats> {
    return this.http.get<unknown>(`${this.apiUrl}/orders/stats`, this.requestOptions).pipe(
      map((response) => {
        const stats = this.unwrapEntity(response) as Record<string, unknown>;
        const totalOrders = Number(stats['totalOrders'] || 0);
        const totalRevenue = Number(stats['totalRevenue'] || 0);

        return {
          totalOrders,
          totalRevenue,
          avgOrderValue:
            Number(stats['avgOrderValue']) ||
            (totalOrders > 0 ? Math.round((totalRevenue / totalOrders) * 100) / 100 : 0),
          pendingOrders: Number(stats['pendingOrders'] || stats['pendingCount'] || 0),
          urgentOrders: Number(stats['urgentOrders'] || stats['urgentCount'] || 0),
          byStatus: (stats['byStatus'] as OrderStats['byStatus']) || {},
          byPriority: (stats['byPriority'] as OrderStats['byPriority']) || {}
        };
      })
    );
  }

  private unwrapList(response: unknown): ApiOrderResponse[] {
    if (Array.isArray(response)) {
      return response as ApiOrderResponse[];
    }

    if (response && typeof response === 'object') {
      const data = (response as { data?: unknown }).data;

      if (Array.isArray(data)) {
        return data as ApiOrderResponse[];
      }
    }

    return [];
  }

  private unwrapEntity(response: unknown): ApiOrderResponse {
    if (response && typeof response === 'object') {
      const data = (response as { data?: unknown }).data;

      if (data && typeof data === 'object') {
        return data as ApiOrderResponse;
      }

      return response as ApiOrderResponse;
    }

    return {};
  }

  // This service mixes HTTP, normalization and UI-ready mapping on purpose.
  // It gives the refactoring lesson a clear boundary to improve later.
  private toDisplayOrder(raw: ApiOrderResponse): OrderData {
    const nestedCustomer = (raw['customer'] || {}) as Record<string, unknown>;
    const status = normalizeStatus(String(raw['status'] || 'pending'));
    const priority = normalizePriority(String(raw['priority'] || 'normal'));
    const customerName = String(raw['customerName'] || nestedCustomer['name'] || 'Unknown Customer');
    const createdAt = String(raw['createdAt'] || raw['created_at'] || new Date().toISOString());
    const order: Order = {
      id: String(raw['id'] || raw['_id'] || raw['uuid'] || ''),
      orderNumber: String(raw['orderNumber'] || raw['number'] || raw['order_number'] || 'ORD-UNKNOWN'),
      customerName,
      customerEmail: this.asOptionalString(raw['customerEmail'] || nestedCustomer['email']),
      customerPhone: this.asOptionalString(raw['customerPhone'] || nestedCustomer['phone']),
      customerCompany: this.asOptionalString(raw['customerCompany'] || nestedCustomer['company']),
      shippingAddress: this.asOptionalString(raw['shippingAddress'] || raw['address']),
      status,
      priority,
      total: Number(raw['total'] || raw['totalAmount'] || raw['amount'] || 0),
      createdAt,
      updatedAt: this.asOptionalString(raw['updatedAt'] || raw['updated_at']),
      items: this.mapItems(raw['items']),
      notes: this.asOptionalString(raw['notes'])
    };

    return {
      ...order,
      statusLabel: this.getStatusLabel(status),
      priorityLabel: this.getPriorityLabel(priority),
      customerInitials: this.getInitials(customerName),
      ageInDays: this.getAgeInDays(createdAt)
    };
  }

  private mapItems(items: unknown): OrderItem[] {
    if (!Array.isArray(items)) {
      return [];
    }

    return items.map((item, index) => {
      const rawItem = item as Record<string, unknown>;

      return {
        id: String(rawItem['id'] || rawItem['sku'] || index),
        name: String(rawItem['name'] || rawItem['title'] || 'Order item'),
        sku: this.asOptionalString(rawItem['sku']),
        quantity: Number(rawItem['quantity'] || rawItem['qty'] || 1),
        price: Number(rawItem['price'] || rawItem['unitPrice'] || 0)
      };
    });
  }

  private getStatusLabel(status: OrderStatus): string {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'processing':
        return 'Processing';
      case 'shipped':
        return 'Shipped';
      case 'delivered':
        return 'Delivered';
      case 'cancelled':
        return 'Cancelled';
    }
  }

  private getPriorityLabel(priority: OrderPriority): string {
    switch (priority) {
      case 'low':
        return 'Low';
      case 'normal':
        return 'Normal';
      case 'high':
        return 'High';
      case 'urgent':
        return 'Urgent';
    }
  }

  private getInitials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');
  }

  private getAgeInDays(createdAt: string): number {
    const created = new Date(createdAt).getTime();

    if (Number.isNaN(created)) {
      return 0;
    }

    return Math.max(0, Math.floor((Date.now() - created) / 86400000));
  }

  private asOptionalString(value: unknown): string | undefined {
    if (value === null || value === undefined || value === '') {
      return undefined;
    }

    return String(value);
  }
}
