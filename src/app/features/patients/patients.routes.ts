import { Routes } from '@angular/router';
import { PatientListComponent } from './patient-list/patient-list.component';
import { PatientDetailComponent } from './patient-detail/patient-detail.component';

/**
 * Child routes for the Patients feature.
 * The parent route (in app.routes.ts) already lazy-loads this module,
 * so these child routes use direct component references.
 */
export const PATIENTS_ROUTES: Routes = [
  { path: '', component: PatientListComponent },
  { path: ':id', component: PatientDetailComponent },
];
