# Elicitation Log — NutriAITracker

> Nhật ký các buổi thu thập yêu cầu. Mỗi session được append vào cuối file, phân tách bằng đường kẻ ngang.

---

## Elicitation Session — NutriAITracker (MVP) (Basic Mode) — 2026-07-23

### Session Header

| Field   | Value                                                              |
| ------- | ------------------------------------------------------------------ |
| Date    | 2026-07-23                                                         |
| Mode    | Basic                                                              |
| Scope   | Toàn bộ dự án (MVP)                                                |
| Trigger | Làm rõ vision, người dùng, phạm vi và ràng buộc để hoàn thiện PRD |

### Context tại thời điểm session

- PRD `NutriAITracker.md` đã tồn tại (bản sơ bộ) — mô tả tốt tính năng cốt lõi và tech stack, nhưng thiếu vision/problem, target users, success metrics, scope boundaries.
- Chưa có User Stories, Business Flows, hay spec chi tiết.
- Assumption ban đầu trong PRD: kiến trúc "Offline-First" và backend "Node.js" chung chung — cả hai được làm rõ/điều chỉnh trong session này.

### Q&A Log

| #  | Câu hỏi                        | Câu trả lời                                                                                   | Loại       | Ghi chú                                          |
| -- | ------------------------------ | --------------------------------------------------------------------------------------------- | ---------- | ------------------------------------------------ |
| 1  | Vấn đề cốt lõi / động lực     | Theo dõi sức khỏe _nhanh nhất_: 1 nút chụp / 1 dòng text / 1 câu voice                     | Decision   | Kim chỉ nam của UX                               |
| 2  | Người dùng mục tiêu           | Người dùng phổ thông, theo dõi sức khỏe cá nhân đơn giản                                  | Decision   | Không nhắm gymer/bệnh nhân chuyên sâu           |
| 3  | Success metrics                | Độ chính xác AI + số bữa ăn log mỗi ngày                                                 | Decision   | Ngưỡng % chính xác chưa định lượng            |
| 4  | Phạm vi MVP                    | Phase 1→3 (gồm Analytics + AI Coach); Phase 4 để sau                                          | Decision   | Backend/Sync ngoài MVP                           |
| 5  | Xử lý khi AI bóc tách sai    | Người dùng sửa qua re-prompt                                                                 | Decision   | Chi tiết ở câu 7                                 |
| 6  | Privacy & tài khoản           | MVP không cần login, lưu local, có gửi dữ liệu lên AI bên thứ 3                          | Decision   | Dữ liệu sức khỏe nhạy cảm                     |
| 7  | Cơ chế sửa kết quả AI       | Chỉ re-prompt (nói/gõ thêm), không sửa tay số liệu                                        | Decision   |                                                  |
| 8  | Thiết lập DailyGoal            | Onboarding nhập profile (tuổi/cân nặng/chiều cao/mục tiêu) → tính goal; có thể chưa vào MVP | Assumption | Đánh dấu post-MVP                                |
| 9  | Offline vs AI                  | App bắt buộc cần mạng — bỏ định hướng "Offline-First"                                     | Decision   | PRD mục 2.3 sai, cần sửa                        |
| 10 | Actors ngoài người dùng      | Chỉ 1 actor (người dùng cuối)                                                               | Decision   |                                                  |
| 11 | Ngôn ngữ & nền tảng          | Song ngữ Việt + Anh (i18n từ MVP); React Native iOS + Android                                | Decision   |                                                  |
| 12 | Mô hình kinh doanh            | MVP miễn phí; giới hạn/tính phí gọi AI để sau                                             | Decision   |                                                  |
| 13 | Backend tương lai (Phase 4)   | ExpressJS                                                                                     | Decision   | Sync local↔cloud, chuyển gọi AI lên server     |
| 14 | Quản lý bữa ăn đã log      | MVP chỉ xem danh sách theo ngày + xem chi tiết; chưa có xóa; sửa = re-prompt              | Decision   | Xóa/sửa tay để phase sau                        |

### Requirements phát hiện

#### Functional Requirements (FR) mới

- **FR-MVP-01**: Xem danh sách bữa ăn đã log theo ngày.
- **FR-MVP-02**: Xem chi tiết một bữa ăn đã log.
- **FR-MVP-03**: Đa ngôn ngữ (i18n) tiếng Việt + tiếng Anh ngay từ MVP.
- **FR-MVP-04**: Onboarding nhập profile người dùng (tuổi/cân nặng/chiều cao/mục tiêu) để tính DailyGoal — _đánh dấu post-MVP / phase sau_.

#### Business Rules (BR) mới

- **BR-MVP-01**: Người dùng chỉ chỉnh sửa kết quả bóc tách của AI thông qua re-prompt (mô tả lại bằng text/voice); không cho sửa tay trực tiếp các chỉ số macros.
- **BR-MVP-02**: MVP không yêu cầu đăng nhập/tài khoản; mọi dữ liệu gắn với thiết bị (local).

#### Non-Functional Requirements (NFR) mới

- **NFR-01**: App yêu cầu kết nối mạng để thực hiện xử lý AI (bãi bỏ định hướng "Offline-First" trong PRD hiện tại).
- **NFR-02**: MVP miễn phí; chưa áp dụng giới hạn hoặc tính phí số lần gọi AI.
- **NFR-03**: Kiến trúc tương lai (Phase 4) dùng backend ExpressJS để đồng bộ local↔cloud và chuyển logic gọi AI lên server (giấu API key).
- **NFR-04**: Bổ sung data model `UserProfile` phục vụ tính DailyGoal (phục vụ tính năng onboarding phase sau).

### Impact Analysis — PRD sections cần update

| PRD Section                         | Hành động  | Nội dung gợi ý                                                                                                              |
| ----------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------- |
| Thêm mới: Problem & Vision          | Tạo mới    | Vấn đề: theo dõi sức khỏe hiện tại quá chậm/thủ công → giải pháp: log siêu nhanh bằng ảnh/voice/text                  |
| Thêm mới: Target Users              | Tạo mới    | Người dùng phổ thông theo dõi sức khỏe cá nhân, ưu tiên tốc độ & đơn giản                                             |
| Thêm mới: Success Metrics           | Tạo mới    | Độ chính xác AI + số bữa ăn log/ngày (cần định lượng ngưỡng chính xác)                                                |
| Thêm mới: Scope (In/Out)            | Tạo mới    | MVP = Phase 1→3; Phase 4 (Backend/Sync) ngoài MVP; onboarding/goal có thể để sau                                          |
| 2.3 Lưu trữ dữ liệu                | Cập nhật   | Bỏ "Offline-First"; nêu rõ app yêu cầu mạng cho xử lý AI; local storage vẫn dùng để lưu bữa ăn                       |
| 2.4 Phân tích & Trợ lý            | Cập nhật   | Bổ sung FR xem danh sách bữa ăn theo ngày + xem chi tiết                                                                  |
| 4. Data Model                       | Cập nhật   | Bổ sung `UserProfile` (cho DailyGoal); ghi chú goal onboarding là phase sau                                                |
| 5. Phases (Phase 4)                 | Cập nhật   | Chốt backend = ExpressJS (thay "Node.js" chung chung)                                                                       |
| Thêm mới: Actors                    | Tạo mới    | 1 actor duy nhất: người dùng cuối                                                                                          |
| Thêm mới: i18n & Constraints        | Tạo mới    | Song ngữ Việt + Anh; MVP không login; MVP miễn phí                                                                       |

### Open Items

| # | Câu hỏi chưa trả lời                                                        | Owner     | Priority | Deadline |
| - | ---------------------------------------------------------------------------- | --------- | -------- | -------- |
| 1 | Ngưỡng % độ chính xác AI kỳ vọng (để đo được success metric #3)        | User / BA | High     | TBD      |
| 2 | Re-tooling agent/skill BE từ Python/FastAPI sang Node/ExpressJS (trước Phase 4) | Dev       | Medium   | Trước Phase 4 |
| 3 | Workflow skill giả định React + Vite (web), dự án là React Native (Expo) — cần điều chỉnh | Dev | Medium | TBD |

### Next Steps

1. Cập nhật PRD `NutriAITracker.md` theo bảng Impact Analysis — BA — Ngay sau session.
2. Chuyển sang tạo User Stories từ PRD đã cập nhật — BA — Sau khi PRD được duyệt.
3. Định lượng ngưỡng độ chính xác AI cho success metric — User/BA — Trước khi finalize success metrics.
4. Lên kế hoạch re-tooling toolchain (BE Node/Express + FE React Native) như một đợt riêng — Dev — Trước Phase 4.
