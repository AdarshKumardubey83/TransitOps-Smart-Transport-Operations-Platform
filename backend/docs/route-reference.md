# TransitOps API Route Reference

Base URL: `http://localhost:5000/api/v1`

## Authentication

- `POST /auth/login`
- `POST /auth/register`
- `GET /auth/me`
- `PATCH /auth/change-password`

## Users

- `GET /users`
- `GET /users/:id`
- `PATCH /users/:id`

## Vehicles

- `POST /vehicles`
- `GET /vehicles`
- `GET /vehicles/:id`
- `PATCH /vehicles/:id`
- `DELETE /vehicles/:id`

## Drivers

- `POST /drivers`
- `GET /drivers`
- `GET /drivers/:id`
- `PATCH /drivers/:id`
- `DELETE /drivers/:id`

## Trips

- `POST /trips`
- `GET /trips`
- `GET /trips/:id`
- `PATCH /trips/:id`
- `DELETE /trips/:id`
- `POST /trips/:id/dispatch`
- `POST /trips/:id/complete`
- `POST /trips/:id/cancel`

## Maintenance

- `POST /maintenance`
- `GET /maintenance`
- `GET /maintenance/:id`
- `PATCH /maintenance/:id`
- `POST /maintenance/:id/close`

## Fuel Logs

- `POST /fuel-logs`
- `GET /fuel-logs`
- `GET /fuel-logs/:id`
- `PATCH /fuel-logs/:id`
- `DELETE /fuel-logs/:id`

## Expenses

- `POST /expenses`
- `GET /expenses`
- `GET /expenses/:id`
- `PATCH /expenses/:id`
- `DELETE /expenses/:id`

## Dashboard and Analytics

- `GET /dashboard/summary`
- `GET /dashboard/fleet-utilization`
- `GET /dashboard/fuel-efficiency`
- `GET /dashboard/vehicle-roi`

## Search and Filter Utilities

- `GET /search/global?term=...`
- `GET /search/filters`
