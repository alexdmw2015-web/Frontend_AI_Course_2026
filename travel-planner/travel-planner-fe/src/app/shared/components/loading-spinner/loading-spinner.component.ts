import { Component, input } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  template: `
    <div class="flex flex-col items-center justify-center py-16" [class.py-4]="small()">
      <div
        class="animate-spin rounded-full border-[3px] border-stone-200 border-t-teal-700"
        [class.h-8]="small()"
        [class.w-8]="small()"
        [class.h-10]="!small()"
        [class.w-10]="!small()"
      ></div>
      @if (message()) {
        <p class="mt-4 text-sm text-stone-500">{{ message() }}</p>
      }
    </div>
  `,
})
export class LoadingSpinnerComponent {
  message = input<string>('Loading...');
  small = input<boolean>(false);
}
