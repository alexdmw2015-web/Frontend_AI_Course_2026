import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';

import { Transaction, TransactionCategory } from '../../../core/models/transaction.model';
import { TransactionsService } from '../../../core/services/transactions.service';
import { TransactionFormModalComponent } from '../components/transaction-form-modal/transaction-form-modal';

@Component({
  selector: 'app-dashboard-page',
  imports: [DatePipe, DecimalPipe, TransactionFormModalComponent],
  templateUrl: './dashboard-page.html',
})
export class DashboardPageComponent implements OnInit {
  private readonly transactionsService = inject(TransactionsService);

  readonly transactions = signal<Transaction[]>([]);
  readonly isLoading = signal(true);
  readonly loadError = signal<string | null>(null);

  readonly categories = Object.values(TransactionCategory);
  readonly selectedCategory = signal('');
  readonly sortDirection = signal<'asc' | 'desc'>('asc');
  readonly pageSize = 10;
  readonly currentPage = signal(1);

  readonly filteredTransactions = computed(() => {
    const category = this.selectedCategory();

    return this.transactions().filter(
      (transaction) => category === '' || transaction.category === category,
    );
  });

  readonly displayedTransactions = computed(() => {
    const direction = this.sortDirection();

    const sortedTransactions = [...this.filteredTransactions()].sort((left, right) => {
      const difference = Date.parse(left.createdAt) - Date.parse(right.createdAt);
      return direction === 'asc' ? difference : -difference;
    });

    const start = (this.activePage() - 1) * this.pageSize;

    return sortedTransactions.slice(start, start + this.pageSize);
  });

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredTransactions().length / this.pageSize)),
  );

  readonly activePage = computed(() => Math.min(this.currentPage(), this.totalPages()));

  readonly totalExpenses = computed(() =>
    this.filteredTransactions().reduce((total, transaction) => total + transaction.amount, 0),
  );

  readonly categoryBreakdown = computed(() => {
    const totalsByCategory = new Map<TransactionCategory, number>();

    for (const transaction of this.filteredTransactions()) {
      const currentTotal = totalsByCategory.get(transaction.category) ?? 0;
      totalsByCategory.set(transaction.category, currentTotal + transaction.amount);
    }

    const total = this.totalExpenses();

    return Array.from(totalsByCategory, ([category, amount]) => ({
      category,
      amount,
      percentage: total === 0 ? 0 : (amount / total) * 100,
    }));
  });

  setCategory(category: string): void {
    this.selectedCategory.set(category);
    this.currentPage.set(1);
  }

  toggleSortDirection(): void {
    this.sortDirection.update((direction) => (direction === 'asc' ? 'desc' : 'asc'));
    this.currentPage.set(1);
  }

  previousPage(): void {
    this.currentPage.update((page) => Math.max(1, Math.min(page, this.totalPages()) - 1));
  }

  nextPage(): void {
    this.currentPage.update((page) =>
      Math.min(this.totalPages(), Math.min(page, this.totalPages()) + 1),
    );
  }

  ngOnInit(): void {
    this.loadTransactions();
  }

  private loadTransactions(showLoading = true): void {
    if (showLoading) {
      this.isLoading.set(true);
    }

    this.loadError.set(null);
    this.actionError.set(null);

    this.transactionsService.getTransactions().subscribe({
      next: (transactions) => {
        this.transactions.set(transactions);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);

        if (showLoading) {
          this.loadError.set('Не удалось загрузить транзакции. Попробуйте обновить страницу.');
        } else {
          this.actionError.set('Не удалось обновить список после изменения.');
        }
      },
    });
  }

  readonly isCreateModalOpen = signal(false);

  openCreateModal(): void {
    this.isCreateModalOpen.set(true);
  }

  closeCreateModal(): void {
    this.isCreateModalOpen.set(false);
  }

  onTransactionCreated(): void {
    this.isCreateModalOpen.set(false);
    this.loadTransactions(false);
  }
  readonly actionError = signal<string | null>(null);

  toggleHighlight(transaction: Transaction): void {
    this.actionError.set(null);

    this.transactionsService
      .updateTransaction(transaction.id, {
        isHighlighted: !transaction.isHighlighted,
      })
      .subscribe({
        next: () => this.loadTransactions(false),
        error: () => {
          this.actionError.set('Не удалось изменить отметку важного. Попробуйте ещё раз.');
        },
      });
  }

  deleteTransaction(transaction: Transaction): void {
    const confirmed = window.confirm(`Удалить транзакцию «${transaction.description}»?`);

    if (!confirmed) {
      return;
    }

    this.actionError.set(null);

    this.transactionsService.deleteTransaction(transaction.id).subscribe({
      next: () => this.loadTransactions(false),
      error: () => {
        this.actionError.set('Не удалось удалить транзакцию. Попробуйте ещё раз.');
      },
    });
  }
}
