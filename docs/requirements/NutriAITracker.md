# PRODUCT REQUIREMENTS DOCUMENT (PRD)

**Project Name:** NutriAITracker (Tên tạm thời)

**Platform:** Mobile (iOS/Android - React Native)

**Core Concept:** Ứng dụng theo dõi sức khỏe và dinh dưỡng tự động bằng AI, sử dụng hình ảnh và giọng nói để bóc tách dữ liệu (Macros). Ứng dụng tập trung vào việc phân tích thói quen và duy trì lộ trình sức khỏe dài hạn thông qua một trợ lý AI chủ động.

---

## 1. Vấn đề & Tầm nhìn (Problem & Vision)

### 1.1. Vấn đề

Việc theo dõi dinh dưỡng hiện nay đòi hỏi quá nhiều thao tác thủ công (tìm món trong database, nhập từng chỉ số, cân đo khẩu phần). Rào cản này khiến người dùng bỏ cuộc chỉ sau vài ngày.

### 1.2. Tầm nhìn

Cho phép người dùng ghi nhận (log) một bữa ăn **nhanh nhất có thể** — chỉ bằng **1 nút chụp ảnh**, **1 dòng text nhanh**, hoặc **1 câu voice** — và để AI đảm nhận toàn bộ việc bóc tách dữ liệu dinh dưỡng. Tốc độ và sự đơn giản là kim chỉ nam cho mọi quyết định UX.

---

## 2. Mục tiêu ứng dụng (App Goals)

- Giảm thiểu tối đa thao tác nhập liệu thủ công của người dùng.
- Theo dõi sức khỏe và dinh dưỡng dài hạn (tuần/tháng/năm), kết hợp phân tích ngữ cảnh từng bữa ăn (sáng/trưa/tối/ăn vặt) để xây dựng bức tranh toàn cảnh về thói quen ăn uống.
- Đưa ra lời khuyên cá nhân hóa, định hướng thói quen dựa trên chuỗi dữ liệu dài hạn thay vì chỉ đánh giá trên 1 ngày đơn lẻ.

---

## 3. Người dùng mục tiêu (Target Users)

| Nhóm            | Mô tả                                                                              | Nhu cầu chính                          |
| --------------- | ---------------------------------------------------------------------------------- | -------------------------------------- |
| Người dùng phổ thông | Cá nhân muốn theo dõi sức khỏe/dinh dưỡng của bản thân một cách đơn giản | Log nhanh, không phức tạp, ít thao tác |

Ứng dụng _không_ nhắm tới các nhóm chuyên sâu (gymer tính macro chính xác, bệnh nhân cần chế độ y tế) ở giai đoạn MVP.

---

## 4. Actors

| Actor         | Mô tả                                            |
| ------------- | ------------------------------------------------ |
| Người dùng cuối | Actor duy nhất — tự sử dụng app cho chính mình |

MVP chỉ có một actor. Không có vai trò admin, huấn luyện viên, hay người thân theo dõi hộ.

---

## 5. Thước đo thành công (Success Metrics)

| Metric              | Mô tả                                                         | Ghi chú                                  |
| ------------------- | ------------------------------------------------------------- | ---------------------------------------- |
| Độ chính xác AI    | Mức độ AI bóc tách đúng món ăn và chỉ số dinh dưỡng      | Ngưỡng % mục tiêu _cần định lượng_ |
| Số bữa ăn log/ngày | Số bữa ăn trung bình mỗi người dùng ghi nhận mỗi ngày | Phản ánh mức độ gắn bó (engagement)  |

---

## 6. Phạm vi (Scope)

### 6.1. Trong phạm vi MVP (In Scope)

- Phase 1 → Phase 3 (xem mục 12).
- Đa phương thức nhập liệu: camera/ảnh, voice, text.
- Xử lý AI bóc tách macros.
- Lưu trữ dữ liệu local trên thiết bị.
- Xem danh sách bữa ăn đã log theo ngày và xem chi tiết bữa ăn.
- Dashboard analytics dài hạn + AI Coach.
- Đa ngôn ngữ: tiếng Việt + tiếng Anh.

### 6.2. Ngoài phạm vi MVP (Out of Scope)

- Phase 4: Backend (ExpressJS) và đồng bộ local↔cloud.
- Đăng nhập/tài khoản người dùng.
- Onboarding nhập profile để tự tính DailyGoal (dự kiến phase sau).
- Chỉnh sửa tay/xóa bữa ăn đã log.
- Giới hạn hoặc tính phí số lần gọi AI.

---

## 7. Tính năng cốt lõi (MVP Features)

### 7.1. Đa phương thức nhập liệu (Multimodal Input)

- **Camera/Photo:** Chụp ảnh trực tiếp hoặc tải lên từ thư viện. App tự động nén ảnh trước khi xử lý.
- **Voice to Text:** Thu âm giọng nói để mô tả bữa ăn.
- **Text:** Nhập tay thủ công (fallback).

### 7.2. Xử lý AI (AI Processing Layer)

- Gửi dữ liệu (Ảnh Base64 / Text) lên hệ thống AI (Gemini / OpenAI).
- AI bóc tách và trả về định dạng JSON chuẩn (Tên món, Calories, Protein, Fat, Carbs, Đánh giá ngắn).
- **Yêu cầu kết nối mạng:** luồng xử lý AI bắt buộc phải có internet (xem NFR mục 10).

### 7.3. Sửa kết quả AI qua Re-prompt

- Khi AI bóc tách sai, người dùng chỉnh sửa bằng cách **mô tả lại** (text hoặc voice), ví dụ _"không phải phở bò, là phở gà"_, và AI tính toán lại.
- MVP **không** cho phép sửa tay trực tiếp từng chỉ số macros.

### 7.4. Lưu trữ dữ liệu (Local Storage)

- **Giai đoạn 1 (Local):** Lưu trữ dữ liệu trên thiết bị bằng `expo-sqlite`. Ảnh được lưu vào Local Directory của máy.
- **Giai đoạn 2 (Cloud):** Dữ liệu sẵn sàng để đồng bộ lên Backend thông qua kiến trúc Repository Pattern (Phase 4).

### 7.5. Quản lý bữa ăn đã log

- Xem danh sách bữa ăn đã log theo từng ngày.
- Xem chi tiết một bữa ăn (món, macros, ảnh, đánh giá AI).
- _Chưa hỗ trợ_ xóa hoặc sửa tay ở MVP.

### 7.6. Phân tích & Trợ lý chủ động (Long-term Tracking & Proactive Coach)

- Hiển thị Dashboard báo cáo tiến độ nạp Calo/Macros theo ngày, tuần và tháng.
- **AI Coach:** Truy xuất dữ liệu lịch sử dài hạn để đưa ra gợi ý (ví dụ: _"Tuần này bạn đang thiếu 30% lượng chất xơ so với mục tiêu, tối nay hãy bổ sung thêm rau xanh"_).

---

## 8. Ngôn ngữ & Bản địa hóa (i18n)

- Hỗ trợ song ngữ **tiếng Việt** và **tiếng Anh** ngay từ MVP.

---

## 9. Quyền riêng tư & Ràng buộc (Privacy & Constraints)

- MVP **không yêu cầu đăng nhập/tài khoản**; dữ liệu gắn với thiết bị.
- Dữ liệu bữa ăn được lưu **local** trên máy người dùng.
- App **gửi dữ liệu (ảnh/text) lên dịch vụ AI bên thứ ba** (Gemini/OpenAI) để xử lý — cần cân nhắc yếu tố quyền riêng tư của dữ liệu sức khỏe.
- MVP **miễn phí hoàn toàn**.

---

## 10. Yêu cầu phi chức năng (Non-Functional Requirements)

- **NFR-01 — Kết nối mạng:** App yêu cầu internet để thực hiện xử lý AI. Không theo mô hình "offline-first".
- **NFR-02 — Chi phí:** MVP miễn phí, chưa áp dụng giới hạn/tính phí số lần gọi AI (dự kiến cân nhắc ở phase sau do chi phí API).
- **NFR-03 — Bảo mật API key:** Ở MVP app gọi AI trực tiếp; Phase 4 sẽ chuyển logic gọi AI lên backend để giấu API key.
- **NFR-04 — Trải nghiệm:** Tối ưu cho tốc độ log tối thiểu số thao tác.

---

## 11. Tech Stack (Công nghệ sử dụng)

### 11.1. Frontend (Mobile — MVP)

- **Framework:** React Native (Expo) + TypeScript.
- **State Management:** Zustand.
- **Local Database:** `expo-sqlite`.
- **Architecture:** Repository Pattern (tách biệt UI và Data để dễ dàng gắn Backend sau này).
- **Navigation:** Expo Router.
- **i18n:** Đa ngôn ngữ Việt + Anh.

### 11.2. Backend (Phase 4 — Post-MVP)

- **Framework:** ExpressJS (Node.js) + TypeScript.
- **Database:** PostgreSQL.
- **Vai trò:** Đồng bộ dữ liệu local↔cloud và chuyển logic gọi AI lên server.

---

## 12. Cấu trúc Data Model dự kiến (Core Models)

1. **Meal:** `id`, `timestamp` (thời gian ăn), `mealType` (sáng/trưa/tối/snack), `foodName`, `imageUri` (đường dẫn local), `calories`, `protein`, `fat`, `carbs`, `aiFeedback`.
2. **DailyGoal:** Mục tiêu cá nhân hóa của người dùng (tổng Calo, Macro).
3. **UserProfile** _(phase sau)_: Thông tin người dùng (tuổi, cân nặng, chiều cao, mục tiêu tăng/giảm cân) dùng để tính `DailyGoal`.

---

## 13. Các giai đoạn phát triển (Phases)

- **Phase 1 (MVP Local):** Khởi tạo dự án React Native. Xây dựng cấu trúc thư mục, Repository Pattern, UI màn hình Home và Camera. Lưu dữ liệu cứng vào SQLite.
- **Phase 2 (AI Integration):** Tích hợp gọi API AI trực tiếp từ App. Hoàn thiện luồng: Chụp ảnh -> AI xử lý -> Lưu DB.
- **Phase 3 (Analytics):** Xây dựng Dashboard biểu đồ dài hạn và tính năng AI Coach.
- **Phase 4 (Backend Migration):** Xây dựng ExpressJS/PostgreSQL Backend. Chuyển đổi logic gọi AI lên server, thực hiện đồng bộ dữ liệu (Sync) giữa Local và Cloud.

---

## Changelog

| Ngày       | Thay đổi                                                                                                                                            |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-07-22 | Cập nhật sau elicitation session (Basic): thêm Problem/Vision, Target Users, Actors, Success Metrics, Scope, i18n, Privacy, NFR; bỏ "Offline-First"; chốt backend ExpressJS; thêm quản lý bữa ăn (xem danh sách/chi tiết) và model `UserProfile`. |
