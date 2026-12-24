//	機動狙撃型
var Entity_Type7 = Class.create(TankBase, {
	initialize: function(x, y, category, num, scene) {
		TankBase.call(this, x, y, category, num, scene);

		var that = this;

		this.around = new InterceptAround(this);
		this.front = new InterceptFront(this.cannon);
		this.target = tankEntity[0];

		this.around.scale.apply(this.around, Categorys.AroundScale[this.category]);

		this.attackTarget = tankEntity[0];
		this.escapeTarget = null;

		this.cursor = new Target(this, scene);

		this.escapeTargets = [];

		this.aim = new AimLite(this.cannon, this.cursor, this.category, this.num, 0, this.cannonRotSpeed);

		const SelDirection = (target1, target2, or) => {
			let arr = [0, 1, 2, 3, 4, 5, 6, 7];
			//	0:	離れる	1:	近寄る
			//	0:	上
			// 	1:	右
			// 	2:	下
			// 	3:	左
			//	4:	右上
			//	5:	右下
			//	6:	左下
			//	7:	左上
			const t1x = target1.x + target1.width / 2;
			const t1y = target1.y + target1.height / 2;
			const t2x = target2.x + target2.width / 2;
			const t2y = target2.y + target2.height / 2;
			if (or == 0) {
				if (t1x > t2x) { //	相手より右にいる場合
					if (t1y > t2y) { //	相手より下にいる場合
						arr = [1, 2, 5];
					} else {
						arr = [0, 1, 4];
					}
				} else {
					if (t1y > t2y) {
						arr = [2, 3, 6];
					} else {
						arr = [0, 3, 7];
					}
				}
			} else if (or == 1) {
				if (t1x > t2x) {
					if (t1y > t2y) {
						arr = [0, 3, 7];
					} else {
						arr = [2, 3, 6];
					}
				} else {
					if (t1y > t2y) {
						arr = [0, 1, 4];
					} else {
						arr = [1, 2, 5];
					}
				}
			}

			let rem = [];
			this.myPath = [parseInt(t1y / PixelSize), parseInt(t1x / PixelSize)];
			//this.grid = JSON.parse(JSON.stringify(scene.grid));
			RefreshGrid(this.grid, scene.grid);
			let bk = arr;

			if (this.grid[this.myPath[0] - 1][this.myPath[1]] == 1) rem.push(0);
			if (this.grid[this.myPath[0]][this.myPath[1] + 1] == 1) rem.push(1);
			if (this.grid[this.myPath[0] + 1][this.myPath[1]] == 1) rem.push(2);
			if (this.grid[this.myPath[0]][this.myPath[1] - 1] == 1) rem.push(3);
			if (this.grid[this.myPath[0] - 1][this.myPath[1] + 1] == 1) rem.push(4);
			if (this.grid[this.myPath[0] + 1][this.myPath[1] + 1] == 1) rem.push(5);
			if (this.grid[this.myPath[0] + 1][this.myPath[1] - 1] == 1) rem.push(6);
			if (this.grid[this.myPath[0] - 1][this.myPath[1] - 1] == 1) rem.push(7);

			arr = arr.filter(i => rem.indexOf(i) == -1);

			if (arr.length == 0) {
				arr = bk;
			}

			if (arr.indexOf(this.dirValue) == -1) this.dirValue = arr[Math.floor(Math.random() * arr.length)];
		}

		const resolveCollision = (entity, elem) => {
			switch (elem.name) {
				case 0:
					entity.moveTo(entity.x, elem.y - 60);
					break;
				case 2:
					entity.moveTo(entity.x, elem.y + elem.height);
					break;
				case 3:
					entity.moveTo(elem.x - 60, entity.y);
					break;
				case 1:
					entity.moveTo(elem.x + elem.width, entity.y);
					break;
			}
			this.hittingTime++;
		}

		this.onenterframe = function() {
			try{
				if (!deadFlgs[this.num] && gameStatus == 0) {
					if (this.life > 0) {
						if (WorldFlg) {

							this._Damage();

							this.time++;

							if (this.time % 45 == 0){
								this.moveRandom = Math.floor(Math.random() * 5) > 1 && !this.shotNGflg ? 1 : 0;
							}

							if (this.time % 2 == 0) {
								this.shotNGflg = false;
								this.fireFlg = false;
							}

							if (this.hittingTime > 20) {
								let arr = [];
								switch (this.dirValue) {
									case 0:
									case 2:
										arr = [1, 3];
										break;
									case 1:
									case 3:
										arr = [0, 2];
										break;
									case 4:
									case 6:
										arr = [5, 7];
										break;
									case 5:
									case 7:
										arr = [4, 6];
								}

								let rem = [];
								this.myPath = [parseInt((this.y + this.height / 2) / PixelSize), parseInt((this.x + this.width / 2) / PixelSize)];
								//this.grid = JSON.parse(JSON.stringify(scene.grid));
								RefreshGrid(this.grid, scene.grid);
								let bk = arr;

								if (this.grid[this.myPath[0] - 1][this.myPath[1]] == 1) rem.push(0);
								if (this.grid[this.myPath[0]][this.myPath[1] + 1] == 1) rem.push(1);
								if (this.grid[this.myPath[0] + 1][this.myPath[1]] == 1) rem.push(2);
								if (this.grid[this.myPath[0]][this.myPath[1] - 1] == 1) rem.push(3);
								if (this.grid[this.myPath[0] - 1][this.myPath[1] + 1] == 1) rem.push(4);
								if (this.grid[this.myPath[0] + 1][this.myPath[1] + 1] == 1) rem.push(5);
								if (this.grid[this.myPath[0] + 1][this.myPath[1] - 1] == 1) rem.push(6);
								if (this.grid[this.myPath[0] - 1][this.myPath[1] - 1] == 1) rem.push(7);

								arr = arr.filter(i => rem.indexOf(i) == -1);

								if (arr.length == 0) {
									arr = bk;
								}

								if (arr.indexOf(this.dirValue) == -1) {
									this.dirValue = arr[Math.floor(Math.random() * arr.length)];
								}

								this.hittingTime = 0;
							}

							if (this.shotStopFlg) {
								this.shotStopTime++;
								if (this.shotStopTime > 10) {
									this.shotStopFlg = false;
									this.shotStopTime = 0;
								}
							} else {
								this.aim.update(this.aim.from, this.aim.to);
							}

							// 照準ヒット
							if (this.time > 60){
								if (this.aim.intersectsAABB(this.cursor)) {
									this.fireFlg = true;
								}
							}
							
							if (this.ref > 0) {
								if (intersectsAnyRefObject(this.front)) this.shotNGflg = true;
							}

							if (this.time % 3 == 0) {
								if (this.attackTarget != tankEntity[0] && this.escapeFlg == false) this.attackTarget = tankEntity[0];
								this.escapeFlg = false;
							}

							this._Defense();

							this._Reload();

							let matchFront = TankBase.intersectStrict(this.front);
							if (matchFront.length > 0){
								if(matchFront[0].num != this.num && !deadFlgs[matchFront[0].num] && matchFront[0].num != 0) this.fireFlg = false;
							}

							if (!this.shotNGflg) {
								if (this.time % this.fireLate == 0 && this.fireFlg) {
									if (scene.time >= 480) this._Attack();
								}
							}

							if (this.moveSpeed > 0) {
								if (this.time % 3 == 0) {
									if (this.escapeFlg) {
										this.dirValue = Escape_Rot8_Elite(this, this.escapeTarget, this.dirValue);
										//this.dirValue = Escape_Rot8_Multi(this, this.escapeTargets, this.dirValue);
									} else if (this.moveFlg) {
										if (Math.sqrt(Math.pow(this.weak.x - this.attackTarget.x, 2) + Math.pow(this.weak.y - this.attackTarget.y, 2)) < this.distance) {
											SelDirection(this.weak, this.attackTarget, 0);
										} else {
											if (this.time % 9 == 0) {
												SelDirection(this.weak, this.target, this.moveRandom);
												// 他のタンクとの接近チェック
												if ((tankEntity.length - destruction) - 1 > 2) {
													let match = TankBase.intersectStrict(this.around);
													if (match.length > 0){
														if(match[0].num != this.num && deadFlgs[match[0].num] == false){
															SelDirection(this.weak, match[0], 0);
														}
													}
												}
												if (this.hittingTime > 20) {
													const diagonalObstacleMap = {
														4: [-1, 1],
														5: [1, 1],
														6: [1, -1],
														7: [-1, -1]
													};

													const directionCandidates = {
														0: [1, 3],
														1: [0, 2],
														2: [1, 3],
														3: [0, 2],
														4: [2, 3, 5, 6, 7],
														5: [0, 3, 4, 6, 7],
														6: [0, 1, 4, 5, 7],
														7: [1, 2, 4, 5, 6]
													};

													let arr = directionCandidates[this.dirValue] || [];

													this.myPath = [
														Math.floor((that.y + that.height / 2) / PixelSize),
														Math.floor((that.x + that.width / 2) / PixelSize)
													];

													const rem = new Set();
													//this.grid = JSON.parse(JSON.stringify(scene.grid));
													RefreshGrid(this.grid, scene.grid);

													for (const [dir, [dy, dx]] of Object.entries(diagonalObstacleMap)) {
														const y = this.myPath[0] + dy;
														const x = this.myPath[1] + dx;
														if (this.grid[y]?.[x] === 1) rem.add(Number(dir));
													}

													arr = arr.filter(i => !rem.has(i));

													if (arr.length === 0) {
														arr = Array.from({ length: 8 }, (_, i) => i).filter(i => !rem.has(i));
													}

													if (!arr.includes(this.dirValue)) {
														this.dirValue = arr[Math.floor(Math.random() * arr.length)];
													}
													this.hittingTime = 0;
												}
											}
										}
										if (Bom.collection.length > 0) {
											for (var i = 0, l = Bom.collection.length; i < l; i++) {
												let c = Bom.collection[i];
												if (Math.sqrt(Math.pow(this.weak.x - c.x, 2) + Math.pow(this.weak.y - c.y, 2)) < 200) {
													SelDirection(this.weak, c, 0);
													break;
												}
											}
										}
									}
								}
								if (!this.shotStopFlg) {
									const rotationMap = [0, 90, 180, 270, 45, 135, 225, 315];
									this.rot = rotationMap[this.dirValue] ?? this.rot;
									this._Move(this.rot);
								}
							}

							// タンクとの衝突処理
							TankObstracle.intersect(this).forEach(elem => {
								if (!deadFlgs[elem.num] && elem.num !== this.num) {
									resolveCollision(this, elem);
								}
							});

							// 障害物との衝突処理
							Obstracle.intersect(this).forEach(elem => {
								resolveCollision(this, elem);
							});
						}
					} else {
						destruction++;
						this.aim.remove();
						this._Dead();
					}
				}
			}
			catch(e){
				console.error("Tank #" + this.num + " ERROR:", e);
			}
			
		}
	},
	_Attack: function() {
		if (gameMode == -1 && Math.floor(Math.random() * 3)) return;
		if (deadFlgs[this.num]) return;
		const count = BulletCountByTank(this.num);
		if (count >= this.bulMax) return;
		const fireChance = 0.7 * ((this.bulMax - count) / this.bulMax);
		if (Math.random() < fireChance){
			this._ResetAim();
			this.shotStopFlg = true;
			new BulletCol(this.shotSpeed, this.ref, this.cannon, this.category, this.num)._Shot();
		}
	},
	_ResetAim: function () {
		if (this.attackTarget.name == 'Bullet' || this.attackTarget.name == 'PhyBullet') {
			const shooterPos = Get_Center(this);
			const bullet = this.attackTarget;
			const bulletPos = Get_Center(bullet);
			const bulletVec = Rot_to_Vec(bullet.rotation, -90);
			const targetSpeed = this.attackTarget.name == 'Bullet' ? bullet.from.shotSpeed : bullet.shotSpeed;
			const shotSpeed = this.shotSpeed;

			// 相対位置と速度ベクトル
			const dx = bulletPos.x - shooterPos.x;
			const dy = bulletPos.y - shooterPos.y;
			const dvx = bulletVec.x * targetSpeed;
			const dvy = bulletVec.y * targetSpeed;

			// 二次方程式を解いて迎撃時間を推定
			const a = dvx * dvx + dvy * dvy - shotSpeed * shotSpeed;
			const b = 2 * (dx * dvx + dy * dvy);
			const c = dx * dx + dy * dy;

			const discriminant = b * b - 4 * a * c;
			if (discriminant >= 0){
				const sqrtDisc = Math.sqrt(discriminant);
				let t1 = (-b - sqrtDisc) / (2 * a);
				let t2 = (-b + sqrtDisc) / (2 * a);

				const time = Math.min(t1, t2) > 0 ? Math.min(t1, t2) : Math.max(t1, t2);
				if (time >= 0){
					// 少し手前を狙うための係数（例：90%の位置を狙う）
					var biasFactor = 0.75;

					// 予測位置
					const futureX = bulletPos.x + dvx * time * biasFactor;
					const futureY = bulletPos.y + dvy * time * biasFactor;

					const aimAngle = Math.atan2(futureY - shooterPos.y, futureX - shooterPos.x);
					this.cannon.rotation = Rad_to_Rot(aimAngle) + 180;
				}
			}
		}
	},
	_Defense: function(){
		this.escapeTargets = [];

		if (BulletBase.collection.length > 0) {
			const escapeList = [];
			this._match1.clear();
			for (let i = 0; i < PlayerBulAimLite.list.length; i++) {
				const a = PlayerBulAimLite.list[i];
				if (a.intersectsAABB(this.around)) {
					this._match1.add(a.target); 
                		if (this._match1.size >= 6) break; // 迎撃に3本も要らない
				}
			}

			this._match2.clear();
			for (let i = 0; i < BulAimLite.list.length; i++) {
				const a = BulAimLite.list[i];
				if (a.intersectsAABB(this.around)) {
					this._match2.add(a.target); 
                		if (this._match2.size >= 6) break; // 迎撃に3本も要らない
				}
			}
			for (var i = 0, l = BulletBase.collection.length; i < l; i++) {
				const c = BulletBase.collection[i];

				if ((c.num === 0 && !this.defFlg[0]) ||
					(c.num === this.num && !this.defFlg[1]) ||
					(c.num !== 0 && c.num !== this.num && !this.defFlg[2])) continue;

				const dist = getCloserDistance(this.weak, this.attackTarget, c);
				if (dist == null) continue;

				let escapeScore = 0;

				switch (c.num) {
					case 0:
						if (dist < this.defRange[0]) {
							if (this._match1.has(c)){
								this.attackTarget = c; //  迎撃のためにターゲット変更
							}else{
								this.attackTarget = this.target;
							}
							if (this.escRange[0] && this.escRange[1] != 0 && dist < this.escRange[1]) {
								if (Search(c, this, 75, this.escRange[1])) {
									escapeScore += 1000 - dist;
								}
							}
						}
						break;

					case this.num:
						if (this.ref == 0) break;
						if (dist < this.defRange[1] && dist > 100) {
							if (this._match2.has(c)) {
								if (this.escRange[0] && this.escRange[2] != 0 && dist < this.escRange[2]) {
									if (Search(c, this, 60, this.escRange[2])) {
										escapeScore += 800 - dist;
									}
								}
								this.attackTarget = c; //  迎撃のためにターゲット変更
							}
						}
						
						break;

					default:
						if (dist < this.defRange[2]) {
							if (this._match2.has(c)){
								this.attackTarget = c; //  迎撃のためにターゲット変更
							}else{
								this.attackTarget = this.target;
							}
							if (this.escRange[0] && this.escRange[3] != 0 && dist < this.escRange[3]) {
								if (Search(c, this, 60, this.escRange[3])) {
									escapeScore += 600 - dist;
								}
							}
						}
						break;
				}

				if (escapeScore > 0) {
					escapeList.push({ bullet: c, score: escapeScore });
				}
			}
			// 優先度順にソート
			escapeList.sort((a, b) => b.score - a.score);

			// 複数の回避対象を保持
			this.escapeTargets = escapeList.map(item => item.bullet);
		}

		// 最も危険な弾を主回避対象に設定（従来互換）
		if (this.escapeTargets.length > 0) {
			this.escapeTarget = this.escapeTargets[0];
			this.escapeFlg = true;
		}
	},
	_Reload: reloadAfterEmpty
})
