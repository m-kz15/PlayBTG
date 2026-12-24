var Target = Class.create(Sprite, {
	initialize: function(from, scene) {
		Sprite.call(this, 40, 40);

		this.num = from.num;
		this.originX = this.originY = 20;

		if (DebugFlg) this.debugColor = "yellow";
		this.moveTo(from.x, from.y);

		this._from = from;      // キャッシュ
		this._speed = 32;

		this.onenterframe = Target._onenterframe;

		worldGroup.addChild(this);
	}
});

// ★ 共有 onenterframe（インスタンスごとに関数を作らない）
Target._onenterframe = function() {

	const from = this._from;

	if (!WorldFlg || deadFlgs[this.num] || from.attackTarget == null) return;

	const target = from.attackTarget;

	// --- Bullet かどうかの判定（高速化） ---
	const isBullet = target.name === 'Bullet';
	const scale = isBullet ? 0.8 : 0.25;

	// --- 角度計算（高速化） ---
	const rad = (target.rotation - 90) * 0.017453292519943295; // Math.PI/180
	const dx = Math.cos(rad) * (target.width * scale);
	const dy = Math.sin(rad) * (target.height * scale);

	// --- 自身の向き更新（atan2 の順番は dx, dy のまま） ---
	this.rotation = -1 * (45 + Math.atan2(dx, dy) * 57.29577951308232); // 180/Math.PI

	// --- AABB 早期除外（intersectStrict の前に） ---
	const tx = target.x;
	const ty = target.y;
	const tw = target.width;
	const th = target.height;

	const x = this.x;
	const y = this.y;
	const w = this.width;
	const h = this.height;

	if (
		x > tx + tw || x + w < tx ||
		y > ty + th || y + h < ty
	) {
		// --- 追尾移動 ---
		const cx = x + 20;
		const cy = y + 20;
		const tx2 = tx + tw / 2;
		const ty2 = ty + th / 2;

		const vecRad = Math.atan2(ty2 - cy, tx2 - cx);
		this.moveTo(x + Math.cos(vecRad) * this._speed,
					y + Math.sin(vecRad) * this._speed);
		return;
	}

	// --- intersectStrict（必要な時だけ呼ぶ） ---
	if (this.intersectStrict(target)) {
		const tx2 = tx + tw / 2 + dx - 20;
		const ty2 = ty + th / 2 + dy - 20;
		this.moveTo(tx2, ty2);
	} else {
		const cx = x + 20;
		const cy = y + 20;
		const tx2 = tx + tw / 2;
		const ty2 = ty + th / 2;
		const vecRad = Math.atan2(ty2 - cy, tx2 - cx);
		this.moveTo(x + Math.cos(vecRad) * this._speed,
					y + Math.sin(vecRad) * this._speed);
	}
};


var Smoke = Class.create(Sprite, {
	initialize: function(from) {
		Sprite.call(this, 12, 12);
		//this.backgroundColor = "#aaa";
		this.time = 0;
		let value = 0.5;
		this.opacity = value;
		this.moveTo(from.x - 3.5, from.y - 1);

		const image = cachedSurface('smoke', this.width, this.height, ctx => {
			ctx.beginPath();
			ctx.fillStyle = 'rgba(192, 192, 192, 1)';
			ctx.arc(this.width / 2, this.width / 2, this.width / 2, 0, Math.PI * 2, true);
			ctx.fill();
		});
		/*var image = new Surface(this.width, this.height);
		image.context.beginPath();
		image.context.fillStyle = 'rgba(192, 192, 192, 1)';
		image.context.arc(this.width / 2, this.width / 2, this.width / 2, 0, Math.PI * 2, true);
		image.context.fill();*/

		this.image = image;

		this.onenterframe = function() {
			if (WorldFlg) {
				this.time++
				if (this.time % 4 == 0) {
					if (value < 0.1) now_scene.FireGroup.removeChild(this);
					value -= 0.05;
					this.opacity = value;
					this.rotation = from.rotation

					//if(value < 0) scene.removeChild(this);
				}
			}

		}
		now_scene.FireGroup.addChild(this);
	}
});

var Fire = Class.create(Sprite, {
	initialize: function(from) {
		Sprite.call(this, 12, 12);

		// --- shotSpeed による色と初期透明度 ---
		const fastShot = from.from.shotSpeed > 20;
		this.backgroundColor = fastShot ? "#8cf" : "#f20";
		this.opacity = fastShot ? 1.0 : 0.8;

		// --- 乱数オフセット（高速整数乱数） ---
		let randOffset = 0;
		if (!fastShot) {
			randOffset = ((Math.random() * 7) | 0) - 3; // -3〜3
			randOffset *= 5;
		}

		// --- 角度計算（キャッシュ活用） ---
		const rot = from.rotation + 90 + randOffset;
		const rad = Rot_to_Rad(rot);

		// sin/cos 計算は1回ずつ
		const dx = Math.cos(rad) * 9;
		const dy = Math.sin(rad) * 9;

		// --- 座標計算（Get_Center の結果をキャッシュ） ---
		const f = Get_Center(from);
		this.moveTo(f.x - 6 + dx, f.y - 6 + dy);

		this.rotation = from.rotation;

		// --- onenterframe（最速化） ---
		this.onenterframe = Fire._onenterframe;

		now_scene.FireGroup.addChild(this);
	}
});

// ★ 共有 onenterframe（インスタンスごとに関数を作らない）
Fire._onenterframe = function() {
	this.opacity -= 0.1;
	if (this.opacity <= 0.1) {
		now_scene.FireGroup.removeChild(this);
	}
};


var TouchFire = Class.create(Sprite, {
	initialize: function(from) {
		Sprite.call(this, 24, 24);

		const fastShot = from.from.shotSpeed > 20;
		this.backgroundColor = fastShot ? "#44f" : "#f30";

		this.time = 0;
		this.opacity = 0.8;

		// --- 角度計算（無駄な一時変数なし） ---
		const rad = Rot_to_Rad(from.rotation - 90);
		const dx = Math.cos(rad) * 3;
		const dy = Math.sin(rad) * 3;

		const f = Get_Center(from);
		const x = f.x - 12 + dx;
		const y = f.y - 12 + dy;

		this.rotation = from.rotation;
		this.moveTo(x, y);

		// --- onenterframe（クロージャ変数を使わない） ---
		this.onenterframe = function() {
			this.time++;
			this.opacity -= 0.1;
			this.rotation += this.time;

			if (this.opacity <= 0.1) {
				now_scene.FireGroup.removeChild(this);
			}
		};

		now_scene.FireGroup.addChild(this);
	}
});

var OpenFire = Class.create(Sprite, {
	initialize: function(from) {
		Sprite.call(this, 24, 24);

		this.backgroundColor = "#f40";
		this.time = 0;
		this.opacity = 1.0;

		// --- 角度計算 ---
		const rad = Rot_to_Rad(from.rotation - 90);
		const dx = Math.cos(rad) * 40;
		const dy = Math.sin(rad) * 40;

		const f = Get_Center(from);
		const x = f.x - 12 + dx;
		const y = f.y - 12 + dy;

		this.rotation = from.rotation;
		this.moveTo(x, y);

		// --- onenterframe（軽量化） ---
		this.onenterframe = function() {
			// scale 計算を簡略化
			const v = this.opacity;
			const s = 1 - (v / 2);
			this.scaleX = s;
			this.scaleY = s;

			// 移動
			this.x += Math.cos(rad) * 3;
			this.y += Math.sin(rad) * 3;

			// 透明度減少
			this.opacity -= 0.1;

			if (this.opacity <= 0.1) {
				now_scene.FireGroup.removeChild(this);
			}
		};

		now_scene.FireGroup.addChild(this);
	}
});

var Flash = Class.create(Sprite, {
	initialize: function(target) {
		Sprite.call(this, 60, 60);
		this.time = 0;
		const shadow = cachedSurface('flash', 60, 60, ctx => {
			ctx.beginPath();
			ctx.fillStyle = 'rgba(180, 180, 255, 1)';
			ctx.arc(30, 30, 30, 0, Math.PI * 2, true);
			ctx.fill();
		});
		/*var shadow = new Surface(60, 60);
		shadow.context.beginPath();
		shadow.context.fillStyle = 'rgba(180, 180, 255, 1)';
		shadow.context.arc(30, 30, 30, 0, Math.PI * 2, true);
		shadow.context.fill();*/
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

var Spark = Class.create(Sprite, {
	initialize: function(from) {
		Sprite.call(this, 1, 6);
		let rot = from.rotation;

		var rad = Rot_to_Rad(from.rotation - 90);

		this.moveTo(((from.x + from.width / 2)) + Math.cos(rad) * (10), ((from.y + from.height / 2)) + Math.sin(rad) * (10));

		this.rotation = (rot) + (Math.floor(Math.random() * 120) - 60);
		let v = Rot_to_Vec(this.rotation, 90);
		this.dx = v.x * 3;
		this.dy = v.y * 3;
		this.x += this.dx;
		this.y += this.dy;
		//this.moveTo(v.x,v.y);
		this.backgroundColor = '#ff9';
		this.opacity = 1.0;
		this.scale(2.0, 2.0);
		this.onenterframe = function() {
			this.opacity -= 0.1;
			this.x += this.dx;
			this.y += this.dy;
			if (this.opacity < 0) {
				now_scene.SparkGroup.removeChild(this);
			}
		}
		now_scene.SparkGroup.addChild(this);
	}
})

function Spark_Effect(from) {
	new Spark(from);
	new Spark(from);
	new Spark(from);
	new Spark(from);
	new Spark(from);
}
