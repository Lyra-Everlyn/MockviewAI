namespace MockviewAI.Models.ViewModels
{
    /// <summary>
    /// [IT-ROLES]
    /// Dữ liệu trang Tạo buổi phỏng vấn: các nhóm vị trí và chế độ mở sẵn.
    /// Controller dựng sẵn để view không phải gọi service.
    /// </summary>
    public class InterviewCreateViewModel
    {
        /// <summary>true khi mở trang từ nút "Thực chiến" (?mode=live).</summary>
        public bool StartLive { get; init; }

        /// <summary>Vị trí được chọn sẵn: vị trí trong hồ sơ, không có thì vị trí mặc định.</summary>
        public string DefaultRoleKey { get; init; } = string.Empty;

        /// <summary>Khoá vị trí trong hồ sơ người dùng; null khi hồ sơ trống hoặc ghi vị trí ngoài danh mục. Có thì gợi ý từ CV không tự đổi lựa chọn.</summary>
        public string? ProfileRoleKey { get; init; }

        /// <summary>Các nhóm vị trí theo thứ tự hiển thị.</summary>
        public List<RoleGroupOption> RoleGroups { get; init; } = new();

        public int RoleCount => RoleGroups.Sum(g => g.Roles.Count);
    }

    /// <summary>Một nhóm vị trí, vd "Phát triển phần mềm".</summary>
    public class RoleGroupOption
    {
        public string Name { get; init; } = string.Empty;
        public List<RoleOption> Roles { get; init; } = new();
    }

    /// <summary>Một vị trí trên form.</summary>
    public class RoleOption
    {
        public string Key { get; init; } = string.Empty;
        public string Name { get; init; } = string.Empty;

        /// <summary>Bộ đề chưa có câu kỹ thuật cho vị trí này: chọn Nam thì AI soạn câu kỹ thuật (JS đổi chữ màn hình chờ).</summary>
        public bool NeedsAiTechQuestions { get; init; }
    }
}
