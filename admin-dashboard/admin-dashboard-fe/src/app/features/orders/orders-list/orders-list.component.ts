import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  LucideAlertTriangle,
  LucideCircleDollarSign,
  LucideClock,
  LucideEye,
  LucidePackage,
  LucideRefreshCw,
  LucideSearch,
  LucideX
} from '@lucide/angular';
import { debounceTime, distinctUntilChanged, finalize, Subject, takeUntil } from 'rxjs';

import { OrderService } from '../../../core/services/order.service';
import { ORDER_PRIORITIES, ORDER_STATUSES, OrderData, OrderPriority, OrderStatus } from '../../../models/order.model';
import { getPriorityPillClass, getStatusPillClass } from '../../../shared/helpers/order.helpers';
import { OrderStats } from '../../../models/order-stats.model';

type SortField = 'customerName' | 'orderNumber' | 'status' | 'priority' | 'total' | 'createdAt';
type SortDirection = 'asc' | 'desc';

@Component({
  selector: 'app-orders-list',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    LucidePackage,
    LucideCircleDollarSign,
    LucideClock,
    LucideAlertTriangle,
    LucideRefreshCw,
    LucideSearch,
    LucideX,
    LucideEye
  ],
  templateUrl: './orders-list.component.html',
  styleUrl: './orders-list.component.css'
})
export class OrdersListComponent implements OnInit, OnDestroy {
  private readonly orderService = inject(OrderService);
  private readonly destroy$ = new Subject<void>();

  protected readonly searchControl = new FormControl('', { nonNullable: true });
  protected readonly statusControl = new FormControl<'all' | OrderStatus>('all', { nonNullable: true });
  protected readonly priorityControl = new FormControl<'all' | OrderPriority>('all', { nonNullable: true });
  protected readonly statusOptions = ORDER_STATUSES;
  protected readonly priorityOptions = ORDER_PRIORITIES;

  protected loading = true;
  protected statsLoading = true;
  protected errorMessage = '';
  protected statsError = '';
  protected orders: OrderData[] = [];
  protected visibleOrders: OrderData[] = [];
  protected stats: OrderStats | null = null;
  protected sortField: SortField = 'createdAt';
  protected sortDirection: SortDirection = 'desc';
  protected updatingOrderId = '';
  protected lastRefreshTime = '';

  ngOnInit(): void {
    this.loadOrders();
    this.loadStats();

    this.searchControl.valueChanges
      .pipe(debounceTime(250), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => {
        this.applyFiltersAndSort();
      });

    this.statusControl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.applyFiltersAndSort();
    });

    this.priorityControl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.applyFiltersAndSort();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  protected loadOrders(): void {
    this.loading = true;
    this.errorMessage = '';

    this.orderService
      .getOrders()
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.loading = false;
        })
      )
      .subscribe({
        next: (orders) => {
          this.orders = orders;
          this.lastRefreshTime = new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          });
          this.applyFiltersAndSort();
        },
        error: () => {
          this.errorMessage = 'Orders could not be loaded. Check that the backend is running on localhost:3000.';
          this.orders = [];
          this.visibleOrders = [];
        }
      });
  }

  protected loadStats(): void {
    this.statsLoading = true;
    this.statsError = '';

    this.orderService
      .getStats()
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.statsLoading = false;
        })
      )
      .subscribe({
        next: (stats) => {
          this.stats = stats;
        },
        error: () => {
          this.statsError = 'Statistics are temporarily unavailable.';
          this.stats = null;
        }
      });
  }

  protected refreshAll(): void {
    this.loadOrders();
    this.loadStats();
  }

  protected setSort(field: SortField): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = field === 'createdAt' || field === 'total' ? 'desc' : 'asc';
    }

    this.applyFiltersAndSort();
  }

  protected getSortIndicator(field: SortField): string {
    if (this.sortField !== field) {
      return '↕';
    }

    return this.sortDirection === 'asc' ? '↑' : '↓';
  }

  protected onStatusChange(order: OrderData, nextStatus: OrderStatus): void {
    if (order.status === nextStatus || this.updatingOrderId) {
      return;
    }

    const previousOrders = this.orders.map((ord) => ({ ...ord }));
    const optimisticOrder = {
      ...order,
      status: nextStatus,
      statusLabel: this.getStatusLabel(nextStatus)
    };

    this.updatingOrderId = order.id;
    this.orders = this.orders.map((ord) => (ord.id === order.id ? optimisticOrder : ord));
    this.applyFiltersAndSort();

    this.orderService
      .updateStatus(order.id, nextStatus)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updated) => {
          this.orders = this.orders.map((ord) => {
            if (ord.id !== order.id) {
              return ord;
            }

            if (!updated.id) {
              return {
                ...ord,
                status: nextStatus,
                statusLabel: this.getStatusLabel(nextStatus)
              };
            }

            return {
              ...ord,
              ...updated,
              status: updated.status || nextStatus,
              statusLabel: updated.statusLabel || this.getStatusLabel(nextStatus)
            };
          });
          this.applyFiltersAndSort();
          this.updatingOrderId = '';
          this.loadStats();
        },
        error: () => {
          this.orders = previousOrders;
          this.applyFiltersAndSort();
          this.errorMessage = `Status for ${order.orderNumber} was not updated. Please try again.`;
          this.updatingOrderId = '';
        }
      });
  }

  protected onPriorityChange(order: OrderData, nextPriority: OrderPriority): void {
    if (order.priority === nextPriority || this.updatingOrderId) {
      return;
    }

    const previousOrders = this.orders.map((ord) => ({ ...ord }));
    const optimisticOrder = {
      ...order,
      priority: nextPriority,
      priorityLabel: this.getPriorityLabel(nextPriority)
    };

    this.updatingOrderId = order.id;
    this.orders = this.orders.map((ord) => (ord.id === order.id ? optimisticOrder : ord));
    this.applyFiltersAndSort();

    this.orderService
      .updatePriority(order.id, nextPriority)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updated) => {
          this.orders = this.orders.map((ord) => {
            if (ord.id !== order.id) {
              return ord;
            }

            if (!updated.id) {
              return {
                ...ord,
                priority: nextPriority,
                priorityLabel: this.getPriorityLabel(nextPriority)
              };
            }

            return {
              ...ord,
              ...updated,
              priority: updated.priority || nextPriority,
              priorityLabel: updated.priorityLabel || this.getPriorityLabel(nextPriority)
            };
          });
          this.applyFiltersAndSort();
          this.updatingOrderId = '';
          this.loadStats();
        },
        error: () => {
          this.orders = previousOrders;
          this.applyFiltersAndSort();
          this.errorMessage = `Priority for ${order.orderNumber} was not updated. Please try again.`;
          this.updatingOrderId = '';
        }
      });
  }

  protected clearFilters(): void {
    this.searchControl.setValue('');
    this.statusControl.setValue('all');
    this.priorityControl.setValue('all');
  }

  protected applyFiltersAndSort(): void {
    const search = this.searchControl.value.trim().toLowerCase();
    const selectedStatus = this.statusControl.value;
    const selectedPriority = this.priorityControl.value;
    let ordersToShow = [...this.orders];

    if (search) {
      ordersToShow = ordersToShow.filter((ord) => {
        const customerMatch = ord.customerName.toLowerCase().includes(search);
        const orderMatch = ord.orderNumber.toLowerCase().includes(search);
        const emailMatch = (ord.customerEmail || '').toLowerCase().includes(search);
        const companyMatch = (ord.customerCompany || '').toLowerCase().includes(search);

        return customerMatch || orderMatch || emailMatch || companyMatch;
      });
    }

    if (selectedStatus !== 'all') {
      ordersToShow = ordersToShow.filter((ord) => ord.status === selectedStatus);
    }

    if (selectedPriority !== 'all') {
      ordersToShow = ordersToShow.filter((ord) => ord.priority === selectedPriority);
    }

    ordersToShow.sort((first, second) => {
      let firstValue: string | number;
      let secondValue: string | number;

      if (this.sortField === 'createdAt') {
        firstValue = new Date(first.createdAt).getTime();
        secondValue = new Date(second.createdAt).getTime();
      } else if (this.sortField === 'total') {
        firstValue = first.total;
        secondValue = second.total;
      } else if (this.sortField === 'customerName') {
        firstValue = first.customerName.toLowerCase();
        secondValue = second.customerName.toLowerCase();
      } else if (this.sortField === 'orderNumber') {
        firstValue = first.orderNumber.toLowerCase();
        secondValue = second.orderNumber.toLowerCase();
      } else if (this.sortField === 'priority') {
        firstValue = this.priorityWeight(first.priority);
        secondValue = this.priorityWeight(second.priority);
      } else {
        firstValue = this.statusWeight(first.status);
        secondValue = this.statusWeight(second.status);
      }

      if (firstValue < secondValue) {
        return this.sortDirection === 'asc' ? -1 : 1;
      }

      if (firstValue > secondValue) {
        return this.sortDirection === 'asc' ? 1 : -1;
      }

      return 0;
    });

    this.visibleOrders = ordersToShow;
  }

  protected formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  }

  protected formatDate(value: string): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return 'Unknown date';
    }

    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  }

  protected getStatusClass(status: OrderStatus): string {
    return getStatusPillClass(status);
  }

  protected getPriorityClass(priority: OrderPriority): string {
    return getPriorityPillClass(priority);
  }

  protected getCustomerSubtitle(order: OrderData): string | null {
    const subtitle = order.customerEmail || order.customerCompany;

    return subtitle?.trim() ? subtitle : null;
  }

  protected getStatusLabel(status: OrderStatus): string {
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

  protected getPriorityLabel(priority: OrderPriority): string {
    if (priority === 'urgent') {
      return 'Urgent';
    }

    if (priority === 'high') {
      return 'High';
    }

    if (priority === 'low') {
      return 'Low';
    }

    return 'Normal';
  }

  protected getStatusStat(status: OrderStatus): number {
    return this.stats?.byStatus?.[status] || 0;
  }

  protected trackOrder(_index: number, order: OrderData): string {
    return order.id;
  }

  private priorityWeight(priority: OrderPriority): number {
    switch (priority) {
      case 'urgent':
        return 4;
      case 'high':
        return 3;
      case 'normal':
        return 2;
      case 'low':
        return 1;
    }
  }

  private statusWeight(status: OrderStatus): number {
    switch (status) {
      case 'pending':
        return 1;
      case 'processing':
        return 2;
      case 'shipped':
        return 3;
      case 'delivered':
        return 4;
      case 'cancelled':
        return 5;
    }
  }
}
