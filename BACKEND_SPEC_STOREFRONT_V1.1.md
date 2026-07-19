# Kuluu — Backend API Spec: Storefront Footer & Discovery
**Version:** 1.1  
**Date:** 2026-07-16  
**Prepared by:** Frontend Team  
**Audience:** Backend Team

---

## Overview

This document covers:
1. **Modified endpoint** — `PUT /seller/store/info` (add social links + optional size guide)
2. **Modified response** — `GET /seller/store/config` (return new fields)
3. **New endpoint** — `POST /api/public/store/{slug}/subscribe` (newsletter)
4. **New endpoint** — `GET /api/public/store/{slug}/orders/track` (order lookup)

All existing endpoints not listed here are **unchanged**.

---

## 1. MODIFIED — PUT /seller/store/info

**Auth:** Bearer token (seller)  
**What changed:** Add 4 social link fields + 1 optional `sizeGuide` field.  
**All new fields are optional** — omitting them leaves the existing value unchanged (same patch behaviour as current fields).

### Request Body

```json
{
  "storeName":      "Eunike Fashion House",
  "about":          "Premium fashion from Nairobi.",
  "shippingPolicy": "We ship within 3–5 business days.",
  "faqJson":        "[{\"q\":\"Do you accept returns?\",\"a\":\"Yes, within 7 days.\"}]",
  "contactEmail":   "hello@eunikefashion.com",
  "contactPhone":   "+254 712 345 678",
  "contactAddress": "Westlands, Nairobi",
  "instagram":      "https://instagram.com/eunikefashion",

  "facebook":       "https://facebook.com/eunikefashion",
  "twitter":        "https://twitter.com/eunikefashion",
  "youtube":        "https://youtube.com/@eunikefashion",
  "tiktok":         "https://tiktok.com/@eunikefashion",

  "sizeGuide":      "S = Bust 34\", Waist 28\"\nM = Bust 36\", Waist 30\"\nL = Bust 38\", Waist 32\""
}
```

### Field Notes

| Field        | Type   | Required | Notes |
|--------------|--------|----------|-------|
| `facebook`   | string | No       | Full URL. Null/empty = hide icon on storefront footer |
| `twitter`    | string | No       | Full URL. Null/empty = hide icon on storefront footer |
| `youtube`    | string | No       | Full URL. Null/empty = hide icon on storefront footer |
| `tiktok`     | string | No       | Full URL. Null/empty = hide icon on storefront footer |
| `sizeGuide`  | string | No       | Plain text. Only fashion sellers fill this. Null/empty = hide "Size guide" link on storefront footer |

### Response (success)

```json
{
  "status": "000",
  "message": "Store info updated.",
  "data": null
}
```

### Response (error)

```json
{
  "status": "001",
  "message": "Validation failed."
}
```

---

## 2. MODIFIED — GET /seller/store/config

**Auth:** Bearer token (seller)  
**What changed:** Response `data` object must include the 5 new fields so the seller dashboard can pre-populate the edit form.

### Response (updated shape)

```json
{
  "status": "000",
  "data": {
    "storeName":      "Eunike Fashion House",
    "storeSlug":      "eunike-fashion-house",
    "setupStep":      5,
    "status":         2,
    "themeSlug":      "classic-dark",
    "about":          "Premium fashion from Nairobi.",
    "shippingPolicy": "We ship within 3–5 business days.",
    "faqJson":        "...",
    "contactEmail":   "hello@eunikefashion.com",
    "contactPhone":   "+254 712 345 678",
    "contactAddress": "Westlands, Nairobi",
    "instagram":      "https://instagram.com/eunikefashion",

    "facebook":       "https://facebook.com/eunikefashion",
    "twitter":        "https://twitter.com/eunikefashion",
    "youtube":        "https://youtube.com/@eunikefashion",
    "tiktok":         "https://tiktok.com/@eunikefashion",
    "sizeGuide":      "S = Bust 34\", Waist 28\"..."
  }
}
```

> Fields that the seller has not filled in should return `null` (not omitted).  
> Example: a seller who has not set Facebook returns `"facebook": null`.  
> The storefront uses `null` to decide whether to render the footer icon.

---

## 3. NEW — POST /api/public/store/{slug}/subscribe

**Auth:** None (public endpoint)  
**Purpose:** Capture a customer's email for a seller's newsletter.  
**Emails are stored per-store** in a `StoreSubscribers` table (`storeId`, `email`, `subscribedAt`).  
Sellers can view subscriber count and export a CSV from their dashboard (future screen — not in this spec).

### URL

```
POST /api/public/store/{slug}/subscribe
```

### Path Parameters

| Param  | Description          |
|--------|----------------------|
| `slug` | The seller's store slug e.g. `eunike-fashion-house` |

### Request Body

```json
{
  "email": "customer@example.com"
}
```

### Responses

**200 — Subscribed successfully**
```json
{
  "success": true,
  "message": "You're subscribed! Expect updates soon."
}
```

**200 — Already subscribed** *(use 200, not 409 — the customer doesn't need to see an error)*
```json
{
  "success": true,
  "message": "You're already on the list."
}
```

**400 — Invalid or missing email**
```json
{
  "success": false,
  "message": "Please enter a valid email address."
}
```

**404 — Store not found**
```json
{
  "success": false,
  "message": "Store not found."
}
```

### Database

New table `StoreSubscribers`:

| Column          | Type         | Notes                          |
|-----------------|--------------|--------------------------------|
| `Id`            | UUID / int   | Primary key                    |
| `StoreId`       | FK           | Links to the seller's store    |
| `Email`         | varchar(255) | Unique per store (not globally)|
| `SubscribedAt`  | datetime     | UTC                            |

> Uniqueness constraint: `(StoreId, Email)` — same email can subscribe to different stores.

---

## 4. NEW — GET /api/public/store/{slug}/orders/track

**Auth:** None (public endpoint)  
**Purpose:** Let a customer look up their order status without logging in.  
**Data source:** Existing orders table — no new data needed.  
The seller already sets `trackingNumber` when updating order status via `PATCH /seller/orders/{id}/status`.

### URL

```
GET /api/public/store/{slug}/orders/track?email={email}&ref={orderRef}
```

### Query Parameters

| Param      | Required | Description                                      |
|------------|----------|--------------------------------------------------|
| `email`    | Yes      | The buyer's email used when the order was placed |
| `ref`      | Yes      | The order reference number / ID shown on receipt |

### Responses

**200 — Order found**
```json
{
  "success": true,
  "data": {
    "orderRef":          "ORD-2026-00142",
    "status":            "Shipped",
    "placedAt":          "2026-07-10T09:15:00Z",
    "estimatedDelivery": "2026-07-18",
    "trackingNumber":    "DHL-9876543210",
    "items": [
      {
        "name":     "Floral Maxi Dress",
        "quantity": 1,
        "size":     "M",
        "color":    "Orange"
      }
    ]
  }
}
```

**404 — Not found**
```json
{
  "success": false,
  "message": "No order found with that email and reference number."
}
```

**400 — Missing parameters**
```json
{
  "success": false,
  "message": "Both email and ref are required."
}
```

### Field Notes

| Field               | Notes                                                                 |
|---------------------|-----------------------------------------------------------------------|
| `status`            | Human-readable string: `Pending`, `Processing`, `Shipped`, `Delivered`, `Cancelled` |
| `trackingNumber`    | Courier tracking number. Return `null` if not yet assigned — storefront will show "Not yet dispatched" |
| `estimatedDelivery` | ISO date string. Return `null` if not set                            |
| `items`             | Flat list of line items — no need for variant IDs here               |

---

## Summary

| # | Method | Endpoint | Type | Change |
|---|--------|----------|------|--------|
| 1 | PUT | `/seller/store/info` | Auth | Modified — add `facebook`, `twitter`, `youtube`, `tiktok`, `sizeGuide` |
| 2 | GET | `/seller/store/config` | Auth | Modified — return 5 new fields in response |
| 3 | POST | `/api/public/store/{slug}/subscribe` | Public | New endpoint |
| 4 | GET | `/api/public/store/{slug}/orders/track` | Public | New endpoint |

### Database changes required

| Table | Change |
|---|---|
| `StoreInfo` (or equivalent) | Add columns: `Facebook`, `Twitter`, `Youtube`, `TikTok`, `SizeGuide` (all nullable varchar) |
| `StoreSubscribers` | New table — see Section 3 |

No changes to the Products, Orders, or Variants tables.
