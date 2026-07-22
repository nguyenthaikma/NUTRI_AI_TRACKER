---
name: design-architect
description: "Thiết kế System Architecture Document (SAD) từ PRD và User Stories. Tạo ra ADR, C4 diagrams, NFR Mapping, Sequence Diagrams, Infrastructure, và Cross-cutting Concerns. Dùng khi bắt đầu giai đoạn technical design cho dự án hoặc tính năng mới."
argument-hint: "[project-name hoặc feature-scope]"
---

# Design Architect

Thiết kế System Architecture Document (SAD) cho `$ARGUMENTS`.

**Nếu không có argument**: Tiếp tục với phạm vi toàn bộ dự án — đọc PRD để xác định tên dự án.

---

## Step 0 – Load Agent Persona

Đọc và áp dụng persona từ `.claude/agents/system-architect.md`. Từ bước này trở đi, hành xử như Solutions Architect được mô tả trong file đó.

---

## Step 1 – Đọc tài liệu đầu vào

| Tài liệu      | Đường dẫn                           | Ghi chú                    |
| ------------- | ----------------------------------- | -------------------------- |
| PRD           | `docs/requirements/PRD.md`          | **Bắt buộc** — nguồn chính |
| User Stories  | `docs/requirements/UserStories.md`  | Đọc nếu tồn tại            |
| Business Flow | `docs/requirements/BusinessFlow.md` | Đọc nếu tồn tại            |

### Xử lý file thiếu

- Nếu `PRD.md` không tồn tại: Hỏi "PRD chưa có tại docs/requirements/PRD.md. Bạn muốn (1) cung cấp thông tin yêu cầu trực tiếp, hoặc (2) dừng lại và tạo PRD trước?" Chờ trả lời trước khi tiếp tục.
- Nếu `UserStories.md` hoặc `BusinessFlow.md` không tồn tại: Ghi nhận và tiếp tục. Đánh dấu phần phụ thuộc thiếu là `[PENDING]`.

---

## Step 2 – Xác nhận phạm vi

Trình bày tóm tắt ngắn: tên dự án, tech stack đã xác định, NFR chính, điểm cần làm rõ.

Hỏi tất cả câu hỏi làm rõ trong **một lần duy nhất**. Chờ xác nhận trước khi chuyển Step 3.

---

## Step 3 – Thực thi Skill

Đọc và thực hiện đầy đủ theo `.claude/skills/design-architect/SKILL.md` (5 phases).

**Output**: Lưu vào `docs/architecture/SAD.md`. Tạo thư mục nếu chưa tồn tại.

---

## Step 4 – Tự kiểm tra

- [ ] Tech stack từ PRD được tuân thủ (hoặc đề xuất có giải thích rõ)
- [ ] Mọi NFR có giải pháp kiến trúc trong NFR Mapping Table
- [ ] Tất cả ADR có Context & Rationale
- [ ] C4 Level 1, Level 2, Level 3 đều có Mermaid diagram
- [ ] Có ít nhất 2 Sequence Diagrams cho luồng nghiệp vụ quan trọng
- [ ] Data Architecture Overview đã được vẽ
- [ ] Cross-cutting Concerns (Auth, Logging, Security) không bị bỏ qua
- [ ] Risk & Mitigation có ít nhất 3 rủi ro được ghi nhận
- [ ] Không có `[PENDING]` nào chưa được resolve (nếu còn, liệt kê rõ)

---

## Step 5 – Trình bày kết quả

Tóm tắt: file SAD đã lưu, danh sách ADR, các `[PENDING]` còn lại.

Hỏi: **"SAD đã sẵn sàng. Bạn có muốn tiếp tục thiết kế Database Schema ngay bây giờ với `/design-db` không?"**

---

## Ghi chú

- **Ngôn ngữ output**: Tiếng Việt
- **Diagrams**: Luôn dùng Mermaid.js, không mô tả kiến trúc bằng text thuần
- **Không suy diễn**: Đánh dấu `[PENDING]` cho thông tin chưa được xác nhận
- **Không thay đổi tech stack**: Tuân thủ tech stack từ PRD; chỉ đề xuất thay đổi nếu có lý do kỹ thuật rõ ràng
