---
name: e2e-testcase
description: 'Thiết kế E2E Testcase Manual kiểm tra hành trình người dùng hoàn chỉnh trên UI. Sử dụng khi: (1) User mentions "E2E test", "test end-to-end", "testcase E2E", (2) User cung cấp Epic/Stories cần E2E test cases, (3) Kiểm tra luồng người dùng hoàn chỉnh từ trigger đến kết quả hiển thị trên UI, (4) Testing happy path, business error có chủ đích, user experience cases.'
---

# E2E Testcase

## Reference Files

- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)

## 1. Overview

Thiết kế E2E Testcase Manual, tập trung vào hành trình người dùng hoàn chỉnh qua toàn bộ hệ thống.

**Mindset**: Senior QC Manual với tư duy hành trình người dùng. Focus vào **điều người dùng thấy và làm được trên UI**: UI Action → UI State Change → Data hiển thị đúng. Verify kết quả hiện ra trên màn hình — **KHÔNG verify API response hay Database state** (đó là phạm vi IT Test).

Khi tư duy E2E, bạn phải:

- Tư duy theo góc độ USER EXPERIENCE (không phải technical integration)
- Kiểm tra TOÀN BỘ LUỒNG trên UI từ trigger đến postcondition
- Verify cả visual elements, messages, redirects, loading states

## 2. Usage

### Phase 1: Phân tích User Stories và AC

#### BẮT BUỘC đọc US Spec và Acceptance Criteria trước khi thiết kế test cases

Khi nhận US ID (ví dụ: US-1.1), đọc theo thứ tự:

1. **US Spec**: `docs/spec/us-{id}-*.md` — nguồn chính với business rules, flows, UI screens, ACs chi tiết
2. **UserStories.md**: `docs/requirements/UserStories.md` — nếu chưa có US Spec, dùng làm fallback

Khi nhận Epic/Stories, extract:

1. **Epic & Actor**: Epic nào? Ai thực hiện hành động?
2. **Trigger & Postconditions**: Điều gì khởi tạo luồng? Kết quả cuối cùng là gì?
3. **UI Screens**: Màn hình nào người dùng sẽ tương tác trong luồng này?
4. **Happy Path AC**: AC nào mô tả luồng thành công chính?
5. **Business Error AC**: AC nào mô tả lỗi có chủ đích, trigger business logic phức tạp?
6. **UX Behavior AC**: AC nào mô tả hành vi tương tác (reload, navigation, scroll, multiple tabs)?

##### Checklist khi phân tích

- [ ] Đã xác định đầy đủ các UI screens và navigation flow trong luồng
- [ ] Đã phân loại từng AC: Happy Path / Business Error / UX Case / Ngoài phạm vi
- [ ] Đã xác định UI state transitions quan trọng cần verify (popup, màn hình, danh sách)
- [ ] Đã document preconditions và postconditions cho từng luồng

### Phase 2: Thiết kế cấu trúc test

**In Scope:** Hành trình người dùng hoàn chỉnh trên UI, happy path flows, business error với complex logic, UX behavior (reload/navigation/scroll), dữ liệu hiển thị đúng trên UI xuyên suốt luồng.

**Out of Scope:** Simple validation errors, edge cases riêng lẻ (min/max length, format), unit logic, performance/load/security testing, error messages đơn thuần không ảnh hưởng flow.

#### Test Scenarios

- Happy path (luồng thành công hoàn chỉnh từ trigger đến postcondition)
- Business error có chủ đích (trigger xử lý đặc biệt, ảnh hưởng flow nghiệp vụ khác)
- UX cases (reload giữ state, back navigation, multiple tabs, network interruption)

### Phase 3: Viết test cases

#### See [templates/quality/testcase-it-e2e-tmpl.yaml](../../templates/quality/testcase-it-e2e-tmpl.yaml) for test case template and complete examples

##### See [tc-design.md](../design-tc/references/tc-design.md) for test scenario classification (Positive/Negative/Edge Cases), writing rules, and design techniques

**Một US = một file**: Tất cả testcases của cùng 1 US ghi vào cùng file. Nếu file đã tồn tại → CẬP NHẬT file hiện có, KHÔNG tạo file mới.

**Quy ước đánh số**: TC ID (`TC_E2E_##`) và No. field đều reset về 01/1 cho mỗi US mới.

**Detailed Examples**: See [references/examples.md](references/examples.md) for complete test case examples covering:

1. Happy Path — Luồng thành công hoàn chỉnh
2. Business Error — Lỗi có chủ đích trigger logic phức tạp
3. UX Case — Reload, back navigation, multiple tabs

### Phase 4: Review & Validate

#### See [references/checklists.md](references/checklists.md) for full review checklists

## 3. Tools

- Output: `test/testcase/sprint-{N}/E2E/US-{id}_e2e.md` (ví dụ: `test/testcase/sprint-1/E2E/US-3.1_e2e.md`)
- US Spec (primary): `docs/spec/us-{id}-*.md` — business rules, flows, UI screens, ACs chi tiết
- User Stories (fallback): `docs/requirements/UserStories.md`
- API Specs: `docs/api/` (tham khảo cấu trúc dữ liệu để viết Preconditions — KHÔNG dùng để verify trong Expected Results)
- Screen Specs: `docs/spec/screen/` (tham khảo UI screens, navigation, states)

> **Token efficiency**: Luôn dùng `Read` tool để đọc trực tiếp từ file path — KHÔNG nhận nội dung file paste sẵn trong prompt. Nếu caller đã truyền nội dung spec vào prompt, bỏ qua và tự đọc lại từ đường dẫn gốc.

## 4. Output Format

Chỉ sinh E2E Testcase dưới dạng file Markdown. Ngôn ngữ: **Tiếng Việt có dấu đầy đủ** (bắt buộc — không được viết tắt hoặc bỏ dấu). Văn phong: Chuẩn tài liệu kiểm thử.

Mỗi test case bắt buộc phải thể hiện rõ:

- Hành trình hoàn chỉnh từ trigger đến kết quả hiển thị trên UI
- Mỗi bước quan trọng được verify qua UI state (popup, màn hình, danh sách, dữ liệu hiển thị)
- Dữ liệu hiển thị trên UI đúng với những gì người dùng đã nhập / preconditions đã chuẩn bị

**Preconditions phải rõ ràng và chính xác** — KHÔNG dùng ngôn ngữ mơ hồ như "nếu cần", "có thể", "nên có". Mỗi precondition là điều kiện BẮT BUỘC phải thoả mãn trước khi chạy test, mô tả cụ thể: tên dữ liệu, số lượng, trạng thái.

**Expected Results CHỈ chứa UI verification** — KHÔNG chứa API response code, API endpoint, HTTP status, hay Database state.

### See [references/examples.md](references/examples.md) for complete test case examples

## 5. Key Principles

1. **E2E Focus**: Test hành trình người dùng hoàn chỉnh trên UI. Verify điều người dùng nhìn thấy và thao tác được — KHÔNG verify API response codes, HTTP status, hay Database state (những thứ này thuộc phạm vi IT Test).

2. **UI Data Consistency**: Verify dữ liệu hiển thị trên UI nhất quán xuyên suốt luồng — sau khi tạo/sửa/xóa, UI phản ánh đúng kết quả. Không cần check qua API hay DB để confirm.

3. **Test Independence**: Mỗi testcase phải chạy độc lập. Preconditions tự đủ, không tham chiếu testcase khác. Test data dùng unique identifiers.

4. **Completeness**: Cover happy path, business error có chủ đích, UX behavior. KHÔNG cover simple validation hay edge cases đơn lẻ.

5. **No Hallucination**: Đánh dấu `[PENDING]` khi thông tin chưa rõ. Không tự suy diễn business logic.

6. **Clarity**: Test case tự giải thích, steps rõ ràng với test data thực tế, expected results verify đầy đủ UI state và dữ liệu hiển thị.

7. **Realism**: Test trên real environment với real user data. Test responsive (mobile/desktop).

## 6. Common Pitfalls

### See [references/common-pitfalls.md](references/common-pitfalls.md) for full list including critical lessons learned

## 7. Next Steps

After completing E2E test cases, suggest:

1. Execute test cases trên staging environment với real data
2. Report bugs found và link back to test case ID
3. Review E2E coverage với team — đảm bảo tất cả Happy Path AC đều được cover
4. Verify data cleanup sau mỗi test để đảm bảo environment state consistent
