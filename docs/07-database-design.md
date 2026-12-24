# 07 — Database Design

MongoDB database name suggestion: `tablebite`.

## 7.1 Collections overview
```text
User
  └── created/managed by admin

Table
  └── referenced by Order

Category
  └── referenced by MenuItem

MenuItem
  └── referenced by Order item snapshot

Order
  ├── references Table
  └── embeds ordered item snapshots
```

## 7.2 User collection
Fields:
| Field | Type | Rules |
|---|---|---|
| `name` | String | Required, trimmed |
| `email` | String | Required, normalized, unique |
| `passwordHash` | String | Required, never return in API |
| `role` | String | `ADMIN` or `STAFF` |
| `isActive` | Boolean | Default true |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

Do not store a plain password. Do not expose `passwordHash` in JSON.

## 7.3 Table collection
| Field | Type | Rules |
|---|---|---|
| `label` | String | e.g. Table 01 |
| `tableNumber` | Number/String | Unique within restaurant |
| `qrTokenHash` | String | SHA-256 hash of the readable `Table#<number>` token; unique |
| `isActive` | Boolean | Default true |
| timestamps | Date | Mongoose timestamps |

The QR URL and manual-entry flow use the readable `Table#<number>` token. The database stores its hash, not the raw value. The service also continues resolving previously issued opaque QR tokens for existing tables until their number changes or a refreshed QR is issued.

## 7.4 Category collection
| Field | Type | Rules |
|---|---|---|
| `name` | String | Required |
| `description` | String | Optional |
| `sortOrder` | Number | Default 0 |
| `isActive` | Boolean | Default true |
| timestamps | Date | Mongoose timestamps |

Add a unique normalized name index if category names must be unique.

## 7.5 MenuItem collection
| Field | Type | Rules |
|---|---|---|
| `name` | String | Required |
| `description` | String | Optional, length-limited |
| `price` | Number | Required, finite and > 0 |
| `imageUrl` | String | Optional, validated URL |
| `category` | ObjectId | Ref Category |
| `isAvailable` | Boolean | Default true |
| `isActive` | Boolean | Default true (archiving) |
| `prepTimeMinutes` | Number | Optional |
| timestamps | Date | Mongoose timestamps |

P1 option model (only if required):
```json
{
  "optionGroups": [
    {
      "name": "Size",
      "required": true,
      "choices": [
        { "name": "Regular", "priceDelta": 0 },
        { "name": "Large", "priceDelta": 40 }
      ]
    }
  ]
}
```
The server must validate selected option IDs/names against the stored item options and calculate price deltas itself.

## 7.6 Order collection
Suggested fields:
| Field | Type | Rules |
|---|---|---|
| `orderNumber` | String | Unique, human-friendly |
| `trackingTokenHash` | String | Unique hash; do not expose hash |
| `table` | ObjectId | Ref Table |
| `tableLabelSnapshot` | String | Table label at order time |
| `customer.name` | String | Required |
| `customer.note` | String | Optional, length-limited |
| `items[]` | Array | Embedded immutable snapshots |
| `subtotal` | Number | Server calculated |
| `tax` | Number | 0 or configured server-side value for MVP |
| `total` | Number | Server calculated |
| `paymentMethod` | String | `PAY_AT_COUNTER` |
| `paymentStatus` | String | `UNPAID`, `PAID` |
| `status` | String | Enum described below |
| timestamps | Date | Mongoose timestamps |

Order item snapshot:
```json
{
  "menuItem": "ObjectId",
  "name": "Paneer Wrap",
  "unitPrice": 120,
  "quantity": 2,
  "selectedOptions": [],
  "lineTotal": 240
}
```
Store money consistently. For a small project, use integer minor units (paise) internally to avoid floating-point rounding. If using rupees as decimal numbers, round consistently to two decimal places and document the choice.

## 7.7 Indexes
Recommended:
- User: unique index on normalized email.
- Table: unique index on QR token hash; unique table number.
- Category: name index.
- MenuItem: `{ category: 1, isActive: 1, isAvailable: 1 }`.
- Order: `{ createdAt: -1 }`, `{ status: 1, createdAt: -1 }`, `{ table: 1, createdAt: -1 }`.
- Order: unique index on `orderNumber` and tracking token hash.

## 7.8 Referential integrity rules
MongoDB does not automatically enforce foreign-key constraints like a relational database. Service logic must:
- Check category exists before creating/updating a menu item.
- Prevent category deletion while active menu items reference it, or reassign/archive them.
- Keep table records even if historical orders reference them.
- Keep menu item snapshots inside orders so menu edits do not rewrite history.
- Avoid hard-deleting orders; use status/cancellation and retention policy.

## 7.9 Example seed data
Categories: Starters, Main Course, Snacks, Beverages, Desserts.
Menu items: Veg Burger, Paneer Wrap, Masala Fries, Cold Coffee, Brownie.
Tables: Table 01, Table 02, Table 03.
Seed credentials must be supplied through environment variables or interactive setup; never publish a default production password.
