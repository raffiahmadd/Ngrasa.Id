/* ==========================================================================
   PRODUCTION ENGINE CODEBASE: NGRASA.ID CORE CORE ENGINE (SPA MODEL)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. APPLICATION DATA STORES & CONFIG ---
    let activeSessionUser = null;
    let localUserDataStore = {};

    const ARCHITECTURAL_DEFAULT_PROFILE = {
        password: '',
        xpScore: 0,
        activeStreakCount: 1,
        timestampLastLogin: new Date().toDateString(),
        scoreIAm: 10,
        scoreIHave: 10,
        scoreICan: 10,
        completedMateriList: [],
        completedChallengesMap: {},
        forumSocialGatewayActivated: false,
        chatMessagesCollection: []
    };

    const CORE_CHALLENGE_MASTER_DATABASE = [
        { id: 'ch-01', text: 'Mengurangi durasi screen time gawai selama minimal 2 jam hari ini.', type: 'iAm', rewardXp: 20 },
        { id: 'ch-02', text: 'Menyapa dan mengucapkan salam dengan sopan kepada Guru BK atau rekan sebaya.', type: 'iHave', rewardXp: 15 },
        { id: 'ch-03', text: 'Membaca dan merenungkan hikmah teks Serat Kalatidha selama 15 menit.', type: 'iAm', rewardXp: 25 },
        { id: 'ch-04', text: 'Menawarkan bantuan tulus kepada orang tua di rumah secara sukarela.', type: 'iHave', rewardXp: 30 },
        { id: 'ch-05', text: 'Menuliskan rencana aksi mitigasi konkret (Langkah Solusi) saat menghadapi stres belajar.', type: 'iCan', rewardXp: 40 },
        { id: 'ch-06', text: 'Mengucapkan terima kasih secara tulus kepada minimal 3 orang terdekat hari ini.', type: 'iHave', rewardXp: 20 }
    ];

    const SIMULATED_EXPERT_CONSELOR_MESSAGES = [
        { sender: 'Sistem Pendamping', text: 'Sugeng rawuh ing Ruang Sandaran. Ruang aman untuk berbagi cerita.', time: '08:00', channel: 'bk-konseling' },
        { sender: 'Sistem Forum', text: 'Mari saling menguatkan rasa solidaritas Tepa Selira antar rekan sebaya.', time: '09:15', channel: 'teman-sebaya' }
    ];

    // --- 2. INITIALIZATION TIMINGS (SPLASH SCREEN DISMISSAL) ---
    const elementSplashScreen = document.getElementById('splash-screen');
    setTimeout(() => {
        if (elementSplashScreen) {
            elementSplashScreen.style.opacity = '0';
            setTimeout(() => elementSplashScreen.classList.add('hidden'), 600);
        }
    }, 2000);

    // Auto Session Restorer Control Logic
    const sessionCachedKey = sessionStorage.getItem('NGRASA_ACTIVE_SESSION_CACHE');
    if (sessionCachedKey) {
        attemptUserSessionActivation(sessionCachedKey, true);
    }

    // --- 3. THEME ENFORCEMENT SWITCH ENGINE ---
    const elementThemeToggleBtn = document.getElementById('theme-toggle-btn');
    const systemCachedTheme = localStorage.getItem('NGRASA_THEME_PREFERENCE');
    
    if (systemCachedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        if (elementThemeToggleBtn) elementThemeToggleBtn.querySelector('span').innerText = 'light_mode';
    }

    if (elementThemeToggleBtn) {
        elementThemeToggleBtn.addEventListener('click', () => {
            document.body.classList.toggle('dark-theme');
            const isDarkActive = document.body.classList.contains('dark-theme');
            localStorage.setItem('NGRASA_THEME_PREFERENCE', isDarkActive ? 'dark' : 'light');
            elementThemeToggleBtn.querySelector('span').innerText = isDarkActive ? 'light_mode' : 'dark_mode';
            showToastNotification(isDarkActive ? 'Mode Gelap diaktifkan' : 'Mode Terang diaktifkan', 'success');
        });
    }

    // --- 4. SECURE AUTENTIKASI ENGINE (AUTO REGISTRATION INTEGRATED) ---
    const formAuthElement = document.getElementById('auth-form');
    const inputAuthUsername = document.getElementById('auth-username');
    const inputAuthPassword = document.getElementById('auth-password');
    const buttonAuthSubmit = document.getElementById('btn-auth-submit');

    if (formAuthElement) {
        formAuthElement.addEventListener('submit', (event) => {
            event.preventDefault();
            
            const rawUsername = inputAuthUsername.value.trim();
            const rawPassword = inputAuthPassword.value.trim();

            // Strict Accessibility Form Validation Handling
            let inputStateValid = true;
            if (rawUsername.length < 3) {
                document.getElementById('username-feedback').innerText = 'Nama panggilan minimal harus 3 karakter.';
                document.getElementById('username-feedback').className = 'form-feedback error';
                inputStateValid = false;
            } else {
                document.getElementById('username-feedback').innerText = '';
            }

            if (rawPassword.length < 4) {
                document.getElementById('password-feedback').innerText = 'Kata sandi minimal harus 4 karakter.';
                document.getElementById('password-feedback').className = 'form-feedback error';
                inputStateValid = false;
            } else {
                document.getElementById('password-feedback').innerText = '';
            }

            if (!inputStateValid) return;

            // Enter Loading Simulation Mode
            buttonAuthSubmit.disabled = true;
            buttonAuthSubmit.querySelector('.btn-text').innerText = 'Memproses Autentikasi...';
            buttonAuthSubmit.querySelector('.btn-spinner').classList.remove('hidden');

            setTimeout(() => {
                attemptUserSessionActivation(rawUsername, false, rawPassword);
            }, 1000);
        });
    }

    function attemptUserSessionActivation(username, bypassPasswordCheck, password = '') {
        const structuralStorageKey = `NGRASA_user_${username}`;
        const rawLocalStoragePayload = localStorage.getItem(structuralStorageKey);

        if (rawLocalStoragePayload) {
            // Existing Account Logic Evaluation
            const parsedUserData = JSON.parse(rawLocalStoragePayload);
            if (!bypassPasswordCheck && parsedUserData.password !== password) {
                revertAuthButtonState();
                document.getElementById('password-feedback').innerText = 'Kata sandi salah. Silakan coba kembali.';
                document.getElementById('password-feedback').className = 'form-feedback error';
                showToastNotification('Gagal masuk, periksa sandi perangkat.', 'error');
                return;
            }
            localUserDataStore = parsedUserData;
        } else {
            // Auto Account Creator Path Integration
            localUserDataStore = JSON.parse(JSON.stringify(ARCHITECTURAL_DEFAULT_PROFILE));
            localUserDataStore.password = password;
            localStorage.setItem(structuralStorageKey, JSON.stringify(localUserDataStore));
            showToastNotification('Akun baru berhasil dikonfigurasi secara otomatis!', 'success');
        }

        activeSessionUser = username;
        sessionStorage.setItem('NGRASA_ACTIVE_SESSION_CACHE', username);

        // Update Activation Timestamps
        const systemTodayString = new Date().toDateString();
        if (localUserDataStore.timestampLastLogin !== systemTodayString) {
            localUserDataStore.activeStreakCount++;
            localUserDataStore.timestampLastLogin = systemTodayString;
            synchronizeActiveStateToStorage();
        }

        // Fire UI Core Rendering Engine
        document.getElementById('auth-page').classList.remove('active');
        document.getElementById('auth-page').classList.add('hidden');
        document.getElementById('dashboard-suite').classList.remove('hidden');
        document.getElementById('dashboard-suite').classList.add('active');

        executeInterfaceDataBridges();
        switchActiveSinglePageApplicationView('view-home');
        showToastNotification(`Selamat datang kembali, ${username}. Rahayu.`, 'success');
    }

    function revertAuthButtonState() {
        if (buttonAuthSubmit) {
            buttonAuthSubmit.disabled = false;
            buttonAuthSubmit.querySelector('.btn-text').innerText = 'Mulai Langkah Pertama';
            buttonAuthSubmit.querySelector('.btn-spinner').classList.add('hidden');
        }
    }

    // Toggle Password Visibility Logic
    const buttonTogglePassword = document.getElementById('toggle-password');
    if (buttonTogglePassword && inputAuthPassword) {
        buttonTogglePassword.addEventListener('click', () => {
            const currentType = inputAuthPassword.getAttribute('type');
            inputAuthPassword.setAttribute('type', currentType === 'password' ? 'text' : 'password');
            buttonTogglePassword.querySelector('span').innerText = currentType === 'password' ? 'visibility_off' : 'visibility';
        });
    }

    // --- 5. SINGLE PAGE APPLICATION ROUTING PLATFORM ---
    const actionNavItems = document.querySelectorAll('.nav-item');
    const actionViewSections = document.querySelectorAll('.view-section');
    const textBreadcrumbCurrent = document.getElementById('breadcrumb-current');

    function switchActiveSinglePageApplicationView(targetViewId) {
        actionViewSections.forEach(section => {
            section.classList.remove('active');
            section.classList.add('hidden');
        });

        const targetSectionElement = document.getElementById(targetViewId);
        if (targetSectionElement) {
            targetSectionElement.classList.remove('hidden');
            targetSectionElement.classList.add('active');
        }

        actionNavItems.forEach(item => {
            if (item.getAttribute('data-view') === targetViewId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        // Dynamic Breadcrumb Label Mutation Engine
        if (textBreadcrumbCurrent) {
            const mappedLabelName = targetViewId.replace('view-', '').replace('-', ' ').toUpperCase();
            textBreadcrumbCurrent.innerText = mappedLabelName === 'HOME' ? 'BERANDA UTAMA' : mappedLabelName;
        }

        // Context Trigger Subsystem Routing Modules
        if (targetViewId === 'view-tangguhku') renderMasterAnalysisCharts();
        if (targetViewId === 'view-aksiku') generateAccessibleChallengeInterface();
        if (targetViewId === 'view-sandaran') renderSupportForumMessagesArea();
    }

    actionNavItems.forEach(item => {
        item.addEventListener('click', () => {
            switchActiveSinglePageApplicationView(item.getAttribute('data-view'));
        });
    });

    // Support Shortcut Start Button Interceptor
    document.querySelectorAll('.start-journey-btn').forEach(button => {
        button.addEventListener('click', () => {
            switchActiveSinglePageApplicationView(button.getAttribute('data-target'));
        });
    });

    // Sidebar Layout Collapse System Integration
    const buttonSidebarCollapse = document.getElementById('sidebar-collapse-toggle');
    const containerAppSidebar = document.getElementById('app-sidebar');
    if (buttonSidebarCollapse && containerAppSidebar) {
        buttonSidebarCollapse.addEventListener('click', () => {
            containerAppSidebar.classList.toggle('collapsed');
            buttonSidebarCollapse.querySelector('span').innerText = containerAppSidebar.classList.contains('collapsed') ? 'menu' : 'menu_open';
        });
    }

    // --- 6. CORE RECALCULATION ENGINE (THEORY ALIGNMENT METRICS) ---
    function calculateResilienceMetricsOutput() {
        // Enforce boundary caps on variables to avoid computational errors
        const constrainedAm = Math.min(Math.max(localUserDataStore.scoreIAm, 0), 100);
        const constrainedHave = Math.min(Math.max(localUserDataStore.scoreIHave, 0), 100);
        const constrainedCan = Math.min(Math.max(localUserDataStore.scoreICan, 0), 100);

        const comprehensiveRawAverage = (constrainedAm + constrainedHave + constrainedCan) / 3;
        const boundedFinalScore = Math.min(Math.round(comprehensiveRawAverage), 100);

        return {
            finalScore: boundedFinalScore,
            iAmPct: Math.round(constrainedAm),
            iHavePct: Math.round(constrainedHave),
            iCanPct: Math.round(constrainedCan)
        };
    }

    function executeInterfaceDataBridges() {
        if (!activeSessionUser) return;

        // Populate Layout Static and State Elements
        document.getElementById('sidebar-user-fullname').innerText = activeSessionUser.toUpperCase();
        document.getElementById('sidebar-avatar-placeholder').innerText = activeSessionUser.substring(0,2).toUpperCase();
        document.getElementById('profile-display-fullname').innerText = activeSessionUser.toUpperCase();
        document.getElementById('profile-avatar-large').innerText = activeSessionUser.substring(0,2).toUpperCase();
        document.getElementById('header-greeting-text').innerText = `Rahayu, ${activeSessionUser}`;

        const calculationPack = calculateResilienceMetricsOutput();
        
        // Push State metrics to Top Header elements
        document.getElementById('header-resilience-badge').innerText = `${calculationPack.finalScore} / 100`;

        // Profile metrics indicators sync
        document.getElementById('profile-stat-xp').innerText = localUserDataStore.xpScore;
        document.getElementById('profile-stat-streak').innerText = localUserDataStore.activeStreakCount;
        document.getElementById('profile-stat-missions').innerText = Object.keys(localUserDataStore.completedChallengesMap).length;

        // Synchronize learning materials checkboxes view state
        document.querySelectorAll('.materi-completion-checkbox').forEach(checkbox => {
            const targetMateriId = checkbox.getAttribute('data-materi-id');
            if (localUserDataStore.completedMateriList.includes(targetMateriId)) {
                checkbox.checked = true;
                const badgeElement = document.getElementById(`badge-${targetMateriId}`);
                if (badgeElement) {
                    badgeElement.innerText = 'Selesai';
                    badgeElement.className = 'materi-status-badge is-completed';
                }
            }
        });
    }

    function synchronizeActiveStateToStorage() {
        if (activeSessionUser) {
            localStorage.setItem(`NGRASA_user_${activeSessionUser}`, JSON.stringify(localUserDataStore));
            executeInterfaceDataBridges();
            document.getElementById('floating-sync-save-btn').classList.remove('hidden');
        }
    }

    // --- 7. NGRASA ATI (AWARENESS ACTION BINDINGS) ---
    let parameterSelectedMoodEmoji = '';
    const groupMoodButtons = document.querySelectorAll('.mood-item');
    
    groupMoodButtons.forEach(button => {
        button.addEventListener('click', () => {
            groupMoodButtons.forEach(b => b.classList.remove('selected'));
            button.classList.add('selected');
            parameterSelectedMoodEmoji = button.getAttribute('data-mood');
            showToastNotification(`Mood terpilih: ${parameterSelectedMoodEmoji}`, 'success');
        });
    });

    // Realtime accessibility text range feedback loop
    document.querySelectorAll('.premium-range-slider').forEach(slider => {
        slider.addEventListener('input', (event) => {
            const targetLiveValueIndicator = document.getElementById(`val-${event.target.id.replace('assess-', '')}`);
            if (targetLiveValueIndicator) targetLiveValueIndicator.innerText = event.target.value;
        });
    });

    const buttonSaveNgrasaAti = document.getElementById('btn-save-ngrasa-ati');
    if (buttonSaveNgrasaAti) {
        buttonSaveNgrasaAti.addEventListener('click', () => {
            if (!parameterSelectedMoodEmoji) {
                showToastNotification('Pilih salah satu ikon emosi Anda sebelum menyimpan.', 'error');
                return;
            }

            const rawJournalTextPayload = document.getElementById('journal-textarea').value.trim();
            
            // Extract numeric metrics parameters from Slider elements
            const numericalQ1 = parseInt(document.getElementById('assess-q1').value);
            const numericalQ2 = parseInt(document.getElementById('assess-q2').value);
            const numericalQ3 = parseInt(document.getElementById('assess-q3').value);
            const numericalQ4 = parseInt(document.getElementById('assess-q4').value);
            const numericalQ5 = parseInt(document.getElementById('assess-q5').value);

            // Algorithmic Metric Shifts mapped across Grotberg Core Parameters
            const computedDeltaIAm = (numericalQ1 + numericalQ2) * 1.5;
            const computedDeltaIHave = (numericalQ3 + numericalQ4) * 1.5;
            const computedDeltaICan = numericalQ5 * 3;

            localUserDataStore.scoreIAm = Math.min(localUserDataStore.scoreIAm + computedDeltaIAm, 100);
            localUserDataStore.scoreIHave = Math.min(localUserDataStore.scoreIHave + computedDeltaIHave, 100);
            localUserDataStore.scoreICan = Math.min(localUserDataStore.scoreICan + computedDeltaICan, 100);
            localUserDataStore.xpScore += 30;

            // Commit structured log entry
            localUserDataStore.reflections.push({
                timestampISO: new Date().toISOString(),
                selectedMood: parameterSelectedMoodEmoji,
                narrativeText: rawJournalTextPayload,
                scoresVector: [numericalQ1, numericalQ2, numericalQ3, numericalQ4, numericalQ5]
            });

            synchronizeActiveStateToStorage();
            showToastNotification('Hasil refleksi harian batin berhasil diamankan.', 'success');
            
            // Revert state variables to original unselected form
            document.getElementById('journal-textarea').value = '';
            groupMoodButtons.forEach(b => b.classList.remove('selected'));
            parameterSelectedMoodEmoji = '';

            switchActiveSinglePageApplicationView('view-home');
        });
    }

    // --- 8. WULANG KALATIDHA (LEARNING ENGINE BINDINGS) ---
    document.querySelectorAll('.materi-completion-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', (event) => {
            const targetMateriIdKey = event.target.getAttribute('data-materi-id');
            const elementTargetBadge = document.getElementById(`badge-${targetMateriIdKey}`);

            if (event.target.checked) {
                if (!localUserDataStore.completedMateriList.includes(targetMateriIdKey)) {
                    localUserDataStore.completedMateriList.push(targetMateriIdKey);
                    localUserDataStore.scoreIAm = Math.min(localUserDataStore.scoreIAm + 8, 100);
                    localUserDataStore.xpScore += 20;
                }
                if (elementTargetBadge) {
                    elementTargetBadge.innerText = 'Selesai';
                    elementTargetBadge.className = 'materi-status-badge is-completed';
                }
                showToastNotification('Kebajikan berhasil direfleksikan! Komponen I Am meningkat.', 'success');
            } else {
                localUserDataStore.completedMateriList = localUserDataStore.completedMateriList.filter(id => id !== targetMateriIdKey);
                if (elementTargetBadge) {
                    elementTargetBadge.innerText = 'Belum Selesai';
                    elementTargetBadge.className = 'materi-status-badge';
                }
            }
            synchronizeActiveStateToStorage();
        });
    });

    // --- 9. AKSIKU (ACCESSIBLE CHALLENGE FACTORY PLATFORM) ---
    let currentActiveFilterKey = 'all';
    const containerTargetChallengeBoard = document.getElementById('challenge-board-target');

    function generateAccessibleChallengeInterface() {
        if (!containerTargetChallengeBoard) return;
        containerTargetChallengeBoard.innerHTML = '';

        const subsetFilteredCollection = CORE_CHALLENGE_MASTER_DATABASE.filter(challenge => {
            if (currentActiveFilterKey === 'all') return true;
            return challenge.type === currentActiveFilterKey;
        });

        if (subsetFilteredCollection.length === 0) {
            containerTargetChallengeBoard.innerHTML = generateBeautifulEmptyStateMarkup('task_alt', 'Tidak Ada Misi Tersedia', 'Seluruh tugas pada rumpun kategori ini telah tuntas.');
            return;
        }

        subsetFilteredCollection.forEach(challenge => {
            const isChallengeAlreadyCleared = localUserDataStore.completedChallengesMap[challenge.id] ? true : false;
            
            const cardRowShellElement = document.createElement('div');
            cardRowShellElement.className = `glass-card challenge-row-item ${isChallengeAlreadyCleared ? 'is-disabled-cleared' : ''}`;
            
            cardRowShellElement.innerHTML = `
                <div class="challenge-meta-side">
                    <div class="challenge-type-icon-wrapper ${challenge.type}">
                        <span class="material-symbols-outlined">${challenge.type === 'iAm' ? 'person' : challenge.type === 'iHave' ? 'groups' : 'construction'}</span>
                    </div>
                    <div class="challenge-txt-block">
                        <h4 class="text-bold-contrast">${challenge.text}</h4>
                        <p>Kategori pilar resiliensi: ${challenge.type.toUpperCase()}</p>
                    </div>
                </div>
                <div class="challenge-action-side">
                    <span class="xp-reward-badge">+${challenge.rewardXp} XP</span>
                    <input type="checkbox" class="checkbox-massive-trigger" data-id="${challenge.id}" ${isChallengeAlreadyCleared ? 'checked disabled' : ''}>
                </div>
            `;

            // Intercept input changes inside dynamically configured content
            cardRowShellElement.querySelector('.checkbox-massive-trigger').addEventListener('change', (event) => {
                triggerChallengeCompletionProcess(challenge.id);
            });

            containerTargetChallengeBoard.appendChild(cardRowShellElement);
        });
    }

    function triggerChallengeCompletionProcess(id) {
        const structuralMatchObject = CORE_CHALLENGE_MASTER_DATABASE.find(c => c.id === id);
        if (!structuralMatchObject) return;

        localUserDataStore.completedChallengesMap[id] = new Date().toISOString();
        localUserDataStore.xpScore += structuralMatchObject.rewardXp;

        // Map and award score points toward corresponding behavioral categories
        if (structuralMatchObject.type === 'iAm') localUserDataStore.scoreIAm = Math.min(localUserDataStore.scoreIAm + 10, 100);
        if (structuralMatchObject.type === 'iHave') localUserDataStore.scoreIHave = Math.min(localUserDataStore.scoreIHave + 10, 100);
        if (structuralMatchObject.type === 'iCan') localUserDataStore.scoreICan = Math.min(localUserDataStore.scoreICan + 10, 100);

        synchronizeActiveStateToStorage();
        showToastNotification(`Misi Berhasil Terbuka! +${structuralMatchObject.rewardXp} XP diamankan.`, 'success');
        generateAccessibleChallengeInterface();
    }

    const groupFilterButtons = document.querySelectorAll('.filter-tab-btn');
    groupFilterButtons.forEach(button => {
        button.addEventListener('click', (event) => {
            groupFilterButtons.forEach(b => b.classList.remove('active'));
            button.classList.add('active');
            currentActiveFilterKey = button.getAttribute('data-filter');
            generateAccessibleChallengeInterface();
        });
    });

    // --- 10. SANDARAN (SECURE FORUM STORAGE DRIVEN CONTROL) ---
    let parameterActiveChannelId = 'bk-konseling';
    const panelSandaranGateway = document.getElementById('sandaran-gateway-panel');
    const panelSandaranCoreChat = document.getElementById('sandaran-core-chat-panel');
    const containerChatMessagesViewport = document.getElementById('chat-messages-viewport');

    const buttonActivateSandaranGateway = document.getElementById('btn-activate-sandaran');
    if (buttonActivateSandaranGateway) {
        buttonActivateSandaranGateway.addEventListener('click', () => {
            localUserDataStore.forumSocialGatewayActivated = true;
            synchronizeActiveStateToStorage();
            renderSupportForumMessagesArea();
            showToastNotification('Gerbang Forum Dukungan Berhasil Diotorisasi.', 'success');
        });
    }

    const groupChannelSwitcherButtons = document.querySelectorAll('.channel-item-link');
    groupChannelSwitcherButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            groupChannelSwitcherButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            parameterActiveChannelId = btn.getAttribute('data-channel');
            
            document.getElementById('active-channel-title-text').innerText = parameterActiveChannelId === 'bk-konseling' ? 'Layanan Guru BK' : 'Forum Teman Sebaya';
            document.getElementById('active-channel-desc-text').innerText = parameterActiveChannelId === 'bk-konseling' ? 'Konsultasi interaktif personal berlandaskan asas kerahasiaan konseling.' : 'Ruang kolaborasi komunikasi terbuka membangun empati bersama rekan sebaya.';
            
            renderSupportForumMessagesArea();
        });
    });

    function renderSupportForumMessagesArea() {
        if (!localUserDataStore.forumSocialGatewayActivated) {
            if (panelSandaranGateway) panelSandaranGateway.classList.remove('hidden');
            if (panelSandaranCoreChat) panelSandaranCoreChat.classList.add('hidden');
            return;
        }

        if (panelSandaranGateway) panelSandaranGateway.classList.add('hidden');
        if (panelSandaranCoreChat) panelSandaranCoreChat.classList.remove('hidden');

        if (!containerChatMessagesViewport) return;
        containerChatMessagesViewport.innerHTML = '';

        // Synthesize systemic initial placeholder items with user local custom arrays
        const unifiedMergedChatsCollection = [...SIMULATED_EXPERT_CONSELOR_MESSAGES, ...localUserDataStore.chatMessagesCollection];
        const subsetFilteredChannelChats = unifiedMergedChatsCollection.filter(chat => chat.channel === parameterActiveChannelId);

        if (subsetFilteredChannelChats.length === 0) {
            containerChatMessagesViewport.innerHTML = generateBeautifulEmptyStateMarkup('chat_bubble_outline', 'Belum Ada Diskusi Terbuka', 'Ketik gagasan atau sapaan pertama Anda untuk mengawali dukungan.');
            return;
        }

        subsetFilteredChannelChats.forEach((chat, globalIndex) => {
            const isChatMessageOwnedByActiveSessionUser = (chat.sender === activeSessionUser);
            
            const shellMsgContainerElement = document.createElement('div');
            shellMsgContainerElement.className = `chat-bubble-row ${isChatMessageOwnedByActiveSessionUser ? 'me' : 'others'}`;
            
            shellMsgContainerElement.innerHTML = `
                <span class="chat-bubble-username">${chat.sender}</span>
                <div class="bubble-payload">
                    <p style="margin-bottom:0; color:inherit;">${chat.text}</p>
                    <span class="bubble-meta-timestamp">${chat.time}</span>
                </div>
                ${isChatMessageOwnedByActiveSessionUser ? `
                    <div class="chat-sidebar-actions-bubble">
                        <div class="chat-bubble-actions">
                            <button class="bubble-action-btn delete-action" data-local-id="${chat.localId}">Hapus</button>
                        </div>
                    </div>
                ` : ''}
            `;

            // Intercept deletion commands safely via bound event instances
            const btnDeleteInstance = shellMsgContainerElement.querySelector('.delete-action');
            if (btnDeleteInstance) {
                btnDeleteInstance.addEventListener('click', (e) => {
                    const matchId = e.target.getAttribute('data-local-id');
                    executeTargetChatMessageDeletion(matchId);
                });
            }

            containerChatMessagesViewport.appendChild(shellMsgContainerElement);
        });

        // Push layout viewport viewport limits down to follow latest speech bubbles
        containerChatMessagesViewport.scrollTop = containerChatMessagesViewport.scrollHeight;
    }

    const formChatSubmitElement = document.getElementById('chat-submit-form');
    if (formChatSubmitElement) {
        formChatSubmitElement.addEventListener('submit', (event) => {
            event.preventDefault();
            const inputFieldReference = document.getElementById('chat-message-input-field');
            const validatedCleanText = inputFieldReference.value.trim();

            if (!validatedCleanText) return;

            const structuralNewChatNode = {
                localId: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                sender: activeSessionUser,
                text: validatedCleanText,
                time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
                channel: parameterActiveChannelId
            };

            localUserDataStore.chatMessagesCollection.push(structuralNewChatNode);
            localUserDataStore.scoreIHave = Math.min(localUserDataStore.scoreIHave + 3, 100); // Interaksi sosial meningkatkan I Have
            
            synchronizeActiveStateToStorage();
            inputFieldReference.value = '';
            renderSupportForumMessagesArea();
            showToastNotification('Pesan dikirim', 'success');
        });
    }

    function executeTargetChatMessageDeletion(localId) {
        if (!confirm('Apakah Anda yakin hendak menghapus secara permanen pesan ini?')) return;
        localUserDataStore.chatMessagesCollection = localUserDataStore.chatMessagesCollection.filter(c => c.localId !== localId);
        synchronizeActiveStateToStorage();
        renderSupportForumMessagesArea();
        showToastNotification('Pesan berhasil dibersihkan.', 'success');
    }

    // --- 11. TANGGUHKU (ANALYTICS CHART VISUALIZATION MODULES) ---
    let instanceRadarChartObject = null;
    let instanceLineChartObject = null;

    function renderMasterAnalysisCharts() {
        const metricPack = calculateResilienceMetricsOutput();
        
        // Push computed metric values downstream into layout elements
        document.getElementById('analytics-total-score-display').innerText = metricPack.finalScore;
        
        const badgeCategoryElement = document.getElementById('analytics-category-badge');
        const textNarrativeElement = document.getElementById('analytics-recommendation-text');

        // Apply contextual evaluation categories with absolute contrast compliance
        if (metricPack.finalScore >= 85) {
            badgeCategoryElement.innerText = 'Sangat Tangguh';
            badgeCategoryElement.className = 'badge-resilience-status category-sangat';
            textNarrativeElement.innerHTML = '<strong>Rekomendasi Aksi Ekspert:</strong> Profil resiliensi Anda menunjukkan kapasitas ketahanan batin yang luar biasa unggul. Anda didorong untuk menjadi tutor sebaya, agen perubahan positif (Social Leader), serta aktif membagikan pengalaman di Forum Sandaran untuk menginspirasi rekan lainnya.';
        } else if (metricPack.finalScore >= 65) {
            badgeCategoryElement.innerText = 'Tangguh';
            badgeCategoryElement.className = 'badge-resilience-status category-tangguh';
            textNarrativeElement.innerHTML = '<strong>Rekomendasi Aksi Lanjutan:</strong> Anda berada pada rentang adaptif yang kokoh. Teruskan konsistensi pengisian jurnal harian Ngrasa Ati dan perluas eksplorasi nilai Sabar Narima untuk mematangkan manajemen kendali internal Anda saat krisis melanda.';
        } else if (metricPack.finalScore >= 45) {
            badgeCategoryElement.innerText = 'Berkembang';
            badgeCategoryElement.className = 'badge-resilience-status category-berkembang';
            textNarrativeElement.innerHTML = '<strong>Rekomendasi Pendampingan Terarah:</strong> Kapasitas protektif Anda sedang bertumbuh secara bertahap. Tingkatkan keterlibatan aktif Anda dengan membuka saluran komunikasi langsung kepada Guru BK pada menu Sandaran untuk meretas hambatan stres belajar.';
        } else {
            badgeCategoryElement.innerText = 'Perlu Pendampingan';
            badgeCategoryElement.className = 'badge-resilience-status category-perlu';
            textNarrativeElement.innerHTML = '<strong>Atensi Konseling Prioritas:</strong> Indikator kumulatif Anda menunjukkan kerentanan protektif tinggi. Segera jadwalkan ruang temu dialog intensif bersama Guru BK Anda melalui menu Sandaran. Ingat, mencari pertolongan ahli adalah langkah awal jiwa ksatria.';
        }

        // Initialize or Update Radar Chart Visual System
        const canvasRadarReference = document.getElementById('radarChartMaster');
        if (canvasRadarReference) {
            if (instanceRadarChartObject) instanceRadarChartObject.destroy();
            instanceRadarChartObject = new Chart(canvasRadarReference.getContext('2d'), {
                type: 'radar',
                data: {
                    labels: ['I AM (Karakter Diri)', 'I HAVE (Dukungan Sosial)', 'I CAN (Kecakapan Masalah)'],
                    datasets: [{
                        label: 'Indeks Distribusi Komponen Resiliensi',
                        data: [metricPack.iAmPct, metricPack.iHavePct, metricPack.iCanPct],
                        backgroundColor: 'rgba(62, 39, 35, 0.15)',
                        borderColor: '#3E2723',
                        pointBackgroundColor: '#996515',
                        pointBorderColor: '#FFFFFF',
                        pointHoverBackgroundColor: '#FFFFFF',
                        pointHoverBorderColor: '#3E2723'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        r: {
                            angleLines: { color: 'rgba(0,0,0,0.08)' },
                            grid: { color: 'rgba(0,0,0,0.08)' },
                            pointLabels: { font: { family: 'Plus Jakarta Sans', size: 10, weight: '600' } },
                            suggestedMin: 0,
                            suggestedMax: 100
                        }
                    }
                }
            });
        }

        // Initialize or Update Linear History Line Chart System
        const canvasLineReference = document.getElementById('lineChartMaster');
        if (canvasLineReference) {
            if (instanceLineChartObject) instanceLineChartObject.destroy();
            
            // Reconstruct synthetic baseline sequence interpolation for display aesthetics
            const historicalVectorBaseline = [
                Math.max(15, metricPack.finalScore - 25),
                Math.max(20, metricPack.finalScore - 15),
                Math.max(25, metricPack.finalScore - 5),
                metricPack.finalScore
            ];

            instanceLineChartObject = new Chart(canvasLineReference.getContext('2d'), {
                type: 'line',
                data: {
                    labels: ['Pondasi Awal', 'Fase Awareness', 'Fase Kebajikan', 'Kondisi Mutakhir'],
                    datasets: [{
                        label: 'Progres Ketangguhan Kumulatif',
                        data: historicalVectorBaseline,
                        borderColor: '#2E4F3F',
                        backgroundColor: 'rgba(46, 79, 63, 0.05)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.35,
                        pointRadius: 4,
                        pointBackgroundColor: '#2E4F3F'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { suggestedMin: 0, suggestedMax: 100, grid: { color: 'rgba(0,0,0,0.04)' } },
                        x: { grid: { display: false } }
                    }
                }
            });
        }
    }

    // --- 12. UTILITY DATA CHANNELS (EXPORT, IMPORT & RESET WORKFLOW) ---
    const buttonDataExport = document.getElementById('btn-data-export');
    if (buttonDataExport) {
        buttonDataExport.addEventListener('click', () => {
            if (!activeSessionUser) return;
            const compiledPayloadString = JSON.stringify(localUserDataStore, null, 2);
            const blobContainerNode = new Blob([compiledPayloadString], { type: 'application/json' });
            
            const anchorDownloadElement = document.createElement('a');
            anchorDownloadElement.href = URL.createObjectURL(blobContainerNode);
            anchorDownloadElement.download = `NGRASA_CADANGAN_${activeSessionUser.toUpperCase()}_2026.json`;
            document.body.appendChild(anchorDownloadElement);
            anchorDownloadElement.click();
            document.body.removeChild(anchorDownloadElement);
            
            showToastNotification('Arsip berkas kemajuan berhasil diekspor.', 'success');
        });
    }

    const buttonDataImportTrigger = document.getElementById('btn-data-import-trigger');
    const inputHiddenFileElement = document.getElementById('hidden-import-file-input');
    
    if (buttonDataImportTrigger && inputHiddenFileElement) {
        buttonDataImportTrigger.addEventListener('click', () => {
            inputHiddenFileElement.click();
        });

        inputHiddenFileElement.addEventListener('change', (event) => {
            const targetFileInstance = event.target.files[0];
            if (!targetFileInstance) return;

            const structuralFileReader = new FileReader();
            structuralFileReader.onload = (e) => {
                try {
                    const parsedPayloadNode = JSON.parse(e.target.result);
                    // Conduct strict properties assertion mapping checks before ingestion
                    if (parsedPayloadNode.hasOwnProperty('password') && parsedPayloadNode.hasOwnProperty('xpScore')) {
                        localUserDataStore = parsedPayloadNode;
                        synchronizeActiveStateToStorage();
                        showToastNotification('Data kemajuan eksternal berhasil dipulihkan secara utuh.', 'success');
                        window.location.reload();
                    } else {
                        showToastNotification('Struktur arsitektur file JSON tidak valid.', 'error');
                    }
                } catch (err) {
                    showToastNotification('Gagal membaca dokumen cadangan.', 'error');
                }
            };
            structuralFileReader.readAsText(targetFileInstance);
        });
    }

    const buttonDataReset = document.getElementById('btn-data-reset');
    if (buttonDataReset) {
        buttonDataReset.addEventListener('click', () => {
            if (!activeSessionUser) return;
            const finalConfirmationToken = confirm('PERINGATAN DESTRUKSI AKUN: Tindakan ini akan menghapus seluruh data lokal Anda secara permanen dari perangkat ini. Apakah Anda bersedia melanjutkan?');
            
            if (finalConfirmationToken) {
                localStorage.removeItem(`NGRASA_user_${activeSessionUser}`);
                sessionStorage.clear();
                showToastNotification('Seluruh data batin Anda telah dibersihkan secara permanen.', 'error');
                setTimeout(() => window.location.reload(), 1200);
            }
        });
    }

    const buttonLogout = document.getElementById('logout-btn');
    if (buttonLogout) {
        buttonLogout.addEventListener('click', () => {
            if (confirm('Apakah Anda ingin memutuskan sesi dan keluar sistem?')) {
                sessionStorage.clear();
                window.location.reload();
            }
        });
    }

    const buttonFloatingSyncSave = document.getElementById('floating-sync-save-btn');
    if (buttonFloatingSyncSave) {
        buttonFloatingSyncSave.addEventListener('click', () => {
            synchronizeActiveStateToStorage();
            showToastNotification('Seluruh perubahan data dikunci aman ke penyimpanan lokal perangkat.', 'success');
            buttonFloatingSyncSave.classList.add('hidden');
        });
    }

    // --- 13. ACCESSIBLE HELPER ELEMENT GENERATORS ---
    function generateBeautifulEmptyStateMarkup(materialIconLabel, titleHeading, narrativeBody) {
        return `
            <div class="premium-empty-state-container animated fadeIn">
                <div class="empty-state-ambient-icon">
                    <span class="material-symbols-outlined">${materialIconLabel}</span>
                </div>
                <h4 class="serif text-bold-contrast">${titleHeading}</h4>
                <p>${narrativeBody}</p>
            </div>
        `;
    }

    function showToastNotification(messagePayloadText, categoryTheme = 'success') {
        const containerToastZone = document.getElementById('toast-container');
        if (!containerToastZone) return;

        const shellToastToastElement = document.createElement('div');
        shellToastToastElement.className = `toast-alert ${categoryTheme}`;
        shellToastToastElement.innerHTML = `
            <span class="material-symbols-outlined">${categoryTheme === 'success' ? 'check_circle' : 'error'}</span>
            <span>${messagePayloadText}</span>
        `;

        containerToastZone.appendChild(shellToastToastElement);
        
        setTimeout(() => {
            shellToastToastElement.style.opacity = '0';
            shellToastToastElement.style.transform = 'translateX(100%)';
            shellToastToastElement.style.transition = 'all 0.3s ease';
            setTimeout(() => containerToastZone.removeChild(shellToastToastElement), 300);
        }, 3500);
    }
});
