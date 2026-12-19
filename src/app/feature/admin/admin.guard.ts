import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { AdminAccessService } from './admin-access.service';

export const adminGuard: CanActivateFn = async () => {
	const access = inject(AdminAccessService);
	const router = inject(Router);
	return (await access.authorize()) || router.createUrlTree(['/profile']);
};
