# Deploy (Cloudflare Pages)

## Struktur
- `index.html` (aplikasi)
- `functions/` (Cloudflare Pages Functions proxy JSONBin)
- `package.json` (opsional, hanya untuk build step menghasilkan `dist/index.html`)

## Cloudflare Pages Settings

### Opsi A (Paling mudah: tanpa build)
Karena `index.html` ada di root repo.
- Framework preset: None
- Build command: *(kosongkan)*
- Build output directory: *(root)*

### Opsi B (Jika ingin output dist)
- Framework preset: None
- Build command: `npm run build`
- Build output directory: `dist`

## Environment Variables (Cloudflare Pages)
- `JSONBIN_MASTER_KEY` = API key JSONBin (server-side)

## Notes
- Endpoint proxy tersedia di:
  - `/api/jsonbin/b`
  - `/api/jsonbin/b/:id`
  - `/api/jsonbin/b/:id/latest`
