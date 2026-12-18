import { Routes } from '@angular/router';

import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { OrderDetailComponent } from './features/orders/order-detail/order-detail.component';
import { OrdersListComponent } from './features/orders/orders-list/orders-list.component';

export const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'orders'
      },
      {
        path: 'orders',
        component: OrdersListComponent
      },
      {
        path: 'orders/:id',
        component: OrderDetailComponent
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'orders'
  }
];
