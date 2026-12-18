import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  template: `
    <div class="flex flex-col items-center justify-center rounded-2xl bg-white px-6 py-20 text-center shadow-sm ring-1 ring-stone-200/80">
      <div class="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-stone-50 text-3xl ring-1 ring-stone-200/80">
        {{ icon() }}
      </div>
      <h3 class="text-lg font-semibold text-stone-900">{{ title() }}</h3>
      <p class="mt-2 max-w-sm text-sm leading-relaxed text-stone-500">{{ description() }}</p>
    </div>
  `,
})
export class EmptyStateComponent {
  icon = input<string>('🗺');
  title = input<string>('Nothing here yet');
  description = input<string>('Try adjusting your search or filters.');
}
