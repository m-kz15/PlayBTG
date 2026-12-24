//	生存特化型
var Entity_Type3 = Class.create(TankBase, {
	initialize: function (x, y, category, num, scene) {
		TankBase.call(this, x, y, category, num, scene);

		this.around = new InterceptAround(this);
		this.front = new InterceptFront(this.cannon);

		this.around.scale.apply(this.around, Categorys.AroundScale[this.category]);

		this.target = tankEntity[0];

		this.attackTarget = this.target;
		this.escapeTarget = null;

		this.cursor = new Target(this, scene);

		let rootFlg = false;

		let h = { x: 0, y: 0 };

		this.aim = new AimLite(this.cannon, this.cursor, this.category, this.num, 0, this.cannonRotSpeed);

		const getGridCoord = (entity) => [
			(entity.y + entity.height / 2) / PixelSize | 0,
			(entity.x + entity.width / 2) / PixelSize | 0
		];

		const NG_root_set = (grid, myPath) => {
			const res = [];
			if (grid[myPath[0] - 1][myPath[1]] === 1) res.push(0);
			if (grid[myPath[0]][myPath[1] + 1] === 1) res.push(1);
			if (grid[myPath[0] + 1][myPath[1]] === 1) res.push(2);
			if (grid[myPath[0]][myPath[1] - 1] === 1) res.push(3);
			return res;
		}

		const SelDirection = (target1, target2, or, grid, myPath) => {
			let arr;
			const t1x = target1.x + target1.width / 2;
			const t1y = target1.y + target1.height / 2;
			const t2x = target2.x + target2.width / 2;
			const t2y = target2.y + target2.height / 2;

			if (or === 0) {
				if (t1x > t2x) {
					arr = t1y > t2y ? [1, 2] : [0, 1];
				} else {
					arr = t1y > t2y ? [2, 3] : [0, 3];
				}
			} else {
				if (t1x > t2x) {
					arr = t1y > t2y ? [0, 3] : [2, 3];
				} else {
					arr = t1y > t2y ? [0, 1] : [1, 2];
				}
			}

			const ng = NG_root_set(grid, myPath);
			arr = arr.filter(i => ng.indexOf(i) === -1);
			if (arr.length > 0 && arr.indexOf(this.dirValue) === -1) {
				this.dirValue = arr[(Math.random() * arr.length) | 0];
			}
		}

		const getDistanceSq = (a, b) => {
			const dx = a.x - b.x;
			const dy = a.y - b.y;
			return dx * dx + dy * dy;
		}

		const updateDirection = (entity, target, mode, grid, myPath) => {
			SelDirection(entity, target, mode, grid, myPath);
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
			h = Get_Center(elem);
			this.hittingTime++;
			rootFlg = true;
		}

		const dirToRot = [0, 90, 180, 270];

		this.onenterframe = function () {
			try{
				if (deadFlgs[this.num] || gameStatus !== 0) return;

				if (this.life <= 0) {
					destruction++;
					this.aim.remove();
					this._Dead();
					return;
				}

				if (!WorldFlg) return;

				this._Damage();

				if (this.time % 2 === 0) {
					if (!this.escapeFlg) rootFlg = false;
					if (this.attackTarget !== this.target) rootFlg = true;

					this.shotNGflg = false;
					this.fireFlg = false;

					if (this.moveSpeed > 0 && !rootFlg && this.time % (60 + this.num) === 0) {
						//this.grid = JSON.parse(JSON.stringify(scene.grid));
						RefreshGrid(this.grid, scene.grid);
						this.map = Object.assign({}, scene.backgroundMap);

						this.myPath = getGridCoord(this);
						this.targetPath = getGridCoord(this.target);

						const colData = this.map.collisionData;
						for (let i = 0, gl = this.grid.length; i < gl; i++) {
							const gi = this.grid[i];
							const ci = colData[i];
							for (let j = 0, gl2 = gi.length; j < gl2; j++) {
								if (i === this.myPath[0] && j === this.myPath[1]) {
									gi[j] = 3;
								} else if (i === this.targetPath[0] && j === this.targetPath[1]) {
									gi[j] = 2;
								} else {
									gi[j] = ci[j] === 0 ? 0 : 1;
								}
							}
						}

						this.root = findShortestPath(this.myPath, this.grid, scene);

						if (this.root && this.root.length > 0) {
							switch (this.root[0]) {
								case 'East': this.dirValue = 1; break;
								case 'West': this.dirValue = 3; break;
								case 'North': this.dirValue = 0; break;
								case 'South': this.dirValue = 2; break;
							}
						} else {
							rootFlg = true;
						}
					}
				}

				this.time++;

				if (this.shotStopFlg) {
					if (++this.shotStopTime > 10) {
						this.shotStopFlg = false;
						this.shotStopTime = 0;
					}
				} else {
					this.aim.update(this.aim.from, this.aim.to);
				}

				// 照準ヒット
				if (this.time > 60){
					const hit = this.aim.intersectsAABB(this.cursor);
					if (hit) {
						if (!this.fireFlg) this.fireFlg = true;
						if (!rootFlg) rootFlg = true;
					}
				}
				
				if (this.ref > 0) {
					if (intersectsAnyRefObject(this.front)) this.shotNGflg = true;
				}

				if (this.time % 3 === 0) {
					if (this.attackTarget !== this.target && !this.escapeFlg) this.attackTarget = this.target;
					this.escapeFlg = false;
				}

				this._Defense();
				
				this._Reload();
				
				let matchFront = TankBase.intersectStrict(this.front);
				if (matchFront.length > 0){
					if(matchFront[0].num != this.num && !deadFlgs[matchFront[0].num] && matchFront[0].num != 0) this.fireFlg = false;
				}

				if (!this.shotNGflg && this.time % this.fireLate === 0 && this.fireFlg) {
					this._Attack();
				}

				if (this.moveSpeed > 0 && this.time % 5 === 0) {
					if (this.escapeFlg) {
						this.dirValue = Escape_Rot4(this, this.escapeTarget, this.dirValue);
					} else {
						const distSq = getDistanceSq(this.weak, this.attackTarget);
						const thresholdSq = this.distance * this.distance;

						if (this.hittingTime >= 35) {
							this.myPath = [
								((this.y + this.height / 2) / PixelSize) | 0,
								((this.x + this.width / 2) / PixelSize) | 0
							];

							switch (this.dirValue) {
								case 0: this.y += this.moveSpeed; break;
								case 1: this.x -= this.moveSpeed; break;
								case 2: this.y -= this.moveSpeed; break;
								case 3: this.x += this.moveSpeed; break;
							}

							h = {
								x: (h.x / PixelSize) | 0,
								y: (h.y / PixelSize) | 0
							};

							let arr = [];
							if (h.x === 0 || h.y === 0) {
								arr = this.dirValue % 2 === 0 ? [1, 3] : [0, 2];
							} else {
								if (this.dirValue % 2 === 0) {
									arr.push(h.x > this.myPath[1] ? 3 : 1);
								} else {
									arr.push(h.y > this.myPath[0] ? 0 : 2);
								}
							}

							if (arr.length && !arr.includes(this.dirValue)) {
								this.dirValue = arr[(Math.random() * arr.length) | 0];
							}
							this.hittingTime = 0;
						} else if (distSq < thresholdSq) {
							updateDirection(this.weak, this.attackTarget, 0, this.grid, this.myPath);
						} else if (rootFlg && this.time % 10 === 0) {
							updateDirection(this.weak, this.target, 1, this.grid, this.myPath);
						}

						const bomCol = Bom.collection;
						if (bomCol.length > 0){
							for (let i = 0, l = bomCol.length; i < l; i++) {
								const c = bomCol[i];
								if (getDistanceSq(this.weak, c) < 150 * 150) {
									updateDirection(this.weak, c, 0, this.grid, this.myPath);
									break;
								}
							}
						}
					}
				}

				if (!this.shotStopFlg) {
					this.rot = dirToRot[this.dirValue];
					this._Move(this.rot);
				}

				h = { x: 0, y: 0 };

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
			
		}
	},

	_Attack: function () {
		if (gameMode == -1 && Math.floor(Math.random() * 3)) return;
		if (deadFlgs[this.num]) return;
		const count = BulletCountByTank(this.num);
		if (count >= this.bulMax) return;
		const fireChance = 0.2 + 0.5 * ((this.bulMax - count) / this.bulMax);
		if (Math.random() < fireChance){
			this.shotStopFlg = true;
			if (this.category === 5) this._ResetAim();
			new BulletCol(this.shotSpeed, this.ref, this.cannon, this.category, this.num)._Shot();
			this.time += (Math.random() * 3) | 0;
		}
	},

	_ResetAim: function () {
		if (this.attackTarget.name !== 'Bullet' && this.attackTarget.name !== 'PhyBullet') return;

		const shooterPos = Get_Center(this);
		const bullet = this.attackTarget;
		const bulletPos = Get_Center(bullet);
		const bulletVec = Rot_to_Vec(bullet.rotation, -90);
		const targetSpeed = this.attackTarget.name === 'Bullet' ? bullet.from.shotSpeed : bullet.shotSpeed;
		const shotSpeed = this.shotSpeed;

		const dx = bulletPos.x - shooterPos.x;
		const dy = bulletPos.y - shooterPos.y;
		const dvx = bulletVec.x * targetSpeed;
		const dvy = bulletVec.y * targetSpeed;

		const a = dvx * dvx + dvy * dvy - shotSpeed * shotSpeed;
		const b = 2 * (dx * dvx + dy * dvy);
		const c = dx * dx + dy * dy;

		if (c < 2000) return;

		if (Math.abs(a) < 0.0001) {
			const aimAngle = Math.atan2(dy, dx);
			this.cannon.rotation = Rad_to_Rot(aimAngle) + 180;
			return;
		}

		const discriminant = b * b - 4 * a * c;
		if (discriminant < 0) return;

		const sqrtDisc = Math.sqrt(discriminant);
		const t1 = (-b - sqrtDisc) / (2 * a);
		const t2 = (-b + sqrtDisc) / (2 * a);

		const time = (t1 > 0 && t1 < t2) || t2 <= 0 ? t1 : t2;
		if (time < 0) return;

		const biasFactor = 0.95;
		const futureX = bulletPos.x + dvx * time * biasFactor;
		const futureY = bulletPos.y + dvy * time * biasFactor;

		const aimAngle = Math.atan2(futureY - shooterPos.y, futureX - shooterPos.x);
		this.cannon.rotation = Rad_to_Rot(aimAngle) + 180;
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

			for (let i = 0, l = BulletBase.collection.length; i < l; i++) {
				const c = BulletBase.collection[i];

				if ((c.num === 0 && !this.defFlg[0]) ||
					(c.num === this.num && !this.defFlg[1]) ||
					(c.num !== 0 && c.num !== this.num && !this.defFlg[2])) continue;

				const dist = getCloserDistance(this.weak, this.attackTarget, c);
				if (dist == null) continue;

				switch (c.num) {
					case 0: {
						if (dist < this.defRange[0]) {
							if (this._match1.has(c)) {
								this.attackTarget = c;
							} else if (this.category == 5) {
								this.attackTarget = this.target;
							}
							if (this.escRange[0] && this.escRange[1] !== 0 && dist < this.escRange[1]) {
								this.escapeTarget = c;
								this.escapeFlg = true;
							}
						}
						break;
					}
					case this.num: {
						if (this.ref === 0) break;
						if (dist < this.defRange[1] && dist > 100) {
							if (this._match2.has(c) && this.escRange[0] && this.escRange[2] !== 0 && dist < this.escRange[2]) {
								this.escapeTarget = c;
								this.escapeFlg = true;
							}
							if (Search(this.cannon, c, 45, this.defRange[1]) && c.time > 30) {
								this.attackTarget = c;
							}
						}
						break;
					}
					default: {
						if (dist < this.defRange[2]) {
							if (this._match2.has(c)) {
								this.attackTarget = c;
							}
							if (this.escRange[0] && this.escRange[3] !== 0 && dist < this.escRange[3]) {
								this.escapeTarget = c;
								this.escapeFlg = true;
							}
						}
						break;
					}
				}
			}
		}
	},
	_Reload: reloadAfterEmpty
});
