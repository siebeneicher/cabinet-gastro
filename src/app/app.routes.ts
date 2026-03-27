import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then(
        (m) => m.DashboardComponent,
      ),
  },
  {
    path: 'patients',
    loadChildren: () =>
      import('./features/patients/patients.routes').then(
        (m) => m.PATIENTS_ROUTES,
      ),
  },
  {
    path: 'consultations',
    loadComponent: () =>
      import('./shared/components/stub-page/stub-page.component').then(
        (m) => m.StubPageComponent,
      ),
    data: {
      featureNameKey: 'nav.consultations',
      descriptionKey: 'stub.consultations',
    },
  },
  {
    path: 'procedures',
    loadComponent: () =>
      import('./shared/components/stub-page/stub-page.component').then(
        (m) => m.StubPageComponent,
      ),
    data: {
      featureNameKey: 'nav.procedures',
      descriptionKey: 'stub.procedures',
    },
  },
  {
    path: 'lab-results',
    loadComponent: () =>
      import('./shared/components/stub-page/stub-page.component').then(
        (m) => m.StubPageComponent,
      ),
    data: {
      featureNameKey: 'nav.labResults',
      descriptionKey: 'stub.labResults',
    },
  },
  {
    path: 'documents',
    loadComponent: () =>
      import('./shared/components/stub-page/stub-page.component').then(
        (m) => m.StubPageComponent,
      ),
    data: {
      featureNameKey: 'nav.documents',
      descriptionKey: 'stub.documents',
    },
  },
  {
    path: 'export',
    loadComponent: () =>
      import('./shared/components/stub-page/stub-page.component').then(
        (m) => m.StubPageComponent,
      ),
    data: {
      featureNameKey: 'nav.reportsExport',
      descriptionKey: 'stub.reportsExport',
    },
  },
  {
    path: 'backup',
    loadComponent: () =>
      import('./shared/components/stub-page/stub-page.component').then(
        (m) => m.StubPageComponent,
      ),
    data: {
      featureNameKey: 'nav.backups',
      descriptionKey: 'stub.backups',
    },
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./shared/components/stub-page/stub-page.component').then(
        (m) => m.StubPageComponent,
      ),
    data: {
      featureNameKey: 'nav.settings',
      descriptionKey: 'stub.settings',
    },
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
