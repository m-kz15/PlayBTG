//	精強型
var Entity_Type8 = Class.create(TankBase, {
	initialize: function(x, y, category, num, scene) {
		TankBase.call(this, x, y, category, num, scene);

		this.around = new InterceptAround(this);
		this.front = new InterceptFront(this.cannon);

		this.around.scale.apply(this.around, Categorys.AroundScale[this.category]);

		this.target = tankEntity[0];

		this.attackTarget = this.target;
		this.escapeTarget = null;

		this.cursor = new Target(this, scene);

		this.aim = new AimLite(this.cannon, this.cursor, this.category, this.num, 0, this.cannonRotSpeed);

		const SelDirection = (target1, target2, or) => {
			let arr = [0, 1, 2, 3];
			const t1x = target1.x + target1.width / 2;
			const t1y = target1.y + target1.height / 2;
			const t2x = target2.x + target2.width / 2;
			const t2y = target2.y + target2.height / 2;
			if (or == 0) {
				if (t1x > t2x) { //	相手より右にいる場合
					if (t1y > t2y) { //	相手より下にいる場合
						arr = [1, 2];
					} else {
						arr = [0, 1];
					}
				} else {
					if (t1y > t2y) {
						arr = [2, 3];
					} else {
						arr = [0, 3];
					}
				}
			} else if (or == 1) {
				if (t1x > t2x) {
					if (t1y > t2y) {
						arr = [0, 3];
					} else {
						arr = [2, 3];
					}
				} else {
					if (t1y > t2y) {
						arr = [0, 1];
					} else {
						arr = [1, 2];
					}
				}
			}

			if (arr.length > 0) {
				if (arr.indexOf(this.dirValue) == -1) this.dirValue = arr[Math.floor(Math.random() * arr.length)];
			}
		}

		this.onenterframe = function() {
			try{
				if (!deadFlgs[this.num] && gameStatus == 0) {
					if (this.life > 0) {
						if (WorldFlg) {
							
							if(this._Damage()) this._ResetStatus();

							if (this.time % 45 == 0){
								this.moveRandom = Math.floor(Math.random() * 5) ? 1 : 0;
							}

							if (this.time % 2 == 0) {
								this.shotNGflg = false;
								this.fireFlg = false;
							}

							this.time++;

							if (this.hittingTime >= 35) {
								let arr = [];

								switch (this.dirValue) {
									case 0:
										this.y += this.moveSpeed;
										arr = [1, 3];
										break;
									case 1:
										this.x -= this.moveSpeed;
										arr = [0, 2];
										break;
									case 2:
										this.y -= this.moveSpeed;
										arr = [1, 3];
										break;
									case 3:
										this.x += this.moveSpeed;
										arr = [0, 2];
										break;
								}

								let rem = [];
								this.myPath = [parseInt((this.y + this.height / 2) / PixelSize), parseInt((this.x + this.width / 2) / PixelSize)];
								//this.grid = JSON.parse(JSON.stringify(scene.grid));
								RefreshGrid(this.grid, scene.grid);

								if (this.grid[this.myPath[0] - 1][this.myPath[1]] == 1) rem.push(0);
								if (this.grid[this.myPath[0]][this.myPath[1] + 1] == 1) rem.push(1);
								if (this.grid[this.myPath[0] + 1][this.myPath[1]] == 1) rem.push(2);
								if (this.grid[this.myPath[0]][this.myPath[1] - 1] == 1) rem.push(3);

								arr = arr.filter(i => rem.indexOf(i) == -1);

								if (arr.length == 0) {
									arr = [0, 1, 2, 3];
									arr = arr.filter(i => rem.indexOf(i) == -1);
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
								if (this.time % 5 == 0) {
									if (this.escapeFlg) {
										this.dirValue = Escape_Rot4_Elite(this, this.escapeTarget, this.dirValue);
									} else {
										if (Math.sqrt(Math.pow(this.weak.x - this.attackTarget.x, 2) + Math.pow(this.weak.y - this.attackTarget.y, 2)) < this.distance) {
											SelDirection(this.weak, this.attackTarget, 0);
										} else {
											if (this.time % 10 == 0) {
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
									if (this.dirValue == 0) {
										this.rot = 0;
									} else if (this.dirValue == 1) {
										this.rot = 90;
									} else if (this.dirValue == 2) {
										this.rot = 180;
									} else if (this.dirValue == 3) {
										this.rot = 270;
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
		const fireChance = 0.2 + 0.6 * ((this.bulMax - count) / this.bulMax);
		if (count < this.bulMax || this.fullFireFlg){
			this.shotStopFlg = true;
			if (Math.floor(Math.random() * 3) == 0 && gameMode > 0) this._ResetAim();
			new BulletCol(this.shotSpeed, this.ref, this.cannon, this.category, this.num)._Shot();
			if ((this.life / Categorys.Life[this.category]) < 0.25 || this.life == 1) {
				this.fullFireFlg = true;
				this.firecnt++;
				this.fireLate = (Math.floor(Math.random() * 4) + 1) * 10;
			}
		}
	},
	_ResetAim: function() {
		if (this.attackTarget.name == "Entity") {
			let t1 = Get_Center(this);
			let t2 = Get_Center(this.attackTarget);
			let v = Rot_to_Vec(this.attackTarget.rotation, -90);
			let val = 16 * (Math.floor(Math.random() * 3) + 1) + 24
			v.x = v.x * val + t2.x;
			v.y = v.y * val + t2.y;
			let p = {
				x: t1.x - v.x,
				y: t1.y - v.y
			};
			let rad = Math.atan2(p.y, p.x);
			this.cannon.rotation = Rad_to_Rot(rad);
		}
	},
	_ResetStatus: function() {
		let percent = (this.life / Categorys.Life[this.category]);
		if (percent < 0.25 || this.life == 1) {
			if (this.moveSpeed > 1) this.moveSpeed = Categorys.MoveSpeed[this.category] + 0.2;
			this.fireLate = Categorys.FireLate[this.category] - 10;
			this.shotSpeed = Categorys.ShotSpeed[this.category] + 5;
			this.ref = 0;
			this.reload = Categorys.Reload[this.category] - 30;
		} else if (percent < 0.5 || this.life == 2) {
			if (this.moveSpeed > 1) this.moveSpeed = Categorys.MoveSpeed[this.category] - 0.3;
			this.fireLate = Categorys.FireLate[this.category] + 5;
			this.shotSpeed = Categorys.ShotSpeed[this.category] - 1;
		} else if (percent < 0.75 || this.life == 3) {
			if (this.moveSpeed > 1) this.moveSpeed = Categorys.MoveSpeed[this.category] + 0.4;
		}
	},
	_Defense: defendByInterception,
	_Reload: function(){
		let bulletCnt = BulletCountByTank(this.num);
		if (this.bulReloadFlg == false) {
			if (bulletCnt == this.bulMax || this.firecnt == this.bulMax) {
				this.bulReloadFlg = true;
				this.fullFireFlg = false;
				this.firecnt = 0;
				if((this.life / Categorys.Life[this.category]) < 0.25)this.fireLate = Categorys.FireLate[this.category] - 10;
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
				}
			}

		}
	}
})
