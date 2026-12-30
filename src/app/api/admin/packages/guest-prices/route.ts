import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { recordAudit } from "@/lib/audit";
import { handleRouteError, apiError } from "@/lib/api-helpers";

const guestPricesPatchSchema = z.object({
  updates: z
    .array(
      z.object({
        id: z.string().min(1),
        retailPriceGHS: z.number().finite().min(0).max(100000).nullable(),
        active: z.boolean().optional(),
      })
    )
    .min(1)
    .max(500),
});

export async function GET() {
  try {
    await requireAdmin();
    const packages = await prisma.dataPackage.findMany({
      orderBy: [{ network: "asc" }, { gbAmount: "asc" }, { sortOrder: "asc" }],
      select: {
        id: true,
        network: true,
        name: true,
        gbAmount: true,
        description: true,
        retailPriceGHS: true,
        active: true,
        sortOrder: true,
        updatedAt: true,
      },
    });
    return NextResponse.json({ packages });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const actor = await requireAdmin();
    const body = await request.json();
    const parsed = guestPricesPatchSchema.parse(body);

    const ids = parsed.updates.map((u) => u.id);
    const existing = await prisma.dataPackage.findMany({
      where: { id: { in: ids } },
      select: { id: true, name: true, network: true, retailPriceGHS: true, active: true },
    });
    const existingMap = new Map(existing.map((p) => [p.id, p]));

    const missing = ids.filter((id) => !existingMap.has(id));
    if (missing.length > 0) {
      return apiError(404, `One or more packages not found: ${missing.slice(0, 3).join(", ")}`);
    }

    const updated = await prisma.$transaction(
      parsed.updates.map((item) =>
        prisma.dataPackage.update({
          where: { id: item.id },
          data: {
            retailPriceGHS:
              item.retailPriceGHS === null ? null : Math.round(item.retailPriceGHS * 100) / 100,
            ...(typeof item.active === "boolean" ? { active: item.active } : {}),
          },
          select: {
            id: true,
            network: true,
            name: true,
            gbAmount: true,
            description: true,
            retailPriceGHS: true,
            active: true,
            sortOrder: true,
            updatedAt: true,
          },
        })
      )
    );

    await recordAudit({
      userId: actor.id,
      actorLabel: actor.email,
      action: "package.guest_prices_bulk_update",
      target: `guest-store:${updated.length}`,
      newValue: JSON.stringify(
        parsed.updates.slice(0, 25).map((u) => ({
          id: u.id,
          prev: existingMap.get(u.id)?.retailPriceGHS ?? null,
          next: u.retailPriceGHS,
          active: u.active,
        }))
      ),
    });

    return NextResponse.json({ ok: true, count: updated.length, packages: updated });
  } catch (err) {
    return handleRouteError(err);
  }
}
