import type { NimohDollarConfig } from "./types";
import {
  TskconnectClient,
  normalizeTskconnectNetwork,
  resolveTskconnectPackageId,
  mapTskconnectStatus,
  type TskconnectSingleOrderParams,
  type TskconnectBatchOrderParams,
  type TskconnectOrderData,
  type TskconnectBatchOrderData,
} from "./tskconnect";

export const DEFAULT_NIMOHDOLLAR_BASE_URL = "https://nimohdollar.net/v1";

export type NimohDollarSingleOrderParams = TskconnectSingleOrderParams;
export type NimohDollarBatchOrderParams = TskconnectBatchOrderParams;
export type NimohDollarOrderData = TskconnectOrderData;
export type NimohDollarBatchOrderData = TskconnectBatchOrderData;

export const normalizeNimohDollarNetwork = normalizeTskconnectNetwork;
export const resolveNimohDollarPackageId = resolveTskconnectPackageId;
export const mapNimohDollarStatus = mapTskconnectStatus;

/**
 * Generates an idempotent order reference string for NimohDollar orders
 */
export function generateNimohDollarReference(orderId: number | string): string {
  return `DP-ND-${orderId}`;
}

/**
 * NimohDollar Developer API v1 Client (https://nimohdollar.net/v1)
 * Implements the same Bearer ck_live_*, Idempotency-Key, /orders, /orders/batch,
 * /numbers/verify, /networks, /packages, /balance, and HMAC-SHA256 webhook contract.
 */
export class NimohDollarClient extends TskconnectClient {
  constructor(config: NimohDollarConfig) {
    super({
      enabled: config.enabled,
      apiKey: config.apiKey,
      baseUrl: (config.baseUrl || DEFAULT_NIMOHDOLLAR_BASE_URL).trim() || DEFAULT_NIMOHDOLLAR_BASE_URL,
      webhookSecret: config.webhookSecret,
      numberVerificationEnabled: config.numberVerificationEnabled,
    });
  }
}
