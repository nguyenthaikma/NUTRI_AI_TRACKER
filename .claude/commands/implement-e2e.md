# Implement E2E Test Automation

Sinh Playwright test code cho TC regression test bằng skill `e2e-templates`.

**Nếu không có argument**, báo lỗi:

```text
Cú pháp: /implement-e2e TC_E2E_NN
Ví dụ:   /implement-e2e TC_E2E_01
         /implement-e2e TC_E2E_15
```

## Quy trình

### 1. Parse & validate argument

- Extract `TC_ID` từ argument (phải match `TC_E2E_\d+`)
- Nếu không hợp lệ → báo lỗi với cú pháp đúng

### 2. Tìm file TC

```bash
find "test/testcase/Regression Test" -name "<TC_ID>.md" | head -1
```

Nếu không tìm thấy:

```text
Không tìm thấy file TC cho <TC_ID>.
Available TCs: xem test/testcase/Regression Test/E2E_testcase_list.md
```

### 3. Đọc nội dung TC và invoke skill `e2e-templates`

Đọc file TC tại `test/testcase/Regression Test/<TC_ID>.md` và invoke skill `e2e-templates` với context:

- TC content (toàn bộ nội dung file TC)
- Metadata từ `test/testcase/Regression Test/E2E_testcase_list.md` (group, actor, US liên quan, priority)
- **Output folder**: `test/automation/tests/regression/<tc-id>/` (kebab-case, VD: `tc-e2e-01/`)
- **POM reference**: `test/automation/tests/red-cards/` — follow cùng file structure và coding style
- **Auth pattern**: inject auth bằng `injectAuthStore(context, tokenJson)` từ `test/automation/utils/auth-helper.ts`
  - Token env vars: `TOKEN_EMPLOYEE`, `TOKEN_PM`, `TOKEN_HR_ADMIN`, `TOKEN_TEAM_MANAGER`, `TOKEN_DIRECTOR`, `TOKEN_BOD`
  - Đọc từ `test/automation/.env`
- **Base URL**: `BASE_URL` trong `test/automation/.env`
- **Không dùng login UI** — chỉ inject localStorage auth-store

Skill sẽ tạo:

- `test/automation/tests/regression/<tc-id>/<tc-id>.spec.ts` — test spec
- `test/automation/tests/regression/<tc-id>/pages/` — Page Object classes cho màn hình liên quan (nếu chưa có)

### 4. Thông báo kết quả

Sau khi sinh code xong:

```text
✅ E2E automation generated: <TC_ID>
   Spec: test/automation/tests/regression/<tc-id>/<tc-id>.spec.ts
   Run:  npx playwright test test/automation/tests/regression/<tc-id>/
```
