export const planRadiusKm = {
  basic: 10,
  go: 20,
  pro: 100,
  max: 50000,
};

export function maxRadiusForPlan(plan) {
  return planRadiusKm[plan] || 10;
}
