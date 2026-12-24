var BonusScene = Class.create(Scene, {
	initialize: function() {
		Scene.call(this);
		this.backgroundColor = '#ebf899';
		this.time = 0;
		now_scene = this;

		zanki++;

		let area = new SetArea({ x: 0, y: 0 }, 'Bonus');
		new ViewText(area.head, 'Title', { width: 960, height: 72 }, { x: PixelSize * 0.5, y: PixelSize * 2 }, 'クリアボーナス！', '72px sans-serif', '#ebe799', 'center', true);
		new ViewText(area.head, 'Title', { width: 48 * 5, height: 48 }, { x: PixelSize * 5.5, y: PixelSize * 5 }, '残機数：', '48px sans-serif', 'aliceblue', 'left', true);
		var zankiLabel = new ViewText(area.head, 'Title', { width: 128, height: 64 }, { x: PixelSize * 8.5, y: PixelSize * 5 }, (zanki - 1), '64px "Arial"', 'aliceblue', 'left', true);

		this.onenterframe = function() {
			this.time++
			if (this.time == 15) 
				AudioManager.playBgm(game.assets['../sound/ExtraTank.mp3']);
			if (this.time >= 85 && this.time < 90) {
				zankiLabel.opacity -= 0.2;
				if (zankiLabel.opacity <= 0) {
					this.removeChild(zankiLabel);
				}
			}
			if (this.time == 90) {
				zankiLabel = new ViewText(area.head, 'Title', { width: 128, height: 72 }, { x: PixelSize * 8.5, y: (PixelSize * 5) - 8 }, zanki, 'bold 72px "Arial"', '#ebf899', 'left', true);
			}
			if (this.time == 150) {
				new FadeOut(this)
			}
			if (this.time == 180) {
				this._Remove();
				game.replaceScene(new StartScene()); // 現在表示しているシーンをゲームシーンに置き換える
			}
		}

		new FadeIn(this);
		return this;
	},
	_Remove: removeAllChildren
})
