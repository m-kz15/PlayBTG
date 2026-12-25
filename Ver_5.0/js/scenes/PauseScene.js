var PauseScene = Class.create(Scene, {
	initialize: function(scene) {
		Scene.call(this);
		var that = this;
		this.backgroundColor = '#0008';
		this.time = 0;
		now_scene = this;
		this.fromScene = scene;

		AudioManager.setBgmTemporaryVolume(0.5);

		new ViewText(this, 'Title', { width: 640, height: 96 }, { x: 64 * 5, y: 64 * 1.5 }, 'PAUSE', '96px sans-serif', 'white', 'center', true);

		var save = new ViewButton(this, 'Title', { width: 640, height: 64 }, { x: 64 * 5, y: 64 * 4 }, 'SAVE', '64px sans-serif', 'white', 'center', 'rgba(255, 255, 255, 0.3)', 'rgba(255, 255, 255, 0.1)');
		var retire = new ViewButton(this, 'Title', { width: 640, height: 64 }, { x: 64 * 5, y: 64 * 6.5 }, 'RETIRE', '64px sans-serif', 'white', 'center', 'rgba(255, 255, 255, 0.3)', 'rgba(255, 255, 255, 0.1)');
		var back = new ViewButton(this, 'Title', { width: 640, height: 64 }, { x: 64 * 5, y: 64 * 9 }, 'CONTINUE', '64px sans-serif', 'white', 'center', 'rgba(255, 255, 255, 0.3)', 'rgba(255, 255, 255, 0.1)');

		var btnAudio = new ViewButton(this, 'Title',
			{ width: 48 * 4, height: 48 },
			{ x: PixelSize * 16, y: PixelSize * 1 },
			'⚙設定', '48px sans-serif', 'white', 'center', 'rgba(255, 255, 255, 0.3)', 'rgba(255, 255, 255, 0.1)');

		if (navigator.userAgent.match(/iPhone|iPad|Android/)) {
			new ViewFrame(this, 'Pause', { width: PixelSize * 20, height: PixelSize * 4.5 }, { x: 0, y: PixelSize * 10.5 }, '#000000aa');
			new ViewText(this, 'Move', { width: PixelSize * 8, height: PixelSize * 0.5 }, { x: PixelSize * 0.5, y: PixelSize * 11 }, '　移動　：十字パッド（斜め移動可）', '28px sans-serif', 'white', 'left', true);
			new ViewText(this, 'Move', { width: PixelSize * 8, height: PixelSize * 0.5 }, { x: PixelSize * 0.5, y: PixelSize * 11.75 }, '　照準　：画面タップか画面スライド', '28px sans-serif', 'white', 'left', true);
			new ViewText(this, 'Move', { width: PixelSize * 8, height: PixelSize * 0.5 }, { x: PixelSize * 0.5, y: PixelSize * 12.5 }, '　砲撃　：Bボタン', '28px sans-serif', 'white', 'left', true);
			new ViewText(this, 'Move', { width: PixelSize * 8, height: PixelSize * 0.5 }, { x: PixelSize * 0.5, y: PixelSize * 13.25 }, '爆弾設置：Aボタン', '28px sans-serif', 'white', 'left', true);
			new ViewText(this, 'Move', { width: PixelSize * 8, height: PixelSize * 0.5 }, { x: PixelSize * 0.5, y: PixelSize * 14 }, '一時停止：PAUSEボタン', '28px sans-serif', 'white', 'left', true);

			new ViewText(this, 'Move', { width: PixelSize * 11, height: PixelSize * 0.5 }, { x: PixelSize * 9, y: PixelSize * 11 }, '※補足説明', '28px sans-serif', 'white', 'left', true);
			new ViewText(this, 'Move', { width: PixelSize * 11, height: PixelSize * 0.5 }, { x: PixelSize * 9, y: PixelSize * 11.75 }, '・ステージ上にある茶色の壁は爆弾でしか壊せません。', '28px sans-serif', 'white', 'left', true);
			if (useLifeSystem) {
				new ViewText(this, 'Move', { width: PixelSize * 11, height: PixelSize * 0.5 }, { x: PixelSize * 9, y: PixelSize * 12.5 }, '・爆弾は一定範囲内の戦車に100ダメージを与えます。', '28px sans-serif', 'white', 'left', true);
				new ViewText(this, 'Move', { width: PixelSize * 11, height: PixelSize * 0.5 }, { x: PixelSize * 9, y: PixelSize * 13.25 }, '・砲弾が当たった際、クリティカルが発生すると', '28px sans-serif', 'white', 'left', true);
				new ViewText(this, 'Move', { width: PixelSize * 11, height: PixelSize * 0.5 }, { x: PixelSize * 9, y: PixelSize * 14 }, '　2倍のダメージを与えることが出来ます。', '28px sans-serif', 'white', 'left', true);
			} else {
				new ViewText(this, 'Move', { width: PixelSize * 11, height: PixelSize * 0.5 }, { x: PixelSize * 9, y: PixelSize * 12.5 }, '・爆弾の爆発は、戦車の耐久を無視して撃破が可能。', '28px sans-serif', 'white', 'left', true);
			}
		} else {
			new ViewFrame(this, 'Pause', { width: PixelSize * 20, height: PixelSize * 4.5 }, { x: 0, y: PixelSize * 10.5 }, '#000000aa');
			new ViewText(this, 'Move', { width: PixelSize * 8, height: PixelSize * 0.5 }, { x: PixelSize * 0.5, y: PixelSize * 11 }, '　移動　：WASDキー　（斜め移動可）', '28px sans-serif', 'white', 'left', true);
			new ViewText(this, 'Move', { width: PixelSize * 8, height: PixelSize * 0.5 }, { x: PixelSize * 0.5, y: PixelSize * 11.75 }, '　照準　：マウス操作', '28px sans-serif', 'white', 'left', true);
			new ViewText(this, 'Move', { width: PixelSize * 8, height: PixelSize * 0.5 }, { x: PixelSize * 0.5, y: PixelSize * 12.5 }, '　砲撃　：左クリック', '28px sans-serif', 'white', 'left', true);
			new ViewText(this, 'Move', { width: PixelSize * 8, height: PixelSize * 0.5 }, { x: PixelSize * 0.5, y: PixelSize * 13.25 }, '爆弾設置：Eキー', '28px sans-serif', 'white', 'left', true);
			new ViewText(this, 'Move', { width: PixelSize * 8, height: PixelSize * 0.5 }, { x: PixelSize * 0.5, y: PixelSize * 14 }, '一時停止：Escキー', '28px sans-serif', 'white', 'left', true);

			new ViewText(this, 'Move', { width: PixelSize * 11, height: PixelSize * 0.5 }, { x: PixelSize * 9, y: PixelSize * 11 }, '※補足説明', '28px sans-serif', 'white', 'left', true);
			new ViewText(this, 'Move', { width: PixelSize * 11, height: PixelSize * 0.5 }, { x: PixelSize * 9, y: PixelSize * 11.75 }, '・ステージ上にある茶色の壁は爆弾でしか壊せません。', '28px sans-serif', 'white', 'left', true);
			if (useLifeSystem) {
				new ViewText(this, 'Move', { width: PixelSize * 11, height: PixelSize * 0.5 }, { x: PixelSize * 9, y: PixelSize * 12.5 }, '・爆弾は一定範囲内の戦車に100ダメージを与えます。', '28px sans-serif', 'white', 'left', true);
				new ViewText(this, 'Move', { width: PixelSize * 11, height: PixelSize * 0.5 }, { x: PixelSize * 9, y: PixelSize * 13.25 }, '・砲弾が当たった際、クリティカルが発生すると', '28px sans-serif', 'white', 'left', true);
				new ViewText(this, 'Move', { width: PixelSize * 11, height: PixelSize * 0.5 }, { x: PixelSize * 9, y: PixelSize * 14 }, '　2倍のダメージを与えることが出来ます。', '28px sans-serif', 'white', 'left', true);
			} else {
				new ViewText(this, 'Move', { width: PixelSize * 11, height: PixelSize * 0.5 }, { x: PixelSize * 9, y: PixelSize * 12.5 }, '・爆弾の爆発は、戦車の耐久を無視して撃破が可能。', '28px sans-serif', 'white', 'left', true);
			}
		}

		save.addEventListener(Event.TOUCH_START, function() {
			if (confirm("現在の進捗をセーブしますか？\r\nタイトルのつづきからを選択すると現在のステージから再開できます。")) {
				that._SaveProgress();
				alert('セーブが完了しました。');
			}
		});

		retire.addEventListener(Event.TOUCH_START, function() {
			if (confirm("本当にリタイアしますか？\r\n※現在の進行状況は保存されます。\r\nタイトルのつづきからを選択すると現在のステージから再開できます。")) {
				that._SaveProgress();
				zanki = 0;
				deadFlgs[0] = true;
				that._Remove();
			}
		});

		back.addEventListener(Event.TOUCH_START, function() {
			AudioManager.resetBgmTemporaryVolume();
			that._Remove();
		});

		btnAudio.addEventListener(Event.TOUCH_START, function() {
			if (!ActiveFlg) {
				new SettingsWindow ({ x: PixelSize * 2.5, y: PixelSize * 4 }, 'Mode');
			}
		});

		this.onenterframe = function() {
			this.time++;
			if (gameStatus == 0) {
				if (BGM.currentTime == BGM.duration) {
					BGM.currentTime = 0;
					AudioManager.playBgm(BGM);
				}
			}
			if (inputManager.checkButton("Start") == inputManager.keyStatus.DOWN) {
				AudioManager.resetBgmTemporaryVolume();
				this._Remove();
			}
		}
		game.pushScene(this);
	},
	_SaveProgress: function() {
		// 過去のセーブより先のステージか（セーブがない場合も保存する）
		const savedStage = Repository.getStageNum();
		const advanceStage = !savedStage || stageNum > savedStage;

		// 過去のセーブがあれば読み込み、上書きしない項目を残す
		if (savedStage) {
			Repository.keyName = key;
			Repository.restore();
		}

		Repository.data.StageNum = stageNum;
		Repository.data.Zanki = zanki;
		Repository.data.Scores = colors;
		Repository.data.Level = gameMode;
		Repository.data.Type = playerType;
		Repository.data.Pattern = stageRandom;
		Repository.data.UseLife = useLifeSystem;
		Repository.data.UseLifeSystem = useLifeSystem;
		if (advanceStage) {
			// コピーを保存する（このあとの取得で保存内容が変わらないように）
			Repository.data.ItemBonus = { ...itemBonus };
		}
		Repository.save();
	},
	_Remove: function() {
		while (this.firstChild) {
			if (this.firstChild instanceof enchant.box2d.PhySprite) {
				this.firstChild.destroy();
			}
			this.removeChild(this.firstChild);
		}
		now_scene = this.fromScene;
		game.popScene(this);
	}
})
