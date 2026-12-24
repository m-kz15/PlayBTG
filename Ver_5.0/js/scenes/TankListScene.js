var TankListScene = Class.create(Scene, {
	initialize: function() {
		Scene.call(this);
		this.backgroundColor = '#ebf899';
		this.time = 0;
		now_scene = this;

		this.TankGroup = new Group();
		this.CannonGroup = new Group();

		var flg = false;
		let dispTanks = [];
		let performance = [];

		if (gameMode <= 0) {
			performance = [
				[colorsName[0], "　耐久　：" + Categorys.Life[0], "　弾数　：" + Categorys.MaxBullet[0], "　弾速　：普通(" + Categorys.ShotSpeed[0] + ")", "跳弾回数：" + Categorys.MaxRef[0], "移動速度：速い(" + Categorys.MoveSpeed[0] + ")", "・プレイヤーが操作する戦車。<br>　高性能かつ汎用性が高いため<br>　初心者におすすめ。<br>　クリティカル発生率が高い。"],
				[colorsName[1], "　耐久　：" + Categorys.Life[1], "　弾数　：" + Categorys.MaxBullet[1], "　弾速　：遅い(" + Categorys.ShotSpeed[1] + ")", "跳弾回数：" + Categorys.MaxRef[1], "移動速度：動かない(" + Categorys.MoveSpeed[1] + ")", "・弾道予測型<br>　最も弱い戦車。<br>　よく狙って攻撃するため命中率は高い。"],
				[colorsName[2], "　耐久　：" + Categorys.Life[2], "　弾数　：" + Categorys.MaxBullet[2], "　弾速　：普通(" + Categorys.ShotSpeed[2] + ")", "跳弾回数：" + Categorys.MaxRef[2], "移動速度：遅い(" + Categorys.MoveSpeed[2] + ")", "・最短追尾型<br>　最短経路を計算して移動する。<br>　配置によっては脅威になりうる。"],
				[colorsName[3], "　耐久　：" + Categorys.Life[3], "　弾数　：" + Categorys.MaxBullet[3], "　弾速　：速い(" + Categorys.ShotSpeed[3] + ")", "跳弾回数：" + Categorys.MaxRef[3], "移動速度：遅い(" + Categorys.MoveSpeed[3] + ")", "・攻守両立型<br>　数は少ないが速い弾を撃てる戦車。<br>　物量で攻めると倒しやすい。"],
				[colorsName[4], "　耐久　：" + Categorys.Life[4], "　弾数　：" + Categorys.MaxBullet[4], "　弾速　：普通(" + Categorys.ShotSpeed[4] + ")", "跳弾回数：" + Categorys.MaxRef[4], "移動速度：やや速い(" + Categorys.MoveSpeed[4] + ")", "・最短追尾型<br>　弾数が多く、発射頻度も高いため<br>　物量で攻める突撃をしてくる。"],
				[colorsName[5], "　耐久　：" + Categorys.Life[5], "　弾数　：" + Categorys.MaxBullet[5], "　弾速　：普通(" + Categorys.ShotSpeed[5] + ")", "跳弾回数：" + Categorys.MaxRef[5], "移動速度：普通(" + Categorys.MoveSpeed[5] + ")", "・生存特化型<br>　追尾、迎撃、回避全て揃ったエリート戦車<br>　跳弾を活用すると倒しやすい。"],
				[colorsName[6], "　耐久　：" + Categorys.Life[6], "　弾数　：" + Categorys.MaxBullet[6], "　弾速　：とても速い(" + Categorys.ShotSpeed[6] + ")", "跳弾回数：" + Categorys.MaxRef[6], "移動速度：動かない(" + Categorys.MoveSpeed[6] + ")", "・弾道予測型<br>　敵戦車の中でも指折りの狙撃手。<br>　壁の後ろに隠れても油断してはいけない。"],
				[colorsName[7], "　耐久　：" + Categorys.Life[7], "　弾数　：" + Categorys.MaxBullet[7], "　弾速　：速い(" + Categorys.ShotSpeed[7] + ")", "跳弾回数：" + Categorys.MaxRef[7], "移動速度：やや遅い(" + Categorys.MoveSpeed[7] + ")", "・攻守両立型<br>　ステルス能力を持つ敵戦車。<br>　死角からの砲撃に要注意。"],
				[colorsName[8], "　耐久　：" + Categorys.Life[8], "　弾数　：" + Categorys.MaxBullet[8], "　弾速　：普通(" + Categorys.ShotSpeed[8] + ")", "跳弾回数：" + Categorys.MaxRef[8], "移動速度：普通(" + Categorys.MoveSpeed[8] + ")", "・近距離迎撃型<br>　追尾、迎撃、回避全て揃ったエリート戦車<br>　攻撃は弾を1発しか使わないが<br>　迎撃時には弾幕を貼って防御する。<br>　地雷も搭載している。"],
				[colorsName[9], "　耐久　：" + Categorys.Life[9], "　弾数　：" + Categorys.MaxBullet[9], "　弾速　：やや速い(" + Categorys.ShotSpeed[9] + ")", "跳弾回数：" + Categorys.MaxRef[9], "移動速度：動かない(" + Categorys.MoveSpeed[9] + ")", "・弾幕爆撃型<br>　撃てる弾を全て使い弾幕を張る戦車。<br>　発射される弾には爆弾が仕込まれており、<br>　狙った場所で小規模の爆発させることが可能。"],
				[colorsName[10], "　耐久　：" + Categorys.Life[10], "　弾数　：" + Categorys.MaxBullet[10], "　弾速　：やや速い(" + Categorys.ShotSpeed[10] + ")", "跳弾回数：" + Categorys.MaxRef[10], "移動速度：速い(" + Categorys.MoveSpeed[10] + ")", "・地雷設置型<br>　高機動かつ地雷をばら撒く戦車。<br>　偏差射撃も使うため危険度が高い。"],
				[colorsName[11], "　耐久　：" + Categorys.Life[11], "　弾数　：" + Categorys.MaxBullet[11], "　弾速　：最速(" + Categorys.ShotSpeed[11] + ")", "跳弾回数：" + Categorys.MaxRef[11], "移動速度：速い(" + Categorys.MoveSpeed[11] + ")", "・強襲狙撃型<br>　高機動かつ最速の弾を放つ戦車。<br>　稀に乱入する危険な不明車両。<br>　回避能力が極めて高いため撃破は困難。"],
				[colorsName[12], "　耐久　：" + Categorys.Life[12], "　弾数　：" + Categorys.MaxBullet[12], "　弾速　：速い(" + Categorys.ShotSpeed[12] + ")", "跳弾回数：" + Categorys.MaxRef[12], "移動速度：やや速い(" + Categorys.MoveSpeed[12] + ")", "・精鋭型<br>　高い能力と耐久を持つボス戦車。<br>　地雷の爆破に巻き込めば耐久を無視して、<br>　撃破可能。"],
				[colorsName[13], "　耐久　：" + Categorys.Life[13], "　弾数　：" + Categorys.MaxBullet[13], "　弾速　：速い(" + Categorys.ShotSpeed[13] + ")", "跳弾回数：" + Categorys.MaxRef[13], "移動速度：とても速い(" + Categorys.MoveSpeed[13] + ")", "・精鋭型<br>　最上位の戦闘力を誇るボス戦車。<br>　優秀なプレイヤーしか対峙できない。<br>　耐久が1になると殲滅モードに移行する。"]
			];
		} else {
			performance = [
				[colorsName[0], "　耐久　：" + Categorys.Life[0], "　弾数　：" + Categorys.MaxBullet[0], "　弾速　：普通(" + Categorys.ShotSpeed[0] + ")", "跳弾回数：" + Categorys.MaxRef[0], "移動速度：速い(" + Categorys.MoveSpeed[0] + ")", "・プレイヤーが操作する戦車。<br>　高性能かつ汎用性が高いため<br>　初心者におすすめ。<br>　クリティカル発生率が高い。"],
				[colorsName[1], "　耐久　：" + Categorys.Life[1], "　弾数　：" + (Categorys.MaxBullet[1] + 2), "　弾速　：普通(" + (Categorys.ShotSpeed[1] + 2) + ")", "跳弾回数：" + Categorys.MaxRef[1], "移動速度：動かない(" + Categorys.MoveSpeed[1] + ")", "・弾道予測型<br>　最も弱い戦車。<br>　よく狙って攻撃するため命中率は高い。"],
				[colorsName[2], "　耐久　：" + Categorys.Life[2], "　弾数　：" + (Categorys.MaxBullet[2] + 1), "　弾速　：普通(" + (Categorys.ShotSpeed[2] + 1) + ")", "跳弾回数：" + Categorys.MaxRef[2], "移動速度：普通(" + (Categorys.MoveSpeed[2] + 0.5) + ")", "・最短追尾型<br>　最短経路を計算して移動する。<br>　配置によっては脅威になりうる。"],
				[colorsName[3], "　耐久　：" + Categorys.Life[3], "　弾数　：" + (Categorys.MaxBullet[3] + 1), "　弾速　：速い(" + Categorys.ShotSpeed[3] + ")", "跳弾回数：" + (Categorys.MaxRef[3] + 1), "移動速度：普通(" + (Categorys.MoveSpeed[3] + 0.3) + ")", "・攻守両立型<br>　数は少ないが速い弾を撃てる戦車。<br>　物量で攻めると倒しやすい。<br>【弱化】装填にかかる時間の延長"],
				[colorsName[4], "　耐久　：" + Categorys.Life[4], "　弾数　：" + (Categorys.MaxBullet[4] + 1), "　弾速　：やや速い(" + (Categorys.ShotSpeed[4] + 1) + ")", "跳弾回数：" + Categorys.MaxRef[4], "移動速度：やや速い(" + Categorys.MoveSpeed[4] + ")", "・最短追尾型<br>　弾数が多く、発射頻度も高いため<br>　物量で攻める突撃をしてくる。"],
				[colorsName[5], "　耐久　：" + Categorys.Life[5], "　弾数　：" + (Categorys.MaxBullet[5] + 1), "　弾速　：やや速い(" + (Categorys.ShotSpeed[5] + 1) + ")", "跳弾回数：" + Categorys.MaxRef[5], "移動速度：速い(" + (Categorys.MoveSpeed[5] + 0.5) + ")", "・生存特化型<br>　追尾、迎撃、回避全て揃ったエリート戦車<br>　跳弾を活用すると倒しやすい。　<br>【強化】砲撃間隔の短縮"],
				[colorsName[6], "　耐久　：" + Categorys.Life[6], "　弾数　：" + (Categorys.MaxBullet[6] + 1), "　弾速　：とても速い(" + Categorys.ShotSpeed[6] + ")", "跳弾回数：" + Categorys.MaxRef[6], "移動速度：動かない(" + Categorys.MoveSpeed[6] + ")", "・弾道予測型<br>　敵戦車の中でも指折りの狙撃手。<br>　壁の後ろに隠れても油断してはいけない。"],
				[colorsName[7], "　耐久　：" + Categorys.Life[7], "　弾数　：" + Categorys.MaxBullet[7], "　弾速　：速い(" + Categorys.ShotSpeed[7] + ")", "跳弾回数：" + Categorys.MaxRef[7], "移動速度：普通(" + (Categorys.MoveSpeed[7] + 0.5) + ")", "・攻守両立型<br>　ステルス能力を持つ敵戦車。<br>　死角からの砲撃に要注意。<br>【強化】装填にかかる時間の短縮"],
				[colorsName[8], "　耐久　：" + Categorys.Life[8], "　弾数　：" + (Categorys.MaxBullet[8] + 1), "　弾速　：普通(" + Categorys.ShotSpeed[8] + ")", "跳弾回数：" + Categorys.MaxRef[8], "移動速度：速い(" + (Categorys.MoveSpeed[8] + 0.5) + ")", "・近距離迎撃型<br>　追尾、迎撃、回避全て揃ったエリート戦車<br>　攻撃は弾を2発しか使わないが<br>　迎撃時には弾幕を貼って防御する。<br>　地雷も搭載している。"],
				[colorsName[9], "　耐久　：" + Categorys.Life[9], "　弾数　：" + Categorys.MaxBullet[9], "　弾速　：やや速い(" + Categorys.ShotSpeed[9] + ")", "跳弾回数：" + Categorys.MaxRef[9], "移動速度：動かない(" + Categorys.MoveSpeed[9] + ")", "・弾幕爆撃型<br>　撃てる弾を全て使い弾幕を張る戦車。<br>　発射される弾には爆弾が仕込まれており、<br>　狙った場所で小規模の爆発させることが可能。<br>【強化】砲撃間隔の短縮"],
				[colorsName[10], "　耐久　：" + Categorys.Life[10], "　弾数　：" + Categorys.MaxBullet[10], "　弾速　：やや速い(" + Categorys.ShotSpeed[10] + ")", "跳弾回数：" + Categorys.MaxRef[10], "移動速度：とても速い(" + (Categorys.MoveSpeed[10] + 0.5) + ")", "・地雷設置型<br>　高機動かつ地雷をばら撒く戦車。<br>　偏差射撃も使うため危険度が高い。<br>【強化】地雷の数が2個に増加"],
				[colorsName[11], "　耐久　：" + Categorys.Life[11], "　弾数　：" + (Categorys.MaxBullet[11] + 1), "　弾速　：最速(" + Categorys.ShotSpeed[11] + ")", "跳弾回数：" + Categorys.MaxRef[11], "移動速度：速い(" + Categorys.MoveSpeed[11] + ")", "・強襲狙撃型<br>　高機動かつ最速の弾を放つ戦車。<br>　稀に乱入する危険な不明車両。<br>　回避能力が極めて高いため撃破は困難。<br>【弱化】砲撃間隔の延長"],
				[colorsName[12], "　耐久　：" + Categorys.Life[12], "　弾数　：" + Categorys.MaxBullet[12], "　弾速　：速い(" + Categorys.ShotSpeed[12] + ")", "跳弾回数：" + Categorys.MaxRef[12], "移動速度：やや速い(" + Categorys.MoveSpeed[12] + ")", "・精鋭型<br>　高い能力と耐久を持つボス戦車。<br>　地雷の爆破に巻き込めば耐久を無視して、<br>　撃破可能。<br>【強化】自機狙いの偏差射撃追加"],
				[colorsName[13], "　耐久　：" + Categorys.Life[13], "　弾数　：" + Categorys.MaxBullet[13], "　弾速　：速い(" + Categorys.ShotSpeed[13] + ")", "跳弾回数：" + Categorys.MaxRef[13], "移動速度：とても速い(" + Categorys.MoveSpeed[13] + ")", "・精鋭型<br>　最上位の戦闘力を誇るボス戦車。<br>　優秀なプレイヤーしか対峙できない。<br>　耐久が1になると殲滅モードに移行する。<br>【強化】自機狙いの偏差射撃追加"]
			];
		}

		let area = new SetArea({ x: 0, y: 0 }, 'TankList');

		this.addChild(this.TankGroup);
		this.addChild(this.CannonGroup);

		let listCnt = 0;
		let margin = 0;
		let selCnt = playerType;

		for (let i = 0; i < 7; i++) {
			for (let j = 0; j < 2; j++) {
				if (j == 0) {
					dispTanks[listCnt] = new PictureTank(j + 2, i + 3.2 + margin, listCnt, this)._Output();
				} else {
					dispTanks[listCnt] = new PictureTank(j + 3.5, i + 3.2 + margin, listCnt, this)._Output();
				}
				listCnt++;
			}
			margin += 0.05;
		}

		var tankName = new ViewText(area.body, 'Text', { width: 48 * 12, height: 48 }, { x: PixelSize * 6.5, y: PixelSize * 0.5 }, '戦車名', '48px sans-serif', 'black', 'left', true);
		var tankLife = new ViewText(area.body, 'Text', { width: 36 * 12, height: 36 }, { x: PixelSize * 6.5, y: PixelSize * 1.5 }, '　耐久　：', '36px sans-serif', 'black', 'left', true);
		var tankBulCnt = new ViewText(area.body, 'Text', { width: 36 * 12, height: 48 }, { x: PixelSize * 6.5, y: PixelSize * 2.5 }, '　弾数　：', '36px sans-serif', 'black', 'left', true);
		var tankBulSpd = new ViewText(area.body, 'Text', { width: 36 * 12, height: 48 }, { x: PixelSize * 6.5, y: PixelSize * 3.5 }, '　弾速　：', '36px sans-serif', 'black', 'left', true);
		var tankBulRef = new ViewText(area.body, 'Text', { width: 36 * 12, height: 48 }, { x: PixelSize * 6.5, y: PixelSize * 4.5 }, '跳弾回数：', '36px sans-serif', 'black', 'left', true);
		var tankSpd = new ViewText(area.body, 'Text', { width: 36 * 12, height: 48 }, { x: PixelSize * 6.5, y: PixelSize * 5.5 }, '移動速度：', '36px sans-serif', 'black', 'left', true);
		var tankDsc = new ViewText(area.body, 'Text', { width: 36 * 22, height: 36 * 5 }, { x: PixelSize * 6.5, y: PixelSize * 6.5 }, '・戦車の特徴', '36px sans-serif', 'black', 'left', true);

		var change = new ViewButton(area.body, 'Change', { width: 36 * 10, height: 36 }, { x: PixelSize * 0.5, y: PixelSize * 8 }, '選択中の戦車に変更', '36px sans-serif', 'black', 'center', 'rgba(0, 0, 0, 0.3)', 'rgba(0, 0, 0, 0.1)');
		var selTank = new ViewText(this, 'Select', { width: 60, height: 20 }, { x: 0, y: 0 }, '自機→', '20px sans-serif', '#00f', 'center', true);

		var toTitle = new ViewText(area.head, 'Back', { width: PixelSize * 5.5, height: 48 }, { x: PixelSize * 6.5, y: PixelSize * 12.5 }, 'タイトル画面へ', '48px sans-serif', '#ebe799', 'center', true);

		change.addEventListener(Event.TOUCH_START, function() {
			if (selCnt > 11) {
				new ViewMessage(now_scene, 'Message', { width: 960, height: 48 }, { x: PixelSize * 2.5, y: PixelSize * 7.5 }, performance[selCnt][0] + 'は自機として使用できません！', '48px sans-serif', '#f00', 'center', 60).backgroundColor = '#000a';
			} else if (playerType != selCnt) {
				if (changePermitNum[selCnt] > stagePath.length){
					new ViewMessage(now_scene, 'Message', { width: 960, height: 104 }, { x: PixelSize * 2.5, y: PixelSize * 7 }, '現在のバージョンでは' + performance[selCnt][0] + 'を<br><br>自機として使用できません！', '48px sans-serif', '#f00', 'center', 60).backgroundColor = '#000a';
				}else if (changePermitNum[selCnt] > totalStageNum){
					new ViewMessage(now_scene, 'Message', { width: 960, height: 104 }, { x: PixelSize * 2.5, y: PixelSize * 7 }, performance[selCnt][0] + 'は自機として使用できません！<br><br>ステージ' + (changePermitNum[selCnt] + 1) + 'を一度クリアしてください。', '48px sans-serif', '#f00', 'center', 60).backgroundColor = '#000a';
				}else{
					let i = playerType;
					playerType = selCnt;
					TankColorChange(i, false);
					TankColorChange(playerType, false);
					selTank.moveTo(PictureTank.collection[playerType].x - 60, PictureTank.collection[playerType].y + 20);
					new ViewMessage(now_scene, 'Message', { width: 960, height: 48 }, { x: PixelSize * 2.5, y: PixelSize * 7.5 }, '自機を' + performance[selCnt][0] + 'に変更しました。', '48px sans-serif', '#0ff', 'center', 60).backgroundColor = '#000a';
				}
			}

		});

		toTitle.addEventListener(Event.TOUCH_START, function() {
			flg = true;
			new FadeOut(now_scene);
		});

		function TankColorChange(i, selFlg) {
			let c = PictureTank.collection[i];
			if (selFlg) {
				var image = new Surface(c.width, c.height);
				image.context.fillStyle = '#0000';
				image.context.lineWidth = 6;
				image.context.strokeStyle = '#FF1493';
				roundedRect(image.context, 0, 0, c.width, c.height, 10);
				c.image = image;
			} else if (i == playerType) {
				var image = new Surface(c.width, c.height);
				image.context.fillStyle = '#0000';
				image.context.lineWidth = 4;
				image.context.strokeStyle = '#0ff';
				roundedRect(image.context, 0, 0, c.width, c.height, 10);
				c.image = image;
			} else {
				var image = new Surface(c.width, c.height);
				if (changePermitNum[i] > totalStageNum){
					image.context.fillStyle = '#c008';
				}else{
					image.context.fillStyle = '#0008';
				}
				image.context.lineWidth = 4;
				image.context.strokeStyle = '#0000';
				roundedRect(image.context, 0, 0, c.width, c.height, 10);
				c.image = image;
			}
		}

		function ResetText() {
			tankName.text = performance[selCnt][0];
			tankLife.text = performance[selCnt][1];
			tankBulCnt.text = performance[selCnt][2];
			tankBulSpd.text = performance[selCnt][3];
			tankBulRef.text = performance[selCnt][4];
			tankSpd.text = performance[selCnt][5];
			tankDsc.text = performance[selCnt][6];
			if (gameMode > 0) {
				tankBulCnt.color = 'black';
				tankBulSpd.color = 'black';
				tankBulRef.color = 'black';
				tankSpd.color = 'black';
				tankDsc.color = 'black';
				switch (selCnt) {
					case 1:
						tankBulCnt.color = 'red';
						tankBulSpd.color = 'red';
						break;
					case 2:
						tankBulCnt.color = 'red';
						tankBulSpd.color = 'red';
						tankSpd.color = 'red';
						break;
					case 3:
						tankBulCnt.color = 'red';
						tankBulRef.color = 'red';
						tankSpd.color = 'red';
						tankDsc.color = 'red';
						break;
					case 4:
						tankBulCnt.color = 'red';
						tankBulSpd.color = 'red';
						break;
					case 5:
						tankBulCnt.color = 'red';
						tankBulSpd.color = 'red';
						tankSpd.color = 'red';
						tankDsc.color = 'red';
						break;
					case 6:
						tankBulCnt.color = 'red';
						break;
					case 7:
						tankSpd.color = 'red';
						tankDsc.color = 'red';
						break;
					case 8:
						tankBulCnt.color = 'red';
						tankSpd.color = 'red';
						tankDsc.color = 'red';
						break;
					case 9:
						tankDsc.color = 'red';
						break;
					case 10:
						tankSpd.color = 'red';
						tankDsc.color = 'red';
						break;
					case 11:
						tankBulCnt.color = 'red';
						tankDsc.color = 'red';
						break;
					case 12:
					case 13:
						tankDsc.color = 'red';
						break;
				}
			}
		}

		this.onenterframe = function() {
			if (!flg && BGM.currentTime == BGM.duration) {
				AudioManager.playBgm(BGM);
			}

			if (flg) {
				this.time++;
				if (this.time % 30 == 0) {
					this._Remove();
					game.replaceScene(new TitleScene());
				}
			}
		}

		for (let i = 0; i < PictureTank.collection.length; i++) {
			let c = PictureTank.collection[i];
			if (c.category == playerType) {
				selTank.moveTo(c.x - 60, c.y + 20);
			}
			c.addEventListener(Event.TOUCH_START, function() {
				if (selCnt != -1) TankColorChange(selCnt, false);
				selCnt = c.category;
				ResetText();
				TankColorChange(selCnt, true);
			})
		}

		new FadeIn(this);
		return this;
	},
	_Remove: removeAllChildren
})
