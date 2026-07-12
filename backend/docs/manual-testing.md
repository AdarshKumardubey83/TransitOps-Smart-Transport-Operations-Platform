# Manual Testing Guide

## 1. Environment setup

1. Create MySQL credentials in `backend/.env`.
2. Ensure the configured MySQL user can create databases.
3. Start the API with `npm run dev`.
4. Confirm `GET /health` returns `200`.

## 2. Seeded admin login

Default seeded account:

- Email: `admin@transitops.local`
- Password: `Admin@123`

Use `POST /api/v1/auth/login` and store the bearer token in Postman as `{{token}}`.

## 3. Recommended verification order

1. Login with seeded admin.
2. Create one user using `POST /auth/register`.
3. Create one vehicle.
4. Create one driver.
5. Create one trip.
6. Dispatch the trip and verify:
   - trip status becomes `dispatched`
   - vehicle status becomes `on_trip`
   - driver status becomes `on_trip`
7. Complete the trip and verify:
   - trip status becomes `completed`
   - vehicle status becomes `available`
   - driver status becomes `available`
8. Open one maintenance record and verify vehicle status becomes `in_shop`.
9. Close the maintenance record and verify vehicle status becomes `available`.
10. Create one fuel log and one expense.
11. Check all list endpoints with:
   - `?page=1&limit=10`
   - `?search=...`
   - `?sortBy=created_at&sortOrder=DESC`
12. Check dashboard and analytics endpoints.
13. Check `GET /search/global?term=...`.
14. Check `GET /search/filters`.

## 4. Business-rule checks

- Attempt to dispatch a retired vehicle and expect `400`.
- Attempt to dispatch a vehicle already on trip and expect `400`.
- Attempt to dispatch a suspended driver and expect `400`.
- Attempt to dispatch a driver with expired license and expect `400`.
- Attempt to create a trip with cargo weight above vehicle capacity and expect `400`.
- Attempt to open maintenance for a vehicle already on trip and expect `400`.
- Attempt to close maintenance using the generic patch endpoint and expect `400`.

## 5. Common troubleshooting

- If server startup fails, verify MySQL is running and the user can create the `transitops` database.
- If auth fails, confirm `JWT_SECRET` is set and you are sending `Authorization: Bearer {{token}}`.
- If role access fails, verify the logged-in user role matches the route requirements.
