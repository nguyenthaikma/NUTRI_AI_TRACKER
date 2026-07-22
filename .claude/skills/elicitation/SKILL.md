---
name: "elicitation"
description: "Conduct structured requirements elicitation sessions. Auto-detects context: Basic mode (for PRD/UserStories phase — covers vision, actors, scope, constraints) or Detail mode (for US Spec/API phase — covers business rules, flows, edge cases, data). Outputs to elicitation-log.md + suggests document updates. Use when: (1) Starting a new project or epic and need to gather initial requirements, (2) Discovering gaps in existing requirements, (3) Clarifying ambiguous business rules before writing specs, (4) Expanding scope with new requirements."
---

# Elicitation

## Metadata

- **Output**: `docs/requirements/elicitation-log.md`
- **Templates**: `.claude/templates/requirement/elicitation-tmpl.yaml`
- **Output format**: `.claude/rules/markdownlint-output.md` (markdownlint compliance)

## SKILL GOAL

Dẫn dắt buổi thu thập yêu cầu có cấu trúc: đặt câu hỏi để khai thác thông tin còn thiếu, ghi nhận Q&A, sau đó append session vào `elicitation-log.md`.

---

## WORKFLOW

### Phase 1: Xác định Scope & Mode

Nếu caller đã truyền mode và scope (ví dụ: "Detail Mode for US-3.1") → dùng trực tiếp, không hỏi lại.

Nếu thiếu:

- **Mode chưa rõ** → Hỏi 1 câu: _"Buổi elicitation này phục vụ giai đoạn nào — thu thập yêu cầu ban đầu (Basic: PRD/UserStories) hay làm rõ chi tiết cho feature cụ thể (Detail: US Spec/API Spec)?"_
- **Scope chưa rõ** → Hỏi 1 câu: _"Scope của session này là gì? (Toàn bộ dự án / Epic X / US-X.Y)"_

Sau khi xác định xong → đọc context docs (PRD, UserStories, BusinessFlows) để tránh hỏi lại những gì đã có tài liệu.

---

### Phase 2: Đặt câu hỏi

Chuẩn bị danh sách câu hỏi từ gaps dựa trên mode và scope (AI tự phân tích nội bộ, không hiển thị ra ngoài).

#### Nguyên tắc hỏi

- Tối đa **5–7 câu/lượt** — không overwhelm
- Ưu tiên gaps **Critical và High impact** trước
- Câu hỏi tập trung vào **"what"** và **"why"**, không suggest solution
- Câu hỏi phải **open-ended** để khuyến khích elaboration

Với mỗi câu trả lời nhận được:

- **Confirm understanding**: _"Tôi hiểu là... Đúng không?"_
- **Probe deeper** nếu mơ hồ: _"Bạn có thể cho ví dụ cụ thể không?"_
- **Ghi nhận loại**: Decision (đã confirm rõ) | Assumption (tạm giả định) | Open Item (chưa có câu trả lời)

## Kết thúc session khi: user nói "đủ rồi" / đã cover Critical+High gaps / sau ≈15–20 câu

### Phase 3: Ghi Log

1. Hiển thị summary Q&A đã thu thập trong session
2. Hỏi confirm: _"Bạn có muốn điều chỉnh gì trước khi tôi lưu vào elicitation-log.md không?"_
3. Sau khi user confirm → append session vào `docs/requirements/elicitation-log.md` theo template `elicitation-tmpl.yaml`

Ghi đủ các sections:

- **Session Header**: date, mode, scope, trigger
- **Context Summary**: tóm tắt tài liệu đã có trước session
- **Q&A Log**: toàn bộ câu hỏi + câu trả lời + loại (Decision / Assumption / Open Item)
- **Requirements Found**: FR / BR / NFR mới phát hiện (chỉ những gì CHƯA có trong tài liệu)
- **Open Items**: câu hỏi chưa có câu trả lời đủ rõ

---

## KEY PRINCIPLES

1. **Mode-aware** — Câu hỏi PHẢI match giai đoạn tài liệu đang làm
2. **Scope-first** — Xác định scope rõ trước khi đặt câu hỏi đầu tiên
3. **Gap-driven** — Không hỏi những gì đã có rõ ràng trong tài liệu hiện có
4. **Progressive disclosure** — Critical gaps trước, nice-to-have sau
5. **Non-prescriptive** — Hỏi về "what" và "why", không suggest solution hay implementation
6. **Document everything** — Capture decisions, assumptions, open items — không chỉ câu trả lời
7. **Confirm before write** — KHÔNG ghi file trước khi user approve summary
