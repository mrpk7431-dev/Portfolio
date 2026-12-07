/**
 * PRAVEENKUMAR PORTFOLIO — INTERACTIVE ENGINE
 * Modern Neo-Editorial Experience Inspired by Jamie Windell
 */

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initNavigation();
    initMobileMenu();
    initSkillsFilter();
    initProjectsFilter();
    initCertificates();
    initAiChat();
    initFaqAccordion();
    initCopyEmail();
    initLiveClock();
    initScrollAnimations();
});

/* ==========================================================================
   1. THEME SWITCHER (Light / Dark Mode)
   ========================================================================== */
function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    if (!themeToggle) {
        htmlElement.setAttribute('data-theme', 'light');
        return;
    }

    const savedTheme = localStorage.getItem('pk_portfolio_theme') || 'light';
    htmlElement.setAttribute('data-theme', savedTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('pk_portfolio_theme', newTheme);
        showToast(`Switched to ${newTheme === 'dark' ? 'Dark' : 'Light'} Mode`);
    });
}

/* ==========================================================================
   2. DEDICATED PAGE VIEW ROUTER & STICKY NAVIGATION
   ========================================================================== */
function initNavigation() {
    const header = document.getElementById('header');
    const navLinks = document.querySelectorAll('.nav-link');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');
    const pageSections = document.querySelectorAll('[data-page]');
    const validPages = new Set(Array.from(pageSections).map(sec => sec.getAttribute('data-page')));

    function resolvePageId(rawHash) {
        const cleaned = (rawHash || '').replace(/^#/, '').trim();
        if (!cleaned || cleaned === 'home') return 'hero';
        if (cleaned === 'ask-ai-section' || cleaned === 'faq') return 'about';
        return validPages.has(cleaned) ? cleaned : 'hero';
    }

    function navigateToPage(rawId, pushHash = true, scrollTop = true) {
        const pageId = resolvePageId(rawId);

        pageSections.forEach(sec => {
            const isMatch = sec.getAttribute('data-page') === pageId;
            sec.classList.toggle('page-active', isMatch);
            if (isMatch) {
                sec.querySelectorAll('.bento-card, .skill-category-card, .project-showcase-card, .cert-card, .pillar-card').forEach(card => {
                    card.style.opacity = '1';
                    card.style.transform = '';
                });
            }
        });

        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${pageId}`);
        });

        mobileLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${pageId}`);
        });

        if (pushHash && window.location.hash !== `#${pageId}`) {
            history.pushState(null, '', `#${pageId}`);
        }

        if (scrollTop) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    // Intercept all internal # links across header, hero, bento cards, mobile drawer & footer
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const href = anchor.getAttribute('href');
            if (!href || href === '#') return;
            e.preventDefault();
            navigateToPage(href, true, true);
        });
    });

    // Support browser Back / Forward buttons
    window.addEventListener('hashchange', () => {
        navigateToPage(window.location.hash, false, true);
    });

    // Sticky glass effect on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 40) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }, { passive: true });

    // Initialize initial page from URL hash or default to Home (#hero)
    navigateToPage(window.location.hash || '#hero', false, false);
}

/* ==========================================================================
   3. MOBILE DRAWER MENU
   ========================================================================== */
function initMobileMenu() {
    const mobileToggle = document.getElementById('mobile-toggle');
    const mobileClose = document.getElementById('mobile-close');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

    if (mobileToggle && mobileDrawer) {
        mobileToggle.addEventListener('click', () => {
            mobileDrawer.classList.add('open');
            document.body.style.overflow = 'hidden';
        });
    }

    function closeDrawer() {
        if (mobileDrawer) {
            mobileDrawer.classList.remove('open');
            document.body.style.overflow = '';
        }
    }

    if (mobileClose) {
        mobileClose.addEventListener('click', closeDrawer);
    }

    mobileNavLinks.forEach(link => {
        link.addEventListener('click', closeDrawer);
    });

    // Close when clicking outside drawer
    document.addEventListener('click', (e) => {
        if (mobileDrawer && mobileDrawer.classList.contains('open')) {
            if (!mobileDrawer.contains(e.target) && !mobileToggle.contains(e.target)) {
                closeDrawer();
            }
        }
    });
}

/* ==========================================================================
   4. SKILLS FILTER TABS
   ========================================================================== */
function initSkillsFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const skillCards = document.querySelectorAll('.skill-category-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            skillCards.forEach(card => {
                const category = card.getAttribute('data-category');
                if (filterValue === 'all' || category === filterValue) {
                    card.style.display = 'block';
                    card.style.animation = 'fadeInCard 0.4s ease forwards';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

/* ==========================================================================
   4B. PROJECTS FILTER TABS
   ========================================================================== */
function initProjectsFilter() {
    const filterButtons = document.querySelectorAll('.project-filter-btn');
    const projectCards = document.querySelectorAll('.project-showcase-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-proj-filter');

            projectCards.forEach(card => {
                const cat = card.getAttribute('data-proj-cat');
                if (filterValue === 'all' || cat === filterValue) {
                    card.style.display = 'block';
                    card.style.animation = 'fadeInCard 0.35s ease forwards';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

/* ==========================================================================
   5. CERTIFICATES GALLERY FILTER & MODAL
   ========================================================================== */
function initCertificates() {
    // Provider filter + Show More pagination
    const certFilterBtns = document.querySelectorAll('.cert-filter-btn');
    const certCards = Array.from(document.querySelectorAll('.cert-card'));
    const showMoreWrap = document.getElementById('certShowMoreWrap');
    const showMoreBtn = document.getElementById('certShowMoreBtn');
    const showMoreText = document.getElementById('certShowMoreText');
    const certSection = document.getElementById('certificates');

    const INITIAL_VISIBLE = 4;
    let activeProvider = 'all';
    let isExpanded = false;

    function updateCertificatesView() {
        const matchingCards = certCards.filter(card => {
            const cardProvider = card.getAttribute('data-provider');
            return activeProvider === 'all' || cardProvider === activeProvider;
        });

        // Hide non-matching first
        certCards.forEach(card => {
            if (!matchingCards.includes(card)) {
                card.style.display = 'none';
                card.classList.remove('cert-collapsed');
            }
        });

        // Show up to INITIAL_VISIBLE when collapsed, or all when expanded
        matchingCards.forEach((card, index) => {
            if (isExpanded || index < INITIAL_VISIBLE) {
                card.style.display = 'flex';
                card.classList.remove('cert-collapsed');
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            } else {
                card.style.display = 'none';
                card.classList.add('cert-collapsed');
            }
        });

        // Update Show More button visibility & text
        if (showMoreWrap && showMoreBtn && showMoreText) {
            const remaining = matchingCards.length - INITIAL_VISIBLE;
            if (remaining > 0) {
                showMoreWrap.style.display = 'flex';
                showMoreBtn.setAttribute('aria-expanded', String(isExpanded));
                showMoreText.textContent = isExpanded
                    ? 'Show Less Certificates'
                    : `Show More Certificates (+${remaining})`;
            } else {
                showMoreWrap.style.display = 'none';
            }
        }
    }

    certFilterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            certFilterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            activeProvider = btn.getAttribute('data-provider');
            isExpanded = false;
            updateCertificatesView();
        });
    });

    if (showMoreBtn) {
        showMoreBtn.addEventListener('click', () => {
            isExpanded = !isExpanded;
            updateCertificatesView();

            if (!isExpanded && certSection) {
                certSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    }

    // Initialize default collapsed state (first 4 visible)
    updateCertificatesView();

    // Modal controls
    const certModal = document.getElementById('certModal');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const modalDismissBtn = document.getElementById('modalDismissBtn');

    function closeModal() {
        if (certModal) {
            certModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (modalDismissBtn) modalDismissBtn.addEventListener('click', closeModal);

    if (certModal) {
        certModal.addEventListener('click', (e) => {
            if (e.target === certModal) closeModal();
        });
    }

    // Keyboard Escape to close
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
}

// Global modal trigger for certificate items
window.openCertModal = function (imgSrc, title, provider, verifyUrl) {
    const certModal = document.getElementById('certModal');
    const modalImg = document.getElementById('modalImg');
    const modalTitle = document.getElementById('modalTitle');
    const modalProvider = document.getElementById('modalProvider');
    const modalVerifyBtn = document.getElementById('modalVerifyBtn');
    const modalVerifyText = document.getElementById('modalVerifyText');

    if (certModal && modalImg) {
        modalImg.src = imgSrc;
        modalTitle.textContent = title;
        modalProvider.textContent = `ISSUED BY ${provider.toUpperCase()}`;
        modalVerifyBtn.href = verifyUrl;
        if (modalVerifyText) {
            modalVerifyText.textContent = verifyUrl.includes('nptel')
                ? 'Verify Credential on NPTEL'
                : 'Verify Credential on Coursera';
        }
        certModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
};

/* ==========================================================================
   6. INTERACTIVE "ASK MY AI" CHATBOT (Jamie Windell Style)
   ========================================================================== */
const AI_KNOWLEDGE_BASE = [
    {
        keywords: ['who', 'about', 'praveen', 'praveenkumar', 'background', 'intro', 'bio', 'student'],
        response: `Praveenkumar is an <strong>Artificial Intelligence & Data Science</strong> student at <strong>JKK Munirajah College of Technology</strong> (2024–2028), based in Erode, Tamil Nadu. He focuses on practical, hands-on ML pipelines, local offline LLMs, and real-world data analytics.`
    },
    {
        keywords: ['project', 'projects', 'solar', 'energy', 'power', 'prediction', 'pk code', 'pk-code', 'coding agent', 'ollama', 'emotion', 'facial', 'opencv', 'cinematch', 'movie', 'recommendation'],
        response: `Praveenkumar has built <strong>5 AI/ML projects</strong> on GitHub:<br>• <strong>Solar Power Generation Prediction</strong> (ML &amp; Weather Analytics)<br>• <strong>Local LLM Multimodal AI Chatbot</strong> (Offline Text, Docs &amp; Vision)<br>• <strong>PK Code</strong> (Terminal AI Coding Agent via Ollama &amp; Qwen)<br>• <strong>Real-Time Facial Emotion Recognition</strong> (OpenCV + MobileNetV2 CNN)<br>• <strong>CineMatch</strong> (TF-IDF + Cosine Similarity Movie Engine + TMDB API).<br><a href="https://github.com/mrpk7431-dev?tab=repositories" target="_blank" style="color:var(--accent-orange); font-weight:bold;">Explore All Repos &rarr;</a>`
    },
    {
        keywords: ['llm', 'chatbot', 'multimodal', 'local', 'offline', 'privacy', 'gpt'],
        response: `His <strong>Local LLM Multimodal AI Chatbot</strong> runs entirely on offline hardware with zero third-party API exposure. It processes text prompts, PDFs/documents, and images locally, ensuring enterprise-grade data privacy and zero recurring API costs. <br><a href="https://github.com/mrpk7431-dev/Local-LLM-Based-Multimodal-AI-Chatbot" target="_blank" style="color:var(--accent-orange); font-weight:bold;">View GitHub Repo &rarr;</a>`
    },
    {
        keywords: ['certificate', 'certifications', 'coursera', 'nptel', 'ibm', 'google', 'microsoft', 'credentials'],
        response: `Praveenkumar holds <strong>11 verified industry certifications</strong>:<br>• <strong>Microsoft (2)</strong>: Python Programming Fundamentals, Data Analysis and Visualization with Python<br>• <strong>IBM (5)</strong>: Machine Learning with Python, Neural Networks & PyTorch, Deep Learning with PyTorch, Keras, TensorFlow<br>• <strong>Google (3)</strong>: Google Prompting Essentials (Specialization), Start Writing Prompts like a Pro, Use AI as a Creative or Expert Partner<br>• <strong>NPTEL / IIT Guwahati (1)</strong>: Generative AI for Computer Vision (Elite + Silver, 85%).`
    },
    {
        keywords: ['skills', 'stack', 'tech', 'languages', 'python', 'tools', 'pytorch', 'tensorflow'],
        response: `His technical toolkit covers:<br>• <strong>Languages</strong>: Python (Primary), SQL, C<br>• <strong>Frameworks & ML</strong>: PyTorch, TensorFlow, Scikit-learn, Keras, Computer Vision, NLP<br>• <strong>Data Science</strong>: Pandas, NumPy, Matplotlib, Data Analytics<br>• <strong>Tools</strong>: Git, GitHub, Jupyter Notebook, VS Code.`
    },
    {
        keywords: ['education', 'college', 'degree', 'university', 'study', 'studies', 'erode', 'munirajah'],
        response: `He is pursuing a <strong>B.Tech in Artificial Intelligence & Data Science (2024–2028)</strong> at <strong>JKK Munirajah College of Technology</strong>, TN Palayam, Gobi (Tk), Erode District, Tamil Nadu.`
    },
    {
        keywords: ['contact', 'email', 'phone', 'whatsapp', 'hire', 'internship', 'reach', 'talk', 'collab'],
        response: `You can connect with Praveenkumar directly:<br>• <strong>WhatsApp</strong>: <a href="https://wa.me/917010407457" target="_blank" style="color:var(--accent-green); font-weight:bold;">+91 7010407457</a><br>• <strong>Email</strong>: <a href="mailto:mrpk7431@gmail.com" style="color:var(--accent-orange); font-weight:bold;">mrpk7431@gmail.com</a><br>• <strong>GitHub</strong>: <a href="https://github.com/mrpk7431-dev" target="_blank" style="color:var(--text-primary); font-weight:bold;">@mrpk7431-dev</a>`
    }
];

function initAiChat() {
    const aiDrawer = document.getElementById('aiDrawer');
    const aiDrawerClose = document.getElementById('aiDrawerClose');
    const openAiBtns = [
        document.getElementById('open-ai-chat'),
        document.getElementById('open-ai-chat-mobile'),
        document.getElementById('hero-ai-btn'),
        document.getElementById('launch-ai-drawer')
    ];

    function openDrawer() {
        if (aiDrawer) {
            aiDrawer.classList.add('active');
            document.body.style.overflow = 'hidden';
            setTimeout(() => {
                const input = document.getElementById('ai-chat-input');
                if (input) input.focus();
            }, 300);
        }
    }

    function closeDrawer() {
        if (aiDrawer) {
            aiDrawer.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    openAiBtns.forEach(btn => {
        if (btn) btn.addEventListener('click', openDrawer);
    });

    if (aiDrawerClose) aiDrawerClose.addEventListener('click', closeDrawer);

    if (aiDrawer) {
        aiDrawer.addEventListener('click', (e) => {
            if (e.target === aiDrawer) closeDrawer();
        });
    }

    // Hero AI chips setup
    const aiChips = document.querySelectorAll('.ai-chip');
    aiChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const query = chip.getAttribute('data-query');
            openDrawer();
            askAiQuestion(query);
        });
    });
}

window.askAiQuestion = function (questionText) {
    const chatBody = document.getElementById('aiChatBody');
    if (!chatBody) return;

    // Append user message
    const userMsgEl = document.createElement('div');
    userMsgEl.className = 'chat-message user-message';
    userMsgEl.innerHTML = `
        <div class="chat-avatar"><i class="fa-solid fa-user"></i></div>
        <div class="chat-bubble">${escapeHtml(questionText)}</div>
    `;
    chatBody.appendChild(userMsgEl);
    chatBody.scrollTop = chatBody.scrollHeight;

    // Simulate thinking indicator
    const botMsgEl = document.createElement('div');
    botMsgEl.className = 'chat-message bot-message';
    botMsgEl.innerHTML = `
        <div class="chat-avatar"><i class="fa-solid fa-sparkles"></i></div>
        <div class="chat-bubble"><i class="fa-solid fa-circle-notch fa-spin"></i> Analyzing portfolio records...</div>
    `;
    chatBody.appendChild(botMsgEl);
    chatBody.scrollTop = chatBody.scrollHeight;

    setTimeout(() => {
        const answer = matchAiAnswer(questionText);
        botMsgEl.querySelector('.chat-bubble').innerHTML = answer;
        chatBody.scrollTop = chatBody.scrollHeight;
    }, 450);
};

window.handleAiFormSubmit = function (e) {
    e.preventDefault();
    const input = document.getElementById('ai-chat-input');
    if (!input) return;
    const val = input.value.trim();
    if (!val) return;

    askAiQuestion(val);
    input.value = '';
};

function matchAiAnswer(query) {
    const lower = query.toLowerCase();
    for (const item of AI_KNOWLEDGE_BASE) {
        if (item.keywords.some(kw => lower.includes(kw))) {
            return item.response;
        }
    }
    return `That's an insightful question! Praveenkumar specializes in <strong>Machine Learning, Deep Learning, and Local LLMs</strong>. For custom inquiries or specialized requirements, reach him directly at <a href="mailto:mrpk7431@gmail.com" style="color:var(--accent-orange); font-weight:bold;">mrpk7431@gmail.com</a> or via WhatsApp at <a href="https://wa.me/917010407457" target="_blank" style="color:var(--accent-green); font-weight:bold;">+91 7010407457</a>.`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/* ==========================================================================
   7. FAQ ACCORDION (Jamie Windell Style)
   ========================================================================== */
function initFaqAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const questionBtn = item.querySelector('.faq-question');
        if (questionBtn) {
            questionBtn.addEventListener('click', () => {
                const isOpen = item.classList.contains('open');

                // Close all others for clean single-expansion
                faqItems.forEach(other => other.classList.remove('open'));

                if (!isOpen) {
                    item.classList.add('open');
                }
            });
        }
    });
}

/* ==========================================================================
   8. ONE-CLICK EMAIL COPY & TOAST NOTIFICATION
   ========================================================================== */
function initCopyEmail() {
    const copyBtn = document.getElementById('copy-email-btn');
    const copyLabel = document.getElementById('copy-text-label');
    const copyIcon = document.getElementById('copy-icon-status');
    const emailToCopy = 'mrpk7431@gmail.com';

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(emailToCopy).then(() => {
                showToast(`Copied ${emailToCopy} to clipboard!`);
                if (copyLabel) copyLabel.textContent = 'Email Copied!';
                if (copyIcon) copyIcon.className = 'fa-solid fa-check-double channel-arrow text-green';

                setTimeout(() => {
                    if (copyLabel) copyLabel.textContent = 'One-Click Copy Email';
                    if (copyIcon) copyIcon.className = 'fa-solid fa-check channel-arrow';
                }, 2500);
            }).catch(() => {
                showToast('Failed to copy. Please manually copy mrpk7431@gmail.com');
            });
        });
    }
}

function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fa-solid fa-circle-check text-green"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(15px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 2800);
}

/* ==========================================================================
   9. LIVE IST CLOCK (Erode, Tamil Nadu)
   ========================================================================== */
function initLiveClock() {
    const timeEl = document.getElementById('live-time');
    if (!timeEl) return;

    function updateTime() {
        const now = new Date();
        const options = {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        };
        const formatter = new Intl.DateTimeFormat([], options);
        timeEl.textContent = `${formatter.format(now)} IST`;
    }

    updateTime();
    setInterval(updateTime, 1000);
}

/* ==========================================================================
   10. CONTACT FORM SUBMISSION HANDLER
   ========================================================================== */
window.handleFormSubmit = function (e) {
    e.preventDefault();
    const name = document.getElementById('form-name').value;
    const email = document.getElementById('form-email').value;
    const message = document.getElementById('form-message').value;
    const statusMsg = document.getElementById('form-status');

    // Create mailto prefill
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`Hi Praveenkumar,\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}\n`);
    const mailtoUrl = `mailto:mrpk7431@gmail.com?subject=${subject}&body=${body}`;

    if (statusMsg) {
        statusMsg.className = 'form-status-msg success';
        statusMsg.innerHTML = `<i class="fa-solid fa-circle-check"></i> Thank you ${escapeHtml(name)}! Opening your mail client...`;
    }

    showToast('Preparing message to mrpk7431@gmail.com');

    setTimeout(() => {
        window.location.href = mailtoUrl;
    }, 800);
};

/* ==========================================================================
   11. SCROLL REVEAL ANIMATIONS (Handled cleanly by pageEnter view transitions)
   ========================================================================== */
function initScrollAnimations() {
    // Cards inside dedicated [data-page] views remain immediately visible on tab switch
}
