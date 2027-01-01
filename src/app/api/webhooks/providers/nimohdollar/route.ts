import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { changeOrderStatus } from "@/lib/orders";
import { recordOrderApiLog } from "@/lib/order-api-logs";
import { getProviderRoutingConfig, normalizePhoneLast9 } from "@/lib/provider-apis/router";
import { NimohDollarClient, mapNimohDollarStatus } from "@/lib/provider-apis/nimohdollar";
import { parseOrderCode } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  try {
    const rawBody = await request.text();
    let payload: any;
    try {
      payload = rawBody ? JSON.parse(rawBody) : {};
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    const config = await getProviderRoutingConfig();
    const signatureHeader =
      request.headers.get("x-signature") ||
      request.headers.get("x-nimohdollar-signature") ||
      request.headers.get("signature") ||
      "";
    const timestampHeader =
      request.headers.get("x-timestamp") ||
      request.headers.get("x-nimohdollar-timestamp") ||
      "";

    const secret = (
      config.nimohdollar.webhookSecret ||
      process.env.NIMOHDOLLAR_WEBHOOK_SECRET ||
      ""
    ).trim();

    if (secret && signatureHeader) {
      const client = new NimohDollarClient(config.nimohdollar);
      const isValid = client.verifyWebhookSignature(rawBody, signatureHeader, timestampHeader, secret);
      if (!isValid) {
        return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
      }
    }

    const event = (payload?.event || request.headers.get("x-event") || "").toLowerCase();
    const data = payload?.data || payload;

    const orderId = data?.orderId || payload?.orderId;
    const reference = data?.reference || payload?.reference || data?.externalReference;
    const batchCode = data?.batchCode || payload?.batchCode;
    const phoneNumber = data?.phoneNumber || data?.recipient || data?.number;
    const rawStatus = data?.status || event;
    const failureReason = data?.failureReason || data?.error?.message || data?.error;

    let orders: any[] = [];
    const searchKeys = [orderId, reference, batchCode].filter(Boolean).map(String);

    if (searchKeys.length > 0) {
      orders = await prisma.order.findMany({
        where: {
          OR: [
            ...searchKeys.map((k) => ({ providerReference: `NIMOHDOLLAR:${k}` })),
            ...searchKeys.map((k) => ({ providerReference: { startsWith: `NIMOHDOLLAR:${k}` } })),
            ...searchKeys.map((k) => ({ providerReference: { contains: k } })),
            ...searchKeys.map((k) => ({ externalReference: k })),
            ...searchKeys
              .map((k) => parseOrderCode(k))
              .filter((id): id is number => typeof id === "number" && id > 0)
              .map((id) => ({ id })),
          ],
        },
      });
    }

    if (orders.length === 0 && phoneNumber) {
      const last9 = normalizePhoneLast9(String(phoneNumber));
      if (last9) {
        orders = await prisma.order.findMany({
          where: {
            phoneNumber: { contains: last9 },
            status: { in: ["PENDING", "PROCESSING"] },
            providerReference: { startsWith: "NIMOHDOLLAR" },
          },
          orderBy: { createdAt: "desc" },
          take: 5,
        });
      }
    }

    const targetStatus = mapNimohDollarStatus(rawStatus);

    const STATUS_RANK: Record<string, number> = {
      PENDING: 1,
      PROCESSING: 2,
      SUCCESS: 3,
      FAILED: 3,
      CANCELLED: 3,
      REFUNDED: 3,
    };

    let updatedCount = 0;
    for (const ord of orders) {
      // Never allow an out-of-order order.created / PENDING webhook to downgrade an
      // order that has already progressed to PROCESSING or a terminal status.
      const isOutOfOrderDowngrade =
        targetStatus === "PENDING" && (STATUS_RANK[ord.status] ?? 0) > STATUS_RANK.PENDING;

      if (
        !isOutOfOrderDowngrade &&
        ord.status !== targetStatus &&
        ["PENDING", "PROCESSING", "SUCCESS", "FAILED", "CANCELLED", "REFUNDED"].includes(targetStatus)
      ) {
        const reason =
          targetStatus === "FAILED"
            ? failureReason || `NimohDollar marked order as failed (${rawStatus})`
            : `NimohDollar webhook: ${event || rawStatus}`;

        await changeOrderStatus(
          ord.id,
          targetStatus,
          reason,
          { id: "system", label: "NimohDollar Webhook" },
          { force: true, preserveProviderReference: true }
        );
        updatedCount++;
      }

      await recordOrderApiLog({
        orderId: ord.id,
        provider: "NIMOHDOLLAR",
        action: `WEBHOOK_${(event || "EVENT").toUpperCase().replace(/\./g, "_")}`,
        endpoint: "/api/webhooks/providers/nimohdollar",
        method: "POST",
        requestPayload: payload,
        responsePayload: { success: true, targetStatus, event },
        statusCode: 200,
        success: true,
        providerReference: ord.providerReference || (orderId ? `NIMOHDOLLAR:${orderId}` : null),
        durationMs: Date.now() - startTime,
      });
    }

    return NextResponse.json({
      success: true,
      event,
      matchedOrders: orders.length,
      updatedOrders: updatedCount,
      targetStatus,
    });
  } catch (err: any) {
    console.error("[NimohDollarWebhook] Error handling webhook:", err);
    return NextResponse.json(
      { error: err?.message || "Webhook processing error" },
      { status: 500 }
    );
  }
}
