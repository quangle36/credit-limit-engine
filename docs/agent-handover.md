# Agent Handover Guide

## Must follow

- Đọc `AGENTS.md` trước; đây là nguồn quy tắc ưu tiên của project.
- Giữ feature theo cấu trúc `src/pages/<feature>` và đăng ký route tập trung trong `src/routes.tsx`.
- Kiểm tra `src/components/ui` trước khi làm UI. Thiếu primitive shadcn/ui cần thiết thì cài đúng component bằng CLI; không dựng bản thay thế thủ công.
- Dùng Tailwind và token hiện có (`cle-blue`, `cle-border`, `cle-surface`, `cle-ink`); dùng `cn()` từ `src/lib/utils.ts` cho class có điều kiện.
- Dùng alias `@/` cho import mới. Không đổi hàng loạt import cũ chỉ để đồng bộ style.
- Thay đổi schema `Parameter`/`Formula` phải đi xuyên suốt `src/types.ts`, form, page/table, context usage và `src/data/mockData.ts`.
- `Parameter.value` phải giữ đúng runtime type: scalar, `null` hoặc scalar array. Không lưu array/number/boolean thành chuỗi chỉ để thuận tiện cho input; parse tại form boundary.
- `Parameter.mode` là nguồn sự thật cho cơ chế giá trị. `FIXED` phải có `ruleMapping = ""`; `EXPRESSION` phải có `value = null`. Không quay lại suy luận mode bằng regex trên expression.
- State dùng chung giữa các route phải đi qua `CleDataContext`; context tự đồng bộ CRUD vào localStorage versioned. Đây là persistence demo theo browser/origin, không được mô tả như đã lưu backend.
- Giữ parser, validation, autocomplete và evaluator đồng bộ khi đổi expression language.
- Khi thêm hàm, cập nhật metadata/snippet trong `EXPRESSION_FUNCTIONS`, arity validation, evaluator và mock coverage `EXPRESSION_REQUIRED_COVERAGE_016`; không chỉ thêm Monaco suggestion.
- Không thêm thư viện, state manager, API client hay test framework khi chưa có yêu cầu/đồng ý rõ ràng.
- Chỉ sửa phạm vi liên quan; workspace có thể đang chứa thay đổi chưa commit của người dùng.

## Thêm màn hình mới

1. Tìm page tương tự trong `src/pages` và component dùng lại trong `src/components`.
2. Kiểm tra/cài shadcn/ui primitive còn thiếu.
3. Tạo feature folder `src/pages/<feature>` và export page component.
4. Thêm `id`, `path`, `element` vào `src/routes.tsx`; cập nhật `AppRouteId`.
5. Nếu cần điều hướng, thêm `NavLink` trong `src/components/Sidebar.tsx`; không tạo route map thứ hai.
6. Nếu dùng shared state, mở rộng `src/state/CleDataContext.tsx` với type rõ ràng và cân nhắc bump `CLE_STORAGE_VERSION` khi schema persisted thay đổi.
7. Có empty/error/loading state phù hợp với nguồn dữ liệu.
8. Cập nhật `docs/codebase-overview.md` và Recent implementation notes bên dưới.

## Thêm component mới

1. Tìm trong `src/components/ui` và `src/components` trước.
2. Component generic dùng nhiều feature đặt ở `src/components`; component đặc thù đặt cạnh page.
3. Dùng shadcn/ui primitive, props typed, semantic HTML, keyboard/focus behavior và `className` khi cần mở rộng.
4. Không sửa trực tiếp generated primitive trong `src/components/ui` để giải quyết một yêu cầu chỉ thuộc một feature, trừ khi thay đổi thật sự là global.

## Thêm API/service mới

Hiện chưa có pattern API. Khi backend được nối vào:

1. Không gọi `fetch`/Axios trực tiếp trong presentational component.
2. Tạo service theo feature hoặc `src/services` sau khi thống nhất convention; type request/response rõ ràng.
3. Base URL lấy từ biến môi trường Vite (`VITE_*`), không hard-code URL/token.
4. Phân biệt server state với UI state; không nhét cache API vào `CleDataContext` nếu không có lý do rõ ràng.
5. Xử lý loading/error/empty/retry tại boundary phù hợp.
6. Cập nhật `docs/codebase-overview.md`, file này và `docs/setup-and-deploy.md` nếu có env mới.

## Thêm form mới

- `AGENTS.md` yêu cầu React Hook Form + Zod + shadcn Form cho form mới. Các form hiện hữu (`ParameterForm.tsx`, `FormulaForm.tsx`) vẫn là controlled form bằng `useState`; không copy pattern này một cách máy móc.
- Nếu task chỉ sửa nhỏ form hiện hữu, giữ diff tập trung; nếu migrate form, cần thống nhất và thêm dependencies trước.
- Luôn có label, validation message, trạng thái submit và vô hiệu hóa submit khi expression không hợp lệ.
- Với expression, tái sử dụng `src/components/ExpressionEditor.tsx`; không tự regex-validate một cú pháp song song.
- Với parameter value, `String Array`/`Number Array` phân tách bằng dấu phẩy và `Date` là `YYYY-MM-DD`; kiểu `Array` hỗn hợp không còn được hỗ trợ. Lỗi parse phải chặn submit và hiển thị cạnh field.
- Form parameter chỉ render một nhánh theo shadcn `Switch`: input value cho `FIXED`, `ExpressionEditor` cho `EXPRESSION`; kiểu dữ liệu vẫn là kiểu của giá trị/output ở cả hai mode.
- Form parameter không hiển thị trường trạng thái. Khi parameter được công thức active tham chiếu trực tiếp hoặc gián tiếp, giữ khóa kiểu dữ liệu, ngày hiệu lực và switch cơ chế xác định giá trị trong chế độ sửa.
- Khi sửa parameter, trường `Mã tham số` luôn bị khóa; chỉ cho phép nhập mã khi tạo mới.
- Các mã dữ liệu đầu vào hệ thống được nhận diện tập trung tại `src/lib/system-input-parameters.ts`: form hiển thị nhãn nhận diện, bảng chỉ cho xem và vô hiệu hóa thao tác sửa/xóa. Chế độ xem giữ nguyên trạng thái switch nhưng khóa toàn bộ form.
- Nhóm `System` là nhóm phụ ảo cho các mã dữ liệu đầu vào, được lấy qua `getParameterGroups()`. Không đổi `Parameter.group` hoặc nhân bản parameter để đưa biến vào `System`; bảng và Expression Editor hỗ trợ một parameter thuộc đồng thời nhóm chính và nhóm phụ.

## Loading, error và empty state

- Client action dài như đọc/ghi Excel dùng trạng thái loading và disable action; tham khảo `SimulatorPanel.tsx`.
- Lỗi cần hiển thị gần action gây lỗi, không nuốt exception.
- Danh sách/page không có dữ liệu cần empty state rõ ràng. `FormulaSimulationPage.tsx` có ví dụ; `DataTable.tsx` hiện chưa tự render empty state.
- Chưa có server loading/error convention vì chưa có API.
- Thanh công cụ tại `/parameters` dùng `Toolbar.tsx` ở chế độ controlled để tìm theo mã/tên, lọc kiểu dữ liệu và đặt lại; kết quả rỗng được truyền thông báo phù hợp vào `DataTable`.

## Auth và permission

Chưa có auth/permission. Tên `admin.cle`, avatar và audit fields chỉ là mock UI. Không dùng chúng để bảo vệ route/action. Khi thêm auth, cần xác định route guard, permission model và nguồn session trước khi implement.

## File nhạy cảm cần đọc trước khi sửa

- `AGENTS.md`: quy tắc project và nghĩa vụ cập nhật docs.
- `src/routes.tsx`, `src/App.tsx`, `src/components/Sidebar.tsx`: route/layout/navigation phải nhất quán.
- `src/types.ts`, `src/data/mockData.ts`, `src/state/CleDataContext.tsx`: schema, seed và shared localStorage state.
- `src/pages/formula-management/FormulaTableSection.tsx`: bảng formula dùng chung; `formulaScope="active"` giới hạn hai trang quản trị ở công thức active, còn trang giả lập dùng `formulaScope="all"` để mọi formula, bao gồm `hm_ntb` active, đều có thể chạy giả lập. Prop `activeStatusOverride="SIMULATING"` chỉ đổi trạng thái hiển thị/lọc tại trang giả lập, không đổi `isActive` trong shared state. Các cấu hình `showCreateButton`, `showConditionField` và `onSimulate` quyết định capability theo từng route. Không dựng thêm một bảng formula song song.
- `src/components/DataTable.tsx`: khung bảng dùng chung ôm theo chiều cao nội dung với `shrink`, tối đa bằng phần chiều cao còn lại của viewport rồi cuộn dọc/ngang bên trong bảng và giữ header cột sticky. Page chứa bảng và các wrapper trung gian phải duy trì chuỗi `h-full/min-h-0/flex` để không tạo scrollbar dọc ở `main`.
- `src/lib/expression-language.ts`: grammar/evaluator ảnh hưởng cả editor và simulator.
- `src/components/ExpressionEditor.tsx`: Monaco language, autocomplete, validation và read-only highlight.
- `src/pages/formula-management/SimulatorPanel.tsx`: dependency expansion, input ordering và Excel contract.
- `src/data/mockData.ts`: nhóm `Expression Test` là regression fixture thủ công cho toàn bộ toán tử/hàm.
- `src/styles.css`, `tailwind.config.js`, `components.json`: theme và shadcn setup.

## Không được làm

- Mock CRUD và active formula được giữ qua reload bằng localStorage. Không coi đây là persistence backend hoặc dữ liệu dùng chung giữa browser/thiết bị.
- Không hard-code secret, token, base URL, permission hoặc environment-specific value.
- Không thêm cú pháp ở editor mà quên evaluator, hoặc ngược lại.
- Không làm mất quy ước Excel: một dòng là một case, `Kết quả` ở cột cuối, UI chỉ hydrate case đầu tiên.
- Không tạo component UI phổ biến bằng markup custom khi shadcn/ui đã có hoặc có thể cài.
- Không đổi global config/theme vì một chỉnh sửa cục bộ.
- Không giả định các button sidebar/toolbar chưa nối logic là tính năng hoạt động.
- Không dùng `any` hoặc `@ts-ignore` để né type error.

## Checklist trước khi bàn giao

- [ ] Đã kiểm tra component/feature tương tự.
- [ ] Route, sidebar và shared state nhất quán.
- [ ] Types, mock data, forms và table cùng schema.
- [ ] Có validation và loading/error/empty state cần thiết.
- [ ] Đã chạy script phù hợp trong `package.json`, tối thiểu `npm run build` cho code change.
- [ ] Đã cập nhật đúng file trong `docs`.

## Recent implementation notes

### 2026-07-02 - Phân loại tham số hệ thống và biểu thức

- Feature: Thêm cột `Loại` trong bảng quản trị tham số.
- Files changed: `src/pages/parameter-management/ParameterManagementPage.tsx`, `docs/codebase-overview.md`, `docs/agent-handover.md`, `AGENTS.md`.
- Route/API related: Chỉ thay đổi UI tại `/parameters`; không có API.
- Pattern used: Suy ra loại từ `ruleMapping`; source path viết hoa dạng `CUSTOMER.AGE` là biến hệ thống, các mapping còn lại là biến biểu thức.
- Known issues: Quy ước phân loại phụ thuộc format source path hiện tại; khi backend cung cấp metadata loại biến, nên dùng field từ API.
- Follow-up: Đồng bộ contract phân loại khi tích hợp backend.

### 2026-07-01 - Tài liệu bàn giao codebase frontend

- Feature: Review toàn bộ frontend và chuẩn hóa tài liệu cho coding agent.
- Files changed: `docs/README.md`, `docs/codebase-overview.md`, `docs/agent-handover.md`, `docs/review-notes.md`, `docs/setup-and-deploy.md`.
- Route/API related: Ghi nhận 4 route hiện có; chưa có API/service.
- Pattern used: Tài liệu ngắn theo code thực tế, chỉ rõ current pattern và target convention.
- Known issues: Persistence hiện chỉ là localStorage phục vụ demo; chưa có test/lint/auth/API hay đồng bộ server.
- Follow-up: Cập nhật entry mới sau mỗi feature hoặc fix quan trọng.
