import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import { provideAppInitializer, inject } from '@angular/core';

import { routes } from './app.routes';
import { ThemeService } from './services/theme.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    providePrimeNG({
      // PrimeNG v20 theming uses JS presets; this repo doesn't include preset packages yet.
      // We'll run unstyled mode and own the app shell styling ourselves.
      unstyled: true
    }),
    provideAppInitializer(() => {
      const theme = inject(ThemeService);
      theme.init();
    })
  ]
};
