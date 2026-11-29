//#region PasswordRules
/// <summary>
/// [AUTH]
/// Tô xanh từng điều kiện mật khẩu ngay khi gõ ([data-password-rules] = id ô mật khẩu)
/// và báo hai ô có khớp nhau không ([data-password-match]). Chỉ để gợi ý: máy chủ vẫn kiểm tra bằng PasswordPolicy.
/// Điều kiện giữ đúng như PasswordPolicy.cs: ít nhất 8 ký tự, có chữ hoa, chữ thường và chữ số.
/// </summary>
//#endregion
document.addEventListener('DOMContentLoaded', () => {
    const RULES = {
        length: value => value.length >= 8,
        case: value => /\p{Lu}/u.test(value) && /\p{Ll}/u.test(value),
        digit: value => /\p{Nd}/u.test(value)
    };

    //#region Điều kiện
    document.querySelectorAll('[data-password-rules]').forEach(list => {
        const input = document.getElementById(list.dataset.passwordRules);
        if (!input) return;

        const update = () => {
            list.querySelectorAll('[data-rule]').forEach(item => {
                const ok = RULES[item.dataset.rule]?.(input.value) ?? false;
                item.classList.toggle('is-ok', ok);
                const state = item.querySelector('[data-rule-state]');
                if (state) state.textContent = ok ? ', đã đạt' : ', chưa đạt';
            });
        };
        input.addEventListener('input', update);
        update();
    });
    //#endregion

    //#region Hai ô khớp nhau
    document.querySelectorAll('[data-password-match]').forEach(note => {
        const password = document.getElementById(note.dataset.passwordMatch);
        const confirm = document.getElementById(note.dataset.passwordConfirm);
        if (!password || !confirm) return;

        const update = () => {
            if (!confirm.value) {
                note.hidden = true;
                return;
            }
            const same = confirm.value === password.value;
            note.hidden = false;
            note.className = 'reset-match ' + (same ? 'is-ok' : 'is-bad');
            note.textContent = same ? '✓ Hai mật khẩu khớp nhau' : '✗ Chưa khớp với mật khẩu mới';
        };
        password.addEventListener('input', update);
        confirm.addEventListener('input', update);
    });
    //#endregion
});
