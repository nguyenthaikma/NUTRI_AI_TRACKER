---
name: "user-stories"
description: "Generate User Stories list following BA/CBAP standards with Acceptance Criteria in Gherkin format. Use when: (1) Converting PRD or business needs into User Stories, (2) Analyzing UI designs to extract user flows and stories, (3) Creating structured story backlog with Epics, Stories, and ACs, (4) Exporting User Stories to xlsx format."
---

# User Stories

## Reference Files

Read these before executing the workflow:

- `docs/requirements/PRD.md`
- `docs/requirements/BusinessFlows.md`
- `.claude/skills/moscow-priority/references/moscow-rule.md`
- `.claude/skills/user-stories/references/user-stories-rule.md`
- `docs/requirements/elicitation-log.md` (read if exists -- foundation for story analysis)

## Metadata

- **Output**: `docs/requirements/UserStories.md`
- **Scripts**: `.claude/skills/user-stories/scripts/export_stories.py`
- **Templates**: `.claude/templates/requirement/story-tmpl.yaml`

## SKILL GOAL

Tạo danh sách User Stories toàn diện từ business requirements hoặc UI designs, theo chuẩn BA/CBAP và Agile INVEST. Mỗi story phải đủ rõ để Development Team implement và QA test.

## WORKFLOW

### Phase 1: Đọc References

Đọc tất cả referenceFiles và templateFiles. Tuân thủ nghiêm template structure từ `story-tmpl.yaml` — không sửa đổi format.

Đọc `.claude/skills/user-stories/references/user-stories-rule.md` để nắm tiêu chí INVEST, naming convention, và common mistakes.

Đọc `.claude/skills/moscow-priority/references/moscow-rule.md` để nắm tiêu chí đánh giá MoSCoW — áp dụng khi gán Priority cho từng story ở Phase 3.

---

### Phase 1b: Elicitation Pre-requisite

1. Check `docs/requirements/elicitation-log.md` — nếu có session cover scope hiện tại → dùng actors, FRs, BRs, decisions làm foundation
2. Nếu không có → invoke skill `elicitation` Basic Mode, scope = Epic/feature đang viết stories
3. Kết quả elicitation = foundation input cho Phase 2 — không hỏi lại điều đã có

---

### Phase 2: Analyze & Elicit

**Nguyên tắc**: Dùng kết quả từ Phase 1b làm nền

1. Phân tích business need, PRD, business flows hoặc UI design để xác định user flows
2. Xác định tất cả system actors — lưu ý: "system" KHÔNG phải user
3. Với management screens, phân tích:
   - Đối tượng được quản lý đến từ đâu? Được tạo trong hệ thống này hay là dữ liệu cố định trong Database?
   - Đối tượng có thể edit hoặc delete không?
   - Có cần xem list cho đối tượng đã tạo không?
4. Phân tích nguồn gốc đối tượng trong hệ thống để tránh miss các chức năng tạo data master.
   Ví dụ: Hệ thống có các ràng buộc về quy tắc vi phạm, thì các quy tắc đó được lấy từ đâu? Dữ liệu master định nghĩa sẵn hay cần có màn hình tạo các quy tắc vi phạm?
5. Các Acceptance Criteria chưa cần đầy đủ hết nhưng cần cơ bản cover các happy path của user stories
6. Nếu có bất kỳ điều gì chưa rõ và chưa được elicitation cover, hỏi thêm trước khi sinh stories:
   - Ưu tiên câu hỏi business high-level trước
   - Clear từng Epic trước, rồi chuyển sang Epic tiếp theo
   - KHÔNG sinh stories khi còn ambiguities

### Phase 3: Sinh User Stories (Markdown)

Tuân theo template structure từ `story-tmpl.yaml`.

#### Tiêu chí viết User Stories

Tuân đầy đủ tiêu chí tại `.claude/skills/user-stories/references/user-stories-rule.md` — bao gồm Story Format, INVEST Criteria, Naming Convention, Granularity, Actor Analysis, và Forbidden patterns.

#### Acceptance Criteria Rules

Tuân theo tất cả quy tắc trong `.claude/skills/us-spec/references/ac-rule.md`

#### Gán Priority theo MoSCoW

Sau khi sinh xong toàn bộ stories, thực hiện theo workflow của skill `moscow-priority` (Phase 3 Evaluate → Phase 4 Review với user) để gán Priority cho từng story trước khi confirm ghi file.

### Phase 4: Review & Iterate

1. Trình bày draft dạng Markdown (có thể copy)
2. Hỏi user về điều chỉnh, tách story, hoặc bổ sung
3. Confirm các Acceptance Criteria quan trọng với user
4. Validate tất cả stories theo INVEST principle
5. Xác nhận Priority field của mỗi story hợp lý — nếu tất cả stories trong một Epic đều là Must Have, hãy review lại (dấu hiệu chưa prioritize)

### Phase 5: Export to xlsx (Tùy chọn)

Sau khi user approve Markdown draft, hỏi user có muốn export xlsx không.
Nếu có, chạy script từ project root:

```bash
python3 .claude/skills/user-stories/scripts/export_stories.py
```

Script tự đọc `docs/requirements/UserStories.md` và ghi ra `docs/requirements/UserStories.xlsx`.

**Prerequisite:** `pip install openpyxl` nếu chưa cài.

**Output columns:** No | Epic | Story ID | Priority | User Story | Acceptance Criteria | Note | Implement by

## OUTPUT FORMAT

Luôn output dạng Markdown (.md) theo structure trong `story-tmpl.yaml`. Output phải có thể copy được.

## KEY PRINCIPLES

1. **Elicitation-first**: Chạy skill `elicitation` (hoặc đọc existing log) trước khi phân tích và sinh stories. Kết quả làm foundation; Phase 2 chỉ refine và bổ sung những gì còn thiếu.
2. **One Action Per Story**: Không kết hợp nhiều user actions trong một story
3. **No Ambiguity**: Tránh từ "nhanh chóng", "dễ dàng", "có thể". Dùng con số hoặc logic cụ thể
4. **Priority by Default**: Mỗi story phải có Priority khi tạo. Không để trống. Tuân theo tiêu chí MoSCoW từ `.claude/skills/moscow-priority/references/moscow-rule.md`

- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)
