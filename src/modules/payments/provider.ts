/**
 * Payment provider adapter (build-prompt §1.6). Business logic depends on this
 * interface; a real provider (Razorpay/Stripe) is swappable by changing one env
 * var, not by editing booking logic. The demo implementation renders a visible
 * "Simulated" badge in the UI and supports the scenarios from PRD §23.3.
 */

export type PaymentScenario = "success" | "failure" | "timeout" | "duplicate";

export interface ChargeRequest {
  amountPaise: number;
  idempotencyKey: string;
  scenario?: PaymentScenario;
}

export interface ChargeResult {
  providerRef: string;
  status: "captured";
}

export class PaymentError extends Error {
  constructor(
    message: string,
    public readonly code: "declined" | "timeout",
  ) {
    super(message);
    this.name = "PaymentError";
  }
}

export interface PaymentProvider {
  readonly id: string;
  readonly simulated: boolean;
  charge(req: ChargeRequest): Promise<ChargeResult>;
}

/**
 * Deterministic demo provider. No real network, no card data. Scenario is
 * chosen by the caller so the demo can drive success / failure / timeout paths.
 */
export class DemoPaymentProvider implements PaymentProvider {
  readonly id = "demo";
  readonly simulated = true;

  async charge(req: ChargeRequest): Promise<ChargeResult> {
    // Small, deterministic-ish delay to feel real without slowing the demo.
    await new Promise((r) => setTimeout(r, 350));

    switch (req.scenario) {
      case "failure":
        throw new PaymentError("Card was declined by the issuer.", "declined");
      case "timeout":
        throw new PaymentError(
          "The payment provider timed out. No charge was made.",
          "timeout",
        );
      default:
        return {
          providerRef: `demo_pi_${req.idempotencyKey.slice(0, 12)}`,
          status: "captured",
        };
    }
  }
}

let provider: PaymentProvider | undefined;

/** Resolve the active provider. Real providers slot in here behind the env. */
export function getPaymentProvider(): PaymentProvider {
  provider ??= new DemoPaymentProvider();
  return provider;
}
