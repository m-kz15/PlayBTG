var TitleScene = Class.create(Scene, {

	initialize: function () {
		Scene.call(this);
		this.backgroundColor = '#cacaca';
		this.time = 0;
		now_scene = this;

		itemBonus = { bulMax: 0, shotSpeed: 0, moveSpeed: 0 };

		// 遷移管理
		this.transitionFlag = false;
		this.nextSceneType = 0;

		// UIエリア
		this.area = new SetArea({ x: 0, y: 0 }, 'Title');

		// UI生成
		this.createUI();

		// イベント登録
		this.registerEvents();

		// フェードイン
		new FadeIn(this);

		return this;
	},

	// ============================================================
	// UI生成
	// ============================================================
	createUI: function () {
		const a = this.area;

		this.btnPlay = new ViewText(a.head, 'Play',
			{ width: 48 * 8, height: 48 },
			{ x: PixelSize * 5, y: PixelSize * 3 },
			'➡　はじめから', '48px sans-serif', '#ebe799', 'left', true);

		this.btnContinue = new ViewText(a.head, 'Continue',
			{ width: 48 * 8, height: 48 },
			{ x: PixelSize * 5, y: PixelSize * 4.5 },
			'➡　つづきから', '48px sans-serif', '#ebe799', 'left', true);

		this.btnMode = new ViewText(a.head, 'Mode',
			{ width: 48 * 12, height: 48 },
			{ x: PixelSize * 5, y: PixelSize * 6 },
			'➡　ゲームモード選択', '48px sans-serif', '#ebe799', 'left', true);

		new ViewText(a.head, 'Mode',
			{ width: 280, height: 40 },
			{ x: PixelSize * 5 + 80, y: PixelSize * 7 },
			'現在のモード：', '40px sans-serif', '#ebe799', 'left', true);

		this.lblMode = new ViewText(a.head, 'Mode',
			{ width: 200, height: 40 },
			{ x: PixelSize * 9.5 + 80, y: PixelSize * 7 },
			'ノーマル', '40px sans-serif', '#ebe799', 'left', true);

		this.btnList = new ViewText(a.head, 'List',
			{ width: 48 * 8, height: 48 },
			{ x: PixelSize * 5, y: PixelSize * 8.25 },
			'➡　戦車一覧へ', '48px sans-serif', '#ebe799', 'left', true);
		
		this.btnAudio = new ViewText(a.head, 'Mode',
			{ width: 48 * 4, height: 48 },
			{ x: PixelSize * 13, y: PixelSize * 11 },
			'⚙設定', '48px sans-serif', '#ebe799', 'left', true);
	},

	// ============================================================
	// イベント登録
	// ============================================================
	registerEvents: function () {
		this.btnPlay.addEventListener(Event.TOUCH_START, this.onPlay.bind(this));
		this.btnContinue.addEventListener(Event.TOUCH_START, this.onContinue.bind(this));
		this.btnMode.addEventListener(Event.TOUCH_START, this.onModeSelect.bind(this));
		this.btnList.addEventListener(Event.TOUCH_START, this.onList.bind(this));
		this.btnAudio.addEventListener(Event.TOUCH_START, this.onAudioSelect.bind(this));

		this.onenterframe = this.update.bind(this);
	},

	// ============================================================
	// 「はじめから」
	// ============================================================
	onPlay: function () {
		if (ActiveFlg) return;

		Repository.keyName = key;
		Repository.restore();

		if (Repository.data.StageNum > 0) {
			const ok = confirm("\r\n保存されている進行状況があります。\r\nリセットして始めますか？");
			if (!ok) return;

			Repository.remove();
			Repository.keyName = key;
			Repository.restore();
		}

		this.startTransition(1);
	},

	// ============================================================
	// 「つづきから」
	// ============================================================
	onContinue: function () {
		Repository.keyName = key;
		Repository.restore();

		if (Repository.data.StageNum === 0) {
			alert("保存されているデータはありません。");
			return;
		}

		stageNum = Repository.data.StageNum;
		zanki = Repository.data.Zanki;
		colors = Repository.data.Scores;
		gameMode = Repository.data.Level;
		playerType = Repository.data.Type;
		stageRandom = Repository.data.Pattern;
		useLifeSystem = Repository.data.UseLife ?? useLifeSystem;
		itemBonus = Repository.data.ItemBonus;
		usePowerUpItem = Repository.data.UsePowerUpItem ?? useLifeSystem;

		score = colors.reduce((a, b) => a + b, 0);

		let script = document.createElement("script");
		script.src = stagePath[stageNum];
		script.id = 'stage_' + stageNum;
		head[0].appendChild(script);

		this.startTransition(1);
	},

	// ============================================================
	// 「ゲームモード選択」
	// ============================================================
	onModeSelect: function () {
		if (!ActiveFlg) {
			new SelWindow({ x: PixelSize * 2.5, y: PixelSize * 4 }, 'Mode');
		}
	},

	// ============================================================
	// 「音量設定画面」
	// ============================================================
	onAudioSelect: function () {
		if (!ActiveFlg) {
			new SettingsWindow ({ x: PixelSize * 2.5, y: PixelSize * 4 }, 'Mode');
		}
	},

	// ============================================================
	// 「戦車一覧へ」
	// ============================================================
	onList: function () {
		if (!ActiveFlg) {
			this.startTransition(3);
		}
	},

	// ============================================================
	// モード表示更新
	// ============================================================
	updateModeLabel: function () {
		const label = this.lblMode;
		label.color = '#ebe799';

		switch (gameMode) {
			case -1: label.text = 'Easy'; break;
			case 0:  label.text = 'Normal'; break;
			case 1:  label.text = 'Hard'; break;
			case 2:  label.text = 'Insanity'; break;
		}
	},

	// ============================================================
	// シーン遷移開始
	// ============================================================
	startTransition: function (type) {
		this.transitionFlag = true;
		this.nextSceneType = type;
		if (type !== 3) {
			AudioManager.stopBgm();
			titleFlg = false;
		}
		new FadeOut(this);
	},

	// ============================================================
	// 毎フレーム更新
	// ============================================================
	update: function () {
		game.time++;

		if (game.time % 12 === 0) {
			this.updateModeLabel();
		}

		if (titleFlg && BGM.currentTime === BGM.duration) {
			AudioManager.playBgm(BGM);
		}

		if (this.transitionFlag) {
			this.time++;

			if (this.time === 30) {
				this._Remove();
				game.time = 0;

				switch (this.nextSceneType) {
					case 1:
						deadTank = [false];
						Repository.data.Level = gameMode;
						game.replaceScene(new StartScene());
						break;
					case 2:
						game.replaceScene(new TestScene());
						break;
					case 3:
						game.replaceScene(new TankListScene());
						break;
				}
			}
		}
	},

	// ============================================================
	// 子要素削除
	// ============================================================
	_Remove: function () {
		while (this.firstChild) {
			if (this.firstChild instanceof enchant.box2d.PhySprite) {
				this.firstChild.destroy();
			}
			this.removeChild(this.firstChild);
		}
	}
});
