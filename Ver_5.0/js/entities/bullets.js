var BulletCol = Class.create(PhyCircleSprite, {
	initialize: function (shotSpeed, ref, from, category, num) {
		PhyCircleSprite.call(this, 2.5, enchant.box2d.DYNAMIC_SPRITE, 0, 0, 1, true);

		this.time = 0;
		this.num = num;
		this.category = category;
		this.from = from;
		this.shotSpeed = shotSpeed;
		this.ref = ref;
		this.bullet = new Bullet(this, num);

		this.prevVx = 0;
		this.prevVy = 0;

		// 射角ブレ
		const [r0, r1] = this.getRandomOffset(category);
		this.applyBulletScaling(category);

		this.vec = Rot_to_Vec(from.rotation + r0 + r1, -90);
		this.rad = Math.atan2(this.vec.y, this.vec.x);

		const pos = Get_Center(from);
		this.moveTo(pos.x + Math.cos(this.rad) * 60 - 2.25,
					pos.y + Math.sin(this.rad) * 60 - 3);

		this.applyImpulse(new b2Vec2(Math.cos(this.rad) * shotSpeed,
									Math.sin(this.rad) * shotSpeed));

		this.onenterframe = () => {
			// 前フレーム速度を保存
			const lastVx = this.prevVx;
			const lastVy = this.prevVy;

			this.prevVx = this.vx;
			this.prevVy = this.vy;

			this.vec = { x: this.vx, y: this.vy };
			this.rad = Math.atan2(this.vec.y, this.vec.x);
			this.time++;

			if (this.time % 10 === 0) new Smoke(this);

			// 前フレームと現在の速度ベクトルの角度差
			const dot = lastVx * this.vx + lastVy * this.vy;
			const mag1 = Math.sqrt(lastVx * lastVx + lastVy * lastVy);
			const mag2 = Math.sqrt(this.vx * this.vx + this.vy * this.vy);

			// 速度ゼロは除外
			let angleChanged = false;
			if (mag1 > 0 && mag2 > 0) {
				const cosTheta = dot / (mag1 * mag2);
				const angle = Math.acos(Math.min(1, Math.max(-1, cosTheta))); // 安全クランプ

				// ★ 反射角度が小さくても検出できる
				if (angle > 0.05) { // 0.2rad ≒ 11.5度（調整可能）
					angleChanged = true;
				}
			}

			if (angleChanged) {
				this.ref--;
				if (gameStatus === 0)
					AudioManager.playSe(game.assets['../sound/s_car_trunk_O.wav']);
			}


			// 反射限界
			if (this.ref < 0) this.bullet._Destroy();

			const hits = BulletBase.intersectStrict(this.bullet);

			// ★ 自分自身を除外
			const hit = hits.find(elem => elem !== this.bullet);
			if (hit){
				hit._Destroy();
				this.bullet._Destroy();
				return;
			}
		};

	},

	_Shot: function () {
		now_scene.BulletGroup.addChild(this);
		now_scene.BulletGroup.addChild(this.bullet);
		new OpenFire(this.from);
		AudioManager.playSe(game.assets['../sound/s_car_door_O2.wav']);
		if (this.shotSpeed >= 14)
			AudioManager.playSe(game.assets['../sound/Sample_0003.wav']);
	},

	_Destroy: function () {
		this.destroy();
		now_scene.BulletGroup.removeChild(this);
	},

	getRandomOffset: getRandomOffset,

	applyBulletScaling: function (category) {
		const scaleMap = {
			0: [1.0, 1.0],
			1: [0.8, 1.0],
			6: [0.6, 1.0],
			8: [0.9, 1.1],
			9: [0.7, 0.7],
			11: [0.6, 1.0]
		};
		const s = scaleMap[category];
		if (s) this.bullet.scale(...s);
	}
});

var BulletBase = Class.create(Sprite, {
	initialize: function(width, height, from, category, num, shotSpeed) {
		Sprite.call(this, width, height);

		this.from = from;
		this.category = category;
		this.num = num;
		this.shotSpeed = shotSpeed;
		this.name = 'Bullet';
		this.bulAim = this.num === 0 ? new PlayerBulAimLite(this) : new BulAimLite(this);

		this.time = 0;
	}
});

function BulletCountByTank(num){
	return BulletBase.collection.filter(b => b.num === num).length;
}

var Bullet = Class.create(BulletBase, {
	initialize: function(from, num) {
		BulletBase.call(this, 12, 18, from, from.category, num, from.shotSpeed);

		this.image = game.assets['../image/ObjectImage/R2.png'];
		this.force = this.computeForce(from);
		this.halfW = this.width / 2; 
		this.halfH = this.height / 3; 
		this.fromH = from.height / 2;

		// 前回の角度を保存するための変数
		this.prevRad = null;

		this.updateRotation(from.rad);
		this.updatePosition();

		this.onenterframe = () => {
			this.time++;

			// rad が変わったときだけ回転更新
			const rad = from.rad;
			if (rad !== this.prevRad) {
				this.prevRad = rad;
				this.updateRotation(rad);
				this.force = this.computeForce(from);
			}

			this.updatePosition();

			if (this.time % 2 === 0) {
				if (this.from.shotSpeed >= 14) {
					new Fire(this);
				}
			}
		};
	},

	computeForce: function(from) {
		const sp = from.shotSpeed;
		if (sp >= 14) {
			const f = sp * (sp / 3) * 2;
			return { x: from.vx / f, y: from.vy / f };
		}
		return { x: 0, y: 0 };
	},

	updateRotation: function(rad) {
		this.rotation = -(180 + Math.atan2(Math.cos(rad), Math.sin(rad)) * 180 / Math.PI);
	},

	updatePosition: function() {
		const { centerX, centerY} = this.from;
		this.moveTo(
			centerX - this.halfW - this.force.x,
			centerY - (this.fromH + this.halfH) - this.force.y
		);
	},
	_Destroy: function() {
		new TouchFire(this);
		Spark_Effect(this);
		this.from._Destroy();
		if (gameStatus === 0)
			AudioManager.playSe(game.assets['../sound/Sample_0000.wav']);
		this.bulAim.remove();
		now_scene.BulletGroup.removeChild(this);
	}
});

var PhysBulletCol = Class.create(BulletBase, {
	initialize: function(shotSpeed, ref, from, category, num, targetEntity) {
		BulletBase.call(this, 12, 18, from, category, num, Math.round(((shotSpeed + 0.5) / 2)*10)/10);

		this.name = 'PhyBullet';

		// 見た目（Bullet と同じ画像）
		this.image = game.assets['../image/ObjectImage/R3.png'];

		// 発射時点のターゲット座標を保持
		const tgt = Get_Center(targetEntity);
		this.targetX = tgt.x;
		this.targetY = tgt.y;

		this.applyBulletScaling(category);
		const [random0, random1] = this.getRandomOffset(category);

		// 発射角度
		const rad = Rot_to_Rad((from.rotation + random0 + random1) - 90);
		this.vx = Math.cos(rad) * this.shotSpeed;
		this.vy = Math.sin(rad) * this.shotSpeed;

		// 初期位置（BulletCol と同じ補正）
		const pos = Get_Center(from);
		this.moveTo(
			pos.x + Math.cos(rad) * 60 - this.width / 2,
			pos.y + Math.sin(rad) * 60 - this.height / 2
		);

		this.targetDistance = Vec_Distance({x: this.x, y: this.y}, tgt);
		this.travelDistance = 0;

		this.damage = Math.round(shotSpeed * ((this.scaleX + this.scaleY) / 2)) - 2;
	},

	// ★★★ BulletCol と同じ呼び出し方を可能にする _Shot() ★★★
	_Shot: function() {
		now_scene.BulletGroup.addChild(this);

		new OpenFire(this.from);
		AudioManager.playSe(game.assets['../sound/s_car_door_O2.wav']);

		if (this.shotSpeed > 7) {
			AudioManager.playSe(game.assets['../sound/Sample_0003.wav']);
		}

		this._startMotion();
	},

	// ★★★ 移動・衝突・爆発処理 ★★★
	_startMotion: function() {
		this.onenterframe = () => {
			this.time++;

			// 移動（滑らか）
			this.x += this.vx;
			this.y += this.vy;

			this.travelDistance += Math.sqrt(this.vx*this.vx + this.vy*this.vy);

			// 見た目の回転（Bullet と同じ）
			this.rotation = -1 * (180 + Math.atan2(this.vx, this.vy) * 180 / Math.PI);

			// ★ ターゲットと同じ距離だけ進んだら爆発
			if (this.travelDistance >= this.targetDistance) {
				this._Destroy();
				return;
			}

			// ② 壁または戦車に衝突したら爆発
			if (Block.intersectStrict(this).length > 0 ||
				Wall.intersectStrict(this).length > 0 ||
				TankBase.intersectStrict(this).length > 0) {
				this._Destroy();
				return;
			}

			const hits = BulletBase.intersectStrict(this);

			// ★ 自分自身を除外
			const hit = hits.find(elem => elem !== this);
			if (hit){
				hit._Destroy();
				this._Destroy();
				return;
			}

			// ⑤ エフェクト（Bullet と同じ）
			if (this.time % 2 === 0) {
				if (this.shotSpeed > 7) new Fire(this);
			}
		};
	},

	getRandomOffset: getRandomOffset,

	applyBulletScaling: function(category) {
		const scaleMap = {
			0: [1.0, 1.0],
			1: [0.8, 1.0],
			6: [0.6, 1.0],
			8: [1.0, 1.0],
			9: [0.7, 0.7],
			11: [0.6, 1.0]
		};
		const s = scaleMap[category];
		if (s) this.scale(...s);
	},

	// ★★★ 爆発処理（範囲ダメージ） ★★★
	_Destroy: function() {
		if (gameStatus === 0) {
			AudioManager.playSe(game.assets['../sound/mini_bomb2.mp3'], 0.2);
		}

		new TouchFire(this);
		Spark_Effect(this);
		new BulletExplosion(this);

		this.bulAim.remove();
		now_scene.BulletGroup.removeChild(this);
	}
});
