//	自機模倣型
var Entity_Type10 = Class.create(TankBase, {
	initialize: function(x, y, category, num, scene) {
		TankBase.call(this, x, y, category, num, scene);

		const self = this;
		//if(gameMode == 2)this.weak.scale(0.6, 0.6);

		this.around = new InterceptAround(this);
		this.front = new InterceptFront(this.cannon);

		this.target = tankEntity[0];

		//this.around.scale(1.5, 1.5);
		this.around.scale.apply(this.around, Categorys.AroundScale[this.category]);

		this.attackTarget = this.target;
		this.escapeTarget = null;

		this.cursor = new Target(this, scene);

		var rootFlg = false;

		this.aim = new AimLite(this.cannon, this.cursor, this.category, this.num, 0, this.cannonRotSpeed);

		const NG_root_set = () => {
			let dir = [];
			if (self.grid[self.myPath[0] - 1][self.myPath[1]] == 1) dir.push(0);
			if (self.grid[self.myPath[0]][self.myPath[1] + 1] == 1) dir.push(1);
			if (self.grid[self.myPath[0] + 1][self.myPath[1]] == 1) dir.push(2);
			if (self.grid[self.myPath[0]][self.myPath[1] - 1] == 1) dir.push(3);
			if (self.grid[self.myPath[0] - 1][self.myPath[1] + 1] == 1) dir.push(4);
			if (self.grid[self.myPath[0] + 1][self.myPath[1] + 1] == 1) dir.push(5);
			if (self.grid[self.myPath[0] + 1][self.myPath[1] - 1] == 1) dir.push(6);
			if (self.grid[self.myPath[0] - 1][self.myPath[1] - 1] == 1) dir.push(7);
			return dir;
		};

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

			self.myPath = [parseInt(t1y / PixelSize), parseInt(t1x / PixelSize)];
			//self.grid = JSON.parse(JSON.stringify(scene.grid));
			RefreshGrid(self.grid, scene.grid);
			let bk = arr;

			let ng = NG_root_set();
			arr = arr.filter(i => ng.indexOf(i) == -1);

			if (arr.length == 0) {
				arr = bk;
			}

			if (arr.indexOf(self.dirValue) == -1) self.dirValue = arr[Math.floor(Math.random() * arr.length)];
		}

		// ===============================
		// 爆弾回避ロジック 完全版
		// ===============================

		const RANGE = 4; // 自分を中心に4マス → 9×9

		// --- ローカルグリッド取得 ---
		function getLocalGrid(sceneGrid, cx, cy) {
			const local = [];
			const H = sceneGrid.length;      // 15
			const W = sceneGrid[0].length;   // 20

			for (let dy = -RANGE; dy <= RANGE; dy++) {
				const row = [];
				for (let dx = -RANGE; dx <= RANGE; dx++) {
					const y = cy + dy;
					const x = cx + dx;

					if (y < 0 || y >= H || x < 0 || x >= W) {
						row.push(1); // 範囲外は壁扱い
					} else {
						row.push(sceneGrid[y][x]);
					}
				}
				local.push(row);
			}
			return local;
		}


		// --- 爆風範囲外の安全セル ---
		function getSafeCells(localGrid, targetLocalPos, safeRange = 3) {
			const safe = [];
			const size = localGrid.length;

			for (let y = 0; y < size; y++) {
				for (let x = 0; x < size; x++) {
					if (localGrid[y][x] === 1) continue;

					const dx = x - targetLocalPos.x;
					const dy = y - targetLocalPos.y;

					if (Math.abs(dx) > safeRange || Math.abs(dy) > safeRange) {
						safe.push({ x, y });
					}
				}
			}
			return safe;
		}


		// --- 危険度コスト（1マス隙間を避ける） ---
		function dangerCost(grid, x, y) {
			let cost = 1;

			const dirs = [
				{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}
			];

			let wallCount = 0;

			for (const d of dirs) {
				const nx = x + d.x;
				const ny = y + d.y;

				// ★ 範囲外は壁扱い
				if (ny < 0 || ny >= grid.length || nx < 0 || nx >= grid[0].length) {
					wallCount++;
					continue;
				}

				if (grid[ny][nx] === 1) {
					wallCount++;
				}
			}

			if (wallCount >= 2) {
				cost += 5;
			} else if (wallCount === 1) {
				cost += 2;
			}

			return cost;
		}


		// --- A*（危険度コスト付き） ---
		function astar(grid, start, goal) {
			const H = grid.length;
			const W = grid[0].length;

			const open = [];
			const closed = new Set();

			open.push({
				x: start.x,
				y: start.y,
				g: 0,
				h: Math.abs(goal.x - start.x) + Math.abs(goal.y - start.y),
				parent: null
			});

			while (open.length > 0) {
				open.sort((a,b)=> (a.g+a.h)-(b.g+b.h));
				const cur = open.shift();
				const key = `${cur.x},${cur.y}`;
				if (closed.has(key)) continue;
				closed.add(key);

				if (cur.x === goal.x && cur.y === goal.y) {
					const path = [];
					let p = cur;
					while (p) {
						path.push({x:p.x, y:p.y});
						p = p.parent;
					}
					return path.reverse();
				}

				const dirs = [
					{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1},
					{x:1,y:1},{x:1,y:-1},{x:-1,y:1},{x:-1,y:-1}
				];

				for (const d of dirs) {
					const nx = cur.x + d.x;
					const ny = cur.y + d.y;

					// ★ 範囲外は無視
					if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;

					if (grid[ny][nx] === 1) continue;

					const nkey = `${nx},${ny}`;
					if (closed.has(nkey)) continue;

					const moveCost = dangerCost(grid, nx, ny);

					open.push({
						x: nx,
						y: ny,
						g: cur.g + moveCost,
						h: Math.abs(goal.x - nx) + Math.abs(goal.y - ny),
						parent: cur
					});
				}
			}
			return null;
		}


		// --- 最遠セル（フォールバック用） ---
		function findFarthestCell(localGrid, targetLocalPos) {
			let best = null;
			let bestDist = -1;

			for (let y = 0; y < localGrid.length; y++) {
				for (let x = 0; x < localGrid[0].length; x++) {
					if (localGrid[y][x] === 1) continue;

					const dx = x - targetLocalPos.x;
					const dy = y - targetLocalPos.y;
					const dist = dx*dx + dy*dy;

					if (dist > bestDist) {
						bestDist = dist;
						best = { x, y };
					}
				}
			}
			return best;
		}

		// --- 方向変換 ---
		function dirFromDelta(dx, dy) {
			if (dx === 0 && dy === -1) return 0;
			if (dx === 1 && dy === 0) return 1;
			if (dx === 0 && dy === 1) return 2;
			if (dx === -1 && dy === 0) return 3;
			if (dx === 1 && dy === -1) return 4;
			if (dx === 1 && dy === 1) return 5;
			if (dx === -1 && dy === 1) return 6;
			if (dx === -1 && dy === -1) return 7;
			return null;
		}

		// --- escapeFromTarget（完全版） ---
		function escapeFromTarget(self, target) {
			const selfCenter = Get_Center(self);
			const targetCenter = Get_Center(target);

			const cx = Math.floor(selfCenter.x / 64);
			const cy = Math.floor(selfCenter.y / 64);

			const tx = Math.floor(targetCenter.x / 64);
			const ty = Math.floor(targetCenter.y / 64);

			const localGrid = getLocalGrid(scene.grid, cx, cy);

			const start = { x: RANGE, y: RANGE };
			const targetLocal = { 
				x: RANGE + (tx - cx), 
				y: RANGE + (ty - cy) 
			};

			// ① 安全セルを列挙
			const safeCells = getSafeCells(localGrid, targetLocal, 4);

			let bestPath = null;

			// ② 安全セルの中から最短で行ける場所を探す
			for (const cell of safeCells) {
				const path = astar(localGrid, start, cell);
				if (!path) continue;

				if (!bestPath || path.length < bestPath.length) {
					bestPath = path;
				}
			}

			// ③ 安全セルへ行けるならその方向へ
			if (bestPath && bestPath.length >= 2) {
				const next = bestPath[1];
				return dirFromDelta(next.x - start.x, next.y - start.y);
			}

			// ④ 安全セルが無い → 最遠セルへフォールバック
			const goal = findFarthestCell(localGrid, targetLocal);
			if (!goal) return null;

			const path = astar(localGrid, start, goal);
			if (!path || path.length < 2) return null;

			const next = path[1];
			return dirFromDelta(next.x - start.x, next.y - start.y);
		}

		this.onenterframe = function() {
			try{
				if (!deadFlgs[this.num] && gameStatus == 0) {
					if (this.life > 0) {
						if (WorldFlg) {
							
							this._Damage();

							if (this.time % 3 == 0) {
								if (!this.escapeFlg) rootFlg = false;
								if (this.attackTarget != this.target) rootFlg = true;

								this.shotNGflg = false;
								this.fireFlg = false;

								if (this.moveSpeed > 0 && !rootFlg) {
									
									if (this.time % (60 + this.num * 7) == 0 && !this.bomSetFlg) {
										//this.grid = JSON.parse(JSON.stringify(scene.grid));
										RefreshGrid(this.grid, scene.grid);
										this.map = Object.assign({}, scene.backgroundMap);

										//  自身の位置とターゲットの位置をざっくり算出
										this.myPath = [parseInt((this.y + this.height / 2) / PixelSize), parseInt((this.x + this.width / 2) / PixelSize)]
										this.targetPath = [parseInt((this.target.y + this.target.height / 2) / PixelSize), parseInt((this.target.x + this.target.width / 2) / PixelSize)]
										//  マップの障害物情報に自身とターゲットの位置設定
										for (var i = 0; i < this.grid.length; i++) {
											for (var j = 0; j < this.grid[i].length; j++) {
												if (i == this.myPath[0] && j == this.myPath[1]) {
													this.grid[i][j] = 3;
												} else if (i == this.targetPath[0] && j == this.targetPath[1]) {
													this.grid[i][j] = 2;
												} else {
													//  StartやGoalの位置が更新されている場合の処理
													if (this.map.collisionData[i][j] == 0 || this.map.collisionData[i][j] == 5) {
														this.grid[i][j] = 0;
													} else {
														this.grid[i][j] = 1;
													}
												}
											}
										}

										this.root = findShortestPath([this.myPath[0], this.myPath[1]], this.grid, scene);
										//this.root = getPathToGoalOrVisibleTile([this.myPath[0], this.myPath[1]], [this.targetPath[0], this.targetPath[1]], grid, this.map, scene);
										if (this.root[0] == "East") {
											this.dirValue = 1;
											if (this.root[1] == "North" && this.grid[this.myPath[0] - 1][this.myPath[1] + 1] != 1) {
												this.dirValue = 4;
											} else if (this.root[1] == "South" && this.grid[this.myPath[0] + 1][this.myPath[1] + 1] != 1) {
												this.dirValue = 5;
											}
										} else if (this.root[0] == "West") {
											this.dirValue = 3;
											if (this.root[1] == "North" && this.grid[this.myPath[0] - 1][this.myPath[1] - 1] != 1) {
												this.dirValue = 7;
											} else if (this.root[1] == "South" && this.grid[this.myPath[0] + 1][this.myPath[1] - 1] != 1) {
												this.dirValue = 6;
											}
										} else if (this.root[0] == "North") {
											this.dirValue = 0;
											if (this.root[1] == "East" && this.grid[this.myPath[0] - 1][this.myPath[1] + 1] != 1) {
												this.dirValue = 4;
											} else if (this.root[1] == "West" && this.grid[this.myPath[0] - 1][this.myPath[1] - 1] != 1) {
												this.dirValue = 7;
											}
										} else if (this.root[0] == "South") {
											this.dirValue = 2;
											if (this.root[1] == "East" && this.grid[this.myPath[0] + 1][this.myPath[1] + 1] != 1) {
												this.dirValue = 5;
											} else if (this.root[1] == "West" && this.grid[this.myPath[0] + 1][this.myPath[1] - 1] != 1) {
												this.dirValue = 6;
											}
										}
									}
									if (this.root == false) rootFlg = true;
								}
							}

							this.time++;

							

							//  爆弾が設置された場合の処理
							if (this.bomSetFlg) {
								this.bomReload++;
								if (this.bomReload > 60) { //  1秒後再設置可能にする
									this.bomSetFlg = false;
								}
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
									if (!this.fireFlg)this.fireFlg = true; //  発射可能状態にする
									if (!rootFlg) rootFlg = true;
								}
							}

							if (this.time % 3 == 0) {
								if (this.attackTarget != this.target && !this.escapeFlg) this.attackTarget = this.target;
								this.escapeFlg = false;
							}

							this._Defense();
							
							this._Reload();

							if (this.ref > 0) {
								if (intersectsAnyRefObject(this.front)) this.shotNGflg = true;
							}
							
							if (!this.shotNGflg && !this.bomSetFlg) {
								if (this.time % this.fireLate == 0 && this.fireFlg) {
									this._Attack();
								}
							}

							if (this.time % (60 + this.num * 7) == 0) {
								let hasCloseTarget = false;
								if (Bom.collection.length > 0) {
									for (const c of Bom.collection) {
										const dx = this.weak.x - c.x;
										const dy = this.weak.y - c.y;
										const dSq = dx * dx + dy * dy;
										if (dSq < 200 * 200) {
											hasCloseTarget = true;
											break; // 1件でも該当したら即終了
										}
									}
								}
								if (!hasCloseTarget){
									if (Block.collection.length > 0) {
										if (Math.floor(Math.random() * 2)) {
											for (var i = 0, l = Block.collection.length; i < l; i++) {
												let c = Block.collection[i];
												if (this.within(c, 76) == true && !this.bomSetFlg && BomCountByTank(this.num) < this.bomMax) {
													new Bom(this, this.num)._SetBom();
													this.bomReload = 0;
													this.bomSetFlg = true;
													this.bulReloadFlg = true;
													break;
												}
											}
										}
									}
								}
							}

							if (this.moveSpeed > 0) {
								if (this.time % 3 == 0) {
									if (this.escapeFlg) {
										this.dirValue = Escape_Rot8(this, this.escapeTarget, this.dirValue);
									} else {
										if (this.hittingTime >= 30) {
											if (!this.bomSetFlg) {
												let arr = [];
												switch (this.dirValue) {
													case 0:
														arr = [5, 6];
														if (this.root[0] == "North") {
															arr = [4, 7];
														}
														break;
													case 1:
														arr = [7, 6];
														if (this.root[0] == "East") {
															arr = [4, 5];
														}
														break;
													case 2:
														arr = [4, 7];
														if (this.root[0] == "South") {
															arr = [5, 6];
														}
														break;
													case 3:
														arr = [4, 5];
														if (this.root[0] == "West") {
															arr = [6, 7];
														}
														break;
													case 4:
														arr = [2, 3, 5, 7];
														break;
													case 5:
														arr = [0, 3, 4, 6];
														break;
													case 6:
														arr = [0, 1, 5, 7];
														break;
													case 7:
														arr = [1, 2, 4, 6];
												}

												this.myPath = [parseInt((this.y + this.height / 2) / PixelSize), parseInt((this.x + this.width / 2) / PixelSize)];
												//this.grid = JSON.parse(JSON.stringify(scene.grid));
												RefreshGrid(this.grid, scene.grid);
												let bk = arr;

												let ng = NG_root_set();
												arr = arr.filter(i => ng.indexOf(i) == -1);

												if (arr.length == 0) {
													arr = bk;
												}

												if (arr.indexOf(this.dirValue) == -1) this.dirValue = arr[Math.floor(Math.random() * arr.length)];
											}


											this.hittingTime = 0;
										}else{
											if (Math.sqrt(Math.pow(this.weak.x - this.attackTarget.x, 2) + Math.pow(this.weak.y - this.attackTarget.y, 2)) < this.distance) {
												SelDirection(this, this.attackTarget, 0);
											} else {
												if (rootFlg) {
													if (this.time % 9 == 0) {
														SelDirection(this, this.target, 1);
													}
												} else {

												}
											}
											// 爆弾との距離チェック
											if (Bom.collection.length > 0) {
												let closest = null;
												let minDistSq = 200 * 200;
												for (const c of Bom.collection) {
													const dx = this.weak.x - c.x;
													const dy = this.weak.y - c.y;
													const dSq = dx * dx + dy * dy;
													if (dSq < minDistSq) {
														minDistSq = dSq;
														closest = c;
													}
												}
												if (closest){
													this.bomReload = 0;
													this.bomSetFlg = true;
													if (this.hittingTime >= 20)
														SelDirection(this, closest, 0);
													else
														this.dirValue = escapeFromTarget(this.weak, closest);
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
									rootFlg = true;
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
		if (gameMode == -1 && Math.floor(Math.random() * 3)) return;
		if (deadFlgs[this.num]) return;
		const count = BulletCountByTank(this.num);
		if (count >= this.bulMax) return;
		const fireChance = 0.6 * ((this.bulMax - count) / this.bulMax);
		if (Math.random() < fireChance || this.escapeFlg){
			if (count >= this.bulMax-2 && this.attackTarget.name == "Entity") return;
			this.shotStopFlg = true;
			this._ResetAim();
			new BulletCol(this.shotSpeed, this.ref, this.cannon, this.category, this.num)._Shot();
		}
	},
	_ResetAim: function() {
		if (this.attackTarget.name === 'Bullet') {
			const shooterPos = Get_Center(this);
			const bullet = this.attackTarget;
			const bulletPos = Get_Center(bullet);
			const bulletVec = Rot_to_Vec(bullet.rotation, -90);
			const targetSpeed = bullet.from.shotSpeed;
			const shotSpeed = this.shotSpeed;

			const dx = bulletPos.x - shooterPos.x;
			const dy = bulletPos.y - shooterPos.y;
			const dvx = bulletVec.x * targetSpeed;
			const dvy = bulletVec.y * targetSpeed;

			var a = (dvx*dvx + dvy*dvy) - shotSpeed*shotSpeed;
			var b = 2 * (dx*dvx + dy*dvy);
			var c = dx*dx + dy*dy;

			a = Math.round(a * 1000) / 1000;
			b = Math.round(b * 1000) / 1000;
			c = Math.round(c * 1000) / 1000;

			// 近すぎると暴れる
			if (c < 2000) return;

			// a が小さいときは未来予測が不安定
			if (Math.abs(a) < 0.0001) {
				if (gameMode == 2){
					a = a >= 0 ? 0.0001 : -0.0001; 
				}
				else{
					const aimAngle = Math.atan2(dy, dx);
					this.cannon.rotation = Rad_to_Rot(aimAngle) + 180;
					return;
				}
				
				//	完璧すぎたためNG
				//a = a <= 0 ? 0.0001 : -0.0001; 
			}

			const discriminant = b*b - 4*a*c;
			if (discriminant < 0) return;

			const sqrtDisc = Math.sqrt(discriminant);
			const t1 = (-b - sqrtDisc) / (2*a);
			const t2 = (-b + sqrtDisc) / (2*a);

			// 正の時間のみ採用
			const times = [t1, t2].filter(t => t > 0);
			if (times.length === 0) return;

			const time = Math.min(...times);

			const biasFactor = 0.4;
			const futureX = bulletPos.x + dvx * time * biasFactor;
			const futureY = bulletPos.y + dvy * time * biasFactor;

			const aimAngle = Math.atan2(futureY - shooterPos.y, futureX - shooterPos.x);
			this.cannon.rotation = Rad_to_Rot(aimAngle) + 180;
		}
		else if (this.attackTarget.name === 'PhyBullet') {
			const shooterPos = Get_Center(this);
			const bullet = this.attackTarget;
			const bulletPos = Get_Center(bullet);
			const bulletVec = Rot_to_Vec(bullet.rotation, -90);
			const targetSpeed = bullet.shotSpeed;
			const shotSpeed = this.shotSpeed;

			const dx = bulletPos.x - shooterPos.x;
			const dy = bulletPos.y - shooterPos.y;
			const dvx = bulletVec.x * targetSpeed;
			const dvy = bulletVec.y * targetSpeed;

			var a = (dvx*dvx + dvy*dvy) - shotSpeed*shotSpeed;
			var b = 2 * (dx*dvx + dy*dvy);
			var c = dx*dx + dy*dy;

			a = Math.round(a * 1000) / 1000;
			b = Math.round(b * 1000) / 1000;
			c = Math.round(c * 1000) / 1000;

			// 近すぎると暴れる
			if (c < 2000) return;

			// a が小さいときは未来予測が不安定
			if (Math.abs(a) < 0.0001) {
				if (gameMode == 2){
					a = a >= 0 ? 0.0001 : -0.0001; 
				}
				else{
					const aimAngle = Math.atan2(dy, dx);
					this.cannon.rotation = Rad_to_Rot(aimAngle) + 180;
					return;
				}
				
				//	完璧すぎたためNG
				//a = a <= 0 ? 0.0001 : -0.0001; 
			}

			const discriminant = b*b - 4*a*c;
			if (discriminant < 0) return;

			const sqrtDisc = Math.sqrt(discriminant);
			const t1 = (-b - sqrtDisc) / (2*a);
			const t2 = (-b + sqrtDisc) / (2*a);

			// 正の時間のみ採用
			const times = [t1, t2].filter(t => t > 0);
			if (times.length === 0) return;

			const time = Math.min(...times);

			const biasFactor = 0.4;
			const futureX = bulletPos.x + dvx * time * biasFactor;
			const futureY = bulletPos.y + dvy * time * biasFactor;

			const aimAngle = Math.atan2(futureY - shooterPos.y, futureX - shooterPos.x);
			this.cannon.rotation = Rad_to_Rot(aimAngle) + 180;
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
				let c = BulletBase.collection[i];
				if (c.num == this.target.num && !this.defFlg[0]) continue;
				if (c.num == this.num && !this.defFlg[1]) continue;
				if (!(c.num == this.target.num || c.num == this.num) && !this.defFlg[2]) continue;

				const dist = getCloserDistance(this.weak, this.attackTarget, c);
				if (dist == null) continue;

				switch (c.num) {
					case this.target.num:
						if (dist != null && dist < this.defRange[0]) {
							if (this._match1.has(c)){
								this.attackTarget = c; //  迎撃のためにターゲット変更
							}else{
								this.attackTarget = this.target;
							}
							if (this.escRange[0] == true && this.escRange[1] != 0) {
								if (dist < this.escRange[1]) {
									if (Search(c, this, 120, this.escRange[1])) {
										this.escapeTarget = c;
										this.escapeFlg = true;
									}
								}
							}
						}
						break;
					case this.num:
						if (this.ref == 0) break;
						if (dist != null && dist < this.defRange[1] && dist > 100) {
							if (this._match2.has(c)){
								if (this.escRange[0] == true && this.escRange[2] != 0) {
									if (dist < this.escRange[2]) {
										if (Search(c, this, 45, this.escRange[2])) {
											this.escapeTarget = c;
											this.escapeFlg = true;
										}
									}
								}
								this.attackTarget = c; //  迎撃のためにターゲット変更
							}
						}
						break;
					default:
						if (dist != null && dist < this.defRange[2]) {
							if (this._match2.has(c)){
								this.attackTarget = c; //  迎撃のためにターゲット変更
							}
							if (this.escRange[0] == true && this.escRange[3] != 0) {
								if (dist < this.escRange[3]) {
									if (Search(c, this, 45, this.escRange[3])) {
										this.escapeTarget = c;
										this.escapeFlg = true;
									}
								}
							}
						}
						break;
				}
			}
		}
	},
	_Reload: reloadAfterEmpty
})
