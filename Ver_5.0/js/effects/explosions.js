var BulletExplosion = Class.create(Sprite, {
	initialize: function(from) {
		Sprite.call(this, 80, 80);   // ★ 80×80 に変更
		this.name = 'BombExplosion';
		this.time = 0;
		this.from = from;

		const pos = Get_Center(from);
		this.moveTo(pos.x - 40, pos.y - 40); // ★ 中心に合わせる
		this.scaleX = this.scaleY = 0.1;

		// ★ 80×80 用の爆風描画
		const surface = cachedSurface('bulletExplosion', 80, 80, ctx => {
			const grad = ctx.createRadialGradient(40, 40, 8, 40, 40, 40);
			grad.addColorStop(0, 'rgba(255, 255, 200, 1)');
			grad.addColorStop(0.1, 'rgba(255, 255, 0, 0.9)');
			grad.addColorStop(0.4, 'rgba(255, 120, 0, 0.75)');
			grad.addColorStop(0.6, 'rgba(255, 80, 0, 0.6)');
			grad.addColorStop(0.85, 'rgba(220, 0, 0, 0.4)');
			grad.addColorStop(1, 'rgba(180, 0, 0, 0)');
			ctx.fillStyle = grad;
			ctx.beginPath();
			ctx.arc(40, 40, 40, 0, Math.PI * 2);
			ctx.fill();
		});
		/*const surface = new Surface(80, 80);
		const ctx = surface.context;
		const grad = ctx.createRadialGradient(40, 40, 8, 40, 40, 40);
		grad.addColorStop(0, 'rgba(255, 255, 200, 1)');
		grad.addColorStop(0.1, 'rgba(255, 255, 0, 0.9)');
		grad.addColorStop(0.4, 'rgba(255, 120, 0, 0.75)');
		grad.addColorStop(0.6, 'rgba(255, 80, 0, 0.6)');
		grad.addColorStop(0.85, 'rgba(220, 0, 0, 0.4)');
		grad.addColorStop(1, 'rgba(180, 0, 0, 0)');
		ctx.fillStyle = grad;
		ctx.beginPath();
		ctx.arc(40, 40, 40, 0, Math.PI * 2);
		ctx.fill();*/
		this.image = surface;

		// ★ アニメーション（80×80 用に調整）
		this.tl
			.scaleTo(1.3, 1.3, 8, enchant.Easing.EXP_EASEOUT)
			.scaleTo(1.5, 1.5, 16, enchant.Easing.SIN_EASEOUT)
			.and()
			.fadeOut(24)
			.then(() => removeFromWorld(this));

		this.onenterframe = () => {
			if (WorldFlg && gameStatus == 0) {
				if (this.time < 2) this.processDamage();
				this.time++;
			}
		};

		worldGroup.addChild(this);
	},

	// ★ 爆発範囲は半径40（80×80）
	processDamage: function() {
		const range = 50;
		this.damageNearbyTanks(range);
		this.destroyNearbyBlocks(range + 10);
		this.destroyNearbyBombs(range);
	},

	destroyNearbyBlocks: function(range) {
		Block.collection.forEach(elem => {
			if (elem.within(this, range)){
				elem._Destroy();
			}
		});
	},

	destroyNearbyBombs: function(range) {
		Bom.collection.forEach(elem => {
			if (elem.within(this, range)) elem._Destroy();
		});
	},

	damageNearbyTanks: function(range) {
		let damage = this.from.damage;
		if (this.time > 0 && useLifeSystem){
			damage = 2;
			range += 20;
		}
		const targets = TankBase.collection
			.filter(elem => !deadFlgs[elem.num] && elem.weak.within(this, range))
			.sort((a, b) => b.num - a.num);

		let cnt = 0;
		targets.forEach(elem => {
			if (!elem.damFlg){
				if (elem.num != 0) cnt++;
				if (elem.num == 0 && destruction + cnt == tankEntity.length - 1) return;

				if (useLifeSystem) {
					new ViewDamage(elem, damage, false);
					elem.life -= damage;
					elem.lifeBar.Change(elem.life);
					if (this.from.category == 9){
						elem.damTimeMax = 4;
					} 
				} else {
					elem.life -= 1;
				}

				elem.damFlg = true;
				
				elem._DamageEffect();
				if (elem.category >= 12){
					elem._ResetStatus();
				}
			}
		});
	}
});


var TankBoom = Class.create(Sprite,{
	initialize: function(from){
		Sprite.call(this, 128, 128);
		this.image = getExplosionFrames(from.category);
		this.frame = 0;
		this.moveTo((from.x + from.width / 2) - this.width / 2, (from.y + from.height / 2) - this.height / 2);

		this.tl
			.then(function() {
				this.frame = 0;
			})
			.repeat(function() {
				this.frame++;
			}, 60)
			.then(function() {
				this.remove();
			});

		now_scene.SparkGroup.addChild(this);
	}
})

function createExplosionFrames(category) {
	const size = 128;
	const frames = 60;
	const surface = new Surface(size * frames, size);
	const ctx = surface.context;

	const debrisCount = 20;
	const debrisCount2 = 10;

	const rand = Math.random;
	const cos = Math.cos;
	const sin = Math.sin;
	const PI2 = Math.PI * 2;

	// -------------------------
	// 事前生成キャッシュ
	// -------------------------

	// debris
	const debris = Array.from({ length: debrisCount }, () => {
		const angle = rand() * PI2;
		const speed = 30 + rand() * 60;
		const vx = cos(angle) * speed + ((Math.floor(rand() * 9) - 4) * 5);
		const vy = sin(angle) * speed - 60;

		return {
			vx,
			vy,
			sizeW: 2 + rand() * 10,
			sizeH: 2 + rand() * 10,
			rotation: angle,
			// rgba の前半を事前生成
			color: `rgba(${150 + rand() * 100}, ${rand() * 80}, 0,`
		};
	});

	// カラーパレットの事前生成
	const palette = [
		() => `rgba(${10 + rand() * 40}, ${147 + rand() * 60}, 250,`,
		() => `rgba(250, ${100 + rand() * 40}, 0,`,
		() => `rgba(${rand() * 60}, ${rand() * 60}, ${rand() * 60},`,
		() => `rgba(0, ${150 + rand() * 40}, 20,`,
		() => `rgba(${155 + rand() * 100}, 0, 0,`,
		() => `rgba(${60 + rand() * 60}, ${30 + rand() * 30}, 30,`,
		() => `rgba(0, ${70 + rand() * 60}, 30,`,
		() => `rgba(${64 + rand() * 80}, 250, 250,`,
		() => `rgba(${160 + rand() * 40}, 0, ${rand() * 60},`,
		() => `rgba(250, ${150 + rand() * 30}, ${150 + rand() * 30},`,
		() => `rgba(250, 250, ${100 + rand() * 60},`,
		() => `rgba(${rand() * 60}, ${rand() * 30}, 0,`,
		() => `rgba(150, ${40 + rand() * 40}, 0,`,
		() => `rgba(0, 0, ${60 + rand() * 60},`
	];

	// debris2
	const debris2 = Array.from({ length: debrisCount2 }, () => {
		const angle = rand() * PI2;
		const speed = 50 + rand() * 30;
		const vx = cos(angle) * speed + ((Math.floor(rand() * 3) - 1) * 3);
		const vy = sin(angle) * speed - 75;

		const usePalette = rand() < 0.5;
		const color = usePalette
			? palette[category % palette.length]()
			: `rgba(${rand() * 60}, ${rand() * 30}, 0,`;

		return {
			vx,
			vy,
			sizeW: 10 + rand() * 10,
			sizeH: 10 + rand() * 10,
			rotation: angle,
			color
		};
	});

	// spikeCache（ランダムをすべて事前生成）
	const spikeCache = Array.from({ length: frames }, () =>
		Array.from({ length: 10 }, () => ({
			aOffset: rand() * 0.15,
			distOffset: rand() * 5,
			len: 18 + rand() * 10,
			wid: 3 + rand()
		}))
	);

	// -------------------------
	// フレーム描画
	// -------------------------
	for (let frame = 0; frame < frames; frame++) {
		const t = frame / (frames - 1);
		const alpha = 1 - t;

		const x = frame * size;
		const cx = x + size / 2;
		const cy = size / 2;

		ctx.save();

		// 光球
		if (frame < 15) {
			ctx.beginPath();
			ctx.fillStyle = `rgba(255,220,180,${0.7 * (1 - t * 4.5)})`;
			ctx.arc(cx, cy, 25 + frame * 2, 0, PI2);
			ctx.fill();
		}

		// スパイク
		if (frame < 40) {
			const spikes = spikeCache[frame];
			for (let i = 0; i < 10; i++) {
				const s = spikes[i];
				const a = (PI2 / 10) * i + s.aOffset;
				const dist = t * 55 + s.distOffset;

				const px = cx + cos(a) * dist;
				const py = cy + sin(a) * dist;

				ctx.save();
				ctx.translate(px, py);
				ctx.rotate(a);
				ctx.beginPath();
				ctx.fillStyle = `rgba(255, ${80 + rand() * 100}, 0, ${alpha - 0.2})`;
				ctx.ellipse(0, 0, s.wid, s.len, 0, 0, PI2);
				ctx.fill();
				ctx.restore();
			}
		}

		// 破片
		if (frame > 10) {
			const tvy = 120 * t;

			for (let d of debris) {
				const dx = cx + d.vx * t;
				const dy = cy + (d.vy + tvy) * t;

				ctx.save();
				ctx.translate(dx, dy);
				ctx.rotate(d.rotation);
				ctx.fillStyle = `${d.color}${alpha})`;
				ctx.fillRect(-d.sizeW / 2, -d.sizeH / 2, d.sizeW, d.sizeH);
				ctx.restore();
			}

			for (let d of debris2) {
				const dx = cx + d.vx * t;
				const dy = cy + (d.vy + tvy) * t;

				ctx.save();
				ctx.translate(dx, dy);
				ctx.rotate(d.rotation);
				ctx.fillStyle = `${d.color}${0.8 * alpha})`;
				ctx.fillRect(-d.sizeW / 2, -d.sizeH / 2, d.sizeW, d.sizeH);
				ctx.restore();
			}
		}

		// 煙
		if (frame > 10) {
			for (let i = 0; i < 5; i++) {
				const a = rand() * PI2;
				const d = 20 + t * 40 + rand() * 10;
				const px = cx + cos(a) * d;
				const py = cy + sin(a) * d;
				const r = 8 + rand() * 4;

				ctx.beginPath();
				ctx.fillStyle = `rgba(60,60,60,${0.5 * alpha})`;
				ctx.arc(px, py, r, 0, PI2);
				ctx.fill();
			}
		}

		ctx.restore();
	}

	return surface;
}

const ExplosionCache = {};
function getExplosionFrames(category) {
	return ExplosionCache[category] || (ExplosionCache[category] = createExplosionFrames(category));
}
