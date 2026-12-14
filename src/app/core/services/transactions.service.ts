import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '../config/api.config';
import {
  CreateTransactionPayload,
  Transaction,
  UpdateTransactionPayload,
} from '../models/transaction.model';

@Injectable({
  providedIn: 'root',
})
export class TransactionsService {
  private readonly transactionsUrl = `${API_BASE_URL}/transactions`;

  constructor(private readonly http: HttpClient) {}

  getTransactions(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(this.transactionsUrl);
  }

  createTransaction(payload: CreateTransactionPayload): Observable<void> {
    return this.http.post<void>(this.transactionsUrl, payload);
  }

  updateTransaction(
    id: string,
    payload: UpdateTransactionPayload,
  ): Observable<void> {
    return this.http.patch<void>(
      `${this.transactionsUrl}/${encodeURIComponent(id)}`,
      payload,
    );
  }

  deleteTransaction(id: string): Observable<void> {
    return this.http.delete<void>(
      `${this.transactionsUrl}/${encodeURIComponent(id)}`,
    );
  }
}