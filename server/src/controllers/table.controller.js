import { Table } from '../models/Table.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import {
  createTableWithQr,
  formatTableToken,
  regenerateTableQr,
} from '../services/table.service.js';
import { hashToken } from '../utils/generateToken.js';

export const listTables = asyncHandler(async (_req, res) => {
  const tables = await Table.find().sort({ tableNumber: 1 });
  return sendSuccess(res, { message: 'Tables fetched.', data: { tables } });
});

export const createTable = asyncHandler(async (req, res) => {
  const { label, tableNumber } = req.validated.body;
  const result = await createTableWithQr({ label, tableNumber });

  return sendSuccess(res, {
    statusCode: 201,
    message: `Table created. Enter ${result.qrToken} manually or scan its QR code.`,
    data: result,
  });
});

export const updateTable = asyncHandler(async (req, res) => {
  const { tableId } = req.validated.params;
  const updates = req.validated.body;

  const table = await Table.findById(tableId);
  if (!table) {
    throw new ApiError(404, 'Table not found.');
  }

  if (updates.label !== undefined) table.label = updates.label;
  if (updates.tableNumber !== undefined) {
    table.tableNumber = updates.tableNumber;
    table.qrTokenHash = hashToken(formatTableToken(updates.tableNumber));
  }

  await table.save();
  return sendSuccess(res, { message: 'Table updated.', data: { table } });
});

export const setTableActive = asyncHandler(async (req, res) => {
  const { tableId } = req.validated.params;
  const { isActive } = req.validated.body;

  const table = await Table.findByIdAndUpdate(
    tableId,
    { $set: { isActive } },
    { new: true, runValidators: true }
  );
  if (!table) {
    throw new ApiError(404, 'Table not found.');
  }

  return sendSuccess(res, {
    message: `Table ${isActive ? 'activated' : 'deactivated'}.`,
    data: { table },
  });
});

export const regenerateQr = asyncHandler(async (req, res) => {
  const { tableId } = req.validated.params;
  const result = await regenerateTableQr(tableId);

  return sendSuccess(res, {
    message: 'QR code refreshed. The table token remains the same.',
    data: result,
  });
});
