# Tài liệu bàn giao Credit Limit Engine

Folder `docs` giúp coding agent nắm nhanh kiến trúc, cách mở rộng và rủi ro của frontend hiện tại. Tài liệu mô tả theo code đang có; khi tài liệu và code lệch nhau, ưu tiên kiểm tra code và cập nhật lại tài liệu.

## Thứ tự đọc

1. [`agent-handover.md`](./agent-handover.md): quy tắc bắt buộc và checklist trước khi sửa code.
2. [`codebase-overview.md`](./codebase-overview.md): kiến trúc, route, module và luồng dữ liệu.
3. [`setup-and-deploy.md`](./setup-and-deploy.md): cài đặt, chạy và build.
4. [`review-notes.md`](./review-notes.md): technical debt, risk và ưu tiên cải thiện.

## Tóm tắt dự án

- SPA quản trị Credit Limit Engine, tập trung vào tham số, công thức và giả lập hạn mức.
- Dùng React 19, TypeScript strict, Vite 7 và React Router.
- UI dựa trên Tailwind CSS và shadcn/ui trong `src/components/ui`.
- Dữ liệu hiện là mock tại `src/data/mockData.ts`, được đưa vào React Context.
- CRUD được lưu trong localStorage của browser để phục vụ demo.
- Có expression editor dựa trên Monaco và parser/evaluator riêng ở `src/lib/expression-language.ts`.
- Simulator chạy hoàn toàn phía client và hỗ trợ xử lý nhiều case qua `.xlsx` bằng ExcelJS.
- Chưa có API/service, auth/permission, biến môi trường, test suite hay cấu hình deploy chuyên biệt.

## Lệnh quan trọng

```bash
npm install
npm run dev
npm run build
npm run preview
```

Không có script `test`, `lint` hoặc `typecheck` riêng trong `package.json`. `npm run build` đã chạy TypeScript build trước Vite build.
