# Status-message routing final

Backend alone determines Paid, Dispatched and Delivered state and supplies M11, M12 and M13 fields. AI only renders approved copy. AI never creates or validates a delivery code and never infers payment or payout status. MARK_DISPATCHED is the sole seller-language status mutation and requires read-back plus Yes before the Backend adapter is called.
