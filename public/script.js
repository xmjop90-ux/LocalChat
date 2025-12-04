document.addEventListener('DOMContentLoaded', () => {
    // --- انتخاب‌گرها ---
    const authView = document.getElementById('auth-view');
    const chatView = document.getElementById('chat-view');
    const loginForm = document.getElementById('login-form');
    const usernameInput = document.getElementById('username-input');
    const chatForm = document.getElementById('chat-form');
    const input = document.getElementById('input');
    const qrModal = document.getElementById('qr-modal');
    const qrCodeBtn = document.getElementById('qr-code-btn');
    const closeModalBtn = document.getElementById('close-modal-btn');

    let socket;
    let username = '';

    // --- مدیریت ورود ---
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        username = usernameInput.value.trim();
        if (username) {
            authView.classList.add('hidden');
            chatView.classList.remove('hidden');
            initializeChat();
        }
    });

    // --- مدیریت پاپ-آپ QR Code ---
    qrCodeBtn.addEventListener('click', () => qrModal.classList.remove('hidden'));
    closeModalBtn.addEventListener('click', () => qrModal.classList.add('hidden'));
    qrModal.addEventListener('click', (e) => {
        if (e.target === qrModal) {
            qrModal.classList.add('hidden');
        }
    });

    // --- منطق اصلی چت ---
    function initializeChat() {
        socket = io();
        input.focus();

        fetch('/get-qr-info')
            .then(res => res.json())
            .then(data => {
                new QRCode(document.getElementById("qrcode"), { text: data.url, width: 150, height: 150 });
                document.getElementById('qr-url').textContent = data.url;
                
                // در موبایل، QR Code را مستقیم نشان بده
                if (window.innerWidth < 768) {
                    qrModal.classList.remove('hidden');
                }
            });

        chatForm.addEventListener('submit', function(e) {
            e.preventDefault();
            if (input.value) {
                const msgData = { user: username, text: input.value };
                socket.emit('chat message', msgData);
                addMessage(msgData, 'sent');
                input.value = '';
            }
        });

        socket.on('chat message', (msg) => addMessage(msg, 'received'));
        socket.on('user connected', (data) => {
            if (data.username) {
                addMessage({ text: `${data.username} به چت پیوست.` }, 'notification');
                const userStatus = document.getElementById('user-status');
                userStatus.textContent = 'آنلاین';
                userStatus.classList.add('online');
            }
        });
        socket.on('user disconnected', () => {
            addMessage({ text: 'کاربر دیگر آفلاین شد.' }, 'notification');
            const userStatus = document.getElementById('user-status');
            userStatus.textContent = 'آفلاین';
            userStatus.classList.remove('online');
        });
        
        socket.emit('user connected', { username: username });
    }

    function addMessage(msg, type) {
        const messages = document.getElementById('messages');
        const item = document.createElement('li');
        item.classList.add(type);
        item.textContent = msg.text;
        messages.appendChild(item);
        messages.scrollTop = messages.scrollHeight;
    }
});
