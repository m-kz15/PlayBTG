var SetUpScene = Class.create(Scene, {
	initialize: function() {
		Scene.call(this);
		this.time = 0;
		this.backgroundColor = 'black'; // シーンの背景色を設定

		let flg = false;
		new ViewText(this, 'Play', { width: 320 * 4, height: 48 }, { x: PixelSize * 0, y: PixelSize * 7 }, 'Touch to StartUp!', '48px sans-serif', 'white', 'center', true);

		this.addEventListener('touchstart', function() {
			TotalRepository.keyName = totalKey;
			TotalRepository.restore();
			/*TotalRepository.remove();
			TotalRepository.keyName = totalKey;
			TotalRepository.restore();*/
			if (TotalRepository.data.ClearStageNum >= 0) {
				totalStageNum = TotalRepository.data.ClearStageNum;
			}
			titleFlg = true;
			flg = true;
			new FadeOut(this)
		})

		this.onenterframe = function() {
			if (flg == true) {

				this.time++;

				if (this.time == 30) {
					AudioManager.playBgm(BGM);
					game.replaceScene(new TitleScene());
				}
			}
		}
		new FadeIn(this)
	}
});
