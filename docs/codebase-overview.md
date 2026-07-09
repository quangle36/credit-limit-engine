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
- `src/components/DataTable.tsx` cung cấp sort/filter theo column và empty row tùy biến; chiều cao mặc định ôm theo số dòng, tối đa bằng phần chiều cao còn lại của page rồi cuộn dọc/ngang bên trong bảng. Component chưa có pagination.
- `src/components/ExpressionEditor.tsx` cấu hình Monaco, autocomplete, highlight và validation.
- `src/lib/expression-language.ts` là business-critical: định nghĩa cú pháp và thực thi expression.
- `public/WEB-INF/web.xml` được copy vào `dist/WEB-INF/web.xml` khi build, dùng làm Tomcat SPA fallback để refresh các deep link như `/cle/parameters` vẫn trả về `index.html`.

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

`ParameterForm.tsx` có shadcn `Switch` chọn duy nhất một cơ chế. Mode `FIXED` chỉ hiện input giá trị và khi lưu ép `ruleMapping = ""`; mode `EXPRESSION` chỉ hiện `ExpressionEditor` và khi lưu ép `value = null`. Parameter biểu thức có thể tham chiếu parameter khác bằng `@code`. Các kiểu đầu ra hỗ trợ gồm `Number`, `String`, `Boolean`, `String Array`, `Number Array`, `Date`; hai kiểu array nhập bằng danh sách dấu phẩy và `Date` dùng `YYYY-MM-DD`. Khi sửa parameter được công thức active tham chiếu trực tiếp hoặc qua parameter dẫn xuất, form khóa kiểu dữ liệu, ngày hiệu lực và switch cơ chế xác định giá trị. Bảng có action `Xem` mở form read-only; các mã dữ liệu đầu vào hệ thống theo `src/lib/system-input-parameters.ts` có nhãn riêng và bị khóa action sửa/xóa.

Các danh sách nhóm tham số trong form, filter cột `Nhóm` và Expression Editor dùng thứ tự nghiệp vụ chung: `System`, `Demographic`, `Loan`, `Card`, `Collection`, `Underwriting`, `Document`, `Final`, `R18`. Nhóm phát sinh ngoài danh sách được xếp phía sau theo alphabet. `System` là nhóm phụ được suy ra từ danh sách mã dữ liệu đầu vào tập trung; parameter vẫn giữ nhóm nghiệp vụ chính và có thể xuất hiện đồng thời trong cả hai nhóm mà không nhân bản bản ghi.

Dữ liệu seed có biến hệ thống `dob` thuộc nhóm `Demographic`, kiểu `Date`, liên kết thuộc tính nguồn `dob.year`. Biến `age` cùng nhóm là biến biểu thức, được tính bằng `today.year - dob.year`. Bộ input chính sách cùng nhóm gồm `maritalstatus`, `gender`, `age`, `income`, `province`, `profession` và các parameter dẫn xuất tương ứng: `maritalstatus_limit`, `gender_limit`, `age_limit`, `income_limit`, `province_limit`, `profession_limit`. Parameter biểu thức `hm_demographic` cộng sáu hạn mức dẫn xuất này thành tổng hạn mức nhân khẩu học. Toàn bộ mã parameter trong hệ thống dùng chữ thường và mọi tham chiếu trong expression/condition/rule mapping dùng cùng token chữ thường. Các parameter trên thuộc nhóm `Demographic`; `max_fa` thuộc nhóm `Loan` và dùng self-reference có chủ đích `MAX(@max_fa, @loan_amount)`, trong đó `@max_fa` là giá trị FA hiện tại còn `loan_amount` là input số tiền vay. Các parameter hạn mức dùng `IF(condition, valueIfTrue, valueIfFalse)` lồng nhau để ánh xạ đúng bảng chính sách; giá trị không thuộc nhóm được khai báo trả về `0`, riêng tỉnh/thành phố ngoài danh sách trả về `2.500.000`.

Ngoài sáu cặp chính sách trên, nhóm `Loan` có 14 parameter gồm `number_of_loans`, `max_fa`, `loan_amount`, `number_of_cash_loans`, các tổng thanh toán/dư nợ, số khoản vay còn hiệu lực, ngày thanh toán gần nhất và các chỉ số ODD/EMI. `last_payment_date_loan` có kiểu `Date`; các parameter Loan còn lại có kiểu `Number`. Nhóm `Document` có 12 hạn mức cố định, từ `bankstatement_limit` đến `studentid_limit`; parameter biểu thức `hm_document` cộng toàn bộ 12 hạn mức này. Các hạn mức chứng từ cố định lưu số tiền trong `value` và không có biểu thức. Nhóm `Final` có parameter biểu thức `hm_ntb = @hm_demographic + @hm_document` để tổng hợp hai nhóm hạn mức.

Nhóm `Card` có 8 parameter mã viết thường: `has_credit_card`, `card_status`, `card_limit`, `credit_card_balance`, `last_payment_date_card`, `current_odd_card`, `12m_odd_card`, `peak_odd_card`. Các parameter này dùng mode `FIXED`; seed để `value: null` nhằm chờ dữ liệu nghiệp vụ thực tế.

Nhóm `Collection` có parameter Number `no_of_col_negative_remark`; nhóm `Underwriting` có parameter Number `no_of_cun_hard_code`. Cả hai dùng mode `FIXED` và seed `value: null`.

Nhóm `R18` có parameter String `cic_r18_group`. Nhóm `PCB` có ba parameter Number `pcb_card_reject_no`, `pcb_contract`, `pcb_card_amount`. Mã và tên của bốn parameter đều viết thường; tất cả dùng mode `FIXED` và seed `value: null`.

### Quản trị công thức

`src/pages/formula-management/FormulaManagementPage.tsx` hiển thị công thức active và bảng formula dùng chung. Bảng tại `/formulas` và `/formulas-2` chỉ nhận công thức đang active; `/formula-simulation` hiển thị toàn bộ formula để công thức active cũng có thể được giả lập. Route Công thức 1 giữ các action `Sửa`/`Xóa` nhưng không có nút tạo; route Công thức 2 có nút tạo cùng các action CRUD. Mặc định expression active giữ nguyên token của biến biểu thức và cho xem nội dung qua tooltip; nút `Hiển thị chi tiết` bung đệ quy các biến biểu thức thành đầy đủ biến hệ thống cấu thành. Read-only editor lấy chiều cao nội dung render thực tế từ Monaco, gồm cả dòng bị `wordWrap`, rồi giới hạn trong khoảng 96–300px; nội dung dài hơn cuộn trong editor.

`FormulaForm.tsx` nhận cấu hình theo page: form mở từ Công thức 1 hoặc Công thức giả lập không hiển thị `Điều kiện áp dụng`, còn form Thêm/Sửa của Công thức 2 hiển thị editor điều kiện và dùng validation chung trước khi lưu.

Formula seed có `hm_ntb = @hm_demographic + @hm_document` là công thức active duy nhất. `NTB_LIMIT` và 12 công thức còn lại ở trạng thái `SIMULATING`, phục vụ thử nghiệm theo tuổi, thu nhập, hồ sơ nhân khẩu, chứng từ, khu vực và hiệu lực chính sách. Các biểu thức dùng parameter seed hiện có để phủ số học, so sánh, `IN`/`NOT IN`, `AND`/`OR` và các hàm evaluator hỗ trợ. Migration localStorage giữ dữ liệu hiện có, bổ sung seed còn thiếu và chuyển active formula sang `hm_ntb`.

### Giả lập công thức

`src/pages/formula-simulation/FormulaSimulationPage.tsx` chứa khu vực tìm kiếm theo mã/tên/biểu thức và lọc theo trạng thái; ngay bên dưới là nút thêm căn trái, sau đó là bảng CRUD toàn bộ formula qua `FormulaTableSection.tsx`, bao gồm formula active `hm_ntb`. Riêng tại bảng giả lập, formula active được hiển thị và lọc với trạng thái `SIMULATING`; dữ liệu `isActive` dùng ở trang Công thức không thay đổi. Cột thao tác có `Giả lập`, `Sửa`, `Xóa`; `Giả lập` mở modal rộng chứa `SimulatorPanel` hiện tại cho formula được chọn. CRUD tiếp tục dùng shared localStorage state.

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
| `/parameters` | `ParameterManagementPage` | CRUD, tìm kiếm theo mã/tên và lọc tham số theo kiểu dữ liệu; route mặc định |
| `/formulas` | `FormulaManagementPage` | Xem công thức active và expression chi tiết |
| `/formulas-2` | `FormulaManagementPage2` | CRUD công thức với trường `Điều kiện áp dụng` trong form |
| `/formula-simulation` | `FormulaSimulationPage` | Tạo, CRUD và mở modal giả lập công thức |

Route index và route không khớp đều redirect về `/parameters`. Sidebar nhóm các route chính dưới parent `Quản trị`, với các item con `Tham số`, `Công thức`, `Công thức 2`, `Công thức giả lập`. `/formulas` và `/formulas-2` dùng chung active-expression/table primitives và localStorage state nhưng cấu hình form khác nhau. Một số mục như Tổng quan, Nguồn dữ liệu, Duyệt thay đổi, Báo cáo và Cấu hình chỉ là button, chưa có route.

## API, auth và biến môi trường

- Không tìm thấy API call, service layer hoặc API client trong `src`.
- Không có auth/permission thực tế. `admin.cle` trong header và `Maker`/`Checker` trong audit fields chỉ là dữ liệu hiển thị/mock.
- Không tìm thấy `import.meta.env`, `process.env` hoặc file `.env` trong codebase hiện tại.
- Frontend được build với base path `/cle/`; Vite asset URL và `BrowserRouter` cùng dùng base này.
- Khi deploy trên Tomcat, `WEB-INF/web.xml` forward 404 về `index.html` để React Router xử lý deep link; reverse proxy/static host khác cần rewrite tương đương.

## Quy tắc cập nhật tài liệu

- Feature/module/route mới: cập nhật file này với route, folder, state/service liên quan.
- API/service mới: cập nhật file này và `agent-handover.md`.
- Convention, shared component, form, auth hoặc state pattern mới: cập nhật `agent-handover.md`.
- Env/script/build/deploy thay đổi: cập nhật `setup-and-deploy.md` và lệnh quan trọng trong `README.md`.
- Technical debt hoặc workaround mới: cập nhật `review-notes.md`.
