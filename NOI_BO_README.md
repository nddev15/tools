# HotLike Report - Ban Noi Bo

Thu muc nay la ban noi bo da duoc deobfuscate de de bao tri.

## Cau truc chinh

- `background.js`: service worker
- `content.js`: content script
- `popup.js`: logic popup UI
- `license-config.js`: cau hinh xac thuc key (tach rieng)

## Cau hinh license

Sua trong `license-config.js`:

- `checkEndpoint`: API check key
- `keyPattern`: regex dinh dang key
- `verifyTimeoutMs`: timeout goi API
- `revalidateIntervalMs`: chu ky xac minh lai key da luu local

`popup.js` se uu tien doc `window.HL_LICENSE_CONFIG`, neu khong co thi dung gia tri mac dinh.
