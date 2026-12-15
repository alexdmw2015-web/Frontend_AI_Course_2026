import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-not-found-page',
  template: `
    <main class="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-8 text-center text-stone-900">
      <h1 class="text-3xl font-semibold">Page not found</h1>
      <a class="mt-4 text-emerald-800 underline" routerLink="/">Back to recipes</a>
    </main>
  `,
})
export class NotFoundPage {}
