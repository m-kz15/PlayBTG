var SetArea = Class.create(ViewArea, {
	initialize: function(position, name) {
		ViewArea.call(this, position, name);
		this.type;
		switch (name) {
			case 'Title':
				this.type = ViewConfig.Title;
				this._SetTitle();
				break;
			case 'TankList':
				this.type = ViewConfig.TankList;
				this._SetTankList();
				break;
			case 'Start':
				this.type = ViewConfig.Start;
				this._SetStart();
				break;
			case 'Bonus':
				this.type = ViewConfig.Bonus;
				this._SetBonus();
				break;
			case 'Result':
				this.type = ViewConfig.Result;
				this._SetResult();
				break;
			case 'Pause':
				this.type = ViewConfig.Pause;
				this._SetPause();
				break;
		};

		return this;
	},
	_SetTitle: function() {
		this.head.moveTo(this.type.Head.position.x, this.type.Head.position.y);
		this.body.moveTo(this.type.Body.position.x, this.type.Body.position.y);
		new ViewFrame(this.head, 'Title', this.type.Head.size, { x: 0, y: 0 }, this.type.Head.color);
		new ViewFrame(this.head, 'Top', { width: this.type.Head.size.width, height: 5 }, { x: 0, y: 32 }, 'yellow');
		new ViewFrame(this.head, 'Bottom', { width: this.type.Head.size.width, height: 5 }, { x: 0, y: this.type.Head.size.height - 37 }, 'yellow');

		new ViewText(this.head, 'Title', { width: 720, height: 80 }, { x: 192, y: 64 }, 'Battle Tank Game', '80px sans-serif', 'white', 'center', true);
	},
	_SetTankList: function() {
		this.head.moveTo(this.type.Head.position.x, this.type.Head.position.y);
		this.body.moveTo(this.type.Body.position.x, this.type.Body.position.y);
		new ViewFrame(this.head, 'TankList', this.type.Head.size, { x: 0, y: 0 }, this.type.Head.color);
		new ViewFrame(this.head, 'Top', { width: this.type.Head.size.width, height: 5 }, { x: 0, y: 32 }, 'yellow');
		new ViewFrame(this.head, 'Bottom', { width: this.type.Head.size.width, height: 5 }, { x: 0, y: this.type.Head.size.height - 37 }, 'yellow');
		new ViewFrame(this.body, 'TankList', this.type.Body.size, { x: 0, y: 0 }, this.type.Body.color);

		new ViewText(this.head, 'Title', { width: 64 * 4, height: 64 }, { x: 64 * 7, y: 64 }, '戦車一覧', '64px sans-serif', '#ebe799', 'center', true);
	},
	_SetStart: function() {
		this.head.moveTo(this.type.Head.position.x, this.type.Head.position.y);
		this.body.moveTo(this.type.Body.position.x, this.type.Body.position.y);
		new ViewFrame(this.head, 'Start', this.type.Head.size, { x: 0, y: 0 }, this.type.Head.color);
		new ViewFrame(this.head, 'Top', { width: this.type.Head.size.width, height: 5 }, { x: 0, y: 32 }, 'yellow');
		new ViewFrame(this.head, 'Bottom', { width: this.type.Head.size.width, height: 5 }, { x: 0, y: this.type.Head.size.height - 37 }, 'yellow');
	},
	_SetBonus: function() {
		this.head.moveTo(this.type.Head.position.x, this.type.Head.position.y);
		this.body.moveTo(this.type.Body.position.x, this.type.Body.position.y);
		new ViewFrame(this.head, 'Bonus', this.type.Head.size, { x: 0, y: 0 }, this.type.Head.color);
		new ViewFrame(this.head, 'Top', { width: this.type.Head.size.width, height: 5 }, { x: 0, y: 32 }, 'yellow');
		new ViewFrame(this.head, 'Bottom', { width: this.type.Head.size.width, height: 5 }, { x: 0, y: this.type.Head.size.height - 37 }, 'yellow');
	},
	_SetResult: function() {
		this.head.moveTo(this.type.Head.position.x, this.type.Head.position.y);
		this.body.moveTo(this.type.Body.position.x, this.type.Body.position.y);
		new ViewFrame(this.head, 'Result', this.type.Head.size, { x: 0, y: 0 }, this.type.Head.color);
		new ViewFrame(this.head, 'Top', { width: this.type.Head.size.width, height: 5 }, { x: 0, y: 32 }, 'yellow');
	},
	_SetPause: function() {
		this.body.moveTo(this.type.Body.position.x, this.type.Body.position.y);
		new ViewFrame(this.body, 'Pause', this.type.Body.size, { x: 0, y: 0 }, this.type.Body.color);
	}
});

var SelWindow = Class.create(ViewArea, {
	initialize: function(position, name) {
		ViewArea.call(this, position, name);
		var my = this;
		this.type;

		ActiveFlg = true;

		new ViewFrame(this.head, 'Window', { width: 960, height: 540 }, { x: 0, y: 0 }, '#fff');
		new ViewText(this.head, 'Title', { width: 400, height: 48 }, { x: 8, y: 8 }, 'ゲームモード選択', '48px sans-serif', 'black', 'center', true);

		var easy = new ViewButton(this.head, 'Mode', { width: 200, height: 48 }, { x: 32, y: 98 }, 'Easy', '40px sans-serif', 'black', 'center', 'rgba(0, 0, 0, 0.3)', 'rgba(0, 0, 0, 0.1)');
		var nomal = new ViewButton(this.head, 'Mode', { width: 200, height: 48 }, { x: 264, y: 98 }, 'Normal', '40px sans-serif', 'black', 'center', 'rgba(0, 0, 0, 0.3)', 'rgba(0, 0, 0, 0.1)');
		var hard = new ViewButton(this.head, 'Mode', { width: 200, height: 48 }, { x: 496, y: 98 }, 'Hard', '40px sans-serif', 'black', 'center', 'rgba(0, 0, 0, 0.3)', 'rgba(0, 0, 0, 0.1)');
		var insanity = new ViewButton(this.head, 'Mode', { width: 200, height: 48 }, { x: 728, y: 98 }, 'Insanity', '40px sans-serif', 'black', 'center', 'rgba(0, 0, 0, 0.3)', 'rgba(0, 0, 0, 0.1)');

		var dsc = new ViewText(this.head, 'Mode', { width: 896, height: 32 * 6 }, { x: 32, y: 344 }, 'ゲームモード説明', '32px sans-serif', 'black', 'left', true);
		dsc.backgroundColor = '#44444444';

		function changeMode() {
			switch (gameMode) {
				case -1:
					easy.text.color = 'red';
					nomal.text.color = 'black';
					hard.text.color = 'black';
					insanity.text.color = 'black';
					dsc.text = '難易度：簡単<br>初心者におすすめのモード。<br>敵の攻撃頻度が抑えられているため遊びやすい。<br>慣れないうちはこのモードで練習してみましょう。';
					break;
				case 0:
					easy.text.color = 'black';
					nomal.text.color = 'red';
					hard.text.color = 'black';
					insanity.text.color = 'black';
					dsc.text = '難易度：普通<br>中級者向けのモード。<br>敵味方ともに100%のステータスで戦う。<br>イージーモードでは足りなくなってきた方におすすめ。';
					break;
				case 1:
					nomal.text.color = 'black';
					hard.text.color = 'red';
					insanity.text.color = 'black';
					dsc.text = '難易度：難しい<br>敵のステータスが強化される難易度の高いモード。<br>デフォルト以外の戦車を自機として選択している場合、<br>ステータス強化の恩恵を受けられる。';
					break;
				case 2:
					easy.text.color = 'black';
					nomal.text.color = 'black';
					hard.text.color = 'black';
					insanity.text.color = 'red';
					dsc.text = '難易度：狂気的<br>Hardモードのステータス強化に加えて、敵の当たり判定が小さくなったモード。<br>敵のクリティカル発生率が高くなるため、安易に被弾しないことをおすすめする。';
					break;
			}
		}

		this.back = new ViewText(this.head, 'Back', { width: 64, height: 64 }, { x: 896, y: 0 }, '×', '64px sans-serif', 'white', 'center', true);
		this.back.backgroundColor = 'red';

		changeMode();

		easy.addEventListener(Event.TOUCH_START, function() {
			gameMode = -1;
			changeMode();
		})

		nomal.addEventListener(Event.TOUCH_START, function() {
			gameMode = 0;
			changeMode();
		})

		hard.addEventListener(Event.TOUCH_START, function() {
			gameMode = 1;
			changeMode();
		})

		insanity.addEventListener(Event.TOUCH_START, function() {
			gameMode = 2;
			changeMode();
		})

		this.back.addEventListener(Event.TOUCH_START, function() {
			//console.log('remove')
			ActiveFlg = false;
			now_scene.removeChild(my);
		})

		// --- 体力制トグルボタン ---
		var lifeToggleLabel = new ViewText(this.head, 'Mode',
			{ width: 448, height: 40 },
			{ x: 32, y: 166 },
			'体力制モード：', '40px sans-serif', 'black', 'left', true);

		var lifeToggleBtn = new ViewButton(this.head, 'Mode',
			{ width: 312, height: 48 },
			{ x: 496, y: 162 },
			useLifeSystem ? 'ON（体力制）' : 'OFF（撃破制）',
			'36px sans-serif', useLifeSystem ? 'blue' : 'black', 'center',
			'rgba(0, 0, 0, 0.3)', 'rgba(0, 0, 0, 0.1)');

		var lifeDsc = new ViewText(this.head, 'Mode',
			{ width: 896, height: 32 },
			{ x: 32, y: 214 },
			useLifeSystem
				? '体力制：各戦車に体力があり、ダメージで削っていくモード。'
				: '撃破制：弾が当たれば即撃破（一部例外有）。',
			'28px sans-serif', 'black', 'left', true);

		lifeToggleBtn.addEventListener(Event.TOUCH_START, function() {
			useLifeSystem = !useLifeSystem;
			lifeToggleBtn.text.text = useLifeSystem ? 'ON（体力制）' : 'OFF（撃破制）';
			lifeToggleBtn.text.color = useLifeSystem ? 'blue' : 'black';
			lifeDsc.text = useLifeSystem
				? '体力制：各戦車に体力があり、ダメージで削っていくモード。'
				: '撃破制：弾が当たれば即撃破（一部例外有）。';
		});

		// --- パワーアップアイテム切り替えボタン ---
		const itemText = () => usePowerUpItem ? 'ON' : 'OFF';
		const itemColor = () => usePowerUpItem ? 'blue' : 'black';
		const itemMessage = () => usePowerUpItem
			? 'アイテムを取ると、弾数・弾速・移動速度のいずれかが上がる。'
			: 'パワーアップアイテムは出現しない。';

		new ViewText(this.head, 'Mode',
			{ width: 448, height: 40 },
			{ x: 32, y: 260 },
			'パワーアップアイテム：', '40px sans-serif', 'black', 'left', true);

		var itemToggleBtn = new ViewButton(this.head, 'Mode',
			{ width: 312, height: 48 },
			{ x: 496, y: 256 },
			itemText(), '36px sans-serif', itemColor(), 'center',
			'rgba(0, 0, 0, 0.3)', 'rgba(0, 0, 0, 0.1)');

		var itemDsc = new ViewText(this.head, 'Mode',
			{ width: 896, height: 32 },
			{ x: 32, y: 308 },
			itemMessage(), '28px sans-serif', 'black', 'left', true);

		itemToggleBtn.addEventListener(Event.TOUCH_START, function() {
			usePowerUpItem = !usePowerUpItem;
			itemToggleBtn.text.text = itemText();
			itemToggleBtn.text.color = itemColor();
			itemDsc.text = itemMessage();
		});

		now_scene.addChild(this);
	}
})

var VolumeSettingUI = enchant.Class.create(Group, {
	initialize: function() {
		Group.call(this);

		var am = AudioManager;

		// 背景パネル
		var bg = new Sprite(530, 240);
		bg.backgroundColor = "rgba(0,0,0,0.0)";
		this.addChild(bg);

		// -------------------------
		// BGM Volume Label
		// -------------------------
		var bgmLabel = new Label("BGM 音量");
		bgmLabel.color = "white";
		bgmLabel.x = 10;
		bgmLabel.y = 10;
		bgmLabel.font = '40px sans-serif';
		this.addChild(bgmLabel);

		// -------------------------
		// BGM Slider
		// -------------------------
		var bgmSlider = new Slider(400, am.bgmVolume);
		bgmSlider.x = 100;
		bgmSlider.y = 60;
		this.addChild(bgmSlider);

		bgmSlider.onchange = function() {
			am.setBgmVolume(this.value);
		};

		// -------------------------
		// SE Volume Label
		// -------------------------
		var seLabel = new Label("SE 音量");
		seLabel.color = "white";
		seLabel.x = 10;
		seLabel.y = 120;
		seLabel.font = '40px sans-serif';
		this.addChild(seLabel);

		// -------------------------
		// SE Slider
		// -------------------------
		var seSlider = new Slider(400, am.seVolume);
		seSlider.x = 100;
		seSlider.y = 180;
		this.addChild(seSlider);

		seSlider.onchange = function() {
			am.setSeVolume(this.value);
		};
	}
});

var Slider = enchant.Class.create(Group, {
	initialize: function(width, volume) {
		Group.call(this);

		this.width = width || 200;
		this.height = 30;
		this.value = (volume != null) ? volume : 0.5;

		this.barHeight = 12;
		this.knobSize = 30;

		// 数値表示
		this.valueLabel = new Label("50%");
		this.valueLabel.color = "white";
		this.valueLabel.font = "32px sans-serif";
		this.valueLabel.x = -90;
		this.valueLabel.y = 8;
		this.addChild(this.valueLabel);

		// バー
		var bar = new Sprite(this.width, this.barHeight);
		bar.backgroundColor = "#888";
		bar.y = (this.height - this.barHeight) / 2;
		this.addChild(bar);

		// つまみ
		// つまみ本体（見た目はそのまま）
		this.knob = new Sprite(this.knobSize, this.knobSize);
		this.knob.backgroundColor = "#fff";
		this.knob.y = (this.height - this.knobSize) / 2;
		this.knob.x = this.value * (this.width - this.knobSize);
		this.addChild(this.knob);

		// ★ 当たり判定用の透明 Sprite（3倍サイズ）
		this.knobHit = new Sprite(this.knobSize * 3, this.knobSize * 3);
		this.knobHit.backgroundColor = "rgba(0,0,0,0)"; // 完全透明

		// knob の中心に合わせる
		this.knobHit.x = this.knob.x - this.knobSize;
		this.knobHit.y = this.knob.y - this.knobSize;

		this.addChild(this.knobHit);


		var self = this;
		this._dragging = false;
		this._lastX = 0;

		// ドラッグ開始
		this.knobHit.addEventListener("touchstart", function(e) {
			self._dragging = true;
			self._lastX = e.x;
		});

		// ドラッグ中
		this.knobHit.addEventListener("touchmove", function(e) {
			if (!self._dragging) return;

			var dx = e.x - self._lastX;
			self._lastX = e.x;

			var knobX = self.knob.x + dx;

			if (knobX < 0) knobX = 0;
			if (knobX > self.width - self.knobSize)
				knobX = self.width - self.knobSize;

			// 本体を動かす
			self.knob.x = knobX;

			// 当たり判定も追従
			self.knobHit.x = knobX - self.knobSize;

			self.value = knobX / (self.width - self.knobSize);
			self.valueLabel.text = Math.round(self.value * 100) + "%";

			if (self.onchange) {
				self.onchange(self.value);
			}
		});

		// ドラッグ終了
		this.knobHit.addEventListener("touchend", function(e) {
			self._dragging = false;
		});

		// 初期値表示
		this.valueLabel.text = Math.round(this.value * 100) + "%";
	}
});

var SettingsWindow = Class.create(ViewArea, {
	initialize: function(position, name) {
		ViewArea.call(this, position, name);
		var my = this;

		ActiveFlg = true;

		// -------------------------
		// ウィンドウ本体
		// -------------------------
		new ViewFrame(this.head, 'Window', { width: 960, height: 540 }, { x: 0, y: 0 }, "rgba(0,0,0,0.9)");
		new ViewText(this.head, 'Title', { width: 200, height: 48 }, { x: 8, y: 8 },
			'音量設定', '48px sans-serif', 'white', 'center', true);

		// -------------------------
		// VolumeSettingUI を配置
		// -------------------------
		var volumeUI = new VolumeSettingUI();
		volumeUI.x = 200;
		volumeUI.y = 120;
		this.addChild(volumeUI);

		// -------------------------
		// ミュート切り替え
		// -------------------------
		var muteBtn = new ViewButton(
			this.head, 'Mute',
			{ width: 240, height: 48 },
			{ x: 202, y: 400 },
			AudioManager.muted ? 'ミュート解除' : 'ミュート',
			'40px sans-serif', 'white', 'center',
			'rgba(255, 255, 255, 0.8)', 'rgba(255, 255, 255, 0.1)'
		);

		muteBtn.addEventListener(Event.TOUCH_START, function() {
			AudioManager.toggleMute();
			muteBtn.text.text = AudioManager.muted ? 'ミュート解除' : 'ミュート';
		});

		// -------------------------
		// 戻るボタン
		// -------------------------
		this.back = new ViewText(
			this.head, 'Back',
			{ width: 64, height: 64 },
			{ x: 896, y: 0 },
			'×', '64px sans-serif', 'white', 'center', true
		);
		this.back.backgroundColor = 'red';

		this.back.addEventListener(Event.TOUCH_START, function() {
			ActiveFlg = false;
			now_scene.removeChild(my);
		});

		now_scene.addChild(this);
	}
});


// 20×15 のステージデータを Stage_W×Stage_H に広げる。
// 右と下の外周の直前にある列・行を複製するので、左上側の配置と外周は変わらない。
// すでに 21×16 のデータはそのまま使う。
function expandStageData(data) {
	const expandLine = function(line, size) {
		const out = line.slice();
		while (out.length < size) {
			const src = out[out.length - 2];
			out.splice(out.length - 1, 0, Array.isArray(src) ? src.slice() : src);
		}
		return out;
	};
	const expandGrid = function(grid) {
		return expandLine(grid.map(row => expandLine(row, Stage_W)), Stage_H);
	};

	const result = data.slice();
	result[0] = expandGrid(data[0]); // マップチップ
	result[2] = expandGrid(data[2]); // 当たり判定
	return result;
}
