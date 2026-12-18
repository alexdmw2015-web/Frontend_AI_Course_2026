import { Component, input, signal, computed } from '@angular/core';

const GRADIENTS = [
  'from-teal-700 via-emerald-600 to-cyan-800',
  'from-violet-700 via-purple-600 to-indigo-800',
  'from-amber-600 via-orange-500 to-rose-600',
  'from-sky-600 via-blue-600 to-indigo-700',
  'from-rose-600 via-pink-600 to-fuchsia-700',
  'from-lime-700 via-teal-600 to-emerald-800',
];

@Component({
  selector: 'app-trip-cover-image',
  host: { class: 'block h-full w-full' },
  template: `
    @if (imageError()) {
      <div
        class="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br"
        [class]="gradientClass()"
      >
        <div class="absolute -left-6 -top-6 h-28 w-28 rounded-full bg-white/10"></div>
        <div class="absolute -bottom-10 -right-6 h-36 w-36 rounded-full bg-black/10"></div>
        <div class="absolute inset-0 opacity-[0.07]" style="background-image: radial-gradient(circle at 1px 1px, white 1px, transparent 0); background-size: 18px 18px;"></div>
        <div class="relative z-10 px-6 text-center text-white">
          <div class="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25 backdrop-blur-sm">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="h-5 w-5">
              <path fill-rule="evenodd" d="m11.54 22.351.07.04.028.016a.76.76 0 0 0 .723 0l.028-.015.071-.041a16.975 16.975 0 0 0 1.144-.742 19.58 19.58 0 0 0 2.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 0 0-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 0 0 2.682 2.282 16.975 16.975 0 0 0 1.145.742ZM12 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" clip-rule="evenodd" />
            </svg>
          </div>
          <p class="text-lg font-semibold tracking-tight drop-shadow-sm">{{ city() }}</p>
          <p class="mt-0.5 text-sm font-medium text-white/75">{{ country() }}</p>
        </div>
      </div>
    } @else {
      <img
        [src]="src()"
        [alt]="alt()"
        (error)="onError()"
        class="h-full w-full object-cover transition duration-500"
        [class.group-hover:scale-105]="zoomOnHover()"
      />
    }
  `,
})
export class TripCoverImageComponent {
  src = input.required<string>();
  alt = input<string>('');
  city = input<string>('');
  country = input<string>('');
  zoomOnHover = input<boolean>(true);

  imageError = signal(false);

  gradientClass = computed(() => {
    const key = `${this.city()}${this.country()}`;
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
      hash = key.charCodeAt(i) + ((hash << 5) - hash);
    }
    return GRADIENTS[Math.abs(hash) % GRADIENTS.length];
  });

  onError() {
    this.imageError.set(true);
  }
}
