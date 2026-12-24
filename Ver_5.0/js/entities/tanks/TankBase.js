//	戦車の親クラス
var TankBase = Class.create(Sprite, {
	initialize: function (x, y, category, num, scene) {
		Sprite.call(this, PixelSize - 4, PixelSize - 4);
		this.name = "Entity";
		this.time = 0;
		this.num = num;
		this.x = x * PixelSize + 2;
		this.y = y * PixelSize - 18;
		this.category = category;

		//	ステータス管理用
		this.life       = Categorys.Life[this.category];
		this.shotSpeed  = Categorys.ShotSpeed[this.category];
		this.fireLate   = Categorys.FireLate[this.category];
		this.ref        = Categorys.MaxRef[this.category];
		this.bulMax     = Categorys.MaxBullet[this.category];
		this.bomMax     = Categorys.MaxBom[this.category];
		this.moveSpeed  = Categorys.MoveSpeed[this.category];
		this.reload     = Categorys.Reload[this.category];
		this.bodyRotSpeed = Categorys.BodyRotSpeed[this.category];
		this.cannonRotSpeed = Categorys.CannonRotSpeed[this.category];
		this.distance   = Categorys.Distances[this.category];
		//	迎撃ステータス
		this.defFlg = Categorys.DefenceFlg[this.category];
		this.defRange = Categorys.DefenceRange[this.category];
		this.escRange = Categorys.EscapeRange[this.category];

		this.bomSetFlg    = false;
		this.bomReload    = 0;
		this.bulReloadFlg = false;
		this.bulReloadTime = 0;
		this.shotNGflg    = false;
		this.moveFlg      = true;

		//	被弾状態管理用
		this.damFlg    = false;
		this.damTime   = 0;
		this.damTimeMax = (this.num === 0 || this.category === 0) ? 90 : 30;
		this.damCng    = false;

		//	射撃可否管理用
		this.fireFlg   = false;
		this.escapeFlg = false;

		//	射撃後一時停止用
		this.shotStopFlg = false;
		this.shotStopTime = 0;

		//	一斉射撃用
		this.fullFireFlg = false;
		this.firecnt = 0;

		//	座標管理用
		this.myPath = [0, 0];
		this.targetPath = [0, 0];

		//	経路探索用
		this.map = Object.assign({}, scene.backgroundMap);
		this.grid = Array.from({ length: Stage_H }, () => new Array(Stage_W));
		this.root;
		
		this.rot = 0;
		this.dirValue = 0;
		this.hittingTime = 0;
		this.moveRandom = 1;

		this.waitFrame = 0;

		this._match1 = new Set();
		this._match2 = new Set();

		//	追加ステータス付与
		if (gameMode > 0) {
			switch (this.category) {
				case 1:
					this.shotSpeed += 2;
					this.bulMax    += 2;
					break;
				case 2:
					this.shotSpeed += 1;
					this.bulMax    += 1;
					this.moveSpeed += 0.5;
					break;
				case 3:
					this.moveSpeed += 0.3;
					this.bulMax    += 1;
					this.ref        = 1;
					this.reload    += 90;
					break;
				case 4:
					this.shotSpeed += 1;
					this.bulMax    += 1;
					break;
				case 5:
					this.moveSpeed += 0.5;
					this.shotSpeed += 1;
					this.bulMax    += 1;
					this.fireLate   = 24;
					break;
				case 6:
					this.bulMax    += 1;
					break;
				case 7:
					this.moveSpeed += 0.5;
					this.reload    -= 240;
					break;
				case 8:
					this.moveSpeed += 0.5;
					this.fireLate  -= 8;
					this.bulMax    += 1;
					this.CannonRotSpeed += 4;
					break;
				case 9:
					this.fireLate  -= 2;
					break;
				case 10:
					this.fireLate  -= 12;
					this.moveSpeed += 0.5;
					this.bomMax    += 1;
					break;
				case 11:
					this.bulMax    += 1;
					this.fireLate   = 30;
					break;
			}
		}

		this.tank   = new Tank(this, this.category);
		this.cannon = new Cannon(this, this.category);
		this.weak   = new Weak(this, this.num);

		this.tank.scale.apply(this.tank, Categorys.BodyScale[this.category]);
		this.cannon.scale.apply(this.cannon, Categorys.CannonScale[this.category]);
		if (gameMode == 2){
			this.weak.scale(0.6, 0.6);
		}else{
			this.weak.scale.apply(this.weak, Categorys.WeakScale[this.category]);
		}

		this.tankFrame = TankFrame(this, this.num, scene);

		if (useLifeSystem) this.lifeBar = new LifeBar(this, this.life);

		deadFlgs.push(false);
		deadTank[this.num] = false;

		worldGroup.addChild(this);
	},

	_Dead: function () {
		// パワーアップアイテムのドロップ
		if (Math.floor(Math.random() * 2) == 1 && usePowerUpItem){
			let center = Get_Center(this);
			worldGroup.addChild(new PowerUpItem(center.x - 8, center.y - 8));
		}
		deadFlgs[this.num] = true;
		deadTank[this.num] = true;
		if (this.num !== 0) {
			tankColorCounts[this.category]--;
		}
		setTimeout(() => {
			new Mark(this);
			new TankBoom(this);
		}, 0);

		setTimeout(() => {
			this.moveTo(-100 * (this.num + 1), -100 * (this.num + 1));
		}, 0);
		
		/*new Mark(this);
		new TankBoom(this);
		this.moveTo(-100 * (this.num + 1), -100 * (this.num + 1));*/
	},

	_Rotation: function (rot) {
		if (rot < 0) rot += 360;

		let sa = this.rotation - rot;
		if (Math.abs(sa) >= 180) sa *= -1;

		const currentRot = this.rotation % 360;
		const diff = Math.abs(currentRot - rot);
		const speed = this.bodyRotSpeed;

		let rotating = false; // ← 旋回中かどうかを記録する

		// -------------------------
		// this.rotation の処理（元の構造）
		// -------------------------
		if (diff === 0 || diff === 180) {
			this.rotation = rot;

			if (diff === 180) this.waitFrame = 5;

			if (this.waitFrame > 0) {
				this.waitFrame--;
				rotating = true; // ← 旋回中扱い
			} else {
				this.waitFrame = 0;
			}
		} else {
			if (Math.abs(sa) > speed) {
				const rotmove = sa > 0 ? -speed : speed;
				this.rotation += rotmove;

				if (this.rotation < 0) this.rotation += 360;
				else if (this.rotation > 359) this.rotation -= 360;

				rotating = true; // ← 旋回中扱い
			} else {
				if (sa !== 0) this.rotation = rot;
			}
		}

		// -------------------------
		// tank.rotation の追従処理（常に実行する）
		// -------------------------
		let tankRot = this.tank.rotation % 360;
		let bodyRot = this.rotation % 360;

		let tdiff = bodyRot - tankRot;
		if (tdiff > 180) tdiff -= 360;
		if (tdiff < -180) tdiff += 360;

		// 180°差なら tank.rotation は動かさない
		if (Math.abs(tdiff) !== 180) {
			const tankSpeed = this.bodyRotSpeed;

			if (Math.abs(tdiff) > tankSpeed) {
				tankRot += (tdiff > 0 ? tankSpeed : -tankSpeed);
			} else {
				tankRot = bodyRot;
			}

			if (tankRot < 0) tankRot += 360;
			if (tankRot > 359) tankRot -= 360;
		}

		this.tank.rotation = tankRot;

		// -------------------------
		// 旋回中なら false を返す
		// -------------------------
		return !rotating;
	},

	_Move: function (rot) {
		if (this._Rotation(rot)) {
			let currentRot = this.rotation % 360;
			let targetRot  = rot % 360;
			let diff       = Math.abs(currentRot - targetRot);

			// 移動方向を決定
			rot = (diff === 180) ? currentRot + 90 : currentRot - 90;
			if (rot < 0) rot += 360;
			else if (rot > 359) rot -= 360;

			const speed = this.moveSpeed;
			const rad   = Rot_to_Rad(rot);
			const dx    = Math.cos(rad) * speed;
			const dy    = Math.sin(rad) * speed;

			this.moveBy(dx, dy);
			this.moveFlg = true;
		} else {
			this.moveFlg = false;
		}
		return this.moveFlg;
	},

	_Damage: function () {
		if (this.damFlg) {
			this._DamageEffect();
			return false;
		}

		const hits = Bullet.intersectStrict(this.weak);
		if (!hits.length) {
			this._DamageEffect();
			return false;
		}

		const elem = hits[0];
		const from = elem.from;

		const damageSound = game.assets['../sound/mini_bomb2.mp3'];

		if (useLifeSystem) {
			// --- 体力制ダメージ処理 ---
			let damValue = Math.round(from.shotSpeed * ((elem.scaleX + elem.scaleY) / 2));
			if (from.category === 11){
				damValue = damValue - 4;
			}
			let randomPercent = Categorys.Critical[this.category];
			if (this.num != 0 && gameMode === 2) {
				randomPercent = 4;
			}
			const isCritical = (Math.floor(Math.random() * randomPercent) === 0);
			if (isCritical) damValue *= 2;
			this.life -= damValue;
			new ViewDamage(this, damValue, isCritical);
			elem._Destroy();
			if (this.life > 0) {
				this.lifeBar.opacity = 1.0;
				this.lifeBar.Change(this.life);
				AudioManager.playSe(damageSound, 0.5);
				//damageSound.volume = 0.5;
				this.damFlg = true;
			}
			else{
				AudioManager.playSe(damageSound);
			}
		} else {
			// --- 撃破制ダメージ処理 ---
			this.life--;
			elem._Destroy();
			if (this.life > 0) {
				AudioManager.playSe(damageSound, 0.5);
				//damageSound.volume = 0.5;
				this.damFlg = true;
			}
			else{
				AudioManager.playSe(damageSound);
			}
		}

		this._DamageEffect();
		return true;
	},

	_DamageEffect: function () {
		if (!this.damFlg) return;

		const visible = !this.damCng;
		this.tank.opacity   = visible ? 1.0 : 0.0;
		this.cannon.opacity = visible ? 1.0 : 0.0;

		if (this.damTime % 5 === 0) this.damCng = !this.damCng;

		this.damTime++;
		if (this.damTime <= this.damTimeMax) return;

		this.damFlg  = false;
		this.damCng  = false;
		this.damTime = 0;
		this.damTimeMax = (this.num === 0 || this.category === 0) ? 90 : 30;

		if (this.category === 7 && this.num > 0) {
			new Flash(this);
			this.tank.opacity   = 0.0;
			this.cannon.opacity = 0.0;
			if (useLifeSystem) this.lifeBar.opacity = 0;
		} else {
			this.tank.opacity   = 1.0;
			this.cannon.opacity = 1.0;
		}
	}
});
