import { EnvironmentProviders, Provider, importProvidersFrom } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

/** What every component needs in a TestBed: HTTP (mocked), a router and translations. */
export const testProviders: (Provider | EnvironmentProviders)[] = [
  provideHttpClient(withXhr()),
  provideHttpClientTesting(),
  provideRouter([]),
  importProvidersFrom(TranslateModule.forRoot()),
];
