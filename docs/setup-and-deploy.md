# Setup và deploy

## Yêu cầu môi trường

- Package manager: npm (`package-lock.json`, lockfile v3).
- Node: project không khai báo `.nvmrc` hoặc `engines`. Dependency Vite 7 đang cài yêu cầu Node `^20.19.0 || >=22.12.0`; nên dùng Node 20.19+ hoặc Node 22.12+.
- Không cần backend cho trạng thái hiện tại; app seed mock data rồi persist CRUD trong localStorage của browser.

## Cài đặt

```bash
npm install
```

Dùng `npm ci` trong CI khi muốn cài đúng lockfile:

```bash
npm ci
```

## Chạy local

```bash
npm run dev
```

Script chạy Vite với `--host 0.0.0.0`. URL/port thực tế lấy từ output của Vite; project không cấu hình port cố định.

## Dữ liệu demo trong localStorage

- Key hiện tại: `cle-demo-data`; payload có `version`, `parameters`, `formulas`. Version hiện tại là 15; payload version 1–14 được migrate, giữ dữ liệu hiện có, bổ sung seed còn thiếu, chuyển parameter `hm_ntb` sang nhóm `Final`, chuẩn hóa `age = today.year - dob.year`, đặt formula `hm_ntb` làm active duy nhất và chuẩn hóa `max_fa = MAX(@max_fa, @loan_amount)`.
- Lần mở đầu tiên hoặc payload sai version/schema sẽ dùng seed từ `src/data/mockData.ts`.
- CRUD và thay đổi formula active được giữ qua reload trên cùng browser và origin.
- Khi schema persisted thay đổi, bump `CLE_STORAGE_VERSION` trong `src/state/CleDataContext.tsx` để tránh đọc dữ liệu cũ không tương thích.

## Build và preview

```bash
npm run build
npm run preview
```

- `npm run build` typecheck source và Vite config với `--noEmit`, sau đó chạy `vite build --config vite.config.ts`.
- Các script Vite chỉ định rõ `vite.config.ts`; build không sinh thêm `vite.config.js`/`.d.ts`.
- Build output mặc định: `dist/`.
- `npm run preview` phục vụ bản build với `--host 0.0.0.0`; đây không phải production server.

## Test, lint và typecheck

- Chưa có script `test`, `lint` hoặc `typecheck` riêng.
- Typecheck hiện nằm trong `npm run build` thông qua `tsc -b`.
- Không tự chạy `npm test`, `npm run lint` nếu script chưa được thêm vào `package.json`.

## Cấu hình `.env`

Hiện không có file `.env` và không tìm thấy biến môi trường được đọc trong source. Nếu thêm biến cho Vite:

- dùng prefix `VITE_` cho biến cần xuất hiện phía client;
- không đưa secret/token/private key vào biến client;
- cung cấp `.env.example` không chứa giá trị thật nếu project bắt đầu cần env;
- cập nhật file này và `docs/codebase-overview.md`.

## Deploy

Ứng dụng được build để chạy dưới base path `/cle/`. `vite.config.ts` đặt `base: "/cle/"` để asset được sinh với URL `/cle/assets/...`; `BrowserRouter` lấy cùng base từ `import.meta.env.BASE_URL`.

Deploy nội dung trong `dist/` tại `http://<host>/cle/`. Bản build copy `public/WEB-INF/web.xml` vào `dist/WEB-INF/web.xml` để Tomcat forward lỗi 404 của các route SPA như `/cle/parameters` về `/cle/index.html`; React Router sau đó render đúng route client.

Nếu deploy qua static host hoặc reverse proxy không đọc `WEB-INF/web.xml`, cần cấu hình rewrite/fallback tương đương: các route SPA như `/cle/parameters` trả về `/cle/index.html`, nhưng request `/cle/assets/*` vẫn phục vụ file asset thật.

Không tìm thấy Dockerfile, Vercel/Netlify config, GitHub Actions hoặc pipeline deploy trong codebase hiện tại.

## Lỗi setup/deploy thường gặp

- **Node quá cũ:** Vite 7 không chạy trên Node thấp hơn range nêu trên.
- **Import `@/` không resolve:** giữ alias đồng bộ giữa `vite.config.ts` và `tsconfig.json`.
- **Refresh route trả 404:** kiểm tra `dist/WEB-INF/web.xml` có được deploy cùng webapp Tomcat chưa; nếu không dùng Tomcat hoặc server bỏ qua file này, cấu hình SPA fallback/rewrite tương đương trên static host/reverse proxy.
- **Trang trắng, JS/CSS trả 404 dưới `/cle/`:** kiểm tra bản deploy dùng output mới từ `npm run build` và giữ nguyên cấu trúc `dist/assets`; URL asset trong `dist/index.html` phải bắt đầu bằng `/cle/assets/`.
- **Build typecheck fail nhưng dev vẫn chạy:** `vite dev` transpile nhanh; dùng `npm run build` để bắt lỗi TypeScript.
- **Bundle tăng do ExcelJS/Monaco:** ExcelJS đã được dynamic import, còn Monaco là dependency nặng; kiểm tra bundle khi thay đổi editor/simulator.
