# El Gaucho Groepsbestellingen - API Documentation

## Authentication & Secrets

### Server-Side Secrets (DO NOT expose in client)
```bash
N8N_API_KEY="X9fK2LmPqR7sT8uVwYz1AbCdEfGhIjKlMnOpQrStUvWxYz"
N8N_WEBHOOK_ORDER_UPDATED_URL="https://elev8-ai.app.n8n.cloud/webhook-test/5e740bed-7810-4a8d-94d3-ab493699cd18"
```

---

## API Endpoints

### 1. Create Group Order (n8n → Base44)

**Endpoint:** `POST /api/group-orders`  
**Function:** `createGroupOrder`  
**Auth:** Required - Header `X-API-KEY: {N8N_API_KEY}`

**Request:**
```json
{
  "party_size": 7,
  "reservation_time": "2026-03-14T19:00:00+01:00",
  "menu_version": "EG-GROUPMENU-V1"
}
```

**Response (Success - 200):**
```json
{
  "group_token": "EG-7K2P9Q4M1A",
  "group_order_url": "https://group.elgaucho.nl/g/EG-7K2P9Q4M1A",
  "lock_time": "2026-03-13T19:00:00+01:00",
  "status": "OPEN",
  "party_size": 7
}
```

**Response (Error - 401):**
```json
{
  "error": "Unauthorized: Invalid or missing API key"
}
```

**Response (Error - 400):**
```json
{
  "error": "party_size must be at least 7"
}
```

**Example cURL:**
```bash
curl -X POST https://your-app.base44.app/api/group-orders \
  -H "X-API-KEY: X9fK2LmPqR7sT8uVwYz1AbCdEfGhIjKlMnOpQrStUvWxYz" \
  -H "Content-Type: application/json" \
  -d '{
    "party_size": 8,
    "reservation_time": "2026-03-14T19:00:00+01:00",
    "menu_version": "EG-GROUPMENU-V1"
  }'
```

---

### 2. Get Group Order (Public)

**Endpoint:** `GET /api/group-orders/{token}`  
**Function:** `getGroupOrder`  
**Auth:** None (public - shared link access)

**Response (Success - 200):**
```json
{
  "status": "OPEN",
  "group": {
    "id": "uuid-here",
    "group_token": "EG-7K2P9Q4M1A",
    "status": "OPEN",
    "party_size": 7,
    "reservation_time": "2026-03-14T19:00:00+01:00",
    "lock_time": "2026-03-13T19:00:00+01:00",
    "restaurant_name": "El Gaucho",
    "menu_version": "EG-GROUPMENU-V1"
  },
  "counts": {
    "filled": 3,
    "missing": 4,
    "percentage": 43
  },
  "people": [
    {
      "id": "person-uuid",
      "group_order_id": "group-uuid",
      "person_index": 1,
      "name": "Jan Jansen",
      "email": "jan@example.com",
      "starter": "carpaccio",
      "main": "ribeye_300",
      "doneness": "medium_rare",
      "sides": ["fries", "vegetables"],
      "sauce": "pepper",
      "dessert": "tiramisu",
      "diet_flags": ["gluten_free"],
      "allergies_text": "Noten",
      "notes": null
    },
    {
      "id": "person-uuid-2",
      "person_index": 2,
      "name": null,
      "email": null,
      "starter": null,
      "main": null,
      "doneness": null,
      "sides": [],
      "sauce": null,
      "dessert": null,
      "diet_flags": [],
      "allergies_text": null,
      "notes": null
    }
  ],
  "menu": {
    "sections": [
      {
        "key": "starter",
        "label": "Voorgerecht",
        "required": false,
        "options": [...]
      },
      {
        "key": "main",
        "label": "Hoofdgerecht",
        "required": true,
        "options": [...]
      }
    ]
  }
}
```

**Response (Error - 404):**
```json
{
  "error": "Groepsbestelling niet gevonden"
}
```

**Behavior:**
- Automatically locks if `now >= lock_time`
- Creates audit log entry when locking
- Returns full group context, people, and menu config

---

### 3. Update Person (Public)

**Endpoint:** `PUT /api/group-orders/{token}/people/{person_index}`  
**Function:** `updatePerson`  
**Auth:** None (public - shared link access)

**Request:**
```json
{
  "name": "Jan Jansen",
  "email": "jan@example.com",
  "starter": "carpaccio",
  "main": "ribeye_300",
  "doneness": "medium_rare",
  "sides": ["fries", "vegetables"],
  "sauce": "pepper",
  "dessert": "tiramisu",
  "diet_flags": ["gluten_free"],
  "allergies_text": "Noten",
  "notes": "Geen peper op biefstuk"
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "person": {
    "id": "person-uuid",
    "group_order_id": "group-uuid",
    "person_index": 2,
    "name": "Jan Jansen",
    "email": "jan@example.com",
    "main": "ribeye_300",
    "doneness": "medium_rare",
    "starter": "carpaccio",
    "sides": ["fries", "vegetables"],
    "sauce": "pepper",
    "dessert": "tiramisu",
    "diet_flags": ["gluten_free"],
    "allergies_text": "Noten",
    "notes": "Geen peper op biefstuk",
    "updated_at": "2026-03-10T14:32:11+01:00"
  },
  "progress": {
    "filled": 4,
    "missing": 3,
    "percentage": 57
  }
}
```

**Response (Error - 423 Locked):**
```json
{
  "error": "Deze groep is vergrendeld. Wijzigingen alleen via het restaurant."
}
```

**Response (Error - 400 Validation):**
```json
{
  "error": "Vul je naam in."
}
```

**Validation Rules:**
- `name` is required (non-empty string)
- `main` is required
- `doneness` is required IF main is a steak (ribeye_300, ribeye_400, tenderloin_200, entrecote_300)
- `sides` max 2 items
- Rejects save if group is locked or deadline passed

**Side Effects:**
1. Updates `group_order_people` record
2. Creates `audit_log` entry with before/after
3. **Sends webhook to n8n** (server-side)

---

## Webhook: Base44 → n8n

**Triggered:** Every successful person update  
**URL:** `N8N_WEBHOOK_ORDER_UPDATED_URL` (from secrets)  
**Method:** POST  
**Content-Type:** application/json

**Payload:**
```json
{
  "group_token": "EG-7K2P9Q4M1A",
  "status": "OPEN",
  "party_size": 7,
  "reservation_time": "2026-03-14T19:00:00+01:00",
  "lock_time": "2026-03-13T19:00:00+01:00",
  "progress": {
    "filled": 4,
    "missing": 3,
    "percentage": 57
  },
  "person_index": 2,
  "person": {
    "name": "Jan Jansen",
    "email": "jan@example.com",
    "main": "ribeye_300",
    "doneness": "medium_rare",
    "starter": "carpaccio",
    "sides": ["fries", "vegetables"],
    "sauce": "pepper",
    "dessert": "tiramisu",
    "diet_flags": ["gluten_free"],
    "allergies_text": "Noten",
    "notes": "Geen peper op biefstuk"
  },
  "updated_at": "2026-03-10T14:32:11+01:00"
}
```

**Important:**
- Base44 sends webhook on EVERY save
- n8n handles WhatsApp anti-spam logic
- If webhook fails, save still succeeds (failure logged in audit_log)

---

## Lock Enforcement

**Lock Time:** `reservation_time - 24 hours`

**Behavior:**
- On every `GET /api/group-orders/{token}`: check if now >= lock_time
- If yes and status != LOCKED: update status to LOCKED, create audit log
- On `PUT /api/group-orders/{token}/people/{index}`: reject if locked with 423 status
- Frontend auto-refreshes every 30 seconds to check lock status

**Lock Response:**
```json
{
  "error": "Deze groep is vergrendeld. Wijzigingen alleen via het restaurant."
}
```

---

## Menu Configuration

Menu is defined server-side in `getGroupOrder` function.

**Menu Version:** `EG-GROUPMENU-V1`

**Sections:**
1. **starter** (optional)
2. **main** (required)
3. **doneness** (conditional: only for steak mains)
4. **sides** (multi-select, max 2, optional)
5. **sauce** (optional)
6. **dessert** (optional)

**Steak Items (require doneness):**
- ribeye_300
- ribeye_400
- tenderloin_200
- entrecote_300

---

## Testing Flow

### 1. n8n Creates Group Order
```bash
curl -X POST https://your-app.base44.app/api/group-orders \
  -H "X-API-KEY: X9fK2LmPqR7sT8uVwYz1AbCdEfGhIjKlMnOpQrStUvWxYz" \
  -H "Content-Type: application/json" \
  -d '{
    "party_size": 7,
    "reservation_time": "2026-03-14T19:00:00+01:00"
  }'
```

Response includes `group_order_url`

### 2. Share Link with Guests
Send link via WhatsApp: `https://your-app.base44.app/g/EG-7K2P9Q4M1A`

### 3. Guests Open Link & Fill Choices
Page loads via `getGroupOrder` function  
Guests click person cards → fill form → save

### 4. Base44 Sends Webhook to n8n
On every save, n8n receives update webhook

### 5. Auto-Lock at Deadline
24 hours before reservation, status changes to LOCKED

---

## Error Handling

| Status | Meaning | Example |
|--------|---------|---------|
| 200 | Success | Person saved, order loaded |
| 400 | Bad Request | Missing required field, invalid party_size |
| 401 | Unauthorized | Invalid/missing API key |
| 404 | Not Found | Group order token doesn't exist |
| 423 | Locked | Deadline passed, cannot edit |
| 500 | Server Error | Database error, unexpected failure |

---

## Security Notes

1. **API Key:** Only n8n has the N8N_API_KEY (never expose in client)
2. **Public Access:** GET and PUT endpoints are public (shared link = access)
3. **No Personal Links:** One shared link per group, anyone can view/edit any person slot
4. **Lock Enforcement:** Server-side validation prevents edits after deadline
5. **Rate Limiting:** Consider adding rate limits to prevent abuse (future enhancement)

---

## Integration Checklist

### Base44 Configuration
- ✅ Backend functions enabled
- ✅ Secrets configured:
  - N8N_API_KEY
  - N8N_WEBHOOK_ORDER_UPDATED_URL
- ✅ Functions deployed:
  - createGroupOrder
  - getGroupOrder
  - updatePerson

### n8n Configuration
- n8n workflow listens for webhooks at: `N8N_WEBHOOK_ORDER_UPDATED_URL`
- n8n decides when to send WhatsApp notifications (not on every update)
- n8n calls Base44 to create group orders when reservation approved

### Frontend
- ✅ Pages: Home, GroupOrderEditor
- ✅ Components: PersonCard, PersonEditor, GroupHeader
- ✅ API integration via Base44 functions
- ✅ Lock enforcement UI
- ✅ Success/error toasts

---

## Support

For issues or questions:
- Check function logs in Base44 dashboard → Code → Functions
- Review audit_log entity for transaction history
- Test webhooks using n8n's webhook test interface