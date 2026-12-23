# Architecture Diagram

```mermaid
flowchart TD
    C[Customer scans table QR] --> FE[React Customer Interface]
    AD[Admin / Staff] --> AE[React Admin Dashboard]
    FE --> API[Express REST API]
    AE --> API
    API --> AUTH[Authentication / Authorization]
    API --> VAL[Validation Middleware]
    API --> SVC[Business Services]
    SVC --> DB[(MongoDB)]
    SVC --> QR[QR Token Service]
    SVC --> PRICE[Server-side Pricing]
    DB --> ORD[Orders and Snapshots]
```
