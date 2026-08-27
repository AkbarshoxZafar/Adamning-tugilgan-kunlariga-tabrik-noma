/**
 * Main Application Logic for Adam 50-Yosh Celebration Website
 */

class App {
    constructor() {
        this.dadName = localStorage.getItem('dad_name') || 'Aziz Dadamiz';
        
        let savedWishes = JSON.parse(localStorage.getItem('dad_wishes_list') || 'null');
        if (savedWishes) {
            // Filter out the deleted cards
            savedWishes = savedWishes.filter(w => 
                w.author !== "Nabiralaringiz nomidan" && 
                w.author !== "Kelinlaringiz va Kuyovlaringiz" && 
                w.id !== 2 && 
                w.id !== 3
            );
            localStorage.setItem('dad_wishes_list', JSON.stringify(savedWishes));
        }
        
        this.familyWishes = savedWishes && savedWishes.length > 0 ? savedWishes : this.getDefaultWishes();
        
        let savedGallery = JSON.parse(localStorage.getItem('dad_gallery_list') || 'null');
        if (savedGallery) {
            savedGallery = savedGallery.filter(g => 
                g.title !== "Shirin Nabiralar Ardog'ida" && 
                g.tag !== "Nabiralar" && 
                g.id !== 3
            );
            localStorage.setItem('dad_gallery_list', JSON.stringify(savedGallery));
        }
        this.galleryImages = savedGallery && savedGallery.length > 0 ? savedGallery : this.getDefaultGallery();

        this.init();
    }

    getDefaultWishes() {
        return [
            {
                id: 1,
                author: "Farzandlaringiz nomidan",
                role: "O'g'illaringiz va Qizlaringiz",
                avatar: "👨‍👩‍👧‍👦",
                text: "Mehribon va suyukli Dadamiz! 50 yoshlik oltin yubileyingiz qutlug' bo'lsin! Biz uchun qilgan barcha zahmatlaringiz, bergan tarbiyangiz va mehr-oqibatingiz uchun boshimiz yerga tekkuncha ta'zimdamiz. Boshimizda doim sog'-omon, viqorli tog'imiz bo'lib yuring!",
                time: "Bugun"
            },
            {
                id: 4,
                author: "Do'stlar va Yaqinlar",
                role: "Yurakdan tilaklar",
                avatar: "⭐",
                text: "50 yosh — bu mardlik, donolik va barakali umr cho'qqisi! Umringiz bundanda fayzli, ziyoda va mazmunli bo'lsin!",
                time: "Bugun"
            }
        ];
    }

    getDefaultGallery() {
        return [
            {
                id: 1,
                title: "Oilamizning Baxti va Suyanchi",
                subtitle: "Tog'dek viqorli, mehribon padari buzrukvorimiz",
                tag: "Oila",
                color: "from-amber-600 to-yellow-500",
                icon: "👑"
            },
            {
                id: 2,
                title: "Farzandlar Kamoli va Iftixori",
                subtitle: "Har bir yutug'imizda sizning mehnat va duolaringiz bor",
                tag: "Farzandlar",
                color: "from-blue-600 to-cyan-500",
                icon: "🌟"
            },
            {
                id: 4,
                title: "50 Yillik Barokatli Umr Cho'qqisi",
                subtitle: "Oltin yosh, sog'lik-salomatlik va xotirjamlik hamrohingiz bo'lsin",
                tag: "50 Yubiley",
                color: "from-purple-600 to-pink-500",
                icon: "✨"
            }
        ];
    }

    init() {
        this.renderDadName();
        this.renderWishes();
        this.renderGallery();
        this.bindActions();
        this.bindTabs();
        this.bindWishForm();
        this.bindPhotoUpload();
    }

    renderDadName() {
        const nameElements = document.querySelectorAll('.dad-name-display');
        nameElements.forEach(el => el.textContent = this.dadName);
    }

    setDadName(newName) {
        if (!newName || !newName.trim()) return;
        this.dadName = newName.trim();
        localStorage.setItem('dad_name', this.dadName);
        this.renderDadName();
        if (window.soundEngine) window.soundEngine.playChime(1.2);
    }

    renderWishes() {
        const list = document.getElementById('wishes-container');
        if (!list) return;

        list.innerHTML = '';
        this.familyWishes.forEach(wish => {
            const card = document.createElement('div');
            card.className = "wish-card glass-panel p-6 rounded-2xl border border-yellow-500/30 hover:border-yellow-400 transition-all duration-300 transform hover:-translate-y-1 shadow-lg relative overflow-hidden group flex flex-col justify-between h-full min-h-[280px]";
            card.innerHTML = `
                <div class="absolute -right-6 -bottom-6 text-7xl opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                    ${wish.avatar}
                </div>
                <div class="flex items-center justify-between mb-4">
                    <div class="flex items-center space-x-4">
                        <div class="w-12 h-12 rounded-full bg-gradient-to-tr from-yellow-500 to-amber-300 flex items-center justify-center text-2xl shadow-md shrink-0">
                            ${wish.avatar}
                        </div>
                        <div>
                            <h4 class="font-bold text-lg text-yellow-300 leading-tight">${wish.author}</h4>
                            <span class="text-xs text-yellow-100/70">${wish.role} • ${wish.time}</span>
                        </div>
                    </div>
                    <button onclick="window.app && window.app.deleteWish(${wish.id})" class="text-gray-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-white/10 text-xs shrink-0" title="O'chirish">
                        🗑️
                    </button>
                </div>
                <p class="text-gray-200 leading-relaxed italic text-sm md:text-base mb-6 flex-1 flex items-center">
                    "${wish.text}"
                </p>
                <div class="pt-3 border-t border-white/10 flex items-center justify-between mt-auto">
                    <div class="flex items-center space-x-2 text-xs text-yellow-400/80">
                        <span>❤️ Chin yurakdan</span>
                        <span>•</span>
                        <span>🤲 Duolarda</span>
                    </div>
                    <button onclick="window.soundEngine && window.soundEngine.playChime(1.4)" class="text-xs bg-yellow-500/20 hover:bg-yellow-500/40 text-yellow-300 px-2.5 py-1 rounded-full transition-colors">
                        Tabriklash 🎉
                    </button>
                </div>
            `;
            list.appendChild(card);
        });
    }

    deleteWish(id) {
        if (!confirm("Ushbu tabrik kartasini o'chirmoqchimisiz?")) return;
        this.familyWishes = this.familyWishes.filter(w => w.id !== id);
        localStorage.setItem('dad_wishes_list', JSON.stringify(this.familyWishes));
        this.renderWishes();
        if (window.soundEngine) window.soundEngine.playChime(0.9);
    }

    renderGallery() {
        const container = document.getElementById('gallery-container');
        if (!container) return;

        container.innerHTML = '';
        this.galleryImages.forEach((item, index) => {
            const card = document.createElement('div');
            card.className = "memory-card glass-panel rounded-3xl p-6 border border-white/15 hover:border-yellow-400/50 transition-all duration-500 relative group overflow-hidden flex flex-col justify-between";

            if (item.customImage) {
                card.innerHTML = `
                    <div class="relative w-full h-56 rounded-2xl overflow-hidden mb-4 border border-yellow-500/20">
                        <img src="${item.customImage}" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                        <span class="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-yellow-300 border border-yellow-500/30">
                            ${item.tag}
                        </span>
                        <button onclick="window.app && window.app.deleteGalleryItem(${item.id})" class="absolute top-3 left-3 bg-black/60 hover:bg-red-900/80 text-white opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-full text-xs" title="O'chirish">
                            🗑️
                        </button>
                    </div>
                    <div>
                        <h3 class="text-xl font-bold text-yellow-200 mb-1">${item.title}</h3>
                        <p class="text-gray-300 text-sm">${item.subtitle}</p>
                    </div>
                `;
            } else {
                card.innerHTML = `
                    <div class="relative w-full h-56 rounded-2xl bg-gradient-to-br ${item.color} flex flex-col items-center justify-center text-center p-6 mb-4 shadow-inner border border-white/20 group-hover:scale-[1.02] transition-transform duration-500">
                        <button onclick="window.app && window.app.deleteGalleryItem(${item.id})" class="absolute top-3 left-3 bg-black/50 hover:bg-red-900/80 text-white opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-full text-xs" title="O'chirish">
                            🗑️
                        </button>
                        <span class="text-5xl mb-2 drop-shadow-md transform group-hover:scale-110 transition-transform">${item.icon}</span>
                        <span class="absolute top-3 right-3 bg-black/40 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-white border border-white/20">
                            ${item.tag}
                        </span>
                        <div class="text-white font-serif text-lg font-bold drop-shadow">${item.title}</div>
                    </div>
                    <div>
                        <h3 class="text-xl font-bold text-yellow-200 mb-1">${item.title}</h3>
                        <p class="text-gray-300 text-sm">${item.subtitle}</p>
                    </div>
                `;
            }

            container.appendChild(card);
        });
    }

    deleteGalleryItem(id) {
        if (!confirm("Ushbu xotira kartasini o'chirmoqchimisiz?")) return;
        this.galleryImages = this.galleryImages.filter(g => g.id !== id);
        localStorage.setItem('dad_gallery_list', JSON.stringify(this.galleryImages));
        this.renderGallery();
        if (window.soundEngine) window.soundEngine.playChime(0.9);
    }

    bindTabs() {
        const tabs = document.querySelectorAll('[data-tab]');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active-tab', 'bg-yellow-500', 'text-slate-950'));
                tabs.forEach(t => t.classList.add('bg-white/10', 'text-white'));

                tab.classList.add('active-tab', 'bg-yellow-500', 'text-slate-950');
                tab.classList.remove('bg-white/10', 'text-white');

                const target = tab.dataset.tab;
                document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
                const content = document.getElementById(`tab-${target}`);
                if (content) content.classList.remove('hidden');

                if (window.soundEngine) window.soundEngine.playChime(1.1);
            });
        });
    }

    bindActions() {
        // Blow Candle Button
        const blowBtn = document.getElementById('btn-blow-candle');
        if (blowBtn) {
            blowBtn.addEventListener('click', () => {
                if (window.birthdayScene) {
                    window.birthdayScene.blowCandle();
                }
            });
        }

        // Relight Candle Button
        const relightBtn = document.getElementById('btn-relight-candle');
        if (relightBtn) {
            relightBtn.addEventListener('click', () => {
                if (window.birthdayScene) {
                    window.birthdayScene.relightCandle();
                }
                const modal = document.getElementById('celebration-modal');
                if (modal) modal.classList.add('hidden');
            });
        }

        // Fireworks Launch Button
        const fireBtn = document.getElementById('btn-launch-fireworks');
        if (fireBtn) {
            fireBtn.addEventListener('click', () => {
                if (window.fireworksEngine) {
                    window.fireworksEngine.massiveCelebration();
                }
            });
        }

        // Auto Fireworks Toggle Button
        const autoFwBtn = document.getElementById('btn-toggle-auto-fireworks');
        if (autoFwBtn) {
            autoFwBtn.addEventListener('click', () => {
                if (window.fireworksEngine) {
                    const isRunning = window.fireworksEngine.toggleAutoShow(2200);
                    const icon = autoFwBtn.querySelector('.auto-fw-icon');
                    const text = autoFwBtn.querySelector('.auto-fw-text');
                    if (isRunning) {
                        if (icon) icon.textContent = '✨';
                        if (text) text.textContent = 'Avto Salyut: Yoqiq';
                        autoFwBtn.classList.add('border-yellow-400/50', 'text-yellow-300');
                        autoFwBtn.classList.remove('border-white/10', 'text-gray-400');
                    } else {
                        if (icon) icon.textContent = '⏸️';
                        if (text) text.textContent = 'Avto Salyut: O\'chiq';
                        autoFwBtn.classList.remove('border-yellow-400/50', 'text-yellow-300');
                        autoFwBtn.classList.add('border-white/10', 'text-gray-400');
                    }
                    if (window.soundEngine) window.soundEngine.playChime(1.2);
                }
            });
        }

        // Music Toggle Button
        const musicBtn = document.getElementById('btn-toggle-music');
        if (musicBtn) {
            musicBtn.addEventListener('click', () => {
                if (window.soundEngine) {
                    const isPlaying = window.soundEngine.toggleBgMusic();
                    const icon = musicBtn.querySelector('.music-icon');
                    const text = musicBtn.querySelector('.music-text');
                    if (isPlaying) {
                        if (icon) icon.textContent = '🔊';
                        if (text) text.textContent = 'Musiqa: Yoqiq';
                        musicBtn.classList.add('border-yellow-400', 'text-yellow-300');
                    } else {
                        if (icon) icon.textContent = '🔇';
                        if (text) text.textContent = 'Musiqa: O\'chiq';
                        musicBtn.classList.remove('border-yellow-400', 'text-yellow-300');
                    }
                }
            });
        }

        // Camera View Mode Buttons
        document.querySelectorAll('[data-cam-mode]').forEach(btn => {
            btn.addEventListener('click', () => {
                const mode = btn.dataset.camMode;
                if (window.birthdayScene) {
                    window.birthdayScene.setCameraMode(mode);
                }
                document.querySelectorAll('[data-cam-mode]').forEach(b => b.classList.remove('bg-yellow-500/30', 'border-yellow-400'));
                btn.classList.add('bg-yellow-500/30', 'border-yellow-400');
                if (window.soundEngine) window.soundEngine.playChime(1.3);
            });
        });

        // Edit Dad Name button
        const editNameBtn = document.getElementById('btn-edit-name');
        if (editNameBtn) {
            editNameBtn.addEventListener('click', () => {
                const name = prompt("Adangizning ismlarini kiriting (masalan: Rustamjon Dada):", this.dadName);
                if (name) {
                    this.setDadName(name);
                }
            });
        }

        // Close celebration modal
        const closeModalBtn = document.getElementById('btn-close-modal');
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => {
                const modal = document.getElementById('celebration-modal');
                if (modal) modal.classList.add('hidden');
            });
        }
    }

    bindWishForm() {
        const form = document.getElementById('wish-form');
        if (!form) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const authorInput = document.getElementById('wish-author');
            const roleInput = document.getElementById('wish-role');
            const textInput = document.getElementById('wish-text');

            if (!authorInput.value.trim() || !textInput.value.trim()) return;

            const emojis = ['🌟', '💐', '❤️', '🎉', '👑', '✨', '💎'];
            const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];

            const newWish = {
                id: Date.now(),
                author: authorInput.value.trim(),
                role: roleInput.value.trim() || 'Yaqiningiz',
                avatar: randomEmoji,
                text: textInput.value.trim(),
                time: 'Hozirgina'
            };

            this.familyWishes.unshift(newWish);
            localStorage.setItem('dad_wishes_list', JSON.stringify(this.familyWishes));

            this.renderWishes();

            form.reset();

            // Fireworks & sound
            if (window.fireworksEngine) window.fireworksEngine.massiveCelebration();
            if (window.soundEngine) window.soundEngine.playChime(1.3);

            // Alert success
            const toast = document.getElementById('toast-success');
            if (toast) {
                toast.classList.remove('opacity-0', 'translate-y-4');
                toast.classList.add('opacity-100', 'translate-y-0');
                setTimeout(() => {
                    toast.classList.add('opacity-0', 'translate-y-4');
                    toast.classList.remove('opacity-100', 'translate-y-0');
                }, 3500);
            }
        });
    }

    bindPhotoUpload() {
        const fileInput = document.getElementById('photo-file-input');
        if (!fileInput) return;

        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                const imgData = event.target.result;
                const newMemory = {
                    id: Date.now(),
                    title: "Yangi Qimmatli Xotira",
                    subtitle: "Oila davrasida unutilmas lahzalar",
                    tag: "Foto",
                    customImage: imgData
                };

                this.galleryImages.unshift(newMemory);
                localStorage.setItem('dad_gallery_list', JSON.stringify(this.galleryImages));
                this.renderGallery();

                if (window.soundEngine) window.soundEngine.playChime(1.5);
                if (window.fireworksEngine) window.fireworksEngine.triggerConfetti(80);
            };
            reader.readAsDataURL(file);
        });
    }

    onCandleBlown() {
        const modal = document.getElementById('celebration-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
