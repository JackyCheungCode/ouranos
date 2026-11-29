const STORAGE_KEY = 'ouranos.vehicle-garage.v1';

export function getVehicleGarage() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"vehicles":[],"activeId":null}');
    const vehicles = Array.isArray(value.vehicles) ? value.vehicles : [];
    return { vehicles, activeId: value.activeId || null, activeVehicle: vehicles.find((item) => item.id === value.activeId) || null };
  } catch {
    return { vehicles: [], activeId: null, activeVehicle: null };
  }
}

export function getActiveVehicle() {
  return getVehicleGarage().activeVehicle;
}

export function subscribeToVehicleChanges(callback) {
  const handler = () => callback(getVehicleGarage());
  window.addEventListener('ouranos:vehicle-change', handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener('ouranos:vehicle-change', handler);
    window.removeEventListener('storage', handler);
  };
}

export function productMatchesVehicle(product, vehicle) {
  if (!vehicle) return true;
  const factory = Array.isArray(vehicle.factorySpecs) ? vehicle.factorySpecs : [];
  if (!factory.length) return true;
  const productDiameter = Number(product.diameter || '');
  const preview = Array.isArray(product.preview) ? product.preview : [];
  const pcdEntry = preview.find(([key]) => /bolt pattern|pcd/i.test(String(key)));
  const productPcd = String(pcdEntry?.[1] || product.pcd || '').replace(/\\s/g, '').toLowerCase();
  const productPcdNormalized = productPcd.replace(/[x×]/g, 'x');
  return factory.some((spec) => {
    const diameterMatches = !productDiameter || !spec.diameter || productDiameter === Number(spec.diameter);
    const specPcd = String(spec.pcd || '').replace(/\\s/g, '').toLowerCase().replace(/[x×]/g, 'x');
    const pcdMatches = !productPcdNormalized || !specPcd || productPcdNormalized === specPcd;
    return diameterMatches && pcdMatches;
  });
}
