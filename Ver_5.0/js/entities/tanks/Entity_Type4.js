//	弾幕型
var Entity_Type4 = Class.create(TankBase, {
	initialize: function(x, y, category, num, scene) {
		TankBase.call(this, x, y, category, num, scene);
		this.target = tankEntity[0];

		this.attackTarget = this.target;

		this.cursor = new Target(this, scene);

		this.aim = new AimLite(this.cannon, this.cursor, this.category, this.num, 0, this.cannonRotSpeed);

		this.onenterframe = function() {
			try{
				if (!deadFlgs[this.num] && gameStatus == 0) {
					if (this.life > 0) {
						if (WorldFlg) {
							
							this._Damage();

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
							}
							this.aim.update(this.aim.from, this.aim.to);

							this.time++;

							// 照準ヒット
							if (this.time > 60){
								const hit = this.aim.intersectsAABB(this.cursor);
								if (hit) {
									this.fireFlg = true;
								}
							}
							
							this._Reload();
							
							if (!this.shotNGflg) {
								if (this.time % this.fireLate == 0 && ((this.fireFlg && BulletCountByTank(this.num) <= 0) || this.fullFireFlg)) {
									this._Attack();
								}
							}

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
		const fireChance = 0.5 * ((this.bulMax - count) / this.bulMax);
		if (Math.random() < fireChance || this.fullFireFlg){
			this.fullFireFlg = true;
			this.shotStopFlg = true;
			this.cannon.rotation += (Math.floor(Math.random() * 3) - 1) * ((count + 1)*2);
			//new BulletCol(this.shotSpeed, this.ref, this.cannon, this.category, this.num)._Shot();
			new PhysBulletCol(this.shotSpeed, this.ref, this.cannon, this.category, this.num, this.cursor)._Shot();
			this.firecnt++;
		}
	},
	_Reload: function(){
		let bulletCnt = BulletCountByTank(this.num);
		if (this.bulReloadFlg == false) {
			if (bulletCnt == this.bulMax || this.firecnt == this.bulMax) {
				this.bulReloadFlg = true;
				this.fullFireFlg = false;
				this.firecnt = 0;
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
