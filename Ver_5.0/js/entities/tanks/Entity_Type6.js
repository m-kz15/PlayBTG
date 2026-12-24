//	爆弾設置型
var Entity_Type6 = Class.create(TankBase, {
	initialize: function(x, y, category, num, scene) {
		TankBase.call(this, x, y, category, num, scene);

		var that = this;

		this.around = new InterceptAround(this);
		this.front = new InterceptFront(this.cannon);
		this.target = tankEntity[0];

		this.attackTarget = tankEntity[0];
		this.escapeTarget = null;

		this.cursor = new Target(this, scene);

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

							this.time++;

							if (this.time % 2 == 0) {
								this.shotNGflg = false;
								this.fireFlg = false;
							}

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
									this.fireFlg = true;
								}
								for (let i = 0; i < Bom.collection.length; i++){
									var c = Bom.collection[i];
									if (this.aim.intersectsAABB(c)) {
										this.fireFlg = false;
										break;
									}
								}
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

							let matchFront = TankBase.intersectStrict(this.front);
							if (matchFront.length > 0){
								if(matchFront[0].num != this.num && !deadFlgs[matchFront[0].num] && matchFront[0].num != 0) this.fireFlg = false;
							}

							if (!this.shotNGflg) {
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
												let bomCnt = BomCountByTank(this.num);
												if (this.within(c, 68) == true && !this.bomSetFlg && bomCnt < this.bomMax && bomCnt == 0) {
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
								if (this.time % 5 === 0 && this.moveFlg) {
									if (this.escapeFlg) {
										this.dirValue = Escape_Rot8(this, this.escapeTarget, this.dirValue);
									} else {
										// 爆弾設置条件
										if (this.within(this.target, 160) && !this.bomSetFlg && BomCountByTank(this.num) < this.bomMax) {
											new Bom(this, this.num)._SetBom();
											this.bomReload = 0;
											this.bomSetFlg = true;
											this.bulReloadFlg = true;
										}

										// 攻撃対象との距離チェック
										const dx = this.weak.x - this.attackTarget.x;
										const dy = this.weak.y - this.attackTarget.y;
										const distSq = dx * dx + dy * dy;
										const thresholdSq = this.distance ** 2;

										if (distSq < thresholdSq) {
											SelDirection(this.weak, this.attackTarget, 0);
										} else {
											if (this.hittingTime > 15) {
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
											} else{
												if (this.time % 10 === 0) SelDirection(this.weak, this.attackTarget, 1);
												// 他のタンクとの接近チェック
												if ((tankEntity.length - destruction) - 1 > 2) {
													let match = TankBase.intersectStrict(this.around);
													if (match.length > 0){
														if(match[0].num != this.num && deadFlgs[match[0].num] == false){
															SelDirection(this.weak, match[0], 0);
														}
													}
												}
												// 爆弾との距離チェック
												if (Bom.collection.length > 0) {
													let closest = null;
													let minDistSq = Infinity; // ← ここが重要

													for (const c of Bom.collection) {
														const dx = this.weak.x - c.x;
														const dy = this.weak.y - c.y;
														const dSq = dx * dx + dy * dy;

														if (dSq < minDistSq) {
															minDistSq = dSq;
															closest = c;
														}
													}

													// 200px以内なら回避
													if (closest && minDistSq <= 200 * 200) {
														this.bomReload = 0;
														this.bomSetFlg = true;
														if(this.hittingTime > 8)
															SelDirection(this.weak, closest, 0);
														else
															this.dirValue = escapeFromTarget(this.weak, closest);
													}
												}

												
											}
										}
									}
								}

								// 移動処理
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
						if (this.within(this.target, 256) == true && !this.bomSetFlg && BomCountByTank(this.num) < this.bomMax) new Bom(this, this.num)._SetBom();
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
			this.time += Math.floor(Math.random() * 5);
		}
	},
	_ResetAim: function() {
		if (this.attackTarget.name == "Entity") {
			let random = 35 + (15 * Math.floor(Math.random() * 3));
			//console.log(random)
			let t1 = Get_Center(this);
			let t2 = Get_Center(this.attackTarget);
			let v = Rot_to_Vec(this.attackTarget.rotation, -90);
			let dis = Math.trunc(Vec_Distance(t1, t2) / random);
			let val = dis * this.shotSpeed;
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
	_Defense: defendByInterception,
	_Reload: reloadAfterEmpty
})
