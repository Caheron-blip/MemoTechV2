// ============================================================
//  MemoTech — Script principal
//  Tout est commenté en français pour que tu puisses
//  tout expliquer les yeux fermés à ton jury 😉
// ============================================================

document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 0. SALUT PERSONNALISÉ SELON L'HEURE
    // ==========================================

    const headerEl = document.querySelector("header");
    if (headerEl) {
        const hour = new Date().getHours();
        let greetingText = "";

        if (hour >= 5 && hour < 12)       greetingText = "☀️ Bonne matinée, technicien !";
        else if (hour >= 12 && hour < 14)  greetingText = "🍽️ Bon appétit ! Prêt pour du dépannage ?";
        else if (hour >= 14 && hour < 18)  greetingText = "☕ Bon après-midi ! On debug quoi aujourd'hui ?";
        else if (hour >= 18 && hour < 22)  greetingText = "🌇 Bonne soirée ! Encore un ticket ?";
        else                               greetingText = "🌙 Tu bosses tard ! Courage, on gère.";

        // On insère le salut juste avant le sous-titre du header
        const greetingEl = document.createElement("p");
        greetingEl.className = "greeting";
        greetingEl.innerText = greetingText;
        const headerP = headerEl.querySelector("p");
        if (headerP) headerP.before(greetingEl);
    }

    // ==========================================
    // 1. COMMUTATEUR DE THEME (SOMBRE / CLAIR)
    // ==========================================

    const navInner = document.querySelector(".top-nav-inner");
    if (navInner) {
        const themeBtn = document.createElement("button");
        themeBtn.style.cssText = "margin-left:auto;background:none;border:none;cursor:pointer;font-size:1.15rem;padding:6px 8px;border-radius:8px;transition:all .2s;";
        themeBtn.innerHTML = "🌙";
        themeBtn.setAttribute("title", "Changer de thème");
        navInner.appendChild(themeBtn);

        // Charger le thème enregistré
        if (localStorage.getItem("theme") === "dark") {
            document.body.classList.add("dark-theme");
            themeBtn.innerHTML = "☀️";
        }

        themeBtn.addEventListener("click", () => {
            document.body.classList.toggle("dark-theme");
            const isDark = document.body.classList.contains("dark-theme");
            themeBtn.innerHTML = isDark ? "☀️" : "🌙";
            localStorage.setItem("theme", isDark ? "dark" : "light");
        });
    }

    // ==========================================
    // 2. ANIMATIONS AU SCROLL (Intersection Observer)
    // ==========================================

    const revealElements = document.querySelectorAll(".astuce, .form-card, section h2");
    revealElements.forEach(el => el.classList.add("reveal"));

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                // Petit délai progressif pour un effet cascade
                setTimeout(() => entry.target.classList.add("visible"), i * 60);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });

    revealElements.forEach(el => observer.observe(el));

    // ==========================================
    // 3. SYSTEME DE TOAST NOTIFICATIONS
    // ==========================================

    // Conteneur global pour les toasts
    let toastContainer = document.querySelector(".toast-container");
    if (!toastContainer) {
        toastContainer = document.createElement("div");
        toastContainer.className = "toast-container";
        document.body.appendChild(toastContainer);
    }

    function showToast(message, icon = "✅") {
        const toast = document.createElement("div");
        toast.className = "toast";
        toast.innerHTML = `<span>${icon}</span> ${message}`;
        toastContainer.appendChild(toast);

        // Disparition automatique après 2.5 secondes
        setTimeout(() => {
            toast.classList.add("fade-out");
            toast.addEventListener("animationend", () => toast.remove());
        }, 2500);
    }

    // ==========================================
    // 4. BOUTONS DE COPIE DYNAMIQUES
    // ==========================================

    const codeBlocks = document.querySelectorAll("pre");
    codeBlocks.forEach((block) => {
        block.style.position = "relative";

        const copyButton = document.createElement("button");
        copyButton.className = "copy-btn";
        copyButton.innerText = "Copier";
        block.appendChild(copyButton);

        copyButton.addEventListener("click", () => {
            const codeTag = block.querySelector("code");
            if (!codeTag) return;

            navigator.clipboard.writeText(codeTag.innerText.trim())
                .then(() => {
                    copyButton.innerText = "✓";
                    copyButton.classList.add("copied");
                    showToast("Commande copiée dans le presse-papiers !", "📋");

                    setTimeout(() => {
                        copyButton.innerText = "Copier";
                        copyButton.classList.remove("copied");
                    }, 2000);
                })
                .catch((err) => console.error("Erreur de copie :", err));
        });
    });

    // ==========================================
    // 5. RECHERCHE EN TEMPS REEL
    // ==========================================

    const searchInput = document.getElementById("search-input");
    if (searchInput) {
        searchInput.addEventListener("input", () => filtrerAstuces());
    }

    // ==========================================
    // 6. SYSTEME DE FAVORIS (ETOILES ⭐)
    // ==========================================

    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
    const astuces = document.querySelectorAll(".astuce");

    astuces.forEach((astuce) => {
        const h3Title = astuce.querySelector("h3");
        if (!h3Title) return;
        const titleText = h3Title.innerText.split("(")[0].trim();

        const starBtn = document.createElement("button");
        starBtn.className = "fav-star";
        starBtn.innerHTML = "★";
        starBtn.title = "Ajouter aux favoris";

        if (favorites.includes(titleText)) starBtn.classList.add("active");
        astuce.appendChild(starBtn);

        starBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            starBtn.classList.toggle("active");

            favorites = JSON.parse(localStorage.getItem("favorites")) || [];
            if (starBtn.classList.contains("active")) {
                if (!favorites.includes(titleText)) favorites.push(titleText);
                showToast("Ajouté aux favoris", "⭐");
            } else {
                favorites = favorites.filter(f => f !== titleText);
                showToast("Retiré des favoris", "💫");
            }
            localStorage.setItem("favorites", JSON.stringify(favorites));

            const favFilterBtn = document.getElementById("fav-filter-btn");
            if (favFilterBtn && favFilterBtn.classList.contains("active")) filtrerAstuces();
        });
    });

    // Bouton de filtre des favoris
    const favFilterBtn = document.getElementById("fav-filter-btn");
    if (favFilterBtn) {
        favFilterBtn.addEventListener("click", () => {
            favFilterBtn.classList.toggle("active");
            filtrerAstuces();
        });
    }

    // Fonction unifiée de filtrage (recherche + favoris)
    function filtrerAstuces() {
        const filterValue = searchInput ? searchInput.value.toLowerCase().trim() : "";
        const showOnlyFavs = favFilterBtn ? favFilterBtn.classList.contains("active") : false;
        const currentFavs = JSON.parse(localStorage.getItem("favorites")) || [];

        astuces.forEach((astuce) => {
            const h3 = astuce.querySelector("h3");
            const titleText = h3 ? h3.innerText.toLowerCase() : "";
            const pText = astuce.querySelector("p") ? astuce.querySelector("p").innerText.toLowerCase() : "";
            const codeText = astuce.querySelector("code") ? astuce.querySelector("code").innerText.toLowerCase() : "";
            const matchSearch = titleText.includes(filterValue) || pText.includes(filterValue) || codeText.includes(filterValue);
            const rawTitle = h3 ? h3.innerText.split("(")[0].trim() : "";
            const isFav = currentFavs.includes(rawTitle);

            const shouldShow = showOnlyFavs ? (isFav && matchSearch) : matchSearch;
            astuce.style.display = shouldShow ? "block" : "none";
        });
    }

    // ==========================================
    // 7. GESTION DES SUGGESTIONS (LOCALSTORAGE)
    // ==========================================

    const suggestionForm = document.getElementById("suggestion-form");
    const suggestionsList = document.getElementById("suggestions-list");

    function renderSuggestions() {
        if (!suggestionsList) return;
        suggestionsList.innerHTML = "";
        const suggestions = JSON.parse(localStorage.getItem("suggestions")) || [];

        if (suggestions.length === 0) {
            suggestionsList.innerHTML = `<div class="no-suggestions"><p>Pas encore de suggestions — sois le premier à en proposer une ! 🚀</p></div>`;
            return;
        }

        suggestions.forEach((item) => {
            const article = document.createElement("article");
            article.className = "astuce reveal visible";
            const h3 = document.createElement("h3");
            h3.innerHTML = `${item.title} <span style="font-size:0.78rem;font-weight:normal;color:var(--text-muted);margin-left:8px;">(${item.category})</span>`;
            article.appendChild(h3);
            const p = document.createElement("p"); p.innerText = item.desc; article.appendChild(p);
            if (item.code.trim() !== "") {
                const pre = document.createElement("pre"); const code = document.createElement("code");
                code.innerText = item.code; pre.appendChild(code); article.appendChild(pre);
            }
            const actionsDiv = document.createElement("div"); actionsDiv.className = "astuce-actions";
            const emailBtn = document.createElement("button"); emailBtn.className = "btn btn-success"; emailBtn.innerText = "📧 Envoyer par e-mail";
            emailBtn.addEventListener("click", () => {
                const s = encodeURIComponent(`Suggestion MemoTech - ${item.title}`);
                const b = encodeURIComponent(`Bonjour,\n\nVoici une proposition :\n\nTitre : ${item.title}\nCatégorie : ${item.category}\nDescription : ${item.desc}\nCommande :\n${item.code}\n\nCordialement.`);
                window.location.href = `mailto:admin@memotech.local?subject=${s}&body=${b}`;
            });
            const deleteBtn = document.createElement("button"); deleteBtn.className = "btn btn-danger"; deleteBtn.innerText = "🗑️ Supprimer";
            deleteBtn.addEventListener("click", () => { if (confirm("Supprimer cette proposition ?")) deleteSuggestion(item.id); });
            actionsDiv.appendChild(emailBtn); actionsDiv.appendChild(deleteBtn); article.appendChild(actionsDiv);
            suggestionsList.appendChild(article);
        });
    }

    function deleteSuggestion(id) {
        let s = JSON.parse(localStorage.getItem("suggestions")) || [];
        s = s.filter(i => i.id !== id);
        localStorage.setItem("suggestions", JSON.stringify(s));
        showToast("Suggestion supprimée", "🗑️");
        renderSuggestions();
    }

    if (suggestionForm) {
        suggestionForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const newSuggestion = {
                id: Date.now(),
                title: document.getElementById("astuce-title").value,
                category: document.getElementById("astuce-category").value,
                desc: document.getElementById("astuce-desc").value,
                code: document.getElementById("astuce-code").value
            };
            const suggestions = JSON.parse(localStorage.getItem("suggestions")) || [];
            suggestions.push(newSuggestion);
            localStorage.setItem("suggestions", JSON.stringify(suggestions));
            suggestionForm.reset();
            showToast("Suggestion enregistrée avec succès !", "🎉");
            renderSuggestions();
        });
    }
    renderSuggestions();

    // ==========================================
    // 8. CALCULATEUR DE SOUS-RESEAU IP
    // ==========================================

    const ipForm = document.getElementById("ip-calc-form");
    const ipResults = document.getElementById("ip-calc-results");

    function ipToInt(ip) {
        return ip.split('.').reduce((int, octet) => (int << 8) + parseInt(octet, 10), 0) >>> 0;
    }
    function intToIp(int) {
        return [(int >>> 24) & 255, (int >>> 16) & 255, (int >>> 8) & 255, int & 255].join('.');
    }

    if (ipForm) {
        ipForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const ipStr = document.getElementById("ip-address").value.trim();
            const cidr = parseInt(document.getElementById("ip-cidr").value, 10);
            const ipPattern = /^((25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(25[0-5]|2[0-4]\d|[01]?\d\d?)$/;

            if (!ipPattern.test(ipStr)) {
                showToast("Adresse IP invalide ! Utilise le format 192.168.1.1", "⚠️");
                return;
            }

            const ipInt = ipToInt(ipStr);
            const maskInt = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
            const netInt = (ipInt & maskInt) >>> 0;
            const broadInt = (netInt | ~maskInt) >>> 0;
            let firstIp = netInt + 1, lastIp = broadInt - 1, hostsCount = Math.pow(2, 32 - cidr) - 2;

            if (cidr === 32)      { firstIp = netInt; lastIp = netInt; hostsCount = 1; }
            else if (cidr === 31) { firstIp = netInt; lastIp = broadInt; hostsCount = 2; }

            document.getElementById("res-net").innerText   = intToIp(netInt);
            document.getElementById("res-first").innerText = intToIp(firstIp);
            document.getElementById("res-last").innerText  = intToIp(lastIp);
            document.getElementById("res-broad").innerText = intToIp(broadInt);
            document.getElementById("res-mask").innerText  = intToIp(maskInt);
            document.getElementById("res-hosts").innerText = hostsCount.toLocaleString();

            const noteText = document.getElementById("calc-note-text");
            if (cidr === 24)
                noteText.innerHTML = "💡 <strong>Classe C standard</strong> — Le réseau finit par <code>.0</code> et le broadcast par <code>.255</code>. Tu disposes de 254 IPs pour tes postes. C'est le masque le plus courant en entreprise.";
            else if (cidr === 30)
                noteText.innerHTML = "💡 <strong>Liaison point-à-point</strong> — Très petit réseau de 2 hôtes, typiquement utilisé entre deux routeurs.";
            else if (cidr === 32)
                noteText.innerHTML = "💡 <strong>Hôte unique</strong> — Ce masque représente une seule et unique machine sur le réseau.";
            else
                noteText.innerHTML = `💡 Avec un masque <strong>/${cidr}</strong>, tu as <strong>${hostsCount.toLocaleString()}</strong> adresses utilisables, de <code>${intToIp(firstIp)}</code> à <code>${intToIp(lastIp)}</code>.`;

            ipResults.style.display = "block";
            showToast("Calcul réseau terminé !", "🧮");
        });
    }

    // ==========================================
    // 9. GENERATEUR DE MOTS DE PASSE
    // ==========================================

    const pwdLengthInput = document.getElementById("pwd-length");
    const lengthValDisplay = document.getElementById("length-val");
    const pwdGenerateBtn = document.getElementById("pwd-generate-btn");
    const pwdOutput = document.getElementById("pwd-output");
    const pwdCopyBtn = document.getElementById("pwd-copy-btn");
    const strengthBar = document.getElementById("strength-bar");
    const strengthText = document.getElementById("strength-text");

    if (pwdLengthInput && lengthValDisplay) {
        pwdLengthInput.addEventListener("input", (e) => { lengthValDisplay.innerText = e.target.value; });
    }

    if (pwdGenerateBtn) {
        pwdGenerateBtn.addEventListener("click", () => {
            const length = parseInt(pwdLengthInput.value, 10);
            const useUpper = document.getElementById("opt-upper").checked;
            const useLower = document.getElementById("opt-lower").checked;
            const useNumbers = document.getElementById("opt-numbers").checked;
            const useSpecials = document.getElementById("opt-specials").checked;

            let charPool = "";
            if (useUpper)   charPool += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
            if (useLower)   charPool += "abcdefghijklmnopqrstuvwxyz";
            if (useNumbers) charPool += "0123456789";
            if (useSpecials) charPool += "!@#$%^&*()_+-=[]{}|;:,.<>?";

            if (charPool === "") {
                showToast("Coche au moins un type de caractères !", "⚠️");
                return;
            }

            let password = "";
            for (let i = 0; i < length; i++) {
                password += charPool.charAt(Math.floor(Math.random() * charPool.length));
            }

            pwdOutput.value = password;
            showToast("Mot de passe généré !", "🔑");

            // Évaluation de la force
            if (strengthBar && strengthText) {
                let types = [useUpper, useLower, useNumbers, useSpecials].filter(Boolean).length;
                strengthBar.className = "strength-bar";
                if (length < 10 || types <= 1) {
                    strengthBar.classList.add("weak");
                    strengthText.innerText = "Faible 🔴";
                    strengthText.style.color = "#ef4444";
                } else if (length < 14 || types < 3) {
                    strengthBar.classList.add("medium");
                    strengthText.innerText = "Moyen 🟠";
                    strengthText.style.color = "#f97316";
                } else {
                    strengthBar.classList.add("strong");
                    strengthText.innerText = "Robuste 🟢";
                    strengthText.style.color = "#10b981";
                }
            }
        });
    }

    if (pwdCopyBtn && pwdOutput) {
        pwdCopyBtn.addEventListener("click", () => {
            if (!pwdOutput.value || pwdOutput.value === "Clique sur Générer...") return;
            navigator.clipboard.writeText(pwdOutput.value).then(() => {
                showToast("Mot de passe copié !", "📋");
            });
        });
    }
});
