# QR-Based Restaurant Ordering and Management System
**Project documentation pack — MERN stack**

> Status: Implementation specification / MVP baseline  
> Working project name: `TableBite` (replaceable)  
> Target: One restaurant, dine-in QR ordering, one admin/staff dashboard  
> Primary workflow: Scan table QR → browse menu → cart → place order → kitchen/admin processes order.

## Documentation index

| Document | Purpose |
|---|---|
| [01 Project Overview](01-project-overview.md) | Problem, goals, scope, roles, assumptions and acceptance criteria |
| [02 Functional Requirements](02-functional-requirements.md) | Complete customer/admin functionality and business rules |
| [03 User Journeys and Workflows](03-user-flows.md) | End-to-end flows and state transitions |
| [04 Architecture](04-architecture.md) | System architecture, module boundaries and request flow |
| [05 Client Application](05-client-application.md) | React pages, components, state, routing and dependencies |
| [06 Server Application](06-server-application.md) | Express modules, middleware, services and dependencies |
| [07 Database Design](07-database-design.md) | MongoDB collections, fields, relationships and indexes |
| [08 API Specification](08-api-specification.md) | REST endpoints, request/response contracts and errors |
| [09 Installation and Configuration](09-installation-and-configuration.md) | Prerequisites, setup commands, environment variables and run scripts |
| [10 Security and Validation](10-security-and-validation.md) | Authentication, authorization, input validation and safe order processing |
| [11 Testing Plan](11-testing-plan.md) | Manual/API/component tests and acceptance checklist |
| [12 Deployment](12-deployment.md) | Production deployment and operational checklist |
| [13 72-Hour Execution Plan](13-72-hour-plan.md) | Time-boxed implementation order and priorities |
| [14 Code0 Activity Log](14-code0-activity-log.md) | Evidence template for required AI-assisted development activities |
| [15 Viva and Troubleshooting](15-viva-and-troubleshooting.md) | Explanation prompts, common failures and limitations |

## Recommended repository layout

```text
tablebite/
├── client/                 # React customer website + admin dashboard
├── server/                 # Express REST API
├── docs/                   # These documentation files
├── .gitignore
└── README.md                # Repository setup and project summary
```

## Important implementation decisions

1. **Single restaurant:** This is not a marketplace and does not support multiple restaurant tenants.
2. **Dine-in only for MVP:** A customer must enter through a valid table QR code.
3. **Guest customers:** Customers do not need accounts. Admin/staff accounts are authenticated.
4. **Pay at counter:** No card details or payment gateway are collected in the MVP.
5. **Polling/manual refresh:** The client refreshes order status periodically or when the customer opens the tracking view. Socket.IO is an optional later enhancement.
6. **Server calculates prices:** The browser sends item IDs, quantities and selected options, never a trusted total. The server reloads menu prices and calculates the order amount.
7. **Historical snapshots:** Each order stores the food name and unit price as they were when ordered.
8. **Table identity:** QR codes use readable tokens such as `Table#1`, which customers can also enter manually. These tokens identify tables but are not secrets.

## How to use this pack

- Read documents 01–04 before coding.
- Implement the server and database using documents 06–08.
- Build the React app using document 05.
- Follow documents 09–13 during setup, testing and delivery.
- Keep document 14 truthful: record only Code0 prompts, checks and outcomes that actually happened.
- Update this documentation whenever implementation decisions change.

The documentation defines an achievable MVP, not a requirement to implement every optional enhancement. If the deadline becomes tight, follow the priority labels in the feature and execution documents.
