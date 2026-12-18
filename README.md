# Inventory Manager

A full-stack inventory management application for small businesses. It provides product management, stock adjustments, inventory KPIs, and an auditable stock movement ledger.

> **Portfolio project notice:** This project is intended as a local demonstration and portfolio example. It does not currently implement authentication or authorization, so anyone who can reach the API may read or modify inventory data. Use only sample data and do not expose real database credentials or production systems. Authentication and authorization should be added before deploying it for production use.

## Features

- Create, edit, search, and archive products
- Filter inventory by stock status and search by SKU or name
- Record restocks, sales, and adjustments
- Prevent stock movements that would produce negative inventory
- Track inventory value, low-stock items, out-of-stock items, and recent movements
- View a chronological stock movement audit ledger
- Responsive light and dark interface

## Tech Stack

### Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- shadcn/ui
- TanStack Table

### Backend

- ASP.NET Core / C#
- Entity Framework Core
- PostgreSQL with Npgsql
- OpenAPI

## Project Structure

```text
InventoryManager/
├── backend/
│   └── InventoryManager.Api/
│       ├── Controller/
│       ├── Data/
│       ├── Domain/
│       ├── DTOs/
│       ├── Middleware/
│       ├── Services/
│       ├── Inventory.http
│       └── Program.cs
├── frontend/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── services/
│   └── types/
└── InventoryManager.slnx
```

## Prerequisites

- .NET SDK 11
- Node.js 20.9 or newer
- npm
- PostgreSQL

## Getting Started

### 1. Configure PostgreSQL

Create a PostgreSQL database named `inventory_manager`. The application expects the database connection in `backend/InventoryManager.Api/appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5050;Database=inventory_manager"
  }
}
```

Update the host, port, username, and password to match your PostgreSQL instance. Do not commit real database credentials; prefer environment variables or .NET user secrets for local development.

Configure the credential securely with .NET user secrets from the repository root:

```powershell
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5050;Database=inventory_manager;Username=postgres;Password=<your-password>" --project backend/InventoryManager.Api/InventoryManager.Api.csproj
```

### 2. Start the backend

From the repository root:

```powershell
dotnet restore InventoryManager.slnx
dotnet run --project backend/InventoryManager.Api/InventoryManager.Api.csproj
```

The API runs at:

- HTTP: `http://localhost:5113`
- OpenAPI: `http://localhost:5113/openapi/v1.json` in Development

Migrations are applied and sample products are seeded automatically at startup.

### 3. Start the frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

The frontend uses `NEXT_PUBLIC_API_URL` from `frontend/.env.local`. The default is:

```text
NEXT_PUBLIC_API_URL=http://localhost:5113/api
```

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/dashboard/summary` | Inventory KPIs and recent movements |
| `GET` | `/api/products` | List, search, and filter products |
| `GET` | `/api/products/{id}` | Get one product |
| `POST` | `/api/products` | Create a product |
| `PUT` | `/api/products/{id}` | Update a product |
| `DELETE` | `/api/products/{id}` | Archive a product |
| `POST` | `/api/products/{productId}/movements` | Record a stock movement |
| `GET` | `/api/movements` | List stock movements |
| `GET` | `/api/movements/{id}` | Get one stock movement |

`backend/InventoryManager.Api/Inventory.http` contains ready-to-use request examples for the API.

## Stock Movement Rules

- `Restock` movements must use a positive quantity.
- `Sale` movements must use a negative quantity.
- `Adjustment` movements may use a positive or negative quantity.
- A zero quantity is rejected.
- A movement that would make inventory negative is rejected.
- Archived products are excluded from normal product queries.

## Frontend Scripts

Run these commands from `frontend/`:

```powershell
npm run dev       # Start the development server
npm run build     # Build the production application
npm run start     # Start the production build
npm run lint      # Run ESLint
npm run typecheck # Run TypeScript type checking
npm run format    # Format TypeScript and TSX files
```

## Database Migrations

The API applies pending migrations automatically on startup. To manage migrations manually:

```powershell
dotnet ef migrations add MIGRATION_NAME --project backend/InventoryManager.Api/InventoryManager.Api.csproj
dotnet ef database update --project backend/InventoryManager.Api/InventoryManager.Api.csproj
```

Install the EF Core CLI tool if needed:

```powershell
dotnet tool install --global dotnet-ef
```

## License

This project is not open source. All rights are reserved.

You may not copy, modify, distribute, sublicense, or use this software commercially without explicit permission from the repository owner.

<div data-importer="profile-views" align="left">
  <img data-importer="profile-views" src="https://visitor-badge.laobi.icu/badge?page_id=cunisoun.InventoryManager&right_color=seagreen&query_only=true" />
</div>
