---
name: markdownlint-output
description: Rules for AI-generated markdown files to pass markdownlint. Apply whenever writing any .md output file.
---

# Markdownlint Output Rules

Mọi file `.md` do AI sinh ra phải pass `markdownlint-cli2` với config tại `.markdownlint.jsonc`.

## Checklist trước khi ghi file

| Rule  | Yêu cầu                                                | Ví dụ sai                          | Ví dụ đúng                                            |
| ----- | ------------------------------------------------------ | ---------------------------------- | ----------------------------------------------------- |
| MD041 | Dòng đầu tiên (sau YAML frontmatter nếu có) phải là H1 | Bắt đầu bằng `>` hoặc text         | `# Tiêu đề`                                           |
| MD040 | Mọi fenced code block phải có language                 | ` ``` `                            | ` ```bash ` hoặc ` ```text `                          |
| MD022 | Heading phải có blank line trước VÀ sau                | `text\n## H2\ntext`                | `text\n\n## H2\n\ntext`                               |
| MD031 | Code fence phải có blank line trước VÀ sau             | `text\n```bash`                    | `text\n\n```bash`                                     |
| MD032 | List phải có blank line trước VÀ sau                   | `text\n- item`                     | `text\n\n- item`                                      |
| MD049 | Dùng `_italic_` (underscore), KHÔNG dùng `*italic*`    | `*chú ý*`                          | `_chú ý_`                                             |
| MD034 | Không dùng bare URL                                    | `http://example.com`               | `<http://example.com>` hoặc `[label](url)`            |
| MD026 | Heading không có dấu `:` cuối                          | `## Mô tả:`                        | `## Mô tả`                                            |
| MD028 | Không có blank line bên trong blockquote               | `> line\n>\n> line`                | `> line\n>\n> line` — OK nếu dùng `>` trên dòng trống |
| MD036 | Không dùng bold thay heading                           | `**Lưu ý**` (standalone paragraph) | `### Lưu ý`                                           |

## Language identifiers phổ biến

Khi không chắc dùng language nào, dùng `text`:

| Nội dung                     | Language                    |
| ---------------------------- | --------------------------- |
| Shell commands               | `bash`                      |
| Python                       | `python`                    |
| TypeScript/JavaScript        | `typescript` / `javascript` |
| SQL                          | `sql`                       |
| JSON                         | `json`                      |
| YAML                         | `yaml`                      |
| Mermaid diagram              | `mermaid`                   |
| File tree / cấu trúc thư mục | `text`                      |
| Pseudo-code, plain text      | `text`                      |

## Lưu ý đặc biệt

- YAML frontmatter (giữa `---`) không tính là nội dung — H1 phải là dòng đầu tiên SAU frontmatter
- Heading trùng tên dưới **cùng parent section** là lỗi MD024 — đổi tên hoặc thêm số thứ tự (3.1, 3.2…)
- Code block lồng trong list: indent đúng theo list level, vẫn cần blank line trước/sau
