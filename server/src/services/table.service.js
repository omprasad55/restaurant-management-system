import { Table } from '../models/Table.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { createOpaqueToken, hashToken } from '../utils/generateToken.js';

export function buildQrUrl(rawToken) {
  const base = env.clientUrl.replace(/\/+$/, '');
  return `${base}/menu/${rawToken}`;
}

/**
 * Resolves a public QR token to an active Table document.
 * Throws 404 if unknown, 410 if deactivated.
 */
export async function resolveActiveTableByToken(rawToken) {
  if (!rawToken || typeof rawToken !== 'string' || rawToken.length < 16 || rawToken.length > 128) {
    throw new ApiError(404, 'This table link is unavailable.');
  }

  const tokenHash = hashToken(rawToken);
  const table = await Table.findOne({ qrTokenHash: tokenHash }).select('label tableNumber isActive');

  if (!table) {
    throw new ApiError(404, 'This table link is unavailable.');
  }

  if (!table.isActive) {
    throw new ApiError(410, 'This table QR code has been deactivated. Please ask staff for assistance.');
  }

  return table;
}

export async function createTableWithQr({ label, tableNumber }) {
  const { token, hash } = createOpaqueToken(24);
  const table = await Table.create({
    label,
    tableNumber,
    qrTokenHash: hash,
    isActive: true,
  });

  return {
    table: table.toJSON(),
    qrToken: token,
    qrUrl: buildQrUrl(token),
  };
}

export async function regenerateTableQr(tableId) {
  const table = await Table.findById(tableId);
  if (!table) {
    throw new ApiError(404, 'Table not found.');
  }

  const { token, hash } = createOpaqueToken(24);
  table.qrTokenHash = hash;
  await table.save();

  return {
    table: table.toJSON(),
    qrToken: token,
    qrUrl: buildQrUrl(token),
  };
}
