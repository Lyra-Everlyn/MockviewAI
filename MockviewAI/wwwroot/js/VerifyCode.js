//#region VerifyCode
/// <summary>
/// [AUTH] 
/// Ô nhập mã OTP 6 số (xác thực đăng ký, khôi phục mật khẩu): tự nhảy ô, dán cả mã, phím mũi tên / Backspace,
/// ghép mã vào input ẩn #finalCode trước khi gửi. Màn hình chờ do _SubmitLoading.js lo.
/// Nút "Gửi lại mã" (#otpResend): đếm ngược 60 giây, gọi data-resend-url, mã mới thay mã cũ.
/// </summary>
//#endregion
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('verifyForm');
    const finalCode = document.getElementById('finalCode');
    if (!form || !finalCode) return;

    const inputs = [...form.querySelectorAll('.otp-input')];
    const message = document.getElementById('otp-message');
    if (!inputs.length) return;

    //#region Helpers
    const digitsOnly = value => value.replace(/[^0-9]/g, '');
    const focusInput = index => {
        const input = inputs[index];
        if (!input) return;
        input.focus();
        input.select();
    };
    const clearMessage = () => {
        if (message) message.textContent = '';
        inputs.forEach(input => input.removeAttribute('aria-invalid'));
    };
    // Điền nhiều chữ số từ vị trí start; dán đủ 6 số thì điền từ ô đầu
    const fill = (start, raw) => {
        const digits = digitsOnly(raw);
        if (!digits) return;
        const from = digits.length >= inputs.length ? 0 : start;
        digits.slice(0, inputs.length - from).split('').forEach((digit, offset) => {
            inputs[from + offset].value = digit;
        });
        focusInput(Math.min(from + digits.length, inputs.length - 1));
        clearMessage();
    };
    //#endregion

    //#region Sự kiện từng ô
    inputs.forEach((input, index) => {
        input.addEventListener('input', event => {
            if (event.isComposing) return;
            const digits = digitsOnly(input.value);
            if (digits.length > 1) {
                input.value = '';
                fill(index, digits);
            } else {
                input.value = digits;
                if (digits && index < inputs.length - 1) focusInput(index + 1);
                clearMessage();
            }
        });
        // Bộ gõ tiếng Việt (IME) chỉ báo giá trị cuối ở compositionend
        input.addEventListener('compositionend', () => {
            const digits = digitsOnly(input.value);
            if (digits.length > 1) { input.value = ''; fill(index, digits); }
            else { input.value = digits; if (digits && index < inputs.length - 1) focusInput(index + 1); }
        });
        input.addEventListener('focus', () => input.select());
        input.addEventListener('keydown', event => {
            if (event.key === 'Backspace' && !input.value && index > 0) {
                event.preventDefault();
                inputs[index - 1].value = '';
                focusInput(index - 1);
            } else if (event.key === 'ArrowLeft' && index > 0) {
                event.preventDefault(); focusInput(index - 1);
            } else if (event.key === 'ArrowRight' && index < inputs.length - 1) {
                event.preventDefault(); focusInput(index + 1);
            }
        });
        input.addEventListener('paste', event => {
            event.preventDefault();
            const raw = event.clipboardData?.getData('text') ?? '';
            if (!digitsOnly(raw)) return;
            fill(index, raw);
        });
    });
    //#endregion

    //#region Gửi form
    // Ghép mã trước khi listener của _SubmitLoading.js chạy
    form.addEventListener('submit', event => {
        const code = inputs.map(input => digitsOnly(input.value).slice(0, 1)).join('');
        if (code.length !== inputs.length) {
            event.preventDefault();
            if (message) message.textContent = 'Vui lòng nhập đủ 6 chữ số.';
            const firstEmpty = inputs.findIndex(input => !digitsOnly(input.value));
            if (firstEmpty >= 0) {
                inputs[firstEmpty].setAttribute('aria-invalid', 'true');
                focusInput(firstEmpty);
            }
            return;
        }
        finalCode.value = code;
    });
    //#endregion

    //#region Gửi lại mã
    const resend = document.getElementById('otpResend');
    const btnResend = document.getElementById('btnResend');
    if (!resend || !btnResend) return;

    const RESEND_SECONDS = 60;
    const resendLabel = document.getElementById('resendLabel');
    const resendStatus = document.getElementById('otpResendStatus');
    const restartLink = document.getElementById('resendRestart');
    const token = form.querySelector('input[name="__RequestVerificationToken"]')?.value ?? '';
    let countdown = null;

    const showStatus = (text, kind) => {
        resendStatus.textContent = text;
        resendStatus.className = 'otp-resend__status' + (kind ? ' is-' + kind : '');
        resendStatus.hidden = !text;
    };

    // Mã vừa được gửi khi vào trang: chờ đủ 60 giây mới cho gửi lại
    const startCountdown = () => {
        let left = RESEND_SECONDS;
        btnResend.disabled = true;
        resendLabel.textContent = `Gửi lại sau ${left} giây`;
        clearInterval(countdown);
        countdown = setInterval(() => {
            left -= 1;
            if (left > 0) {
                resendLabel.textContent = `Gửi lại sau ${left} giây`;
                return;
            }
            clearInterval(countdown);
            btnResend.disabled = false;
            resendLabel.textContent = 'Gửi lại mã';
        }, 1000);
    };

    btnResend.addEventListener('click', async () => {
        btnResend.disabled = true;
        resendLabel.textContent = 'Đang gửi...';
        showStatus('', null);
        try {
            const body = new FormData();
            body.append('email', resend.dataset.email || '');
            body.append('__RequestVerificationToken', token);
            const response = await fetch(resend.dataset.resendUrl, { method: 'POST', body, credentials: 'same-origin' });
            if (response.status === 429) throw new Error('Bạn thao tác quá nhiều lần. Vui lòng thử lại sau ít phút.');
            const result = await response.json();

            if (result.success) {
                inputs.forEach(input => { input.value = ''; });
                clearMessage();
                focusInput(0);
                showStatus(result.message, 'success');
                startCountdown();
                return;
            }
            showStatus(result.message, 'error');
            if (result.expired && restartLink) {
                btnResend.hidden = true;
                restartLink.hidden = false;
                return;
            }
            startCountdown();
        } catch (error) {
            // Lỗi mạng / phản hồi không phải JSON thì báo chung; lỗi 429 dùng câu đã soạn ở trên
            const known = error instanceof Error && !(error instanceof TypeError) && !(error instanceof SyntaxError);
            showStatus(known ? error.message : 'Không gửi được mã. Vui lòng thử lại.', 'error');
            btnResend.disabled = false;
            resendLabel.textContent = 'Gửi lại mã';
        }
    });

    startCountdown();
    //#endregion
});
