import { ApiError } from '../utils/ApiError.js';

export const ALLOWED_TRANSITIONS = Object.freeze({
  PENDING: ['ACCEPTED', 'CANCELLED'],
  ACCEPTED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY'],
  READY: ['SERVED'],
  SERVED: [],
  CANCELLED: [],
});

export function getAllowedNextStatuses(currentStatus) {
  return ALLOWED_TRANSITIONS[currentStatus] || [];
}

export function isTerminalStatus(status) {
  return status === 'SERVED' || status === 'CANCELLED';
}

export function assertValidStatusTransition(currentStatus, nextStatus) {
  const allowed = getAllowedNextStatuses(currentStatus);
  if (currentStatus === nextStatus) {
    throw new ApiError(409, `Order is already ${currentStatus}.`);
  }
  if (!allowed.includes(nextStatus)) {
    throw new ApiError(
      409,
      `Invalid status transition from ${currentStatus} to ${nextStatus}. Allowed: ${
        allowed.length ? allowed.join(', ') : 'none (terminal status)'
      }.`
    );
  }
}
