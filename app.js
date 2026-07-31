document.addEventListener('DOMContentLoaded', () => {
    const video1 = document.getElementById('projectVideo1');
    const video2 = document.getElementById('projectVideo2');
    const video3 = document.getElementById('projectVideo3');
    const hoverSign = document.querySelector('.hover-sign');
    const videoList = [video1, video2, video3].filter(Boolean);

    videoList.forEach(function (video) {
        video.addEventListener('mouseover', function () {
            try {
                const p = video.play();
                if (p && typeof p.then === 'function') p.catch(() => {});
            } catch (e) {}
            if (hoverSign) hoverSign.classList.add('active');
        });
        video.addEventListener('mouseout', function () {
            try { video.pause(); } catch (e) {}
            if (hoverSign) hoverSign.classList.remove('active');
        });
    });
    const sideBar = document.querySelector('.sidebar');
    const menu = document.querySelector('.menu-icon');
    const closeIcon = document.querySelector('.close-icon');

    if (menu && sideBar) {
        menu.addEventListener('click', () => {
            sideBar.classList.remove('close-sidebar');
            sideBar.classList.add('open-sidebar');
        });
    }

    if (closeIcon && sideBar) {
        closeIcon.addEventListener('click', () => {
            sideBar.classList.remove('open-sidebar');
            sideBar.classList.add('close-sidebar');
        });
    }
    const modal = document.getElementById('projectModal');
    const iframe = document.getElementById('projectFrame');
    const closeBtn = document.getElementById('closeProjectModal');

    document.querySelectorAll('.open-project-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const src = btn.getAttribute('data-project');
            if (!src) return;
            iframe.src = src;
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            iframe.src = '';
            modal.style.display = 'none';
            document.body.style.overflow = '';
        });
    }

    const backdrop = document.querySelector('.project-modal-backdrop');
    if (backdrop) {
        backdrop.addEventListener('click', () => {
            iframe.src = '';
            modal.style.display = 'none';
            document.body.style.overflow = '';
        });
    }
    const heroContactBtn = document.getElementById('heroContactBtn');
    const phoneNumberDisplay = document.getElementById('phoneNumberDisplay');

    if (heroContactBtn && phoneNumberDisplay) {
        heroContactBtn.addEventListener('click', () => {
            const isHidden = phoneNumberDisplay.style.display === 'none' || phoneNumberDisplay.style.display === '';
            phoneNumberDisplay.style.display = isHidden ? 'block' : 'none';
            heroContactBtn.textContent = isHidden ? 'Hide Contact Info' : 'Contact Me';
        });
    }
    const contactForm = document.getElementById('contactForm');
    const sendBtn = document.getElementById('sendBtn');
    const sentModal = document.getElementById('sentModal');
    const closeSentModalBtn = document.getElementById('closeSentModal');
    const formStatus = document.getElementById('formStatus');

    function setStatus(message, type = '') {
        formStatus.textContent = message;
        formStatus.className = 'form-status';
        if (type === 'success') formStatus.classList.add('success');
        if (type === 'error') formStatus.classList.add('error');
    }

    function showSentModal() {
        if (sentModal) {
            sentModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    }

    function hideSentModal() {
        if (sentModal) {
            sentModal.style.display = 'none';
            document.body.style.overflow = '';
        }
    }

    if (closeSentModalBtn) {
        closeSentModalBtn.addEventListener('click', hideSentModal);
    }

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const nameInput = contactForm.querySelector('[name="name"]');
            const emailInput = contactForm.querySelector('[name="email"]');
            const messageInput = contactForm.querySelector('[name="message"]');

            if (!nameInput.value.trim() || !emailInput.value.trim() || !messageInput.value.trim()) {
                setStatus('Please fill in all fields.', 'error');
                return;
            }

            sendBtn.disabled = true;
            setStatus('Sending message...', '');
            const recipient = 'desainyasa10@gmail.com';
            const subject = encodeURIComponent(`Portfolio message from ${nameInput.value.trim()}`);
            const bodyLines = [
                `Name: ${nameInput.value.trim()}`,
                `Email: ${emailInput.value.trim()}`,
                '',
                messageInput.value.trim()
            ];
            const body = encodeURIComponent(bodyLines.join('\n'));
            const mailTo = `mailto:${recipient}?subject=${subject}&body=${body}`;

            try {
                contactForm.reset();
                setStatus('Message sent successfully!', 'success');
                showSentModal();

            } catch (err) {
                console.error("Form submission failed.", err);
                setStatus('There was an internal error. Please try again later.', 'error');
            } finally {
                setTimeout(() => {
                    sendBtn.disabled = false;
                }, 2000);
            }
        });
    }
});
