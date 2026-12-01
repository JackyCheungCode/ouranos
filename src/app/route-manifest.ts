/**
 * Canonical public route inventory.
 * Existing HTML entries remain authoritative until each React route passes its
 * content, metadata, interaction, structured-data and SEO regression checks.
 */
export type RouteRecord = {
  path: string;
  title: string;
  source: string;
  migrationGroup: 'core' | 'catalogue' | 'engineering' | 'account' | 'editorial' | 'legal';
  seoCritical: boolean;
};

export const publicRoutes: readonly RouteRecord[] = [
  { path: '/', title: 'OURANOS | Performance Wheel Engineering & Manufacturing', source: 'index.html', migrationGroup: 'core', seoCritical: true },
  { path: '/about-us/', title: 'About OURANOS', source: 'about-us/index.html', migrationGroup: 'core', seoCritical: true },
  { path: '/contact/', title: 'Contact OURANOS', source: 'contact/index.html', migrationGroup: 'core', seoCritical: true },
  { path: '/discover/', title: 'Discover Wheels', source: 'discover/index.html', migrationGroup: 'catalogue', seoCritical: true },
  { path: '/forged-wheels/collection/', title: 'Forged Wheel Collection', source: 'forged-wheels/collection/index.html', migrationGroup: 'catalogue', seoCritical: true },
  { path: '/cast-wheel-collection/', title: 'Cast Wheel Collection', source: 'cast-wheel-collection/index.html', migrationGroup: 'catalogue', seoCritical: true },
  { path: '/customize/', title: 'Wheel Design Studio', source: 'customize/index.html', migrationGroup: 'engineering', seoCritical: true },
  { path: '/fitment-guide/', title: 'Wheel Fitment Guide', source: 'fitment-guide/index.html', migrationGroup: 'engineering', seoCritical: true },
  { path: '/vehicle-fitment-finder/', title: 'Vehicle Fitment Finder', source: 'vehicle-fitment-finder/index.html', migrationGroup: 'engineering', seoCritical: true },
  { path: '/wheel-offset-calculator/', title: 'Wheel Offset Calculator', source: 'wheel-offset-calculator/index.html', migrationGroup: 'engineering', seoCritical: true },
  { path: '/wheel-tire-fitment-calculator/', title: 'Wheel & Tire Fitment Calculator', source: 'wheel-tire-fitment-calculator/index.html', migrationGroup: 'engineering', seoCritical: true },
  { path: '/my-garage/', title: 'My Garage', source: 'my-garage/index.html', migrationGroup: 'account', seoCritical: false },
  { path: '/wheel-trends/', title: 'Wheel Trends', source: 'wheel-trends/index.html', migrationGroup: 'editorial', seoCritical: true },
  { path: '/privacy-policy/', title: 'Privacy Policy', source: 'privacy-policy/index.html', migrationGroup: 'legal', seoCritical: true },
  { path: '/terms-of-use/', title: 'Terms of Use', source: 'terms-of-use/index.html', migrationGroup: 'legal', seoCritical: true },
] as const;
