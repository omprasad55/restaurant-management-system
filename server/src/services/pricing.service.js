import { ApiError } from '../utils/ApiError.js';

/** Convert rupee/major decimal amount to integer paise/minor units to eliminate float drift. */
export function toMinorUnits(amount) {
  return Math.round(Number(amount) * 100);
}

/** Convert integer paise/minor units back to a 2-decimal rupee/major number. */
export function fromMinorUnits(minor) {
  return Math.round(minor) / 100;
}

/**
 * Validates selected options against the server-stored optionGroups of a MenuItem.
 * Never trusts client-supplied priceDelta values.
 */
export function resolveItemOptions(menuItem, selectedOptions = []) {
  const optionGroups = Array.isArray(menuItem.optionGroups) ? menuItem.optionGroups : [];
  const provided = Array.isArray(selectedOptions) ? selectedOptions : [];

  const groupMap = new Map(optionGroups.map((g) => [g.name, g]));
  const seenGroups = new Set();
  const resolved = [];
  let deltaMinor = 0;

  for (const sel of provided) {
    const group = groupMap.get(sel.groupName);
    if (!group) {
      throw new ApiError(400, `Invalid option group "${sel.groupName}" for ${menuItem.name}.`, [
        { field: 'items', message: `Option group "${sel.groupName}" does not exist on ${menuItem.name}.` },
      ]);
    }
    if (seenGroups.has(group.name)) {
      throw new ApiError(400, `Duplicate selection for option group "${group.name}".`, [
        { field: 'items', message: `Select only one choice for "${group.name}" on ${menuItem.name}.` },
      ]);
    }
    const choice = group.choices.find((c) => c.name === sel.choiceName);
    if (!choice) {
      throw new ApiError(400, `Invalid choice "${sel.choiceName}" for ${group.name}.`, [
        { field: 'items', message: `Choice "${sel.choiceName}" is not valid for "${group.name}" on ${menuItem.name}.` },
      ]);
    }
    seenGroups.add(group.name);
    const choiceDeltaMinor = toMinorUnits(choice.priceDelta);
    deltaMinor += choiceDeltaMinor;
    resolved.push({
      groupName: group.name,
      choiceName: choice.name,
      priceDelta: fromMinorUnits(choiceDeltaMinor),
    });
  }

  for (const group of optionGroups) {
    if (group.required && !seenGroups.has(group.name)) {
      throw new ApiError(400, `Please select "${group.name}" for ${menuItem.name}.`, [
        { field: 'items', message: `Required option "${group.name}" missing for ${menuItem.name}.` },
      ]);
    }
  }

  return { resolvedOptions: resolved, optionsDeltaMinor: deltaMinor };
}

/**
 * Pure server-side order pricing calculation.
 * Accepts requested lines and a map of menuItemId -> MenuItem document.
 * Returns immutable snapshots and authoritative totals in major units.
 */
export function calculateOrderPricing(requestedItems, menuItemMap, { taxRate = 0 } = {}) {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    throw new ApiError(400, 'Order must contain at least one item.', [
      { field: 'items', message: 'Cart cannot be empty.' },
    ]);
  }

  const unavailableErrors = [];
  const snapshots = [];
  let subtotalMinor = 0;

  for (const reqLine of requestedItems) {
    const itemId = String(reqLine.menuItemId);
    const menuItem = menuItemMap.get(itemId);

    if (!menuItem || !menuItem.isActive) {
      unavailableErrors.push({
        field: 'items',
        message: 'One of the selected menu items no longer exists or is inactive.',
      });
      continue;
    }

    if (!menuItem.isAvailable) {
      unavailableErrors.push({
        field: 'items',
        message: `${menuItem.name} is currently unavailable.`,
      });
      continue;
    }

    const quantity = reqLine.quantity;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      throw new ApiError(400, `Invalid quantity for ${menuItem.name}.`, [
        { field: 'items', message: `Quantity for ${menuItem.name} must be an integer between 1 and 20.` },
      ]);
    }

    const { resolvedOptions, optionsDeltaMinor } = resolveItemOptions(menuItem, reqLine.selectedOptions);
    const basePriceMinor = toMinorUnits(menuItem.price);
    const unitPriceMinor = basePriceMinor + optionsDeltaMinor;
    const lineTotalMinor = unitPriceMinor * quantity;

    subtotalMinor += lineTotalMinor;

    snapshots.push({
      menuItem: menuItem._id,
      name: menuItem.name,
      unitPrice: fromMinorUnits(unitPriceMinor),
      quantity,
      selectedOptions: resolvedOptions,
      lineTotal: fromMinorUnits(lineTotalMinor),
    });
  }

  if (unavailableErrors.length > 0) {
    throw new ApiError(409, 'Some menu items are unavailable', unavailableErrors);
  }

  const taxMinor = Math.round(subtotalMinor * taxRate);
  const totalMinor = subtotalMinor + taxMinor;

  return {
    items: snapshots,
    subtotal: fromMinorUnits(subtotalMinor),
    tax: fromMinorUnits(taxMinor),
    total: fromMinorUnits(totalMinor),
  };
}
