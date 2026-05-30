# Shyam Points Backend

Express API connected to Firebase Admin SDK and your existing Firestore database.

## Quick start

1. Place your Firebase service account JSON here:

```
backend/firebase-admin.json
```

2. Install and run:

```bash
cd backend
npm install
npm run dev
```

3. Test:

- Health: http://localhost:3001/
- Firestore: http://localhost:3001/test-firestore

## API endpoints

### `GET /`

```json
{
  "status": "running",
  "project": "Shyam Points Backend"
}
```

### `GET /test-firestore`

Reads the `users` collection and returns:

```json
{
  "success": true,
  "usersCount": 12
}
```

### `POST /scan`

```json
{
  "userId": "firebase-auth-uid",
  "qrCode": "SP001"
}
```

Success:

```json
{
  "success": true,
  "message": "QR scanned successfully",
  "points": 20,
  "qrCode": "SP001",
  "product": "Premium Faucet",
  "newBalance": 120,
  "totalScans": 5,
  "tier": "Bronze"
}
```

Errors: `qr-invalid`, `qr-used`, `user-not-found`

### `POST /generate-qr`

```json
{
  "product": "Premium Faucet",
  "points": 20,
  "quantity": 100
}
```

Creates `SP001` … `SP100` in the `qrcodes` collection.

## Firestore collections

### `qrcodes`

```json
{
  "code": "SP001",
  "product": "Premium Faucet",
  "points": 20,
  "used": false,
  "usedBy": "",
  "createdAt": "timestamp"
}
```

### `transactions`

```json
{
  "userId": "",
  "qrCode": "",
  "product": "",
  "points": 20,
  "createdAt": "timestamp"
}
```

## Deploy on Render

1. New **Web Service** → connect repo → root directory: `backend`
2. Build: `npm install`
3. Start: `npm start`
4. Add environment variable: `PORT` (Render sets this automatically)
5. Upload `firebase-admin.json` via secret file or paste JSON into `FIREBASE_SERVICE_ACCOUNT` env (optional extension)

**Important:** Never commit `firebase-admin.json` to GitHub.

## Frontend connection

Set in your HTML pages before loading scanner:

```html
<script>window.SP_API_BASE = "https://your-api.onrender.com";</script>
```

The existing `js/api-client.js` calls `POST /scan` on this server.
