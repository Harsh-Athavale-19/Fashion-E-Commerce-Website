/**
 * A business-rule failure that is safe to show to the customer
 * (out of stock, product removed, invalid size...). Anything that is NOT an
 * OrderError is treated as an unexpected/internal failure.
 */
export class OrderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrderError";
  }
}
