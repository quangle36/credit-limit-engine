# Tổng quan codebase

## Tech stack

| Hạng mục | Hiện trạng |
| --- | --- |
| Framework | React 19 SPA, Vite 7 |
| Ngôn ngữ | TypeScript, bật `strict` trong `tsconfig.json` |
| Routing | `react-router-dom`; route tập trung tại `src/routes.tsx` |
| UI | shadcn/ui local components, Radix primitives, Lucide icons |
| Styling | Tailwind CSS 3, CSS variables và token `cle.*` trong `tailwind.config.js` |
| State | React Context + `localStorage` versioned tại `src/state/CleDataContext.tsx` |
| Form/validation | Form controlled bằng `useState`; expression được validate bởi parser nội bộ. Chưa dùng React Hook Form/Zod |
| Editor | Monaco qua `@monaco-editor/react` |
| Excel | ExcelJS, dynamic import trong simulator |
| API client | Chưa có |
| Test | Chưa có framework hoặc script test |

Alias `@/*` trỏ đến `src/*` trong `vite.config.ts` và `tsconfig.json`.

## Cấu trúc chính

```text
src/
├── components/              # Layout và component dùng chung
│   └── ui/                  # shadcn/ui primitives đã cài trong project
├── data/mockData.ts         # Dữ liệu seed cho parameter/formula
├── lib/
│   ├── expression-language.ts # Tokenizer, validator, parser, evaluator
│   └── utils.ts             # cn() cho Tailwind class
├── pages/
│   ├── parameter-management/
│   ├── formula-management/
│   └── formula-simulation/
├── state/CleDataContext.tsx # Shared state và localStorage persistence
├── App.tsx                  # Provider và route rendering
├── routes.tsx               # Route registry
├── types.ts                 # Domain types dùng chung
└── styles.css               # Tailwind entry, theme và CSS đặc thù
```

Các file cần đọc theo luồng:

- `src/main.tsx` khởi tạo `BrowserRouter`.
- `src/App.tsx` bọc `TooltipProvider`, `CleDataProvider`, layout và routes.
- `src/components/AppLayout.tsx` ghép sidebar, header và `<Outlet />`.
- `src/state/CleDataContext.tsx` seed state từ `src/data/mockData.ts` trong lần mở đầu tiên, sau đó đọc/ghi parameter và formula qua key localStorage versioned `cle-demo-data`. Dữ liệu sai schema/version tự trở về seed hiện tại.
- `src/components/DataTable.tsx` cung cấp sort/filter theo column, nhưng chưa có pagination hay empty row riêng.
- `src/components/ExpressionEditor.tsx` cấu hình Monaco, autocomplete, highlight và validation.
- `src/lib/expression-language.ts` là business-critical: định nghĩa cú pháp và thực thi expression.

### CLE Expression Language

Tokenizer, validator và evaluator dùng chung nằm tại `src/lib/expression-language.ts`; Monaco metadata/autocomplete nằm tại `src/components/ExpressionEditor.tsx`.

- Số học: `+`, `-`, `*`, `/`.
- So sánh: `=`, `!=`, `<>`, `>`, `>=`, `<`, `<=`.
- Logic/membership: `IN`, `NOT IN`, `AND`, `OR`.
- Hàm chuẩn: `IF`, `ROUND`, `CEILING`, `FLOOR`, `MIN`, `MAX`, `TODAY`, `DATEDIFF`, `ISNULL`.
- `DATEDIFF(startDate, endDate)` nhận chuỗi `YYYY-MM-DD` và trả số ngày từ start đến end.
- `TODAY()` trả ngày local hiện tại dạng `YYYY-MM-DD`; `ISNULL(value)` trả boolean.
- `IF(condition, valueIfTrue, valueIfFalse)` evaluate lazy branch và hỗ trợ lồng nhau.
- Cú pháp cũ `if … then … else …` và các hàm legacy đang được mock data dùng vẫn được giữ tương thích.

## Module và business flow

### Quản trị tham số

`src/pages/parameter-management/ParameterManagementPage.tsx` hiển thị hai thống kê tổng/chờ duyệt và bảng CRUD; trạng thái vẫn tồn tại trong model nhưng không có select trên toolbar hoặc trong form. Nút `Thêm tham số` nằm bên trái. Cột `Loại` đọc trực tiếp `Parameter.mode`: `FIXED` là **Giá trị cố định**, `EXPRESSION` là **Biến biểu thức**. Cột audit hiển thị `Người tạo`/`Người phê duyệt`; mock và bản ghi lưu từ UI dùng `Maker`/`Checker`. Cột `Giá trị` đọc field typed `Parameter.value`.

`ParameterForm.tsx` có shadcn `Switch` chọn duy nhất một cơ chế. Mode `FIXED` chỉ hiện input giá trị và khi lưu ép `ruleMapping = ""`; mode `EXPRESSION` chỉ hiện `ExpressionEditor` và khi lưu ép `value = null`. Parameter biểu thức có thể tham chiếu parameter khác bằng `@code`. Các kiểu đầu ra hỗ trợ gồm `Number`, `String`, `Boolean`, `String Array`, `Number Array`, `Date`; hai kiểu array nhập bằng danh sách dấu phẩy và `Date` dùng `YYYY-MM-DD`. Khi sửa parameter được công thức active tham chiếu trực tiếp hoặc qua parameter dẫn xuất, form khóa kiểu dữ liệu, ngày hiệu lực và switch cơ chế xác định giá trị.

Dữ liệu seed có bộ input chính sách `MARITALSTATUS`, `GENDER`, `AGE`, `INCOME`, `PROVINCE`, `PROFESSION` và các parameter dẫn xuất tương ứng: `MaritalStatus_Limit`, `Gender_Limit`, `Age_Limit`, `Income_Limit`, `Province_Limit`, `Profession_Limit`. Các parameter hạn mức dùng `IF(condition, valueIfTrue, valueIfFalse)` lồng nhau để ánh xạ đúng bảng chính sách; giá trị không thuộc nhóm được khai báo trả về `0`, riêng tỉnh/thành phố ngoài danh sách trả về `2.500.000`.

Ngoài sáu cặp chính sách trên, mock parameter còn có `max_fa` và 12 hạn mức chứng từ cố định trong nhóm `Document`, từ `BankStatement_Limit` đến `StudentID_Limit`. Các hạn mức chứng từ dùng `mode: "FIXED"`, lưu số tiền trong `value` và không có biểu thức.

### Quản trị công thức

`src/pages/formula-management/FormulaManagementPage.tsx` hiển thị công thức active và bảng formula dùng chung. Route Công thức 1 giữ các action `Sửa`/`Xóa` nhưng không có nút tạo; route Công thức 2 có nút tạo cùng các action CRUD. Mặc định expression active giữ nguyên token của biến biểu thức và cho xem nội dung qua tooltip; nút `Hiển thị chi tiết` bung đệ quy các biến biểu thức thành đầy đủ biến hệ thống cấu thành. Read-only editor lấy chiều cao nội dung render thực tế từ Monaco, gồm cả dòng bị `wordWrap`, rồi giới hạn trong khoảng 96–300px; nội dung dài hơn cuộn trong editor.

`FormulaForm.tsx` nhận cấu hình theo page: form mở từ Công thức 1 hoặc Công thức giả lập không hiển thị `Điều kiện áp dụng`, còn form Thêm/Sửa của Công thức 2 hiển thị editor điều kiện và dùng validation chung trước khi lưu.

Formula seed hiện chỉ có `OPERATOR_COVERAGE_001` và đây là công thức active. Biểu thức dùng các parameter seed hiện có để phủ các phép toán số học, toàn bộ phép so sánh, `IN`/`NOT IN`, `AND`/`OR`, `IF` lồng nhau, `ROUND`, `CEILING`, `FLOOR`, `MIN`, `MAX`, `TODAY`, `DATEDIFF` và `ISNULL`.

### Giả lập công thức

`src/pages/formula-simulation/FormulaSimulationPage.tsx` chứa nút tạo và bảng CRUD formula qua `FormulaTableSection.tsx`. Cột thao tác có `Giả lập`, `Sửa`, `Xóa`; `Giả lập` mở modal rộng chứa `SimulatorPanel` hiện tại cho formula được chọn. CRUD tiếp tục dùng shared localStorage state.

`src/pages/formula-management/SimulatorPanel.tsx`:

- mở rộng parameter dẫn xuất trước khi evaluate;
- suy ra input từ identifier trong expression;
- parse Number/Boolean/String Array/Number Array/String/Auto;
- chạy evaluator hoàn toàn phía client;
- tạo template Excel, đọc mỗi dòng từ dòng 2 như một case;
- ghi cột `Kết quả` ở ngoài cùng bên phải và cho tải workbook đã xử lý;
- chỉ phản chiếu case đầu tiên từ file vào UI.

## Route hiện có

| Path | Page | Mục đích |
| --- | --- | --- |
| `/parameters` | `ParameterManagementPage` | CRUD tham số; route mặc định |
| `/formulas` | `FormulaManagementPage` | Xem công thức active và expression chi tiết |
| `/formulas-2` | `FormulaManagementPage2` | CRUD công thức với trường `Điều kiện áp dụng` trong form |
| `/formula-simulation` | `FormulaSimulationPage` | Tạo, CRUD và mở modal giả lập công thức |

Route index và route không khớp đều redirect về `/parameters`. Sidebar nhóm các route chính dưới parent `Quản trị`, với các item con `Tham số`, `Công thức`, `Công thức 2`, `Công thức giả lập`. `/formulas` và `/formulas-2` dùng chung active-expression/table primitives và localStorage state nhưng cấu hình form khác nhau. Một số mục như Tổng quan, Nguồn dữ liệu, Duyệt thay đổi, Báo cáo và Cấu hình chỉ là button, chưa có route.

## API, auth và biến môi trường

- Không tìm thấy API call, service layer hoặc API client trong `src`.
- Không có auth/permission thực tế. `admin.cle` trong header và `Maker`/`Checker` trong audit fields chỉ là dữ liệu hiển thị/mock.
- Không tìm thấy `import.meta.env`, `process.env` hoặc file `.env` trong codebase hiện tại.
- Frontend được build với base path `/cle/`; Vite asset URL và `BrowserRouter` cùng dùng base này.

## Quy tắc cập nhật tài liệu

- Feature/module/route mới: cập nhật file này với route, folder, state/service liên quan.
- API/service mới: cập nhật file này và `agent-handover.md`.
- Convention, shared component, form, auth hoặc state pattern mới: cập nhật `agent-handover.md`.
- Env/script/build/deploy thay đổi: cập nhật `setup-and-deploy.md` và lệnh quan trọng trong `README.md`.
- Technical debt hoặc workaround mới: cập nhật `review-notes.md`.
