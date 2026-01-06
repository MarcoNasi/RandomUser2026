$(function() {
    const $userDisplay = $('#user-display');
    const $generateBtn = $('#generate-btn');
    const $userCountInput = $('#user-count');
    const $genderSelect = $('#gender');
    const $natSelect = $('#nat');
    const $statsContent = $('#stats-content');
    const $loader = $('#loader');
    const $liveTime = $('#live-time');
    const $infoOverlay = $('#info-overlay');
    const $debugCheckbox = $('#debug-checkbox');
    const $navBtns = $('.nav-btn');
    const $closeBtns = $('.close-panel');
    const $infoPanels = $('.info-panel');

    let isDebugMode = false;

    function updateClock() {
        const now = new Date();
        $liveTime.text(now.toLocaleTimeString('it-IT', { hour12: false }));
    }
    setInterval(updateClock, 1000);
    updateClock();

    $debugCheckbox.on('change', function() {
        isDebugMode = $(this).is(':checked');
        if (isDebugMode) {
            console.log("%c DEBUG MODE ATTIVATA ", "background: #00f2ff; color: #000; font-weight: bold; padding: 5px; border-radius: 3px;");
        } else {
            console.log("%c DEBUG MODE DISATTIVATA ", "background: #ff4b2b; color: #fff; font-weight: bold; padding: 5px; border-radius: 3px;");
        }
    });

    async function fetchUsers() {
        let count = parseInt($userCountInput.val()) || 12;
        if (count < 1) count = 1;
        if (count > 50) count = 50;
        
        const params = {
            results: count
        };

        if ($genderSelect.val()) params.gender = $genderSelect.val();
        if ($natSelect.val()) params.nat = $natSelect.val();
        
        const startTime = performance.now();
        
        if (isDebugMode) {
            console.groupCollapsed("%c API Request Details ", "color: #00f2ff; font-weight: bold;");
            console.log("Endpoint: https://randomuser.me/api/");
            console.log("Parameters:", params);
            console.log("Method: GET");
            console.log("Timestamp:", new Date().toISOString());
            console.groupEnd();
        }

        $loader.removeClass('hidden');
        
        $.ajax({
            url: 'https://randomuser.me/api/',
            data: params,
            dataType: 'json',
            success: function(data) {
                const endTime = performance.now();
                const duration = (endTime - startTime).toFixed(2);

                if (isDebugMode) {
                    console.groupCollapsed("%c API Response Analysis ", "color: #7000ff; font-weight: bold;");
                    console.log(`Durata Richiesta: ${duration}ms`);
                    console.log("Raw Data:", data);
                    console.log("Seed:", data.info.seed);
                    console.groupEnd();
                }

                displayUsers(data.results);
                updateStats(data.results);
            },
            error: function(xhr, status, error) {
                console.error("Errore nel recupero dati:", error);
                $userDisplay.html('<div class="error-msg">Errore Critico nel Protocollo di Recupero Dati</div>');
            },
            complete: function() {
                setTimeout(() => $loader.addClass('hidden'), 500);
            }
        });
    }

    function displayUsers(users) {
        $userDisplay.empty();
        $.each(users, function(index, user) {
            const $card = $('<div>', {
                class: 'user-card glass-morphism',
                css: { 'animation-delay': `${index * 0.05}s` },
                html: `
                    <div class="card-avatar">
                        <img src="${user.picture.large}" alt="${user.name.first}">
                    </div>
                    <div class="user-info">
                        <h3 class="user-name">${user.name.first} ${user.name.last}</h3>
                        <span class="user-tag">${user.login.username}</span>
                        <div class="detail-row">
                            <i class="fa-solid fa-envelope"></i>
                            <span>${user.email}</span>
                        </div>
                        <div class="detail-row">
                            <i class="fa-solid fa-location-dot"></i>
                            <span>${user.location.city}, ${user.nat}</span>
                        </div>
                        <div class="detail-row">
                            <i class="fa-solid fa-phone"></i>
                            <span>${user.phone}</span>
                        </div>
                    </div>
                `
            });

            $card.on('mousemove', function(e) {
                const rect = this.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const rotateX = (y - centerY) / 10;
                const rotateY = (centerX - x) / 10;

                $(this).css('transform', `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`);
            });

            $card.on('mouseleave', function() {
                $(this).css('transform', 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
            });

            $userDisplay.append($card);
        });
    }

    function updateStats(users) {
        const total = users.length;
        if (total === 0) {
            $statsContent.html('<div class="empty-stats">Nessun dato disponibile</div>');
            return;
        }
        const males = users.filter(u => u.gender === 'male').length;
        const females = users.filter(u => u.gender === 'female').length;
        const avgAge = (users.reduce((acc, u) => acc + u.dob.age, 0) / total).toFixed(1);

        $statsContent.html(`
            <div class="stat-item">
                <span class="stat-label">Totale Soggetti</span>
                <span class="stat-value">${total}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">Uomini</span>
                <span class="stat-value">${males}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">Donne</span>
                <span class="stat-value">${females}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">Età Media</span>
                <span class="stat-value">${avgAge}</span>
            </div>
        `);
    }

    $navBtns.on('click', function() {
        const targetId = $(this).data('target');
        $infoPanels.addClass('hidden');
        $(`#${targetId}`).removeClass('hidden');
        $infoOverlay.removeClass('hidden');
    });

    $closeBtns.on('click', function() {
        $infoOverlay.addClass('hidden');
    });

    $infoOverlay.on('click', function(e) {
        if ($(e.target).is($infoOverlay)) {
            $infoOverlay.addClass('hidden');
        }
    });

    $generateBtn.on('click', fetchUsers);
    
    $([$userCountInput[0], $genderSelect[0], $natSelect[0]]).on('change', fetchUsers);

    fetchUsers();
});
