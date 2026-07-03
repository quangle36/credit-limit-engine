# Review notes

Review theo working tree ngày 2026-07-01, tập trung vào frontend và config hiện có.

## Điểm mạnh

- TypeScript strict, domain types tập trung tại `src/types.ts`.
- Route registry rõ ràng tại `src/routes.tsx`; feature page được colocate theo folder.
- UI đã chuẩn hóa trên shadcn/ui + Tailwind, có token CLE riêng.
- `src/lib/expression-language.ts` gom tokenizer, validation và evaluator thay vì dùng `eval`.
- Simulator Excel chạy client-side, dynamic import ExcelJS và giữ contract nhiều case rõ ràng.

## Điểm yếu và technical debt

- Không có test suite, lint script hoặc CI config; parser/evaluator và Excel flow chưa có regression safety net.
- CRUD/active formula được lưu trong localStorage theo từng browser/origin; xóa site data, đổi browser hoặc bump storage version sẽ đưa dữ liệu về seed.
- Form hiện hữu dùng nhiều `useState`, chưa có schema validation Zod và chưa kiểm tra đầy đủ required/unique code.
- `src/components/Toolbar.tsx` hiển thị search/filter/reset nhưng chưa nhận state/callback để lọc dữ liệu thực tế.
- `src/components/DataTable.tsx` chưa có empty state, pagination và reset filter khi dataset/schema đổi.
- `src/components/Sidebar.tsx` chứa nhiều button không có route; người dùng có thể hiểu nhầm là chức năng khả dụng.
- `body { min-width: 1024px; }` trong `src/styles.css` khiến app không responsive trên màn hình nhỏ.
- Có cả `vite.config.ts` và generated `vite.config.js`/`.d.ts`; nguồn chuẩn cần được giữ là TypeScript config.

## Risk cần lưu ý

- **Business logic:** thay grammar/operator/function phải cập nhật đồng bộ `ExpressionEditor.tsx`, `expression-language.ts` và simulator.
- **Derived parameter:** expansion đệ quy có cycle guard nhưng logic nhận diện parameter dẫn xuất đang xuất hiện ở nhiều file, dễ drift.
- **Active formula:** invariant “chỉ một active” được enforce ở một số handler và persisted vào localStorage, nhưng chưa phải domain-level invariant phía server.
- **Excel:** workbook lớn được đọc và evaluate trên main thread, có thể gây đơ UI; chưa giới hạn size/số dòng.
- **Routing/deploy:** dùng `BrowserRouter`; static host cần SPA rewrite về `index.html`.

## Quick wins theo ưu tiên

### High

- Thêm unit test cho `validateExpression`, `getExpressionIdentifiers`, `evaluateExpression` và derived-parameter expansion.
- Thêm validation required/unique code cho form; thống nhất cách dùng React Hook Form + Zod theo `AGENTS.md`.
- Tách logic expansion/variable discovery dùng chung khỏi page và simulator để tránh hai implementation lệch nhau.

### Medium

- Nối search/filter/reset thật hoặc ẩn controls placeholder trong `Toolbar.tsx`.
- Bổ sung empty state cho `DataTable.tsx` và guard khi xóa formula active/parameter đang được tham chiếu.
- Thay localStorage bằng API/database persistence cùng loading/error flow khi backend contract sẵn sàng.
- Giới hạn/validate file Excel và cân nhắc Web Worker cho batch lớn.

### Low

- Làm sidebar responsive và thay `min-width: 1024px` bằng layout breakpoint phù hợp.
- Xóa hoặc ngăn commit generated config/build artifact nếu quy trình build không cần track chúng.
- Dọn import/commented UI không dùng trong `Header.tsx` và `FormulaManagementPage.tsx` khi có task cleanup riêng.
