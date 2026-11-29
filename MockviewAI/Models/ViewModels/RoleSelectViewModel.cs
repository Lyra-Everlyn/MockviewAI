namespace MockviewAI.Models.ViewModels
{
    /// <summary>
    /// [IT-ROLES]
    /// Dữ liệu cho partial _RoleSelect: ô chọn vị trí ứng tuyển (Onboarding, Chỉnh sửa hồ sơ).
    /// </summary>
    public class RoleSelectViewModel
    {
        /// <summary>id của thẻ select (label for=...).</summary>
        public string Id { get; init; } = string.Empty;

        /// <summary>Tên trường gửi lên form.</summary>
        public string Name { get; init; } = "TargetPosition";

        /// <summary>Giá trị đang lưu trong hồ sơ; giá trị cũ không có trong danh mục vẫn được giữ làm một lựa chọn.</summary>
        public string? Selected { get; init; }

        /// <summary>true: bắt buộc chọn (Onboarding); false: được để trống (Chỉnh sửa hồ sơ).</summary>
        public bool Required { get; init; }
    }
}
