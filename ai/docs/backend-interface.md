# AI ↔ Backend interface — Day 4 candidate v1

**Status:** AI implementation frozen to this candidate on 2026-10-23. Backend
and Frontend sign-off, authentication details, and live endpoint availability
are still pending. Do not describe this document as cross-team agreed until the
sign-off table is complete.

## Shared rules

- AI sends structured, validated fields only after explicit seller confirmation.
- Requests exclude the original seller text, transcripts, image bytes, model
  output, cost/floor data not required by the endpoint, and unrelated PII.
- The webhook/service layer supplies the authenticated seller context and a
  stable idempotency key; AI does not trust a seller ID copied from message text.
- JSON uses integer Naira amounts and integer quantities. Unknown optional fields
  are omitted rather than invented.
- A duplicate idempotency key returns the original successful result and never
  creates a second mutation.

## Endpoints

### `POST /api/v1/products`

Called only after a confirmed `LIST_PRODUCT` read-back.

```json
{
  "product_name": "Designer heels",
  "selling_price_ngn": 45000,
  "cost_price_ngn": 30000,
  "quantity": 10,
  "category": "optional",
  "description": "optional"
}
```

Success (`201`):

```json
{
  "id": "product-id",
  "name": "Designer heels",
  "selling_price_ngn": 45000,
  "cost_price_ngn": 30000,
  "quantity": 10,
  "catalog_url": "https://catalogue.example/products/product-id"
}
```

### `PUT /api/v1/products/:id`

Called only after a confirmed `EDIT_PRODUCT` read-back. The body contains only
the supported changed field (`selling_price`, `cost_price`, `quantity`, `name`,
`description`, or `category`) and its validated `new_value`. Success returns the
updated product record and stable product ID.

### `PATCH /api/v1/products/:id/stock`

Called only after a confirmed `ADD_STOCK` read-back.

```json
{ "quantity_delta": 5 }
```

Success returns the product ID and resulting stock quantity.

### `POST /api/v1/products/:id/photos`

Called after product creation when inbound media references exist.

```json
{ "media_urls": ["signed-inbound-url-1", "signed-inbound-url-2"] }
```

AI passes only short-lived inbound media references; it never processes or
stores the image bytes. Backend owns download validation, auto-rotation,
metadata removal, 4:5 crop, maximum 1080 px resize, WebP output at no more than
150 KB, and a 400 px thumbnail at no more than 25 KB. Backend must decide and
record whether Cloudinary or `sharp` performs this work. Success returns clean
asset IDs/URLs and processing status.

### `POST /api/v1/products/:id/flyer`

Called immediately after the listing is saved. Backend generates the flyer and
returns its URL plus the saved product values needed for M5. AI inserts name,
price, quantity, and catalogue URL from those returned data values—not from
generated prose. On failure AI retries once. The listing stays saved and the
seller is told the flyer will follow.

## Errors and reliability

Backend should return stable codes for `VALIDATION_ERROR`, `NOT_FOUND`,
`AMBIGUOUS_PRODUCT`, `CONFLICT`, `DUPLICATE`, `UNAUTHORISED`, and
`SERVICE_UNAVAILABLE`. Final retryability, timeouts, authentication header,
request-id format, and rate limits require Backend confirmation. No automatic
retry is allowed for a product mutation unless the idempotency key is preserved.

## Cross-team sign-off

| Team | Reviewer | Status | Date |
| --- | --- | --- | --- |
| AI | AI Track | Candidate frozen | 2026-10-23 |
| Backend | — | Pending | — |
| Frontend | — | Pending | — |

