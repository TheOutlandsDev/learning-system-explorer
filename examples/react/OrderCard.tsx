// Teaching reference only: React + its types are not installed for this project.
// The offline graph uses plain JavaScript; it does not import this file.
import type { Order } from '../typescript/pipeline';
import { totalCents } from '../typescript/pipeline';

export function OrderCard({ order }: { order: Order }) {
  return <section aria-label="Synthetic order summary">
    <h2>Order summary</h2>
    <p>{order.quantity} items · {(totalCents(order) / 100).toFixed(2)} dollars</p>
  </section>;
}
