# Diem Bat Buoc Key (Noi Bo)

## Cau hinh hien tai

- `mode`: `local`
- `localTestKey`: `K_Team`
- Nguon: `license-config.js`

## Cac diem check key trong code

- [popup.js](C:\Users\Admin\Downloads\HotLike_Report_V6.7_\noi-bo\popup.js):34
  - `verifyKeyOnline(key)`:
  - Neu `mode === "local"` thi check `key === LOCAL_TEST_KEY`.
  - Neu khong thi moi goi API (`LICENSE_CHECK_URL`).

- [popup.js](C:\Users\Admin\Downloads\HotLike_Report_V6.7_\noi-bo\popup.js):67
  - `activateKeyFromInput()`:
  - Validate format key theo `LICENSE_KEY_PATTERN`.
  - Goi `verifyKeyOnline`.
  - Neu pass thi luu `hl_key`, `hl_key_verified`, `hl_key_expires` vao `chrome.storage.local`.

- [popup.js](C:\Users\Admin\Downloads\HotLike_Report_V6.7_\noi-bo\popup.js):123
  - `bootstrapSavedKey()`:
  - Doc key da luu trong storage.
  - Neu key con han theo `LICENSE_REVALIDATE_INTERVAL_MS` thi vao thang UI chinh.
  - Neu qua han thi xac minh lai qua `verifyKeyOnline`.

- [popup.js](C:\Users\Admin\Downloads\HotLike_Report_V6.7_\noi-bo\popup.js):397
  - `P()` (gate truoc khi START):
  - Moi thao tac START deu qua ham nay.
  - Bat buoc phai co `hl_key` hop le, neu khong se hien overlay nhap key.

- [popup.js](C:\Users\Admin\Downloads\HotLike_Report_V6.7_\noi-bo\popup.js):188
  - `logout` xoa key khoi storage (`hl_key`, `hl_key_verified`, `hl_key_expires`).

## Khoa luu trong storage

- `hl_key`
- `hl_key_verified`
- `hl_key_expires`

