import { NextRequest, NextResponse } from "next/server";
import { GatewayResponse, PaymentPayload } from "@/types";

const FAILURE_REASONS = [
  "Insufficient funds",
  "Card declined by issuer",
  "Transaction limit exceeded",
  "Suspected fraud activity",
  "Invalid card details",
  "Card reported lost or stolen",
];

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body: PaymentPayload = await req.json();

    if (!body.transactionId || !body.amount || !body.currency) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const roll = Math.random();

    if (roll < 0.60) {
      await sleep(1800 + Math.random() * 400);

      const response: GatewayResponse = {
        status: "success",
        transactionId: body.transactionId,
      };
      return NextResponse.json(response);
    } else if (roll < 0.85) {
      await sleep(1400 + Math.random() * 600);

      const reason =
        FAILURE_REASONS[Math.floor(Math.random() * FAILURE_REASONS.length)];
      const response: GatewayResponse = {
        status: "failed",
        transactionId: body.transactionId,
        reason,
      };
      return NextResponse.json(response);
    } else {
      await sleep(9000);

      const response: GatewayResponse = {
        status: "success",
        transactionId: body.transactionId,
      };
      return NextResponse.json(response);
    }
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
