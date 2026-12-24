var StartScene = Class.create(Scene, {
	initialize: function() {
		Scene.call(this);
		this.backgroundColor = '#ebf899';
		this.time = 0;
		now_scene = this;

		tankEntity = []; //敵味方の戦車情報を保持する配列
		deadFlgs = [];
		tankColorCounts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
		destruction = 0;
		gameStatus = 0;
		victory = false;
		defeat = false;
		resultFlg = false;
		WorldFlg = false;
		deadTank[0] = false;

		game.time = 0;

		delStageFile();

		var nextData = LoadStage(); //ステージ情報引き出し

		if (stageRandom == -1) {
			stageRandom = Math.floor(Math.random() * Object.keys(nextData).length);
		}

		let count = 0;
		for (var i = 4; i < Object.keys(nextData[stageRandom]).length; i++) {
			count++;
		}

		deadTank.forEach(elem => {
			if (elem) {
				count--;
			}
		})

		stageData = LoadStage()[stageRandom]; //ステージ情報引き出し

		let area = new SetArea({ x: 0, y: 0 }, 'Start');
		new ViewText(area.head, 'Title', { width: 960, height: 96 }, { x: PixelSize * 0.5, y: PixelSize * 2 }, 'Stage : ' + (stageNum + 1), '96px sans-serif', '#ebe799', 'center', true);
		new ViewText(area.head, 'Title', { width: 960, height: 96 }, { x: PixelSize * 0.5, y: PixelSize * 5 }, '敵戦車数：' + count, '32px sans-serif', '#ebe799', 'center', true);
		new ViewText(area.head, 'Title', { width: 960, height: 96 }, { x: PixelSize * 0.5, y: PixelSize * 6 }, '残機数：' + zanki, '32px sans-serif', 'aliceblue', 'center', true);

		this.onenterframe = function() {
			this.time++
			if (this.time == 15){
				AudioManager.playBgm(game.assets['../sound/RoundStart.mp3']);
				if((stageNum+1) % 20 == 0){
					showEmergencyAlert(this);
				}
			}
			if (this.time == 150) {
				new FadeOut(this)
			}
			if (this.time == 180) {
				this._Remove();
				console.clear();
				game.replaceScene(new TestScene()); // 現在表示しているシーンをゲームシーンに置き換える
			}
		}
		new FadeIn(this);
		return this;
	},
	_Remove: removeAllChildren
});
