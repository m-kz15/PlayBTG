var Bom = Class.create(Sprite, {
	initialize: function(from, num) {
		Sprite.call(this, PixelSize / 2, PixelSize / 2);

		this.time = 0;
		this.from = from;
		this.num = num;
		this.id = BomCountByTank(num);
		this.bombFlg = false;
		this.name = 'Bom';

		const center = Get_Center(from);
		const vec = Rot_to_Vec(from.rotation, -90);
		const rad = Math.atan2(vec.y, vec.x);
		this.moveTo(
			center.x + Math.cos(rad) * 10 - this.width / 2,
			center.y + Math.sin(rad) * 10 - this.height / 2
		);

		this.imageYellow = this.createCircleImage('rgba(255, 255, 0, 1)');
		this.imageRed = this.createCircleImage('rgba(255, 0, 0, 1)');
		this.image = this.imageYellow;

		this.scaleY = 0.9;

		this.onenterframe = () => {
			this.time++;

			// 爆発準備中の点滅と音
			if (this.bombFlg) {
				this.image = (this.time % 4 === 0) ? this.imageRed :
							(this.time % 2 === 0) ? this.imageYellow : this.image;

				if (this.time % 6 === 0 && gameStatus === 0) {
					AudioManager.playSe(game.assets['../sound/Sample_0010.wav']);
				}
				if (gameStatus === 0 && this.time === 45) {
					this._Destroy();
				}
			}

			// 弾との接触処理
			if (WorldFlg) {
				const hits = BulletBase.intersectStrict(this);

				// ★ 自分自身を除外
				const hit = hits.find(elem => elem !== this);
				if (hit){
					hit._Destroy();
					this._Destroy();
					return;
				}

				// 一定時間または戦車接近で爆発準備状態へ
				if (this.time > 180 && !this.bombFlg) {
					if (this.time > 555 || TankBase.collection.some(e => this.within(e, 120))) {
						this.bombFlg = true;
						this.time = 0;
						this.explosionRange.setTarget(this); // 自分に追従させる
					}
				}
			}
		};
	},

	_SetBom: function() {
		now_scene.BomGroup.addChild(this);
		AudioManager.playSe(game.assets['../sound/Sample_0009.wav']);
		this.explosionRange = new ExplosionRange(125);
		now_scene.MarkGroup.addChild(this.explosionRange);
	},

	_Destroy: function() {
		new BombExplosion(this);
		this.moveTo(-900, -900);
		now_scene.BomGroup.removeChild(this);
		AudioManager.playSe(game.assets['../sound/mini_bomb2.mp3']);
		now_scene.MarkGroup.removeChild(this.explosionRange);
	},

	createCircleImage: function(color) {
		const surface = new Surface(this.width, this.height);
		const ctx = surface.context;
		ctx.beginPath();
		ctx.fillStyle = color;
		ctx.arc(Quarter, Quarter, Quarter, 0, Math.PI * 2, true);
		ctx.fill();
		return surface;
	}
});

function BomCountByTank(num){
	return Bom.collection.filter(b => b.num === num).length;
}

var ExplosionRange = Class.create(Sprite, {
	initialize: function(radius, color = "rgba(255, 0, 0, 0.3)") {
		Sprite.call(this, radius * 2, radius * 2);
		this.radius = radius;
		this.image = this._createRangeImage(color);
		this.visible = false; // デフォルトは非表示
		this.target = null;   // 追従する対象Sprite
		this.opacity = 0.0;
		this.opaVal = 0.1;
		this.time = 0;
		this.scaleY = 0.9;
	},

	_createRangeImage: function(color) {
		const surface = cachedSurface('explosionRange', this.width, this.height, ctx => {
			ctx.beginPath();
			ctx.arc(this.radius, this.radius, this.radius, 0, Math.PI * 2, true);
			ctx.strokeStyle = color;
			ctx.lineWidth = 4;
			ctx.stroke();
			ctx.fillStyle = 'rgba(180, 0, 0, 0.3)';
			ctx.fill();
		});
		/*const surface = new Surface(this.width, this.height);
		const ctx = surface.context;
		ctx.beginPath();
		ctx.arc(this.radius, this.radius, this.radius, 0, Math.PI * 2, true);
		ctx.strokeStyle = color;
		ctx.lineWidth = 4;
		ctx.stroke();
		ctx.fillStyle = 'rgba(180, 0, 0, 0.3)';
		ctx.fill();*/
		return surface;
	},

	setTarget: function(target) {
		this.target = target;
		this.visible = true;
	},

	onenterframe: function() {
		if (this.target) {
			this.x = this.target.x + this.target.width / 2 - this.radius;
			this.y = this.target.y + this.target.height / 2 - this.radius;
			if(this.time % 2 == 0){
				this.opacity += this.opaVal;
				if(this.time % 10 == 0 && this.time > 0) this.opaVal *= -1;
			}
			this.time++;
		}
	}
});

var BombExplosion = Class.create(Sprite, {
	initialize: function(from) {
		Sprite.call(this, 200, 200);
		this.name = 'BombExplosion';
		this.time = 0;

		const pos = Get_Center(from);
		this.moveTo(pos.x - 100, pos.y - 100);
		this.scaleX = this.scaleY = 0.1;

		// 爆風サークル描画（グラデーション）
		const surface = cachedSurface('bombExplosion', 200, 200, ctx => {
			const grad = ctx.createRadialGradient(100, 50, 15, 100, 100, 100);
			grad.addColorStop(0, 'rgba(255, 255, 200, 1)');
			grad.addColorStop(0.1, 'rgba(255, 255, 0, 0.9)');
			grad.addColorStop(0.4, 'rgba(255, 120, 0, 0.75)');
			grad.addColorStop(0.6, 'rgba(255, 80, 0, 0.6)');
			grad.addColorStop(0.85, 'rgba(220, 0, 0, 0.4)');
			grad.addColorStop(1, 'rgba(180, 0, 0, 0)');
			ctx.fillStyle = grad;
			ctx.beginPath();
			ctx.arc(100, 100, 100, 0, Math.PI * 2);
			ctx.fill();
		});
		/*const surface = new Surface(200, 200);
		const ctx = surface.context;
		const grad = ctx.createRadialGradient(100, 50, 15, 100, 100, 100);
		grad.addColorStop(0, 'rgba(255, 255, 200, 1)');
		grad.addColorStop(0.1, 'rgba(255, 255, 0, 0.9)');
		grad.addColorStop(0.4, 'rgba(255, 120, 0, 0.75)');
		grad.addColorStop(0.6, 'rgba(255, 80, 0, 0.6)');
		grad.addColorStop(0.85, 'rgba(220, 0, 0, 0.4)');
		grad.addColorStop(1, 'rgba(180, 0, 0, 0)');
		ctx.fillStyle = grad;
		ctx.beginPath();
		ctx.arc(100, 100, 100, 0, Math.PI * 2);
		ctx.fill();*/
		this.image = surface;

		// アニメーション
		this.tl
		.scaleTo(1.3, 1.1, 4, enchant.Easing.EXP_EASEOUT)  // 急速拡大
			.scaleTo(1.5, 1.3, 21, enchant.Easing.SIN_EASEOUT)  // 減速拡大
			.and()
			.fadeOut(46)
			.then(() => removeFromWorld(this));

		// 火の粉を周囲に生成
		for (let i = 0; i < 7; i++) {
			setTimeout(() => this.spawnFireParticle(pos), 240 + i * 80);
		}

		// 煙を残す
		setTimeout(() => this.spawnSmoke(pos), 200);

		this.onenterframe = function(){
			if(WorldFlg){
				
				if(this.time < 3){
					this.processDamage();
				}
				this.time++;
			}
		}
		function sortBombExplosionsByY(scene) {
			const explosions = scene.childNodes.filter(child => child.name === 'BombExplosion');
			explosions.sort((a, b) => a.y - b.y); // y座標が小さい順にソート

			// 一度すべて削除して、順番に再追加
			explosions.forEach(explosion => {
				scene.removeChild(explosion);
				scene.addChild(explosion);
			});
		}
		worldGroup.addChild(this);
		sortBombExplosionsByY(worldGroup); // ← これを追加
	},

	spawnFireParticle: function(centerPos) {
		var size = Math.floor(Math.random() * 25) + 15;
		var half = size / 2;
		const flame = new Sprite(size, size);
		const s = new Surface(size, size);
		const ctx = s.context;
		const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
		grad.addColorStop(0, 'rgba(255, 160, 0, 0.4)');
		grad.addColorStop(0.6, 'rgba(255, 100, 0, 0.3)');
		grad.addColorStop(1, 'rgba(180, 0, 0, 0.2)');
		ctx.fillStyle = grad;
		//ctx.fillStyle = 'rgba(255, 100, 0, 0.6)';
		ctx.beginPath();
		ctx.arc(half, half, half, 0, Math.PI * 2);
		ctx.fill();
		flame.image = s;

		const angle = Math.random() * Math.PI * 2;
		const dist = 40 + Math.random() * 60;
		const dx = Math.cos(angle) * dist;
		const dy = Math.sin(angle) * dist;

		flame.moveTo(centerPos.x + dx - half, centerPos.y + dy - size);
		flame.scaleX = flame.scaleY = 0.5;

		flame.tl
		.moveBy(dx / 10, dy / 20, 10)
		.and()
		.scaleTo(1.4, 1.4, 10, enchant.Easing.EXP_EASEOUT)
		.and()
		.fadeOut(30)
		.then(() => removeFromWorld(flame));

		worldGroup.addChild(flame);
	},

	spawnSmoke: function(centerPos) {
		const smoke = new Sprite(240, 240);
		const s = new Surface(240, 240);
		const ctx = s.context;
		const grad = ctx.createRadialGradient(120, 120, 0, 120, 120, 120);
		grad.addColorStop(0, 'rgba(60,60,60,1)');
		grad.addColorStop(0.75, 'rgba(20,20,20,0.5)');
		grad.addColorStop(1, 'rgba(0,0,0,0)');
		ctx.fillStyle = grad;
		ctx.beginPath();
		ctx.arc(120, 120, 120, 0, Math.PI * 2);
		ctx.fill();

		smoke.image = s;
		smoke.moveTo(centerPos.x - 120, centerPos.y - 100);
		smoke.scaleX = smoke.scaleY = 0.7;
		smoke.opacity = 0.0

		smoke.tl
		.fadeIn(20)
		.and()
		.scaleTo(0.9, 0.7, 20, enchant.Easing.EXP_EASEOUT)
		.scaleTo(1.0, 0.8, 60, enchant.Easing.SIN_EASEOUT)
		.and()
		.fadeOut(180)
		.then(() => now_scene.MarkGroup.removeChild(smoke));

		now_scene.MarkGroup.addChild(smoke);
	},
	
	processDamage: function() {
		if(this.time == 0) this.damageNearbyTanks();
		this.destroyNearbyBlocks();
		this.destroyNearbyBombs();
	},

	destroyNearbyBlocks: function() {
		Block.collection.forEach(elem => {
			if (elem.within(this, 125)){
				elem._Destroy();
			}
		});
	},

	destroyNearbyBombs: function() {
		Bom.collection.forEach(elem => {
			if (elem.within(this, 125)) elem._Destroy();
		});
	},

	damageNearbyTanks: function() {
		// まず条件を満たす戦車をフィルタし、num降順にソート
		const targets = TankBase.collection
			.filter(elem => !deadFlgs[elem.num] && elem.weak.within(this, 125))
			.sort((a, b) => b.num - a.num);

		let cnt = 0;
		targets.forEach(elem => {
			if(elem.num != 0) cnt++;
			if(elem.num == 0 && destruction + cnt == tankEntity.length - 1) return;
			if (useLifeSystem) {
				new ViewDamage(elem, 100, false);
				elem.life -= 100;
				elem.lifeBar.Change(elem.life);
			} else {
				elem.life = 0;
			}
			elem._DamageEffect();
		});
	}
});
