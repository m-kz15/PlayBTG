//	異能型
var Entity_Type9 = Class.create(TankBase, {
	initialize: function(x, y, category, num, scene) {
		TankBase.call(this, x, y, category, num, scene);

		this.around = new InterceptAround(this);
		this.front = new InterceptFront(this.cannon);

		this.around.scale.apply(this.around, Categorys.AroundScale[this.category]);

		this.target = tankEntity[0];

		this.attackTarget = this.target;
		this.escapeTarget = null;

		this.cursor = new Target(this, scene);

		this.distance = Categorys.Distances[this.category];

		this.aim = new AimLite(this.cannon, this.cursor, this.category, this.num, 0, this.cannonRotSpeed);

		const SelDirection = (target1, target2, or) => {
			let arr = [0, 1, 2, 3, 4, 5, 6, 7];

			const cx1 = target1.x + target1.width / 2;
			const cy1 = target1.y + target1.height / 2;
			const cx2 = target2.x + target2.width / 2;
			const cy2 = target2.y + target2.height / 2;

			// 近づく or 離れるの象限ベース候補
			if (or === 0) { // 離れる
				if (cx1 > cx2) {
					if (cy1 > cy2) arr = [1, 2, 5];
					else            arr = [0, 1, 4];
				} else {
					if (cy1 > cy2) arr = [2, 3, 6];
					else            arr = [0, 3, 7];
				}
			} else { // 近づく
				if (cx1 > cx2) {
					if (cy1 > cy2) arr = [0, 3, 7];
					else            arr = [2, 3, 6];
				} else {
					if (cy1 > cy2) arr = [0, 1, 4];
					else            arr = [1, 2, 5];
				}
			}

			// 壁チェック
			const safe = arr.filter(d => canMoveTank(cx1, cy1, d));

			// 壁で全滅したら元の候補に戻す
			const finalArr = safe.length > 0 ? safe : arr;

			// ランダム性を維持
			if (!finalArr.includes(this.dirValue)) {
				this.dirValue = finalArr[Math.floor(Math.random() * finalArr.length)];
			}
		};

		function canMoveTank(cx, cy, dir) {
			const dirVec = [
				{x: 0,  y:-1}, // 0 上
				{x: 1,  y: 0}, // 1 右
				{x: 0,  y: 1}, // 2 下
				{x:-1, y: 0}, // 3 左
				{x: 1,  y:-1}, // 4 右上
				{x: 1,  y: 1}, // 5 右下
				{x:-1, y: 1}, // 6 左下
				{x:-1, y:-1}  // 7 左上
			];

			const v = dirVec[dir];

			// 移動後の中心座標
			const nx = cx + v.x * 32;
			const ny = cy + v.y * 32;

			// 戦車の半径（60×60 → 半径30）
			const r = 30;

			// 四隅の座標
			const points = [
				{x: nx - r, y: ny - r}, // 左上
				{x: nx + r, y: ny - r}, // 右上
				{x: nx - r, y: ny + r}, // 左下
				{x: nx + r, y: ny + r}  // 右下
			];

			for (const p of points) {
				const gx = Math.floor(p.x / PixelSize);
				const gy = Math.floor(p.y / PixelSize);

				if (scene.grid[gy]?.[gx] === 1) {
					return false; // どれか1つでも壁に当たるなら移動不可
				}
			}

			return true; // 全て通れるならOK
		}


		this.onenterframe = function() {
			try{
				if (!deadFlgs[this.num] && gameStatus == 0) {
					if (this.life > 0) {
						if (WorldFlg) {
							
							if(this._Damage()) this._ResetStatus();

							if (this.time % 2 == 0) {
								this.shotNGflg = false;
								this.fireFlg = false;
							}

							this.time++;

							if (this.time % 45 == 0){
								this.moveRandom = Math.floor(Math.random() * 5) && !this.shotNGflg ? 1 : 0;
							}

							if (this.hittingTime >= 35) {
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
								if (this.attackTarget != this.target && !this.escapeFlg) this.attackTarget = this.target;
								this.escapeFlg = false;
							}

							this._Defense();
							
							this._Reload();

							let matchFront = TankBase.intersectStrict(this.front);
							if (matchFront.length > 0){
								if(matchFront[0].num != this.num && !deadFlgs[matchFront[0].num] && matchFront[0].num != 0) this.fireFlg = false;
							}

							if (!this.shotNGflg) {
								if (this.time % this.fireLate == 0 && (this.fireFlg || this.fullFireFlg)) {
									this._Attack();
								}
							}

							if (this.moveSpeed > 0) {
								if (this.time % 3 == 0) {
									if (this.escapeFlg) {
										if (gameMode > 0)
											this.dirValue = Escape_Rot8_Elite(this, this.escapeTarget, this.dirValue);
										else
											this.dirValue = Escape_Rot8(this, this.escapeTarget, this.dirValue);
									} else if (this.moveFlg) {
										if (Math.sqrt(Math.pow(this.weak.x - this.attackTarget.x, 2) + Math.pow(this.weak.y - this.attackTarget.y, 2)) < this.distance) {
											SelDirection(this.weak, this.attackTarget, 0);
										} else {

											if (this.time % 9 == 0) {
												SelDirection(this.weak, this.attackTarget, this.moveRandom);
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
									switch (this.dirValue) {
										case 0:
											this.rot = 0;
											break;
										case 1:
											this.rot = 90;
											break;
										case 2:
											this.rot = 180;
											break;
										case 3:
											this.rot = 270;
											break;
										case 4:
											this.rot = 45;
											break;
										case 5:
											this.rot = 135;
											break;
										case 6:
											this.rot = 225;
											break;
										case 7:
											this.rot = 315;
											break;
									}
									this._Move(this.rot);

								}
							}

							TankObstracle.intersect(this).forEach(elem => {
								if (!deadFlgs[elem.num] && elem.num != this.num) {
									switch (elem.name) {
										case 0:
											this.moveTo(this.x, elem.y - 60);
											break;
										case 2:
											this.moveTo(this.x, elem.y + (elem.height));
											break;
										case 3:
											this.moveTo(elem.x - 60, this.y);
											break;
										case 1:
											this.moveTo(elem.x + (elem.width), this.y);
											break;
									}
									this.hittingTime++;
								}

							})

							Obstracle.intersect(this).forEach(elem => {
								switch (elem.name) {
									case 0:
										this.moveTo(this.x, elem.y - 60);
										break;
									case 2:
										this.moveTo(this.x, elem.y + (elem.height))
										break;
									case 3:
										this.moveTo(elem.x - 60, this.y)
										break;
									case 1:
										this.moveTo(elem.x + (elem.width), this.y)
										break;
								}
								this.hittingTime++;
							})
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
		if (!this.fullFireFlg && gameMode == -1 && Math.floor(Math.random() * 3)) return;
		if (deadFlgs[this.num]) return;
		const count = BulletCountByTank(this.num);
		if (count >= this.bulMax) return;
		const fireChance = 0.2 + 0.8 * ((this.bulMax - count) / this.bulMax);
		if (Math.random() < fireChance || this.fullFireFlg){
			this.shotStopFlg = true;
			if (Math.floor(Math.random() * 2) == 0 && gameMode > 0) this._ResetAim();

			if ((this.life / Categorys.Life[this.category]) < 0.35 || this.life == 1) {
				if (!this.fullFireFlg) {
					if (Math.floor(Math.random() * 7) == 0) {
						this.fullFireFlg = true;
						this.cannon.rotation += (Math.floor(Math.random() * 3) - 1);
						this.firecnt++;
						this.fireLate = 8;
					}
				} else {
					this.cannon.rotation += (Math.floor(Math.random() * 3) - 1);
					this.firecnt++;
				}
			}
			if (count % 2 == 0){
				new PhysBulletCol(this.shotSpeed, this.ref, this.cannon, this.category, this.num, this.cursor)._Shot();
			}
			else{
				new BulletCol(this.shotSpeed, this.ref, this.cannon, this.category, this.num)._Shot();
			}
		}
	},
	_ResetAim: function() {
		if (this.attackTarget.name == "Entity") {
			let t1 = Get_Center(this);
			let t2 = Get_Center(this.attackTarget);
			let v = Rot_to_Vec(this.attackTarget.rotation, -90);
			let val = 16 * (Math.floor(Math.random() * 5) + 1) + 24
			v.x = v.x * val + t2.x;
			v.y = v.y * val + t2.y;
			let p = {
				x: t1.x - v.x,
				y: t1.y - v.y
			};
			let rad = Math.atan2(p.y, p.x);
			this.cannon.rotation = Rad_to_Rot(rad);
		}
		else if (this.attackTarget.name == 'Bullet' || this.attackTarget.name == 'PhyBullet') {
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
			var a = dvx * dvx + dvy * dvy - shotSpeed * shotSpeed;
			var b = 2 * (dx * dvx + dy * dvy);
			var c = dx * dx + dy * dy;

			if (Math.abs(a) < 0.0001) {
				if (gameMode == 2){
					a = a <= 0 ? 0.0001 : -0.0001; 
				}
				else{
					const aimAngle = Math.atan2(dy, dx);
					this.cannon.rotation = Rad_to_Rot(aimAngle) + 180;
					return;
				}
			}

			const discriminant = b * b - 4 * a * c;
			if (discriminant >= 0){
				const sqrtDisc = Math.sqrt(discriminant);
				let t1 = (-b - sqrtDisc) / (2 * a);
				let t2 = (-b + sqrtDisc) / (2 * a);

				const time = Math.min(t1, t2) > 0 ? Math.min(t1, t2) : Math.max(t1, t2);
				if (time >= 0){
					// 少し手前を狙うための係数（例：90%の位置を狙う）
					var biasFactor = 0.4;

					// 予測位置
					const futureX = bulletPos.x + dvx * time * biasFactor;
					const futureY = bulletPos.y + dvy * time * biasFactor;

					const aimAngle = Math.atan2(futureY - shooterPos.y, futureX - shooterPos.x);
					this.cannon.rotation = Rad_to_Rot(aimAngle) + 180;
				}
			}
		}
	},
	_ResetStatus: function() {
		let percent = (this.life / Categorys.Life[this.category]);
		if (percent < 0.35 || this.life == 1) {
			if (this.moveSpeed > 1) this.moveSpeed = Categorys.MoveSpeed[this.category] + 0.4;
			this.fireLate = Categorys.FireLate[this.category] - 8;
			this.shotSpeed = Categorys.ShotSpeed[this.category] + 3;
			this.bodyRotSpeed = Categorys.BodyRotSpeed[this.category] + 7;
			this.ref = 0;
			this.reload = Categorys.Reload[this.category] - 30;
			this.distance = Categorys.Distances[this.category] + 160;
		} else if (percent < 0.6 || this.life == 2) {
			if (this.moveSpeed > 1) this.moveSpeed = Categorys.MoveSpeed[this.category] - 0.4;
			this.fireLate = Categorys.FireLate[this.category] + 3;
			this.shotSpeed = Categorys.ShotSpeed[this.category] - 1;
			this.bodyRotSpeed = Categorys.BodyRotSpeed[this.category] + 4;
			this.distance = Categorys.Distances[this.category] + 64;
		} else if (percent < 0.8 || this.life == 3) {
			if (this.moveSpeed > 1) this.moveSpeed = Categorys.MoveSpeed[this.category] + 0.2;
		}
	},
	_Defense: function(){
		if (BulletBase.collection.length > 0) {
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

				switch (c.num) {
					case 0:
						if (dist < this.defRange[0]) {
							if (this._match1.has(c)){
								this.attackTarget = c; //  迎撃のためにターゲット変更
							}else{
								this.attackTarget = this.target;
							}
							if (this.escRange[0] && this.escRange[1] != 0) {
								if (dist < this.escRange[1]) {
									if (Search(c, this, 80, this.escRange[1])) {
										this.escapeTarget = c;
										this.escapeFlg = true;
									}
								}
							}
						}
						break;

					case this.num:
						if (this.ref == 0) break;
						if (dist < this.defRange[1] && dist > 100) {
							if (this._match2.has(c)) {
								if (this.escRange[0] && this.escRange[2] != 0) {
									if (dist < this.escRange[2]) {
										this.escapeTarget = c;
										this.escapeFlg = true;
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
							}
							if (this.escRange[0] && this.escRange[3] != 0) {
								if (dist < this.escRange[3]) {
									this.escapeTarget = c;
									this.escapeFlg = true;
								}
							}
						}
						break;
				}
			}
		}
	},
	_Reload: function(){
		let bulletCnt = BulletCountByTank(this.num);
		if (this.bulReloadFlg == false) {
			if (bulletCnt == this.bulMax || this.firecnt == this.bulMax) {
				this.bulReloadFlg = true;
				this.fullFireFlg = false;
				this.firecnt = 0;
				if((this.life / Categorys.Life[this.category]) < 0.35)this.fireLate = 16;
				this.distance = Categorys.Distances[this.category] + 200;
			}
		} else {
			if (this.bulReloadTime < this.reload) {
				this.bulReloadTime++;
				if (this.shotNGflg == false) this.shotNGflg = true;
			} else {
				if (bulletCnt <= 0){
					this.shotNGflg = false;
					this.bulReloadFlg = false;
					this.bulReloadTime = 0;
					let percent = (this.life / Categorys.Life[this.category]);
					if (percent < 0.35) this.distance = Categorys.Distances[this.category] + 160;
					else if (percent < 0.6) this.distance = Categorys.Distances[this.category] + 64;
					else this.distance = Categorys.Distances[this.category];
				}	
			}
		}
	}
});
