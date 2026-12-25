// パワーアップの種類ごとの見た目（0: 弾数, 1: 弾速, 2: 移動速度）
const POWERUP_STYLES = [
	{ label: '弾数', color: '#1e78ff' }, // 青
	{ label: '弾速', color: '#f0342c' }, // 赤
	{ label: '移動', color: '#12a84a' }  // 緑
];
const POWERUP_SIZE = 48;
const POWERUP_MAX_BULMAX = 10; // アイテムで上がる弾数の上限
const POWERUP_MAX_SHOT_SPEED = 30; // アイテムで上がる弾速の上限
const POWERUP_MAX_MOVE_SPEED = 3.2; // アイテムで上がる移動速度の上限

// 色付きの丸 + 白い縁 + 効果名 + 上向き矢印
function drawPowerUpIcon(ctx, style) {
	const c = POWERUP_SIZE / 2;

	ctx.beginPath();
	ctx.arc(c, c, 21, 0, Math.PI * 2);
	ctx.fillStyle = style.color;
	ctx.fill();
	ctx.lineWidth = 3;
	ctx.strokeStyle = '#fff';
	ctx.stroke();
	ctx.beginPath();
	ctx.arc(c, c, 23.25, 0, Math.PI * 2);
	ctx.lineWidth = 1.5;
	ctx.strokeStyle = '#000';
	ctx.stroke();

	// 上向き矢印（強化の目印）
	ctx.fillStyle = '#ffe600';
	ctx.beginPath();
	ctx.moveTo(c, 6);
	ctx.lineTo(c + 10, 17);
	ctx.lineTo(c + 4, 17);
	ctx.lineTo(c + 4, 22);
	ctx.lineTo(c - 4, 22);
	ctx.lineTo(c - 4, 17);
	ctx.lineTo(c - 10, 17);
	ctx.closePath();
	ctx.fill();

	ctx.font = 'bold 16px sans-serif';
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	ctx.fillStyle = '#fff';
	ctx.fillText(style.label, c, 33);
}

var PowerUpItem = Class.create(Sprite, {
	initialize: function(x, y) {
		Sprite.call(this, POWERUP_SIZE, POWERUP_SIZE);
		// 呼び出し側は 16×16 の左上を渡すので、中心が変わらないようにずらす
		this.x = x + 8 - POWERUP_SIZE / 2;
		this.y = y + 8 - POWERUP_SIZE / 2;

		// --- パワーアップ種類をランダム決定 ---
		// 0: bulMax, 1: shotSpeed, 2: moveSpeed
		this.type = Math.floor(Math.random() * 3);

		const style = POWERUP_STYLES[this.type];
		const surface = new Surface(POWERUP_SIZE, POWERUP_SIZE);
		drawPowerUpIcon(surface.context, style);
		this.image = surface;

		var item = this;
		var time = 0;

		this.onenterframe = function() {
			// ゆっくり拡大縮小して目立たせる
			time++;
			item.scaleX = item.scaleY = 1 + Math.sin(time / 10) * 0.08;

			// 全 TankBase を走査（あなたのゲーム構造に合わせて）
			for (let i = 0; i < TankBase.collection.length; i++) {
				const tank = TankBase.collection[i];

				if (deadFlgs[tank.num]) continue;
				// 衝突判定（AABB）
				if (item.intersectStrict(tank)) {

					// --- 効果発動 ---
					const gain = [
						['bulMax', 1],
						['shotSpeed', 0.5],
						['moveSpeed', 0.1]
					][item.type];
					const before = tank[gain[0]];
					let after = before + gain[1];
					switch (item.type) {
						case 0:
							after = Math.max(before, Math.min(POWERUP_MAX_BULMAX, after));
							break;
						case 1:
							after = Math.max(before, Math.min(POWERUP_MAX_SHOT_SPEED, Math.round(after * 10) / 10));
							break;
						case 2:
							after = Math.max(before, Math.min(POWERUP_MAX_MOVE_SPEED, Math.round(after * 10) / 10));
							break;
					}
					
					tank[gain[0]] = after;
					if (tank.num === 0) itemBonus[gain[0]] += after - before; // 自機の実際に増えた分だけ記録

					// 取得音（main.js で preload していない場合は鳴らさない）
					const se = game.assets['../sound/powerup.wav'];
					if (se) AudioManager.playSe(se, 0.5);

					new PowerUpFlash(tank, style.color);

					// アイテムを消す
					item.parentNode.removeChild(item);

					break;
				}
			}
		};
	}
});

var PowerUpFlash = Class.create(Sprite, {
	initialize: function(target, color) {
		Sprite.call(this, 60, 60);
		this.time = 0;
		var shadow = new Surface(60, 60);
		shadow.context.beginPath();
		shadow.context.fillStyle = color;
		shadow.context.arc(30, 30, 30, 0, Math.PI * 2, true);
		shadow.context.fill();
		this.image = shadow;
		this.originX = 30;
		this.originY = 30;
		this.scaleY = 0.8;
		this.opacity = 1.0;
		this.moveTo(target.x, target.y);
		this.onenterframe = function() {
			if (WorldFlg) {
				this.time++;
				if (this.time % 2 == 0 && this.opacity > 0) {
					this.opacity -= 0.1;
					this.scaleX += 0.1;
					this.scaleY += 0.08;
				}
				if (this.opacity <= 0) {
					removeFromWorld(this);
				}
			}

		}
		worldGroup.addChild(this);
	}
})

var PictureTank = Class.create(Sprite, {
	initialize: function(x, y, category, scene) {
		Sprite.call(this, PixelSize + 8, PixelSize);
		//this.from = scene;
		this.x = x * PixelSize;
		this.y = y * PixelSize;
		this.category = category;
		//this.backgroundColor = '#fff4';

		var image = new Surface(this.width, this.height);
		if (this.category == playerType) {
			image.context.fillStyle = '#0000';
			image.context.lineWidth = 4;
			image.context.strokeStyle = '#0ff';
		} else {
			if (changePermitNum[this.category] > totalStageNum){
				image.context.fillStyle = '#c008';
			}else{
				image.context.fillStyle = '#0008';
			}
			image.context.lineWidth = 4;
			image.context.strokeStyle = '#0000';
		}
		roundedRect(image.context, 0, 0, this.width, this.height, 10);

		this.image = image;

		this.tank = new Tank(this, category);
		this.cannon = new Cannon(this, category);

		this.tank.rotation = 90;
		this.cannon.rotation = 90;
	},
	_Output: function() {
		now_scene.addChild(this);
	}

})
