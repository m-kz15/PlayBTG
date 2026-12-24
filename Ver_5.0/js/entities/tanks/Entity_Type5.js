//	弾道予測型
var Entity_Type5 = Class.create(TankBase, {
	initialize: function (x, y, category, num, scene) {
		TankBase.call(this, x, y, category, num, scene);

		this.cannon2 = new Cannon(this, this.category);
		this.cannon2.opacity = 0;

		this.y -= 32;

		this.target = tankEntity[0];
		this.attackTarget = this.target;

		this.cursor = new RefCursor(this, scene);

		this.aimingTime = 0;
		this.aimCmpTime = 60;
		this.aimRot = Categorys.CannonRotSpeed[this.category];

		this.aim = new RefAimLite(this.ref, this.cannon, this.category, this.num);

		this.aimHitCnt = 0;
		this.bestDeg = null;
		this.swingDir = this.swingDir ?? 1; // 1:右回転, -1:左回転

		const randTable = [2,4,6,8,10,12];

		if (Math.random() < 0.5) this.aimRot *= -1;

		const resolveCollision = (entity, elem) => {
			const top = 0;
			const bottom = 2;
			const left = 3;
			const right = 1;

			switch (elem.name) {
				case top:
					entity.moveTo(entity.x, elem.y - 60);
					break;
				case bottom:
					entity.moveTo(entity.x, elem.y + elem.height);
					break;
				case left:
					entity.moveTo(elem.x - 60, entity.y);
					break;
				case right:
					entity.moveTo(elem.x + elem.width, entity.y);
					break;
			}
		};

		this.onenterframe = () => {
			try{
				if (deadFlgs[this.num] || gameStatus !== 0) return;
				if (this.life <= 0) {
					destruction++;
					this._Dead();
					return;
				}
				if (!WorldFlg) return;

				this._Damage();

				// 照準生成（2フレームに1回）
				if (this.time % 8 === 0) {
					this.fireFlg = false;
				}
				const useCannon = (this.time % 2 === 0) ? this.cannon2 : this.cannon;
				this.aim.update(useCannon);

				this.time++;

				// --- 索敵（照準線がターゲットに当たっているか） ---
				let hit = false;
				const segs = this.aim.segments;
				for (let i = 0; i < segs.length; i++) {
					const s = segs[i];
					if (lineIntersectsRect(s.x1, s.y1, s.x2, s.y2, this.target)) {
						hit = true;
						break;
					}
				}

				// --- 最適角度の取得 ---
				this.bestDeg = findBestHitAngle(
					this.ref, this.cannon, this.category, this.num, this.target
				);
				const hasBest = isFinite(this.bestDeg);

				// --- 索敵ヒット時の処理 ---
				if (hit) {
					// ★ 実際に当たる角度を最優先
					this.bestDeg = this.aim.agl;

					this.aimHitCnt++;

					// ★ 発射タイミング（角度一致が必須）
					if (!this.fireFlg) {

						// まずヒット回数の条件
						if (this.aimHitCnt > 6 + BulletCountByTank(this.num) * 5) {

							// 次に角度一致の条件
							const diffFire = Math.abs(
								normalizeAngle(this.cannon.rotation - this.aim.agl)
							);

							// rotSpeed 以下なら「向いている」と判定
							if (diffFire <= Categorys.CannonRotSpeed[this.category] * 2) {
								this.fireFlg = true;
								this.cannon.rotation = this.aim.agl;
							}

							if (this.aim.agl == this.cannon2.rotation && diffFire <= Categorys.CannonRotSpeed[this.category] * 12){
								this.fireFlg = true;
								this.cannon.rotation = this.aim.agl;
							}
						}
					}

					if (this.aimingTime < this.aimCmpTime + 15) {
						this.aimingTime += 6;
					}

					// ★ cannon2 のランダム探索（元の動作を完全維持）
					const diff = normalizeAngle(
						this.cannon.rotation - normalizeRotation(this.aim.agl)
					);
					this.aimRot = diff > 0
						? -Categorys.CannonRotSpeed[this.category]
						:  Categorys.CannonRotSpeed[this.category];

					this.cannon2.rotation = this.aim.agl - this.aimRot * randTable[(Math.random() * 6) | 0];

					// ★ cannon は aim.agl にスナップしない（あなたの要望）
					// cannon.rotation はここでは触らない

					// ★ 照準カーソル更新
					if (this.cursor.x !== this.aim.tgt[0] || this.cursor.y !== this.aim.tgt[1]) {
						this.cursor.x = this.aim.tgt[0];
						this.cursor.y = this.aim.tgt[1];
					}
				}

				// --- 射撃停止フラグ処理 ---
				if (this.shotStopFlg) {
					if (++this.shotStopTime > 5) {
						this.shotStopFlg = false;
						this.shotStopTime = 0;
					}
				}
				else{
					// --- ここから砲塔回転（索敵中でも常に実行） ---
					if (!this.fireFlg && this.aimingTime < this.aimCmpTime) {

						const baseSpeed = Categorys.CannonRotSpeed[this.category];
						const rangeDeg = 45;

						// --- cannon の回転処理（最適角度中心） ---
						let cannonPrev = this.cannon.rotation;

						if (hasBest) {

							const center = this.bestDeg;
							const current = this.cannon.rotation;
							const diffToCenter = normalizeAngle(center - current);
							const inside = Math.abs(diffToCenter) <= rangeDeg;

							if (!inside) {
								let t = Math.min(Math.abs(diffToCenter) / rangeDeg, 1);  
								let rotSpeed = baseSpeed + 0.5 * t;

								const dir = diffToCenter > 0 ? 1 : -1;

								if (Math.abs(diffToCenter) <= rotSpeed) {
									this.cannon.rotation = center;
								} else {
									this.cannon.rotation += rotSpeed * dir;
								}

							} else {

								if (this.swingDir === undefined) this.swingDir = 1;

								this.cannon.rotation += baseSpeed * this.swingDir;

								const diffNow = normalizeAngle(this.cannon.rotation - center);

								if (Math.abs(diffNow) >= rangeDeg) {
									this.swingDir *= -1;
								}

								if (Math.abs(diffNow) < baseSpeed) {
									const dir = this.swingDir >= 0 ? 1 : -1;
									this.cannon.rotation += baseSpeed * dir;
								}
							}

						} else {
							// 最適角度が無い → 既存の回転
							this.cannon.rotation += this.aimRot;
						}

						// --- cannon の回転方向を検出 ---
						const cannonDir = normalizeAngle(this.cannon.rotation - cannonPrev) > 0 ? 1 : -1;

						// --- cannon2 の回転処理 ---
						if (!hit) {

							// ★ hit していない時：cannon の逆方向へ回転
							this.cannon2.rotation -= baseSpeed * cannonDir;

							// ★ cannon と同じ角度になったら追従モード
							const diffC = Math.abs(normalizeAngle(this.cannon2.rotation - this.cannon.rotation));
							if (diffC < baseSpeed) {
								this.cannon2.rotation = this.cannon.rotation;
							}
						}
					}
				}

				// --- リロード・射撃 ---
				if (this.time % 5 === 0) {
					if (this.aimingTime > 0 && !this.fireFlg) this.aimingTime -= 3;

					this._Reload();

					if (!this.shotNGflg && this.fireFlg && this.time % this.fireLate === 0) {
						const idx = Math.floor(Math.random() * this.bulMax);
						const count = BulletCountByTank(this.num);
						if (idx >= count){
							this._Attack();
						}
					}
				}

				// --- 衝突処理 ---
				TankObstracle.intersect(this).forEach(elem => {
					if (!deadFlgs[elem.num] && elem.num !== this.num) {
						resolveCollision(this, elem);
					}
				});

				Obstracle.intersect(this).forEach(elem => {
					resolveCollision(this, elem);
				});
			}
			catch(e){
				console.error("Tank #" + this.num + " ERROR:", e);
			}
			
		};
	},

	_Attack: function () {
		if (gameMode == -1 && Math.random() < 0.33) return;
		if (deadFlgs[this.num]) return;
		const count = BulletCountByTank(this.num);
		if (count < this.bulMax){
			this.shotStopFlg = true;
			new BulletCol(this.shotSpeed, this.ref, this.cannon, this.category, this.num)._Shot();

			this.aimingTime = 0;
			this.aimHitCnt = 0;
			this.aimCmpTime = (this.category != 1)
				? Math.floor(Math.random() * 60) + 20
				: Math.floor(Math.random() * 30) + 30;

			this.cannon.rotation += this.aimRot / 2;
			this.cannon2.rotation += this.aimRot / 2;
		}
	},
	_Reload: reloadAfterEmpty
});
