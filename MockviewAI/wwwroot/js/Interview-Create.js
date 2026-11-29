//#region Interview-Create
/// <summary>
/// [AI-INTERVIEW]
/// Trang Tạo buổi luyện: cập nhật thẻ "Buổi của bạn" theo lựa chọn, tô thanh số câu,
/// gợi ý vị trí từ CV và gửi kèm CV mặc định nếu người dùng bật.
/// </summary>
//#endregion
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('createSessionForm');
    if (!form) return;

    const get = id => document.getElementById(id);
    const selected = name => form.querySelector(`input[name="${name}"]:checked`);
    const countInput = get('questionCountInput');

    //#region [INTERVIEWER] CV mặc định
    // Có CV mặc định trên trình duyệt thì hiện công tắc "Hỏi theo CV của tôi", gửi kèm khi bắt đầu
    const cvPicker = get('cvPicker');
    const cvPickerName = get('cvPickerName');
    const cvPickerEmpty = get('cvPickerEmpty');
    const useCv = get('useCv');
    const cvJson = get('cvJson');
    const defaultCv = window.MockviewCv && window.MockviewCv.hasOwner ? window.MockviewCv.getDefault() : null;
    const defaultOverlayText = form.dataset.loadingOverlay;
    const cvOverlayText = 'Đang soạn câu hỏi theo CV của bạn (khoảng 15–30 giây)...';
    const roleOverlayText = 'Đang soạn câu hỏi theo vị trí ứng tuyển (khoảng 15–30 giây)...';

    if (defaultCv) {
        cvPickerName.textContent = 'CV mặc định: ' + window.MockviewCv.titleOf(defaultCv) +
            '. Một số câu sẽ hỏi về dự án và kinh nghiệm trong CV.';
        cvPicker.hidden = false;
    } else if (cvPickerEmpty) {
        cvPickerEmpty.hidden = false;
    }
    //#endregion

    //#region [IT-ROLES] Gợi ý vị trí từ CV
    // AI đọc CV mặc định rồi chọn sẵn vị trí phù hợp; người dùng đã tự chọn thì không ghi đè. Kết quả nhớ theo CV trong phiên trình duyệt.
    const roleHint = get('roleSuggestHint');
    let userPickedRole = false;
    form.querySelectorAll('input[name="position"]').forEach(input => input.addEventListener('change', event => {
        if (event.isTrusted) userPickedRole = true;
    }));

    function showHint(text) {
        roleHint.innerHTML = '<i class="fa-regular fa-file-lines" aria-hidden="true"></i><span></span>';
        roleHint.querySelector('span').textContent = text;
        roleHint.hidden = false;
    }

    function applySuggestion(s) {
        const input = s && form.querySelector(`input[name="position"][value="${CSS.escape(s.key)}"]`);
        if (!input) return;
        form.querySelectorAll('.interview-create-role__suggest').forEach(tag => { tag.hidden = true; });
        const tag = input.closest('.interview-create-role')?.querySelector('.interview-create-role__suggest');
        if (tag) tag.hidden = false;
        if (!userPickedRole) {
            input.checked = true;
            updateSummary();
        }
        const reason = (s.reason || '').trim();
        showHint(`Gợi ý từ CV: ${s.name}.${reason ? ' ' + reason : ''}${/[.!?]$/.test(reason) || !reason ? '' : '.'} Bạn vẫn chọn được vị trí khác.`);
    }

    async function suggestRole() {
        if (!defaultCv || !roleHint) return;
        const cacheKey = 'mockview:role:' + (defaultCv.id || '');
        try {
            const cached = sessionStorage.getItem(cacheKey);
            if (cached) { applySuggestion(JSON.parse(cached)); return; }
        } catch { /* sessionStorage bị chặn: gọi lại server */ }

        showHint('Đang đọc CV để gợi ý vị trí phù hợp...');
        try {
            const body = new FormData();
            body.append('cvJson', JSON.stringify(defaultCv.data));
            body.append('__RequestVerificationToken', form.querySelector('input[name="__RequestVerificationToken"]').value);
            const response = await fetch('/Interview/SuggestRole', { method: 'POST', body });
            if (!response.ok) throw new Error('HTTP ' + response.status);
            const suggestion = await response.json();
            try { sessionStorage.setItem(cacheKey, JSON.stringify(suggestion)); } catch { /* bỏ qua */ }
            applySuggestion(suggestion);
        } catch {
            roleHint.hidden = true;
        }
    }
    //#endregion

    //#region Thẻ "Buổi của bạn"
    function updateCount(count) {
        get('questionCountValue').textContent = count;
        countInput.setAttribute('aria-valuetext', `${count} câu`);
        countInput.style.setProperty('--fill', `${((count - countInput.min) / (countInput.max - countInput.min)) * 100}%`);
    }

    function updateTape(count) {
        const tape = get('previewTape');
        const fragment = document.createDocumentFragment();
        for (let index = 1; index <= count; index++) {
            const segment = document.createElement('span');
            segment.className = 'interview-create-tape__segment' + (index === 1 ? ' is-intro' : '');
            segment.textContent = index === 1 ? 'GT' : String(index);
            fragment.appendChild(segment);
        }
        tape.replaceChildren(fragment);
        get('previewLast').textContent = `Câu ${count}`;
    }

    function updateSummary() {
        const interviewer = selected('interviewer');
        const mode = selected('mode');
        const position = selected('position');
        if (!interviewer || !mode) return;

        const count = Number(countInput.value);
        const isLive = mode.value === 'live';
        const withCv = Boolean(defaultCv && useCv.checked);
        // [IT-ROLES] 
        // Nam + vị trí chưa có bộ đề kỹ thuật -> AI soạn câu theo vị trí
        const aiRole = interviewer.value === 'nam' && position?.dataset.aiTech === '1';

        const who = get('summaryWho');
        who.className = `interview-create-summary__who interview-create-person--${interviewer.value}`;
        get('summaryAvatar').textContent = (interviewer.dataset.name || '?').charAt(0);
        get('summaryName').textContent = interviewer.dataset.name || interviewer.value;
        get('summaryRole').textContent = interviewer.dataset.role || '';
        get('summaryPosition').textContent = position ? position.dataset.name || position.value : '—';
        get('summaryMode').textContent = isLive ? 'Thực chiến' : 'Luyện tập';
        get('summaryDuration').textContent = `khoảng ${count * 2}–${count * 3} phút`;
        get('summaryQuestions').textContent = `${count} câu` + (withCv ? ', có câu theo CV' : aiRole ? ', câu kỹ thuật do AI soạn' : '');

        updateCount(count);
        updateTape(count);
        // [CV-QUESTIONS] 
        // Soạn câu theo CV / theo vị trí mất 15–30 giây -> đổi chữ màn hình chờ
        form.dataset.loadingOverlay = withCv ? cvOverlayText : aiRole ? roleOverlayText : defaultOverlayText;
    }
    //#endregion

    //#region Sự kiện
    form.addEventListener('change', updateSummary);
    countInput.addEventListener('input', updateSummary);
    form.addEventListener('submit', event => {
        if (event.defaultPrevented || !form.checkValidity()) return;
        cvJson.value = defaultCv && useCv.checked ? JSON.stringify(defaultCv.data) : '';
    });
    updateSummary();
    suggestRole();
    //#endregion
});
