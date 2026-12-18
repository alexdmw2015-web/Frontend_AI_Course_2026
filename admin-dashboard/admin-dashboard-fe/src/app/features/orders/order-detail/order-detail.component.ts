import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideArrowLeft, LucideLoaderCircle, LucideMail, LucideMapPin, LucidePhone } from '@lucide/angular';
import { finalize, Subject, takeUntil } from 'rxjs';

import { OrderService } from '../../../core/services/order.service';
import { ORDER_PRIORITIES, ORDER_STATUSES, OrderData, OrderPriority, OrderStatus } from '../../../models/order.model';
import { getPriorityPillClass, getStatusPillClass } from '../../../shared/helpers/order.helpers';

@Component({
  selector: 'app-order-detail',
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    LucideArrowLeft,
    LucideLoaderCircle,
    LucideMail,
    LucidePhone,
    LucideMapPin
  ],
  templateUrl: './order-detail.component.html',
  styleUrl: './order-detail.component.css'
})
export class OrderDetailComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly orderService = inject(OrderService);
  private readonly destroy$ = new Subject<void>();

  protected readonly statusOptions = ORDER_STATUSES;
  protected readonly priorityOptions = ORDER_PRIORITIES;

  protected order: OrderData | null = null;
  protected loading = true;
  protected errorMessage = '';
  protected savingStatus = false;
  protected savingPriority = false;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.loading = false;
      this.errorMessage = 'Order id is missing from the route.';
      return;
    }

    this.loadOrder(id);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  protected loadOrder(id: string): void {
    this.loading = true;
    this.errorMessage = '';

    this.orderService
      .getOrder(id)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.loading = false;
        })
      )
      .subscribe({
        next: (order) => {
          this.order = order;
        },
        error: () => {
          this.errorMessage = 'Order details could not be loaded. The order may not exist or the backend is offline.';
        }
      });
  }

  protected onStatusChange(nextStatus: OrderStatus): void {
    const order = this.order;

    if (!order || order.status === nextStatus || this.savingStatus) {
      return;
    }

    const previousOrder = { ...order };
    this.order = {
      ...order,
      status: nextStatus,
      statusLabel: this.getStatusLabel(nextStatus)
    };
    this.savingStatus = true;

    this.orderService
      .updateStatus(order.id, nextStatus)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updated) => {
          this.order = updated.id
            ? {
                ...this.order,
                ...updated
              }
            : {
                ...previousOrder,
                status: nextStatus,
                statusLabel: this.getStatusLabel(nextStatus)
              };
          this.savingStatus = false;
        },
        error: () => {
          this.order = previousOrder;
          this.errorMessage = 'Status update failed. Please try again.';
          this.savingStatus = false;
        }
      });
  }

  protected onPriorityChange(nextPriority: OrderPriority): void {
    const order = this.order;

    if (!order || order.priority === nextPriority || this.savingPriority) {
      return;
    }

    const previousOrder = { ...order };
    this.order = {
      ...order,
      priority: nextPriority,
      priorityLabel: this.getPriorityLabel(nextPriority)
    };
    this.savingPriority = true;

    this.orderService
      .updatePriority(order.id, nextPriority)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updated) => {
          this.order = updated.id
            ? {
                ...this.order,
                ...updated
              }
            : {
                ...previousOrder,
                priority: nextPriority,
                priorityLabel: this.getPriorityLabel(nextPriority)
              };
          this.savingPriority = false;
        },
        error: () => {
          this.order = previousOrder;
          this.errorMessage = 'Priority update failed. Please try again.';
          this.savingPriority = false;
        }
      });
  }

  protected getItemsTotal(): number {
    if (!this.order?.items?.length) {
      return this.order?.total || 0;
    }

    return this.order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  protected formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  }

  protected formatDate(value: string | undefined): string {
    if (!value) {
      return 'Unknown date';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return 'Unknown date';
    }

    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  }

  protected getStatusClass(status: OrderStatus): string {
    return getStatusPillClass(status);
  }

  protected getPriorityClass(priority: OrderPriority): string {
    return getPriorityPillClass(priority);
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
}
