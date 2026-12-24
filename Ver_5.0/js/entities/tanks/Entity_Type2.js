//	攻守両立型
var Entity_Type2 = Class.create(TankBase, {
	initialize: function(x, y, category, num, scene) {
		TankBase.call(this, x, y, category, num, scene);

		this.around = new InterceptAround(this);
		this.front = new InterceptFront(this.cannon);
		this.target = tankEntity[0];

		this.attackTarget = tankEntity[0];
		this.escapeTarget = null;

		this.cursor = new Target(this, scene);

		var h = {x: 0, y: 0};

		this.aim = new AimLite(this.cannon, this.cursor, this.category, this.num, 0, this.cannonRotSpeed);
		

		var shadow = new Surface(this.width, this.height);
		shadow.context.beginPath();
		if(gameMode > 0){
			shadow.context.fillStyle = 'rgba(0, 0, 0, 0.05)';
		}else{
			shadow.context.fillStyle = 'rgba(0, 0, 0, 0.1)';
		}
		shadow.context.arc(30, 30, 24, 0, Math.PI * 2, true);
		shadow.context.fill();

		const SelDirection = (target1, target2, or) => {
			let arr = [0, 1, 2, 3];
			//	0:	離れる	1:	近寄る
			//	0:	上
			// 	1:	右
			// 	2:	下
			// 	3:	左
			const t1x = target1.x + target1.width / 2;
			const t1y = target1.y + target1.height / 2;
			const t2x = target2.x + target2.width / 2;
			const t2y = target2.y + target2.height / 2;

			if (or == 0) {
				if (t1x > t2x) { //	相手より右にいる場合
					if (t1y > t2y) { //	相手より下にいる場合
						arr = [1, 2];
					} else {
						arr = [1, 0];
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
			if(entity.moveFlg) this.hittingTime++;
			h = Get_Center(elem);
		}

		const getGridCoord = (entity) => [
			Math.floor((entity.y + entity.height / 2) / PixelSize),
			Math.floor((entity.x + entity.width / 2) / PixelSize)
		];

		const isNear = (a, b, range) => { 
			const dx = a.x - b.x; 
			const dy = a.y - b.y; 
			return (dx * dx + dy * dy) < (range * range); 
		}

		this.onenterframe = function() {
			try{
				if (!deadFlgs[this.num] && gameStatus == 0) {
					if (this.life > 0) {
						if (WorldFlg) {
							if (this.category == 7 && this.time == 0) {
								new Flash(this);
								this.tank.opacity = 0;
								this.cannon.opacity = 0;
								this.image = shadow;
								if (useLifeSystem) this.lifeBar.opacity = 0;
							}

							this._Damage();

							this.time++;

							if (this.time % (60 + this.num * 7) == 0){
								this.moveRandom = Math.floor(Math.random() * 5) > 1 ? 1 : 0;
							}

							if (this.time % 2 == 0) {
								this.shotNGflg = false;
								this.fireFlg = false;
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
								const hit = this.aim.intersectsAABB(this.cursor);
								if (hit) this.fireFlg = true;
							}

							if (this.ref > 0) {
								if (intersectsAnyRefObject(this.front)) this.shotNGflg = true;
							}

							if (this.time % 5 == 0) {
								if (this.attackTarget != tankEntity[0] && this.escapeFlg == false) this.attackTarget = tankEntity[0];
								this.escapeFlg = false;
							}

							this._Defense();
							
							this._Reload();
							
							if (!this.shotNGflg) {
								if (this.time % this.fireLate == 0 && this.fireFlg) {
									this._Attack();
								}
							}

							if (this.moveSpeed > 0) {
								if (this.time % 5 == 0) {
									if (this.escapeFlg) {
										SelDirection(this.weak, this.escapeTarget, 0);
									} else {
										if (this.hittingTime >= 35) {
											this.myPath = getGridCoord(this);

											let arr = [];
											switch (this.dirValue) {
												case 0: this.y += this.moveSpeed; break;
												case 1: this.x -= this.moveSpeed; break;
												case 2: this.y -= this.moveSpeed; break;
												case 3: this.x += this.moveSpeed; break;
											}

											h = {x: Math.floor(h.x / PixelSize), y: Math.floor(h.y / PixelSize)};

											if (h.x === 0 || h.y === 0) {
												arr = this.dirValue % 2 === 0 ? [1, 3] : [0, 2];
											} else {
												if (this.dirValue % 2 === 0) {
													arr.push(h.x > this.myPath[1] ? 3 : 1);
												} else {
													arr.push(h.y > this.myPath[0] ? 0 : 2);
												}
											}

											if (!arr.includes(this.dirValue)) {
												this.dirValue = arr[Math.floor(Math.random() * arr.length)];
											}
											this.hittingTime = 0;
										} else if (isNear(this.weak, this.attackTarget, this.distance)) {
											SelDirection(this.weak, this.attackTarget, 0);
										} else {
											if (this.time % 10 == 0) {
												SelDirection(this.weak, this.attackTarget, this.moveRandom);
											}
										}
										
										if ((tankEntity.length - destruction) - 1 > 2) {
											let match = TankBase.intersectStrict(this.around);
											if (match.length > 0){
												if(match[0].num != this.num && deadFlgs[match[0].num] == false){
													SelDirection(this.weak, match[0], 0);
												}
											}
										}
										if (Bom.collection.length > 0) {
											for (var i = 0, l = Bom.collection.length; i < l; i++) {
												let c = Bom.collection[i];
												if (isNear(this.weak, c, 150)) {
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
							h = { x: 0, y: 0 };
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
		const fireChance = 0.6 * ((this.bulMax - count) / this.bulMax);
		if (Math.random() < fireChance){
			this.shotStopFlg = true;
			new BulletCol(this.shotSpeed, this.ref, this.cannon, this.category, this.num)._Shot();
			this.time += Math.floor(Math.random() * 5);
		}
	},
	_Defense: defendByInterception,
	_Reload: function(){
		if (this.bulReloadFlg == false) {
			if (BulletCountByTank(this.num) == this.bulMax) this.bulReloadFlg = true;
		} else {
			if (this.bulReloadTime < this.reload) {
				this.bulReloadTime++;
				if (this.shotNGflg == false) this.shotNGflg = true;
			} else {
				this.shotNGflg = false;
				this.bulReloadFlg = false;
				this.bulReloadTime = 0;
			}
		}
	}
})
