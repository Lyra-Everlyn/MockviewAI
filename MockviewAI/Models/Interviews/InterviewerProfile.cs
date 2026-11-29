namespace MockviewAI.Models.Interviews
{
    /// <summary>
    /// [INTERVIEWER]
    /// Một người phỏng vấn ảo. Danh sách đầy đủ nằm trong InterviewerCatalog.
    /// </summary>
    public class InterviewerProfile
    {
        /// <summary>Khoá gửi từ form và lưu vào InterviewSession.Interviewer, vd "nam".</summary>
        public string Key { get; init; } = string.Empty;

        /// <summary>Tên hiển thị, vd "Nam".</summary>
        public string Name { get; init; } = string.Empty;

        /// <summary>Vai trò đầy đủ, vd "Trưởng nhóm kỹ thuật (Tech Lead)". Dùng trong phòng phỏng vấn và prompt AI.</summary>
        public string Role { get; init; } = string.Empty;

        /// <summary>Vai trò ngắn cho viên thông tin, vd "Tech Lead".</summary>
        public string ShortRole { get; init; } = string.Empty;

        /// <summary>Phạm vi câu hỏi, hiện ở thẻ chọn người phỏng vấn (trang Tạo buổi).</summary>
        public string Focus { get; init; } = string.Empty;
    }
}
