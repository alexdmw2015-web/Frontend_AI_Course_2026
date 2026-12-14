import { Component, inject, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { TransactionCategory } from '../../../../core/models/transaction.model';
import { TransactionsService } from '../../../../core/services/transactions.service';
@Component({
  selector: 'app-transaction-form-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './transaction-form-modal.html',
})
export class TransactionFormModalComponent {
  private readonly transactionsService = inject(TransactionsService);

  readonly closed = output<void>();
  readonly created = output<void>();
  readonly categories = Object.values(TransactionCategory);
  readonly isSaving = signal(false);
  readonly submissionError = signal<string | null>(null);

  readonly form = new FormGroup({
    amount: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(Number.MIN_VALUE),
    ]),
    category: new FormControl<TransactionCategory | null>(null, Validators.required),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/)],
    }),
  });

  closeModal(): void {
    this.closed.emit();
  }

  submit(): void {
    this.form.markAllAsTouched();

    if (this.form.invalid || this.isSaving()) {
      return;
    }

    const { amount, category, description } = this.form.getRawValue();

    if (amount === null || category === null) {
      return;
    }

    this.isSaving.set(true);
    this.submissionError.set(null);

    this.transactionsService
      .createTransaction({ amount, category, description: description.trim() })
      .subscribe({
        next: () => {
          this.isSaving.set(false);
          this.created.emit();
        },
        error: () => {
          this.isSaving.set(false);
          this.submissionError.set('Не удалось создать транзакцию. Попробуйте ещё раз.');
        },
      });
  }
}
