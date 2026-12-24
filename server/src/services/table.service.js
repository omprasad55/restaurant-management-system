import { Table } from '../models/Table.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { hashToken } from '../utils/generateToken.js';

export function formatTableToken(tableNumber) {
  return `Table#${tableNumber}`;
}

export function parseTableToken(token) {
  const match = /^table#([1-9]\d{0,3})$/i.exec(token);
  return match ? Number(match[1]) : null;
}

export function buildQrUrl(rawToken) {
  const base = env.clientUrl.replace(/\/+$/, '');
  return `${base}/menu/${encodeURIComponent(rawToken)}`;
}

/**
 * Resolves a public QR token to an active Table document.
 * Throws 404 if unknown, 410 if deactivated.
 */
export async function resolveActiveTableByToken(rawToken) {
  if (!rawToken || typeof rawToken !== 'string' || rawToken.length > 128) {
    throw new ApiError(404, 'This table link is unavailable.');
  }

  const tableNumber = parseTableToken(rawToken);
  let table;
  if (tableNumber !== null) {
    table = await Table.findOne({ tableNumber }).select('label tableNumber isActive');
  } else if (rawToken.length >= 16) {
    const tokenHash = hashToken(rawToken);
    table = await Table.findOne({ qrTokenHash: tokenHash }).select('label tableNumber isActive');
  }

  if (!table) {
    throw new ApiError(404, 'This table link is unavailable.');
  }

  if (!table.isActive) {
    throw new ApiError(410, 'This table QR code has been deactivated. Please ask staff for assistance.');
  }

  return table;
}

export async function createTableWithQr({ label, tableNumber }) {
  const token = formatTableToken(tableNumber);
  const table = await Table.create({
    label,
    tableNumber,
    qrTokenHash: hashToken(token),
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

  const token = formatTableToken(table.tableNumber);
  table.qrTokenHash = hashToken(token);
  await table.save();

  return {
    table: table.toJSON(),
    qrToken: token,
    qrUrl: buildQrUrl(token),
  };
}
