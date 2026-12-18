import { Component, input } from '@angular/core';
import { WeatherSummary } from '../../../core/models/trip.model';

@Component({
  selector: 'app-weather-block',
  template: `
    @if (weather()) {
      <div class="overflow-hidden rounded-2xl bg-gradient-to-br from-sky-500 to-teal-700 p-5 text-white shadow-md shadow-teal-900/10">
        <p class="text-[11px] font-semibold uppercase tracking-[0.15em] text-white/70">Weather forecast</p>
        <div class="mt-4 flex items-center gap-4">
          <span class="text-4xl">{{ weatherIcon() }}</span>
          <div>
            <p class="text-3xl font-bold tabular-nums">{{ weather()!.temp }}°C</p>
            <p class="text-sm text-white/85">{{ weather()!.condition }}</p>
          </div>
        </div>
      </div>
    } @else if (loading()) {
      <div class="animate-pulse rounded-2xl bg-stone-100 p-5 ring-1 ring-stone-200/80">
        <div class="h-3 w-24 rounded bg-stone-200"></div>
        <div class="mt-4 h-10 w-32 rounded bg-stone-200"></div>
      </div>
    }
  `,
})
export class WeatherBlockComponent {
  weather = input<WeatherSummary | null>(null);
  loading = input<boolean>(false);

  weatherIcon() {
    const icon = this.weather()?.icon;
    if (icon === 'sunny') return '☀️';
    if (icon === 'rain') return '🌧';
    if (icon === 'snow') return '❄️';
    if (icon === 'wind') return '💨';
    if (icon === 'partly-cloudy') return '⛅';
    return '🌤';
  }
}
