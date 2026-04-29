function FadeIn(Object, Timeout) {
    $(Object).fadeIn(Timeout).css('display', 'block');
}

function FadeOut(Object, Timeout) {
    $(Object).fadeOut(Timeout);
    setTimeout(function () {
        $(Object).css("display", "none");
    }, Timeout);
}

const FA_REGEX = /(^|\s)(fa[srbldk]?|fa-[\w-]+)(\s|$)/i;
function isFontAwesomeClass(s) {
    return typeof s === 'string' && FA_REGEX.test(s);
}

function isImageSrc(s) {
    if (!s || typeof s !== 'string') return false;
    return /^(https?:\/\/|\.?\/|data:image\/|nui:\/\/)/i.test(s) || /\.(png|jpe?g|gif|svg|webp)$/i.test(s);
}

function renderIcon(icon, fallbackName, extraStyle) {
    const style = "width:1.1em;height:1.1em;vertical-align:-0.15em;color:#10CC9F;" + (extraStyle || "");
    if (!icon) {
        return `<i data-lucide="${fallbackName || 'circle'}" style="${style}"></i>`;
    }
    if (isFontAwesomeClass(icon)) {
        return `<i class="${icon}" style="font-size:1.05em;color:#10CC9F;${extraStyle || ''}"></i>`;
    }
    if (isImageSrc(icon)) {
        return `<img src="${icon}" style="${style}" alt="">`;
    }
    return `<i data-lucide="${icon}" style="${style}"></i>`;
}

function renderEye(icon) {
    const style = "width:100%;height:100%;display:block;";
    if (!icon || icon === 'eye') {
        return `<i data-lucide="eye" style="${style}stroke-width:2.2;"></i>`;
    }
    if (isFontAwesomeClass(icon)) {
        return `<i class="${icon}" style="font-size:2.2vh;line-height:2.4vh;text-align:center;width:100%;display:block;"></i>`;
    }
    if (isImageSrc(icon)) {
        return `<img src="${icon}" style="${style}object-fit:contain;" alt="">`;
    }
    return `<i data-lucide="${icon}" style="${style}stroke-width:2.2;"></i>`;
}

function refreshLucide() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        try { window.lucide.createIcons(); } catch (e) { console.error('lucide error', e); }
    }
}

const Targeting = Vue.createApp({
    data() {
        return {
            Show: false,
            ChangeTextIconColor: false,
            SuccessColor: "#10CC9F",
            StandardColor: "#ffffff",
            EyeHTML: renderEye('eye'),
            TargetHTML: "",
        };
    },
    beforeUnmount() {
        if (this._messageHandler) window.removeEventListener("message", this._messageHandler);
        if (this._mouseHandler) window.removeEventListener("mousedown", this._mouseHandler);
        if (this._keyHandler) window.removeEventListener("keydown", this._keyHandler);
    },
    mounted() {
        this.$nextTick(refreshLucide);

        this._messageHandler = (event) => {
            switch (event.data.response) {
                case 'opencircle': {
                    const xx = event.data.post;
                    OpenCircle(xx.x, xx.y, xx.id);
                    break;
                }
                case 'closecircle':
                    FadeOut("#circle-" + event.data.post.id, 200);
                    break;
                case 'updatecircle': {
                    const p = event.data.post;
                    $("#circle-" + p.id).css('left', p.x * 100 + "%");
                    $("#circle-" + p.id).css('right', (100 - p.x * 100) + "%");
                    $("#circle-" + p.id).css('top', p.y * 100 + "%");
                    $("#circle-" + p.id).css('bottom', (100 - p.y * 100) + "%");
                    break;
                }
                case "openTarget":
                    this.OpenTarget();
                    break;
                case "closeTarget":
                    this.CloseTarget();
                    break;
                case "foundTarget":
                    $('.hexagon').css('filter', 'drop-shadow(0vw 0vw .8vw #10CC9F)');
                    $('.hexagon img').css('filter', 'drop-shadow(0vw 0vw .8vw #10CC9F)');
                    $('#target-eye').css('filter', 'drop-shadow(0vw 0vw .8vw #10CC9F)');
                    $('#target-eye').css('color', this.SuccessColor);
                    $('.alttakim img').css('top', '52.7vh');
                    $('.alttakim img').css('opacity', '0.6');
                    this.FoundTarget(event.data);
                    break;
                case "validTarget":
                    this.ValidTarget(event.data);
                    break;
                case "leftTarget":
                    $('.hexagon').css('filter', 'drop-shadow(0vw 0vw 0.0vw #10CC9F)');
                    $('.hexagon img').css('filter', 'drop-shadow(0vw 0vw 0.0vw #10CC9F)');
                    $('#target-eye').css('filter', 'drop-shadow(0vw 0vw 0.0vw #10CC9F)');
                    $('#target-eye').css('color', this.StandardColor);
                    $('.alttakim img').css('top', '51.7vh');
                    $('.alttakim img').css('opacity', '0.0');
                    this.LeftTarget();
                    break;
            }
        };
        window.addEventListener("message", this._messageHandler);

        this._mouseHandler = (event) => {
            if (event.button === 0) {
                const optionEl = event.target && event.target.closest && event.target.closest('.target-option');
                if (optionEl) {
                    const m = /^target-(\d+)$/.exec(optionEl.id);
                    if (m) {
                        const idx = Number(m[1]);
                        fetch(`https://${GetParentResourceName()}/selectTarget`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json; charset=UTF-8" },
                            body: JSON.stringify(idx + 1),
                        }).catch((err) => console.error("Error:", err));
                        this.TargetHTML = "";
                        this.Show = false;
                        return;
                    }
                }
            }

            if (event.button === 2) {
                this.LeftTarget();
                fetch(`https://${GetParentResourceName()}/leftTarget`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json; charset=UTF-8" },
                    body: "",
                }).catch((err) => console.error("Error:", err));
            }
        };
        window.addEventListener("mousedown", this._mouseHandler);

        this._keyHandler = (event) => {
            if (event.key === 'Escape' || event.key === 'Backspace') {
                this.CloseTarget();
                fetch(`https://${GetParentResourceName()}/closeTarget`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json; charset=UTF-8" },
                    body: "",
                }).catch((err) => console.error("Error:", err));
            }
        };
        window.addEventListener("keydown", this._keyHandler);
    },
    methods: {
        OpenTarget() {
            this.TargetHTML = "";
            this.Show = true;
            this.EyeHTML = renderEye('eye');
            this.$nextTick(refreshLucide);
        },

        CloseTarget() {
            this.TargetHTML = "";
            this.Show = false;
            this.EyeHTML = renderEye('eye');
            this.$nextTick(refreshLucide);
        },

        FoundTarget(item) {
            this.EyeHTML = renderEye(item.data || 'eye');
            this.$nextTick(refreshLucide);

            if (item.options) {
                this.ValidTarget({ data: item.options });
            }
        },

        ValidTarget(item) {
            const FoundColor = this.SuccessColor;
            const ResetColor = this.StandardColor;
            const AlsoChangeTextIconColor = this.ChangeTextIconColor;
            const entries = Array.isArray(item.data) ? item.data : Object.values(item.data || {});
            let html = "";
            entries.forEach((opt, index) => {
                const iconColor = AlsoChangeTextIconColor ? ResetColor : FoundColor;
                const iconHTML = renderIcon(opt.icon, 'circle', `color:${iconColor};margin-right:0.35vw;`);
                html +=
                    "<div class='target-option' " +
                    "style='display:flex;align-items:center;transition: all 0.3s; user-select: none; white-space: nowrap; text-overflow: ellipsis; margin: 0.1vw; padding: 0.25vw 0.55vw; border: 1px solid #117259; border-radius: 0.2667vw; background: linear-gradient(rgba(17, 41, 43, 0.3) 0%, rgba(7, 87, 63, 0.3) 100%);' " +
                    `id='target-${index}'>` +
                    `<span id='target-icon-${index}' style='display:inline-flex;align-items:center;'>` + iconHTML + "</span>" +
                    `<span style='pointer-events:none;'>${opt.label || ''}</span>` +
                    "</div>";
            });
            this.TargetHTML = html;

            this.$nextTick(() => {
                refreshLucide();
                entries.forEach((_, index) => {
                    const el = document.getElementById("target-" + index);
                    if (!el) return;
                    el.addEventListener("mouseenter", () => {
                        el.style.background = '#34C3A6';
                    });
                    el.addEventListener("mouseleave", () => {
                        el.style.background = 'linear-gradient(180deg, rgba(17, 41, 43, 0.3) 0%, rgba(7, 87, 63, 0.3) 100%)';
                    });
                });
            });
        },

        LeftTarget() {
            this.TargetHTML = "";
            this.EyeHTML = renderEye('eye');
            this.$nextTick(refreshLucide);
        }
    }
});

Targeting.use(Quasar, {
    config: {
        loadingBar: { skipHijack: true }
    }
});
Targeting.mount("#target-wrapper");

function OpenCircle(x, y, id) {
    $(".circle").append(`
        <img id="circle-${id}" style="display: none; top: 25vw; left: 50vw; position: absolute; width: 30px; height: 30px;" src="css/circle.svg" alt="">
    `);
    $("#circle-" + id).css('left', x * 100 + "%");
    $("#circle-" + id).css('right', (100 - x * 100) + "%");
    $("#circle-" + id).css('top', y * 100 + "%");
    $("#circle-" + id).css('bottom', (100 - y * 100) + "%");
    FadeIn("#circle-" + id, 200);
}
