using MockviewAI.Models.Interviews;

namespace MockviewAI.Services.Interviews
{
    /// <summary>
    /// [INTERVIEWER]
    /// Nguồn duy nhất cho thông tin 3 người phỏng vấn (tên, vai trò, phạm vi câu hỏi).
    /// Service, view và prompt AI đều đọc từ đây; đổi tên hay vai trò chỉ cần sửa một chỗ.
    /// </summary>
    public static class InterviewerCatalog
    {
        #region Khoá
        public const string HrKey = "linh";
        public const string TechLeadKey = "nam";
        public const string ManagerKey = "an";
        #endregion

        #region Danh mục
        public static readonly IReadOnlyList<InterviewerProfile> All = new List<InterviewerProfile>
        {
            new() { Key = HrKey, Name = "Linh", Role = "Chuyên viên tuyển dụng (HR)", ShortRole = "HR",
                    Focus = "Giới thiệu bản thân, động lực, làm việc nhóm." },
            new() { Key = TechLeadKey, Name = "Nam", Role = "Trưởng nhóm kỹ thuật (Tech Lead)", ShortRole = "Tech Lead",
                    Focus = "Chuyên môn theo vị trí: lập trình, kiểm thử, phân tích." },
            new() { Key = ManagerKey, Name = "An", Role = "Quản lý dự án (Project Manager)", ShortRole = "Project Manager",
                    Focus = "Deadline, ưu tiên công việc, xử lý tình huống." }
        };
        #endregion

        #region Tra cứu
        /// <summary>Tìm theo khoá (đúng chữ thường như form gửi); không có thì trả null.</summary>
        public static InterviewerProfile? Find(string? key) => All.FirstOrDefault(p => p.Key == key);

        /// <summary>Tìm theo tên hiển thị (view chỉ nhận tên từ ViewModel); không có thì trả null.</summary>
        public static InterviewerProfile? FindByName(string? name) => All.FirstOrDefault(p => p.Name == name);

        /// <summary>Lấy theo khoá đã lưu trong buổi phỏng vấn; khoá lạ là dữ liệu hỏng nên báo lỗi.</summary>
        public static InterviewerProfile Get(string key) =>
            Find(key) ?? throw new KeyNotFoundException($"Không có người phỏng vấn với khoá '{key}'.");

        /// <summary>Tên hiển thị; khoá lạ thì trả lại chính khoá (hoặc "Unknown" khi rỗng) để trang lịch sử không lỗi.</summary>
        public static string NameOf(string? key) => Find(key)?.Name ?? (string.IsNullOrEmpty(key) ? "Unknown" : key);
        #endregion
    }
}
