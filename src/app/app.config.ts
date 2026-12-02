import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withHashLocation } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // hash routing: GitHub Pages has no server-side fallback to index.html
    provideRouter(routes, withComponentInputBinding(), withHashLocation()),
  ],
};
