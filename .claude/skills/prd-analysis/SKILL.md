---
name: "prd-analysis"
description: "Generate Product Requirements Document (PRD) with Goals, Success Metrics, Target Users, Functional/Non-functional Requirements. Use when starting a new project or feature to document comprehensive product requirements following BA/CBAP standards."
---

# Prd Analysis

## Reference Files

Read these before executing the workflow:

- `docs/requirements/elicitation-log.md` (read if exists -- foundation for PRD)
- `docs/requirements/business_flow.md` (read if exists)

## Metadata

- **Output**: `docs/requirements/PRD.md`
- **Templates**: `.claude/templates/requirement/prd_tmp.yaml`

## SKILL GOAL

Tạo Product Requirements Document (PRD) toàn diện làm nền tảng cho tất cả artifacts phát triển tiếp theo (User Stories, Specs, APIs). PRD phải rõ ràng, đầy đủ và actionable cho cả stakeholders và development team.

## KHI NÀO DÙNG SKILL NÀY

- Bắt đầu dự án mới hoặc feature lớn
- Cần document product requirements toàn diện
- Chuyển đổi business ideas thành structured requirements
- Tạo nền tảng cho User Stories và technical specs

## WORKFLOW

### Phase 1: Kiểm tra Project Brief

Kiểm tra xem Project Brief đã tồn tại chưa:

- Nếu **CÓ** → Đọc và dùng để populate Goals và Background
- Nếu **KHÔNG** → Đề xuất tạo Project Brief trước (cung cấp essential foundation)
- Nếu user muốn tiếp tục ngay → Chuyển sang Phase 2a

---

### Phase 2: Elicitation Pre-requisite

1. Check `docs/requirements/elicitation-log.md` — nếu có session cover scope PRD hiện tại → dùng FRs, BRs, NFRs, decisions làm foundation.
2. Nếu không có → invoke skill `elicitation` Basic Mode, scope = tên dự án/feature đang làm PRD
3. Kết quả elicitation = foundation input cho Phase 2b — không hỏi lại điều đã có

---

### Phase 3: Interactive Elicitation (Refinement)

**Mục tiêu**: Làm mịn và bổ sung thêm những gì elicitation chưa cover, theo đúng cấu trúc của `prd_tmp.yaml`.

**Nguyên tắc**: Trước mỗi section dưới đây, kiểm tra xem elicitation đã cung cấp thông tin chưa:

- **Đã có từ elicitation** → Trình bày lại thông tin đó để user confirm/bổ sung, không hỏi lại từ đầu
- **Chưa có** → Hỏi như bình thường

1. **Goals and Background Context**
   - Confirm/refine desired outcomes (Goals — bullet list)
   - Confirm/refine problem context (Background — 1-2 đoạn)

2. **Success Metrics**
   - Confirm/refine KPIs từ elicitation
   - Bổ sung thêm: "Có KPI nào khác cần đo không?"

3. **Target Users & Personas**
   - Confirm actors/stakeholders từ elicitation
   - Bổ sung: behavioral patterns, pain points, system implications cho từng persona

4. **Functional Requirements (FR)**
   - Review FRs từ elicitation, nhóm lại theo feature
   - Bổ sung: Business Rules cho từng FR nếu chưa có
   - Bổ sung: FRs còn thiếu chưa được elicitation capture
   - Có thể tham khảo các domain tương tự hoặc hệ thống tương tư để gợi ý các giải pháp tương ứng hoặc đề xuất các chức năng đáp ứng được bussiness need. Các tham khảo này cần được confirm lại, user xác nhận đồng ý thì mới thêm vào FR

5. **Non-Functional Requirements (NFR)**
   - Review NFRs từ elicitation
   - Bổ sung: Performance, Security, Scalability với metrics cụ thể (e.g., "Load time < 3s")

6. **Out of Scope**
   - Confirm sản phẩm MVP mong muốn là gì, sẽ có những chức năng nào
   - Để từ đó xác định các vấn đề Out of Scope

7. **UI Design Goals**
   - Section này thường không có trong elicitation → Hỏi trực tiếp:
     - Overall UX vision, key interaction paradigms, core screens, accessibility

8. **Technical Assumptions**
   - Review constraints từ elicitation (tech stack, timeline, compliance)
   - Bổ sung: Repository structure, service architecture, testing requirements

---

### Phase 4: Điền vào Template

**Mục tiêu**: Map tổng hợp kết quả từ elicitation + Interactive Elicitation vào từng section của `prd_tmp.yaml`.

| Input Source                             | PRD Section trong `prd_tmp.yaml`           |
| ---------------------------------------- | ------------------------------------------ |
| Vision + Goals từ elicitation & Phase 2b | Section 1.1: Goals                         |
| Background context tổng hợp              | Section 1.2: Background Context            |
| KPIs đã confirm                          | Section 2: Success Metrics                 |
| Actors + persona details                 | Section 3: Target Users & Personas         |
| FRs + BRs tổng hợp, nhóm theo feature    | Section 4.1: Functional Requirements       |
| NFRs tổng hợp với metrics                | Section 4.2: Non-Functional Requirements   |
| Scope boundary                           | Section 5: Out of Scope                    |
| UX goals từ Phase 2b                     | Section 6: UI Design Goals                 |
| Constraints tech/timeline                | Section 7: Technical Assumptions           |
| Open items từ elicitation                | Đánh dấu `[PENDING]` tại section tương ứng |

> **Khi gặp Open Item**: Điền `[PENDING — <mô tả ngắn gọn câu hỏi chưa trả lời>]` vào section tương ứng để track rõ ràng.

---

### Phase 5: Tạo PRD

Dùng template structure từ `prd_tmp.yaml` để tạo output Markdown. Output phải:

- Rõ ràng, không mơ hồ
- Phù hợp cho cả stakeholders và dev team

---

### Phase 6: Review & Iterate

Sau khi trình bày draft:

- Hỏi user về điều chỉnh hoặc bổ sung
- Refine theo feedback
- Đảm bảo tất cả sections đầy đủ
- Giải quyết [PENDING] items nếu user có thể cung cấp câu trả lời

## KEY PRINCIPLES

1. **Elicitation-first**: Chạy skill `elicitation` (hoặc đọc existing log) trước Interactive Elicitation. Kết quả làm foundation
2. **No Hallucination**: Nếu thông tin chưa rõ, đánh dấu [PENDING] hoặc hỏi user — không tự suy diễn
3. **Professional Language**: Rõ ràng, không mơ hồ, phù hợp cho cả stakeholders và dev team
4. Tài liệu output tuyệt đối tuân thủ theo template, không được tự suy diễn, thêm bớt nội dung

- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)
