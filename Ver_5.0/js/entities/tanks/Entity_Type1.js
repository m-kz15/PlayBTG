//	最短追尾型
var Entity_Type1 = Class.create(TankBase, {
	initialize: function (x, y, category, num, scene) {
		TankBase.call(this, x, y, category, num, scene);

		this.around = new InterceptAround(this);
		this.front = new InterceptFront(this.cannon);
		this.target = tankEntity[0];

		this.attackTarget = this.target;
		this.escapeTarget = null;

		this.cursor = new Target(this, scene);

		this.tankStopFlg = false;

		let moveCnt = 0;
		let moveCmp = 64;
		let returnFlg = false;

		let cflg = false;

		// 1秒ごとに更新されるキャッシュ
		this.cachedGrid = null;
		this.cachedCollision = null;
		this.lastGridUpdate = -9999;

		this.aim = new AimLite(this.cannon, this.cursor, this.category, this.num, 0, this.cannonRotSpeed);

		const getGridCoord = (entity) => [
			Math.floor((entity.y + entity.height / 2) / PixelSize),
			Math.floor((entity.x + entity.width / 2) / PixelSize)
		];

		const directionMap = {
			East:  { rot: 90,  dx: 1, dy: 0 },
			West:  { rot: 270, dx: -1, dy: 0 },
			North: { rot: 0,   dx: 0, dy: -1 },
			South: { rot: 180, dx: 0, dy: 1 }
		};

		const obstacleOffsets = {
			0:   [-1, 0],
			90:  [0, 1],
			180: [1, 0],
			270: [0, -1]
		};

		const collisionHandlers = {
			0:   { frame: 0, dx: 0, dy: 1 },
			180: { frame: 1, dx: 0, dy: -1 },
			270: { frame: 2, dx: 1, dy: 0 },
			90:  { frame: 3, dx: -1, dy: 0 }
		};

		const updateRotationAndDistance = (dir, myPath, self) => {
			const d = directionMap[dir];
			if (!d) return;

			this.rot = d.rot;

			const center = Get_Center(self);
			const target = {
				x: PixelSize * (myPath[1] + d.dx) + 32,
				y: PixelSize * (myPath[0] + d.dy) + 14
			};

			moveCmp = Math.round(Vec_Distance(center, target));
		};

		const updatePathAndRotation = (self, grid, scene) => {
			this.myPath = getGridCoord(self);
			this.root = getPathToGoalOrVisibleTile(this.myPath, this.targetPath, grid, this.map, scene);
			if (this.root && this.root.length > 0) {
				updateRotationAndDistance(this.root[0], this.myPath, self);
			}
			moveCnt = 0;
		};

		const markObstacle = (rot, myPath, grid) => {
			const off = obstacleOffsets[rot];
			if (!off) return;

			const y = myPath[0] + off[0];
			const x = myPath[1] + off[1];

			if (y < 0 || y >= Stage_H) return;
			if (x < 0 || x >= Stage_W) return;

			grid[y][x] = 1;
		};

		this.onenterframe = () => {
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

				// grid / map 更新（60Fごと）
				if (this.time % (60 + this.num * 7) === 0) {

					// ★ 1秒ごとにキャッシュ更新
					this._UpdateGridCache(scene);

					// ★ キャッシュを使う（超高速）
					this.grid = this.cachedGrid;

					if (this.moveSpeed > 0 && !this.tankStopFlg) {
						this.myPath = getGridCoord(this);
						this.targetPath = getGridCoord(this.target);

						// Start / Goal の書き込みだけ行う
						const g = this.grid;

						const sy = this.myPath[0];
						const sx = this.myPath[1];
						const ty = this.targetPath[0];
						const tx = this.targetPath[1];

						// 既存構造を壊さず、必要な部分だけ上書き
						g[sy][sx] = 3; // Start
						g[ty][tx] = 2; // Goal

						if (this.time === 0) {
							updatePathAndRotation(this, g, scene);
							//this.root = findShortestPath(this.myPath, g, scene);
							const dir = directionMap[this.root?.[0]];
							if (dir) {
								this.rot = dir.rot;
								const center = Get_Center(this);
								moveCmp = Math.round(Vec_Distance(center, {
									x: PixelSize * (this.myPath[1] + dir.dx) + 32,
									y: PixelSize * (this.myPath[0] + dir.dy) + 14
								}));
							}
						}
					}
				}

				// 2Fごとに射撃系フラグリセット
				if (this.time % 2 === 0) {
					this.fireFlg = false;
					this.shotNGflg = false;
					if (this.tankStopFlg) this.tankStopFlg = false;
				}

				// 戦車同士の衝突
				if ((tankEntity.length - destruction) > 2) {
					const handler = collisionHandlers[this.rotation];
					if (handler){
						const frame = this.tankFrame[handler.frame];
						let match = TankBase.intersectStrict(frame)
							.filter(t => t.num !== this.num && deadFlgs[t.num] === false);
						if (match.length > 0){
							this.tankStopFlg = true;
							this.x += handler.dx * this.moveSpeed;
							this.y += handler.dy * this.moveSpeed;
							moveCnt -= this.moveSpeed;
						}
					}
				}

				// ショット停止フラグの時間管理
				if (this.shotStopFlg) {
					this.shotStopTime++;
					if (this.shotStopTime > 10) {
						this.shotStopFlg = false;
						this.shotStopTime = 0;
					}
				}else{
					this.aim.update(this.aim.from, this.aim.to);
				}

				// 照準ヒット
				if (this.time > 60){
					const hit = this.aim.intersectsAABB(this.cursor);
					if (hit) this.fireFlg = true;
				}

				// 前方反射障害物
				if (this.ref > 0) {
					if (intersectsAnyRefObject(this.front)) this.shotNGflg = true;
				}

				// 攻撃ターゲットの更新（5Fごと）
				if (this.time % 5 === 0) {
					if (this.attackTarget != tankEntity[0] && this.escapeFlg == false) {
						this.attackTarget = tankEntity[0];
					}
					this.escapeFlg = false;
				}

				// 弾迎撃ロジック
				this._Defense();

				// リロード処理
				this._Reload();

				// 射撃
				if (!this.shotNGflg && this.fireFlg && this.time % this.fireLate === 0) {
					this._Attack();
				}

				// 移動処理
				if (this.moveSpeed > 0) {
					if (returnFlg) {
						cflg = this._Move(this.rot);
						if (cflg) moveCnt += this.moveSpeed;

						if (moveCnt >= moveCmp) {
							if (moveCnt > moveCmp) {
								const rad = Rot_to_Rad(this.rot - 270);
								this.moveBy(Math.cos(rad) * (moveCnt - moveCmp), Math.sin(rad) * (moveCnt - moveCmp));
							}
							returnFlg = false;
							updatePathAndRotation(this, this.grid, scene);
							markObstacle(this.rot, this.myPath, this.grid);
						}
					} else if (!this.shotStopFlg && !this.tankStopFlg) {
						if (this.root && !this.around.intersect(this.target)) {
							cflg = this._Move(this.rot);
							if (cflg) moveCnt += this.moveSpeed;
						}
						if (moveCnt >= moveCmp) {
							if (moveCnt > moveCmp) {
								const rad = Rot_to_Rad(this.rotation - 270);
								this.moveBy(Math.cos(rad) * (moveCnt - moveCmp), Math.sin(rad) * (moveCnt - moveCmp));
							}
							updatePathAndRotation(this, this.grid, scene);
						}
					}

					if (!this.root && this.time % 30 === 0) {
						updatePathAndRotation(this, this.grid, scene);
					}

					let obsHit = false;
					Obstracle.intersect(this).forEach(elem => {
						switch (elem.name) {
							case 0:    this.moveTo(this.x, elem.y - 60); break;
							case 2: this.moveTo(this.x, elem.y + elem.height); break;
							case 3:   this.moveTo(elem.x - 60, this.y); break;
							case 1:  this.moveTo(elem.x + elem.width, this.y); break;
						}
						obsHit = true;
					});

					if (cflg && obsHit) {
						updatePathAndRotation(this, this.grid, scene);
						markObstacle(this.rot, this.myPath, this.grid);
					}
				}

				this.time++;
			}catch(e){
				console.error("Tank #" + this.num + " ERROR:", e);
			}
			
		};
	},
	_Attack: function () {
		if (gameMode == -1 && Math.floor(Math.random() * 3)) return;
		if (deadFlgs[this.num]) return;
		const count = BulletCountByTank(this.num);
		if (count >= this.bulMax) return;
		const fireChance = 0.6 * ((this.bulMax - count) / this.bulMax);
		if (Math.random() < fireChance){
			this.shotStopFlg = true;
			new BulletCol(this.shotSpeed, this.ref, this.cannon, this.category, this.num)._Shot();
			this.time += Math.floor(Math.random() * 3);
		}
	},
	_Defense: function () {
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

				/*const dist = (function Instrumentation(weak, target1, target2) {
					const dist1 = Get_Distance(weak, target1);
					const dist2 = Get_Distance(weak, target2);
					return dist1 >= dist2 ? dist2 : null;
				})(this.weak, this.attackTarget, c);*/
				const dist = getCloserDistance(this.weak, this.attackTarget, c);

				if (dist == null) continue;

				switch (c.num) {
					case 0:
						if (dist < this.defRange[0]) {
							if (this._match1.has(c)) {
								this.attackTarget = c;
								this.escapeFlg = true;
							}
						}
						break;

					case this.num:
						if (this.ref == 0) break;
						if (dist < this.defRange[1] && dist > 100) {
							if (this._match2.has(c)) {
								this.attackTarget = c;
								this.escapeFlg = true;
							}
						}
						break;

					default:
						if (dist < this.defRange[2]) {
							if (this._match2.has(c)) {
								this.attackTarget = c;
								this.escapeFlg = true;
							}
						}
						break;
				}
			}
		}
	},
	_Reload: reloadAfterEmpty,
	_UpdateGridCache(scene) {
		// 60Fごと（1秒ごと）に更新
		if (this.time - this.lastGridUpdate >= 60) {

			const srcGrid = scene.grid;
			const srcCol = scene.backgroundMap.collisionData;

			// キャッシュ用の数値グリッドを作成
			const g = [];
			for (let i = 0; i < Stage_H; i++) {
				const row = new Array(Stage_W);
				const colRow = srcCol[i];
				for (let j = 0; j < Stage_W; j++) {
					row[j] = colRow[j] === 0 ? 0 : 1; // 0=Empty, 1=Obstacle
				}
				g[i] = row;
			}

			this.cachedGrid = g;
			this.cachedCollision = srcCol;
			this.lastGridUpdate = this.time;
		}
	}

});
