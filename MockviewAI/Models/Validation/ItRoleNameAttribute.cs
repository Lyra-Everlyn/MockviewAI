using System.ComponentModel.DataAnnotations;
using MockviewAI.Services.InterviewQuestions;

namespace MockviewAI.Models.Validation
{
    /// <summary>
    /// [IT-ROLES]
    /// Giá trị phải là tên một trong 15 vị trí của ItRoleCatalog. Chuỗi rỗng để [Required] xử lý.
    /// </summary>
    [AttributeUsage(AttributeTargets.Property)]
    public sealed class ItRoleNameAttribute : ValidationAttribute
    {
        public ItRoleNameAttribute() : base("Vui lòng chọn vị trí trong danh sách.") { }

        public override bool IsValid(object? value) =>
            value is not string name || string.IsNullOrWhiteSpace(name) || ItRoleCatalog.FindByName(name) != null;
    }
}
