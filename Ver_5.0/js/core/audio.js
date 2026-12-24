function decodeAllImages(core) {
    const promises = [];

    for (const key in core.assets) {
        const asset = core.assets[key];
        const img = asset._element || asset;

        if (!(img instanceof HTMLImageElement)) continue;

        const clone = new Image();
        clone.src = img.src;

        if (clone.decode) {
            promises.push(clone.decode().catch(() => {}));
        }
    }

    return Promise.all(promises);
}

var AudioManager = {
    bgmVolume: 0.5,
    seVolume: 0.5,
    muted: false,
    currentBgm: null,
    fadeInterval: null,
    tempBgmRate: 1.0,

    // -------------------------
    // 設定の読み込み / 保存
    // -------------------------
    loadSettings: function() {
        var bgm = localStorage.getItem("bgmVolume");
        var se  = localStorage.getItem("seVolume");
        var mute = localStorage.getItem("muted");

        if (bgm !== null)  this.bgmVolume = parseFloat(bgm);
        if (se !== null)   this.seVolume  = parseFloat(se);
        if (mute !== null) this.muted     = (mute === "true");
    },

    saveSettings: function() {
        localStorage.setItem("bgmVolume", this.bgmVolume);
        localStorage.setItem("seVolume",  this.seVolume);
        localStorage.setItem("muted",     this.muted);
    },

    // -------------------------
    // BGM 再生
    // -------------------------
    playBgm: function(sound, volumeRate) {
        volumeRate = volumeRate || 1.0;

        if (this.currentBgm) {
            this.currentBgm.stop();
        }

        this.currentBgm = sound;

        sound.play();
        sound.volume = this.muted
            ? 0
            : (this.bgmVolume * this.tempBgmRate * volumeRate);
    },

    // -------------------------
    // BGM 停止
    // -------------------------
    stopBgm: function() {
        if (this.currentBgm) {
            this.currentBgm.stop();
            this.currentBgm = null;
        }
    },

    // -------------------------
    // BGM フェードイン
    // -------------------------
    fadeInBgm: function(sound, duration) {
        duration = duration || 1000;

        if (this.currentBgm) this.currentBgm.stop();

        this.currentBgm = sound;

        sound.volume = 0;
        sound.play();

        var targetVolume = this.muted ? 0 : (this.bgmVolume * this.tempBgmRate);
        var step = targetVolume / (duration / 50);
        var self = this;

        clearInterval(this.fadeInterval);
        this.fadeInterval = setInterval(function() {
            if (sound.volume < targetVolume) {
                sound.volume += step;
                if (sound.volume > targetVolume) sound.volume = targetVolume;
            } else {
                clearInterval(self.fadeInterval);
            }
        }, 50);
    },

    // -------------------------
    // BGM フェードアウト
    // -------------------------
    fadeOutBgm: function(duration) {
        duration = duration || 1000;
        if (!this.currentBgm) return;

        var sound = this.currentBgm;
        var step = sound.volume / (duration / 50);
        var self = this;

        clearInterval(this.fadeInterval);
        this.fadeInterval = setInterval(function() {
            if (sound.volume > 0) {
                sound.volume -= step;
                if (sound.volume < 0) sound.volume = 0;
            } else {
                sound.volume = 0;
                sound.stop();
                self.currentBgm = null;
                clearInterval(self.fadeInterval);
            }
        }, 50);
    },

    // -------------------------
    // クロスフェード
    // -------------------------
    crossFade: function(newSound, duration) {
        this.fadeOutBgm(duration);
        this.fadeInBgm(newSound, duration);
    },

    // -------------------------
    // SE 再生（clone 安全版）
    // -------------------------
    playSe: function(sound, volumeRate) {
        volumeRate = volumeRate || 1.0;

        var se = sound.clone();
        se.play();
        se.volume = this.muted
            ? 0
            : (this.seVolume * volumeRate);

        se.addEventListener("ended", function handler() {
            se.removeEventListener("ended", handler);
            se.stop();
        }, { once: true });
    },

    // -------------------------
    // 一時停止 / 再開
    // -------------------------
    pauseBgm: function() {
        if (this.currentBgm) this.currentBgm.pause();
    },

    resumeBgm: function() {
        if (this.currentBgm) this.currentBgm.play();
    },

	// -------------------------
    // 音量変更
    // -------------------------
    setBgmVolume: function(v) {
        this.bgmVolume = v;
        this.saveSettings();

        if (this.currentBgm) {
            this.currentBgm._element.volume =
                this.muted ? 0 : v * this.tempBgmRate;
        }
    },

    setSeVolume: function(v) {
        this.seVolume = v;
        this.saveSettings();
    },

    toggleMute: function() {
        this.muted = !this.muted;
        this.saveSettings();

        if (this.currentBgm) {
            this.currentBgm._element.volume =
                this.muted ? 0 : (this.bgmVolume * this.tempBgmRate);
        }
    },

    // -------------------------
    // 一時的なBGM音量倍率
    // -------------------------
    setBgmTemporaryVolume: function(rate) {
        this.tempBgmRate = rate;

        if (this.currentBgm) {
            this.currentBgm.volume = this.muted
                ? 0
                : (this.bgmVolume * this.tempBgmRate);
        }
    },

    resetBgmTemporaryVolume: function() {
        this.tempBgmRate = 1.0;

        if (this.currentBgm) {
            this.currentBgm.volume = this.muted
                ? 0
                : this.bgmVolume;
        }
    }
};

document.addEventListener("visibilitychange", function() {
    if (document.hidden) {
        // 画面が非表示になった（タブ移動 / ホームボタンなど）
        AudioManager.pauseBgm();
    } else {
        // 画面が再表示された
        AudioManager.resumeBgm();
    }
});
