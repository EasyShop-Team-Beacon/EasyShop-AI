# Day 4 plan and Backend interface

## Day 4 outcome

Finish `LIST_PRODUCT`, `CONFIRM`, `DENY`, `EDIT_PRODUCT`, and `ADD_STOCK`
end-to-end. The Day 4 acceptance question is: can a seller send a voice note
and photos and receive a saved listing, flyer, and caption?

## Products API contract to confirm with Backend

AI calls the internal Products API only after explicit seller confirmation.

Request fields:

- seller ID and idempotency/message ID;
- product name, selling price, cost price, quantity;
- optional category and description;
- confirmed photo asset IDs or URLs supplied by Backend.

Expected response:

- product ID, saved record, catalogue URL, and photo/flyer job status;
- stable error code for validation, conflict, duplicate, and unavailable cases.

Backend must confirm the endpoint, authentication mechanism, schema, timeout,
idempotency behaviour, and error codes before live integration. The Day 3
implementation uses an injected Products API interface and tests it with a
mock; no unconfirmed endpoint is hardcoded.

## Photo and flyer interface to confirm

Backend owns upload verification, Cloudinary storage, photo association, and
the flyer endpoint. AI receives only validated asset references. A missing
photo does not block a confirmed listing, but the seller is warned that a photo
helps sales. The Day 4 integration must return the flyer result before the
acceptance question can pass.

## Start sequence

1. Confirm Products API and photo/flyer contracts with Backend.
2. Connect the tested confirmation state to the real persistence endpoint.
3. Finish correction/read-back flows for edits and added stock.
4. Run the voice-plus-photo acceptance path in English and Pidgin.
5. Re-run the expanded golden set and close every recorded failure.
