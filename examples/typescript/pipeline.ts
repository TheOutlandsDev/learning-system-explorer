/** This is a pure data/rule example, not a connected application. */
export type Order = { quantity: number; unitPriceCents: number };
export function totalCents(order: Order): number {
  if (!Number.isInteger(order.quantity) || order.quantity < 1 || order.quantity > 10000) throw new RangeError('Quantity must be an integer in 1..10000');
  if (!Number.isInteger(order.unitPriceCents) || order.unitPriceCents < 0 || order.unitPriceCents > 1000000) throw new RangeError('Unit price must be an integer in 0..1000000 cents');
  return order.quantity * order.unitPriceCents;
}
export const pipelineRoles = Object.freeze([
  { component: 'React', role: 'UI library: show a summary' },
  { component: 'TypeScript', role: 'Language: check shapes, then compile to JavaScript' },
  { component: 'Java', role: 'Language: calculate and validate business rules' },
  { component: 'Spring', role: 'Java framework: create and connect service objects' },
  { component: 'Go', role: 'Language: build a small CLI or worker' },
  { component: 'SQL', role: 'Query language: describe stored data and ask questions' }
]);
