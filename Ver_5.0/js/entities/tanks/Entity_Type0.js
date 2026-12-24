//	自機型
var Entity_Type0 = Class.create(TankBase, {
	initialize: function(x, y, category, num, scene) {
		TankBase.call(this, x, y, category, num, scene);
		let my = this;
		this.cursor = new Cursor(scene);

		if (this.moveSpeed < 2.0) {
			this.moveSpeed = 2.0;
		}

		if (this.bomMax == 0) {
			this.bomMax = 1;
		}

		if (this.category == 1 || this.category == 6){
			this.reload *= 5;
		}else if (this.category != 9){
			this.reload /= 2;
		}

		if (usePowerUpItem) {
			this.bulMax += itemBonus.bulMax;
			this.shotSpeed += itemBonus.shotSpeed;
			this.moveSpeed += itemBonus.moveSpeed;
		}

		if (useLifeSystem && playerLife != 0) {
			if ((playerLife % Categorys.Life[this.category]) <= (Categorys.Life[this.category] - 5)) {
				this.life = playerLife + 5;
				this.lifeBar.Change(this.life);
			} else {
				playerLife = 0;
			}
		}

		this.aim = playerType == 1 || playerType == 6 ?
			new AimLite(this.cannon, this.cursor, this.category, this.num, this.ref, this.cannonRotSpeed * 2) :
			new AimLite(this.cannon, this.cursor, this.category, this.num, 0, this.cannonRotSpeed);

		//this.aim2 = new RefAimLite(this.ref, this.cannon, this.category, this.num);

		this.firstFireFlg = false;

		if (!navigator.userAgent.match(/iPhone|iPad|Android/)) {
			scene.addEventListener('touchstart', function() {
				if (my.category == 9 && (my.fullFireFlg || my.firecnt > 0) || my.shotNGflg) return;
				my._Attack();
			})
		}

		this.onenterframe = function() {
			try{
				if (!deadFlgs[this.num] && gameStatus == 0) {
					if (this.life > 0) {
						if (WorldFlg) {
							this.time++;
							
							if(this._Damage()){
								if (this.category >= 12){
									this._ResetStatus();
								}
							}

							if ((inputManager.checkButton("A") == inputManager.keyStatus.DOWN)) {
								if (this.category == 9 && (this.fullFireFlg || this.firecnt > 0)) return;
								if (this.shotNGflg) return;
								this._Attack();
							}

							if ((inputManager.checkButton("B") == inputManager.keyStatus.DOWN) && !this.bomSetFlg && BomCountByTank(this.num) < this.bomMax) {
								new Bom(this, this.num)._SetBom();
								this.bomReload = 0;
								this.bomSetFlg = true;
							}

							//  爆弾が設置された場合の処理
							if (this.bomSetFlg) {
								this.bomReload++;
								if (this.bomReload > 10) { //  1秒後再設置可能にする
									this.bomSetFlg = false;
								}
							}

							if (this.shotStopFlg) {
								this.shotStopTime++;
								if (this.shotStopTime > 10) {
									this.shotStopFlg = false;
									this.shotStopTime = 0;
								}
							}
							else{
								this.aim.update(this.aim.from, this.aim.to);
								//this.aim2.update(this.aim.from);
							}

							// AimLite を毎フレーム更新 & 描画
							if (this.bulReloadFlg){
								this.aim.debugColor = "rgba(255, 0, 0, 0.4)";
							}
							else{
								this.aim.debugColor = "rgba(170, 255, 255, 0.3)";
							}

							this._Reload();

							if (!this.shotStopFlg) {
								switch (inputManager.checkDirection()) {
									case inputManager.keyDirections.UP:
										this.rot = 0;
										this._Move(this.rot);
										break;
									case inputManager.keyDirections.UP_RIGHT:
										this.rot = 45
										this._Move(this.rot);
										break;
									case inputManager.keyDirections.RIGHT:
										this.rot = 90;
										this._Move(this.rot);
										break;
									case inputManager.keyDirections.DOWN_RIGHT:
										this.rot = 135
										this._Move(this.rot);
										break;
									case inputManager.keyDirections.DOWN:
										this.rot = 180;
										this._Move(this.rot);
										break;
									case inputManager.keyDirections.DOWN_LEFT:
										this.rot = 225
										this._Move(this.rot);
										break;
									case inputManager.keyDirections.LEFT:
										this.rot = 270;
										this._Move(this.rot);
										break;
									case inputManager.keyDirections.UP_LEFT:
										this.rot = 315
										this._Move(this.rot);
										break;
									default:
										break;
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
							})
						}
					} else {
						zanki--;
						this.aim.remove();
						this._Dead();
						if (usePowerUpItem) {
							itemBonus = { bulMax: 0, shotSpeed: 0, moveSpeed: 0 };
						}
					}
				}
			}
			catch(e){
				console.error("Tank #" + this.num + " ERROR:", e);
			}
			
		}
	},
	_Attack: function() {
		if (WorldFlg && gameStatus == 0) { //  処理しても良い状態か
			if (deadFlgs[this.num]) return;
			const count = BulletCountByTank(this.num);
			if (count < this.bulMax){
				this.shotStopFlg = true;
				
				if (this.category == 9) {
					new PhysBulletCol(this.shotSpeed, this.ref, this.cannon, this.category, this.num, this.cursor)._Shot();
					this.fullFireFlg = true;
					this.firecnt++;
				}
				else if (this.category == 13 && count % 2 == 0){
					new PhysBulletCol(this.shotSpeed, this.ref, this.cannon, this.category, this.num, this.cursor)._Shot();
				}
				else{
					new BulletCol(this.shotSpeed, this.ref, this.cannon, this.category, this.num)._Shot();
				}
			}
		}
	},
	_Reload: function(){
		let bulletCnt = BulletCountByTank(this.num);
		if (this.category == 9) {
			if (this.bulReloadFlg == false) {
				if (bulletCnt == this.bulMax || this.firecnt >= this.bulMax) {
					this.bulReloadFlg = true;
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
						this.fullFireFlg = false;
						this.firecnt = 0;
						this.firstFireFlg = false;
					}
				}

			}

			if (this.fullFireFlg && this.firecnt >= 0 && !this.shotNGflg) {
				if (!this.firstFireFlg) {
					this.firstFireFlg = true;
					this.time = 0;
				} else {
					if (this.time % this.fireLate == 0) {
						this._Attack();
					}
				}
			}
		}
		else if (this.category > 0){
			
			if (this.bulReloadFlg == false) {
				if (bulletCnt == this.bulMax) this.bulReloadFlg = true;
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
	},
	_ResetStatus: function() {
		let percent = (this.life / Categorys.Life[this.category]);
		if (this.category == 12){
			if (percent < 0.25 || this.life == 1) {
				if (this.moveSpeed > 1) this.moveSpeed = (Categorys.MoveSpeed[this.category] + itemBonus.moveSpeed) + 0.2;
				//this.fireLate = Categorys.FireLate[this.category] - 10;
				this.shotSpeed = (Categorys.ShotSpeed[this.category] + itemBonus.shotSpeed) + 5;
				this.ref = 0;
				this.reload = Categorys.Reload[this.category] - 30;
			} else if (percent < 0.5 || this.life == 2) {
				if (this.moveSpeed > 1) this.moveSpeed = (Categorys.MoveSpeed[this.category] + itemBonus.moveSpeed) - 0.3;
				//this.fireLate = Categorys.FireLate[this.category] + 5;
				this.shotSpeed = (Categorys.ShotSpeed[this.category] + itemBonus.shotSpeed) - 1;
			} else if (percent < 0.75 || this.life == 3) {
				if (this.moveSpeed > 1) this.moveSpeed = (Categorys.MoveSpeed[this.category] + itemBonus.moveSpeed) + 0.4;
			}
		}
		else{
			if (percent < 0.35 || this.life == 1) {
				if (this.moveSpeed > 1) this.moveSpeed = (Categorys.MoveSpeed[this.category] + itemBonus.moveSpeed) + 0.4;
				//this.fireLate = Categorys.FireLate[this.category] - 8;
				this.shotSpeed = (Categorys.ShotSpeed[this.category] + itemBonus.shotSpeed) + 3;
				this.bodyRotSpeed = Categorys.BodyRotSpeed[this.category] + 7;
				this.ref = 0;
				this.reload = Categorys.Reload[this.category] - 30;
				//this.distance = Categorys.Distances[this.category] + 160;
			} else if (percent < 0.6 || this.life == 2) {
				if (this.moveSpeed > 1) this.moveSpeed = (Categorys.MoveSpeed[this.category] + itemBonus.moveSpeed) - 0.4;
				//this.fireLate = Categorys.FireLate[this.category] + 3;
				this.shotSpeed = (Categorys.ShotSpeed[this.category] + itemBonus.shotSpeed) - 1;
				this.bodyRotSpeed = Categorys.BodyRotSpeed[this.category] + 4;
				//this.distance = Categorys.Distances[this.category] + 64;
			} else if (percent < 0.8 || this.life == 3) {
				if (this.moveSpeed > 1) this.moveSpeed = (Categorys.MoveSpeed[this.category] + itemBonus.moveSpeed) + 0.2;
			}
		}
	}
});
