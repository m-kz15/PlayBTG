class AimLite {
	static list = [];
	constructor(from, to, category, num, ref, speed) {
		this.from = from;
		this.to = to;
		this.category = category;
		this.num = num;
		this.speed = speed;

		// 設定
		this.maxLength = 3600;     // 照準線の最大距離
		this.maxBounce = ref;        // 最大反射回数
		this.lineWidth = 8;        // 線の太さ（自由に変更）
		this.debugColor = null;   // 線の色（自由に変更）

		this.segments = [];        // {x1,y1,x2,y2}

		// リストに登録（描画用）
		AimLite.list.push(this);
	}

	update(from, to) {
		if (gameStatus != 0 || deadFlgs[this.num]){
			this.remove();
			return;
		}
			
		// 砲塔回転処理（元Aimと同じ）
		let angle = normalizeRotation(Vec_to_Rot(Get_Center(from), Get_Center(to)) + 90);
		let rad = Rot_to_Rad(angle);

		let rot = normalizeRotation(Rad_to_Rot(rad));
		let diff = normalizeAngle(from.rotation - rot);

		if (Math.abs(diff) >= this.speed) {
			from.rotation = normalizeRotation(from.rotation + (diff > 0 ? -this.speed : this.speed));
		} else {
			from.rotation = rot;
		}

		// 発射角度
		this.rad = Rot_to_Rad(from.rotation - 90);

		// 砲塔先端の位置
		const pos = Get_Center(from);
		this.startX = pos.x + Math.cos(this.rad) * 50;
		this.startY = pos.y + Math.sin(this.rad) * 50;

		// 照準線を再計算
		this.computeAimLine();
		this.drawDebug();
	}

	computeAimLine() {
		this.segments = [];

		let cx = this.startX;
		let cy = this.startY;

		let dx = Math.cos(this.rad);
		let dy = Math.sin(this.rad);

		let remain = this.maxLength;
		let bounce = this.maxBounce;

		while (bounce >= 0 && remain > 0) {
			const hit = this.raycast(cx, cy, dx, dy, remain);

			this.segments.push({
				x1: cx,
				y1: cy,
				x2: hit.x,
				y2: hit.y
			});

			if (!hit.reflected) break;

			// 反射
			const n = hit.normal;
			const dot = dx * n.x + dy * n.y;
			dx = dx - 2 * dot * n.x;
			dy = dy - 2 * dot * n.y;

			cx = hit.x;
			cy = hit.y;

			remain -= hit.dist;
			bounce--;
		}
	}

	// レイキャスト（壁との衝突）
	raycast(x, y, dx, dy, maxDist) {
		let nearest = null;
		// レイのバウンディングボックス
		const minX = Math.min(x, x + dx * maxDist);
		const maxX = Math.max(x, x + dx * maxDist);
		const minY = Math.min(y, y + dy * maxDist);
		const maxY = Math.max(y, y + dy * maxDist);

		// ★ 戦車で遮る（自分以外 & 生存のみ）
		if (this.num !== 0) {
			for (let i = 1; i < tankEntity.length; i++) {
				const t = tankEntity[i];
				if (t.num === this.num) continue;
				if (deadFlgs[t.num]) continue;
				if (t.x > maxX || t.x + t.width < minX) continue;
				if (t.y > maxY || t.y + t.height < minY) continue;

				// t は {x,y,width,height} を持っている前提
				const hit = this.rayRect(x, y, dx, dy, t);
				if (hit && hit.dist <= maxDist) {
					if (!nearest || hit.dist < nearest.dist) nearest = hit;
				}
			}
		}

		const objs = RefObjects.collection;

		for (let i = 0; i < objs.length; i++) {
			const w = objs[i];

			if (w.x > maxX || w.x + w.width < minX) continue;
			if (w.y > maxY || w.y + w.height < minY) continue;

			const hit = this.rayRect(x, y, dx, dy, w);
			if (hit && hit.dist <= maxDist) {
				if (!nearest || hit.dist < nearest.dist) nearest = hit;
			}
		}

		if (!nearest) {
			return {
				x: x + dx * maxDist,
				y: y + dy * maxDist,
				dist: maxDist,
				reflected: false
			};
		}

		return {
			x: nearest.x,
			y: nearest.y,
			dist: nearest.dist,
			reflected: true,
			normal: nearest.normal
		};
	}

	// レイ vs 矩形（壁）
	rayRect(x, y, dx, dy, rect) {
		// 弾の半径
		const BULLET_R = 2.5;

		const x1 = rect.x;
		const y1 = rect.y;
		const x2 = rect.x + rect.width;
		const y2 = rect.y + rect.height;

		let tMin = Infinity;
		let hitX = 0, hitY = 0;
		let normal = null;

		const EPS = 0.0001;

		// 左
		if (dx !== 0) {
			const t = (x1 - x) / dx;
			const yy = y + dy * t;
			if (t > 0 && yy >= y1 && yy <= y2) {
				if (Math.abs(t - tMin) < EPS) {
					normal = { x: -dx, y: -dy }; // corner
				} else if (t < tMin) {
					tMin = t; hitX = x1; hitY = yy; normal = {x:1,y:0};
				}
			}
		}

		// 右
		if (dx !== 0) {
			const t = (x2 - x) / dx;
			const yy = y + dy * t;
			if (t > 0 && yy >= y1 && yy <= y2) {
				if (Math.abs(t - tMin) < EPS) {
					normal = { x: -dx, y: -dy };
				} else if (t < tMin) {
					tMin = t; hitX = x2; hitY = yy; normal = {x:-1,y:0};
				}
			}
		}

		// 上
		if (dy !== 0) {
			const t = (y1 - y) / dy;
			const xx = x + dx * t;
			if (t > 0 && xx >= x1 && xx <= x2) {
				if (Math.abs(t - tMin) < EPS) {
					normal = { x: -dx, y: -dy };
				} else if (t < tMin) {
					tMin = t; hitX = xx; hitY = y1; normal = {x:0,y:1};
				}
			}
		}

		// 下
		if (dy !== 0) {
			const t = (y2 - y) / dy;
			const xx = x + dx * t;
			if (t > 0 && xx >= x1 && xx <= x2) {
				if (Math.abs(t - tMin) < EPS) {
					normal = { x: -dx, y: -dy };
				} else if (t < tMin) {
					tMin = t; hitX = xx; hitY = y2; normal = {x:0,y:-1};
				}
			}
		}

		if (tMin === Infinity) return null;

		// 法線方向に押し戻す
		const adjX = hitX - normal.x * BULLET_R;
		const adjY = hitY - normal.y * BULLET_R;

		return { x: adjX, y: adjY, dist: tMin - BULLET_R, normal };
	}

	// デバッグ描画（常時可視化）
	drawDebug() {
		if (this.debugColor == null)
			return;
		// 既存の線を削除
		this.domLines?.forEach(l => l.remove());
		this.domLines = [];

		for (const s of this.segments) {
			const line = createLine(s.x1, s.y1, s.x2, s.y2, this.debugColor, this.lineWidth);
			this.domLines.push(line);
		}
	}

	// --- 線分 vs AABB ---
	intersectsAABB(rect) {
		if (this.segments.length === 0) return false;

		const s = this.segments[0];

		// AABB の外側に完全にある場合は即 false
		if (s.x1 < rect.x && s.x2 < rect.x) return false;
		if (s.x1 > rect.x + rect.width && s.x2 > rect.x + rect.width) return false;
		if (s.y1 < rect.y && s.y2 < rect.y) return false;
		if (s.y1 > rect.y + rect.height && s.y2 > rect.y + rect.height) return false;

		return lineIntersectsRect(s.x1, s.y1, s.x2, s.y2, rect);
	}

	remove() {
		this.domLines?.forEach(l => l.remove());
		this.domLines = [];
		const idx = AimLite.list.indexOf(this);
		if (idx >= 0) AimLite.list.splice(idx, 1);
	}
}

function createLine(x1, y1, x2, y2, color = "red", width = 4) {
	const dx = x2 - x1;
	const dy = y2 - y1;
	const length = Math.sqrt(dx*dx + dy*dy);
	const angle = Math.atan2(dy, dx) * 180 / Math.PI;

	const line = document.createElement("div");
	line.style.position = "absolute";

	const dot = width;          // 点の直径
	const spacing = width * 3;  // 点の間隔

	// ★ 点の中心を (x1, y1) に合わせるための補正
	// 引数はステージ座標。DOMはシーン直下なのでオフセットを加える
	line.style.left = (x1 + StageOffsetX - dot / 2) + "px";
	line.style.top  = (y1 + StageOffsetY - dot / 2) + "px";

	line.style.width = length + "px";
	line.style.height = dot + "px";

	// ★ 最初の点（中心が (x1, y1)）
	line.style.background = color;
	line.style.borderRadius = "50%";
	line.style.width = dot + "px";
	line.style.height = dot + "px";

	// ★ 残りの点を box-shadow で複製
	let shadows = [];
	for (let i = spacing; i < length; i += spacing) {
		shadows.push(`${i}px 0 0 0 ${color}`);
	}
	line.style.boxShadow = shadows.join(",");

	// ★ 回転は今のまま
	line.style.transformOrigin = `${dot/2}px ${dot/2}px`;
	line.style.transform = `rotate(${angle}deg)`;

	line.style.zIndex = 9999;
	now_scene._element.appendChild(line);
	return line;
}

class RefAimLite {
	static collection = [];

	constructor(ref, from, category, num) {
		this.ref = ref;
		this.category = category;
		this.num = num;

		this.lineWidth = 8;
		this.color = null;

		this.domLines = [];

		// 反射後の最終ターゲット座標（実弾の着弾点に近づける）
		this.tgt = [0, 0];

		// 砲塔が向くべき角度
		this.agl = from.rotation;

		// 当たり判定用（点扱い）
		this.w = 4;
		this.h = 4;

		//this.debugColor = "rgba(255, 0, 0, 0.4)";

		RefAimLite.collection.push(this);
	}

	update(from) {
		if (gameStatus != 0 || deadFlgs[this.num]) {
			this.remove();
			return;
		}

		this.domLines.forEach(l => l.remove());
		this.domLines = [];

		this.segments = [];

		// --- 砲塔角度から方向ベクトルを計算 ---
		const fc = Get_Center(from);
		const baseRot = from.rotation - 90;
		const rad = Rot_to_Rad(baseRot);

		let dx = Math.cos(rad);
		let dy = Math.sin(rad);

		// ★ RefAim と同じ 36px 先端
		let x = fc.x + dx * 48;
		let y = fc.y + dy * 48;

		this.agl = normalizeRotation(from.rotation);

		let remain = 3600;
		let bounce = this.ref;

		let lastX = x;
		let lastY = y;

		while (bounce >= 0 && remain > 0) {
			const hit = this.raycast(x, y, dx, dy, remain);

			this.segments.push({
				x1: x,
				y1: y,
				x2: hit.x,
				y2: hit.y,
				dist: hit.dist
			});

			if (this.color != null) {
				this.domLines.push(
					createLine(x, y, hit.x, hit.y, this.color, this.lineWidth)
				);
			}

			lastX = hit.x;
			lastY = hit.y;

			if (!hit.reflected) break;

			const n = hit.normal;
			const dot = dx * n.x + dy * n.y;
			dx = dx - 2 * dot * n.x;
			dy = dy - 2 * dot * n.y;

			x = hit.x;
			y = hit.y;

			remain -= hit.dist;
			bounce--;
		}

		// ★ 実弾の最終着弾点として保存
		this.tgt = [lastX, lastY];

		this.x = lastX;
		this.y = lastY;

		//this.drawDebug();
	}

	raycast(x, y, dx, dy, maxDist) {
		let nearest = null;
		// レイのバウンディングボックス
		const minX = Math.min(x, x + dx * maxDist);
		const maxX = Math.max(x, x + dx * maxDist);
		const minY = Math.min(y, y + dy * maxDist);
		const maxY = Math.max(y, y + dy * maxDist);

		// タンク（num == 0 以外）
		for (const t of TankBase.collection) {
			if (t.num === 0) continue;
			if (deadFlgs[t.num]) continue;
			if (t.x > maxX || t.x + t.width < minX) continue;
			if (t.y > maxY || t.y + t.height < minY) continue;

			const hit = this.rayRect(x, y, dx, dy, t);
			if (hit && hit.dist <= maxDist) {
				if (!nearest || hit.dist < nearest.dist) {
					nearest = { ...hit, type: "tank" };
				}
			}
		}
		// 壁
		const objs = RefObjects.collection;

		for (let i = 0; i < objs.length; i++) {
			const w = objs[i];

			if (w.x > maxX || w.x + w.width < minX) continue;
			if (w.y > maxY || w.y + w.height < minY) continue;

			const hit = this.rayRect(x, y, dx, dy, w);
			if (hit && hit.dist <= maxDist) {
				if (!nearest || hit.dist < nearest.dist) nearest = { ...hit, type: "wall" };
			}
		}

		if (!nearest) {
			return {
				x: x + dx * maxDist,
				y: y + dy * maxDist,
				dist: maxDist,
				reflected: false,
				type: "none"
			};
		}

		// タンクに当たったら反射なし
		if (nearest.type === "tank") {
			return {
				x: nearest.x,
				y: nearest.y,
				dist: nearest.dist,
				reflected: false,
				type: "tank"
			};
		}

		// 壁は反射
		return {
			x: nearest.x,
			y: nearest.y,
			dist: nearest.dist,
			reflected: true,
			normal: nearest.normal,
			type: "wall"
		};
	}

	/*rayRect(x, y, dx, dy, rect) {
		const BULLET_R = 2.5;

		const x1 = rect.x;
		const y1 = rect.y;
		const x2 = rect.x + rect.width;
		const y2 = rect.y + rect.height;

		let tMin = Infinity;
		let hitX = 0, hitY = 0;
		let normal = null;

		// --- 中心線で t を計算 ---
		// 左
		if (dx !== 0) {
			const t = (x1 - x) / dx;
			const yy = y + dy * t;
			if (t > 0 && yy >= y1 && yy <= y2 && t < tMin) {
				tMin = t; hitX = x1; hitY = yy; normal = {x:1,y:0};
			}
		}

		// 右
		if (dx !== 0) {
			const t = (x2 - x) / dx;
			const yy = y + dy * t;
			if (t > 0 && yy >= y1 && yy <= y2 && t < tMin) {
				tMin = t; hitX = x2; hitY = yy; normal = {x:-1,y:0};
			}
		}

		// 上
		if (dy !== 0) {
			const t = (y1 - y) / dy;
			const xx = x + dx * t;
			if (t > 0 && xx >= x1 && xx <= x2 && t < tMin) {
				tMin = t; hitX = xx; hitY = y1; normal = {x:0,y:1};
			}
		}

		// 下
		if (dy !== 0) {
			const t = (y2 - y) / dy;
			const xx = x + dx * t;
			if (t > 0 && xx >= x1 && xx <= x2 && t < tMin) {
				tMin = t; hitX = xx; hitY = y2; normal = {x:0,y:-1};
			}
		}

		// --- 角との衝突（円 vs 点） ---
		const corners = [
			{cx: x1, cy: y1},
			{cx: x2, cy: y1},
			{cx: x1, cy: y2},
			{cx: x2, cy: y2},
		];

		for (const c of corners) {
			const vx = c.cx - x;
			const vy = c.cy - y;

			const proj = vx * dx + vy * dy;
			if (proj <= 0) continue;

			const closestX = x + dx * proj;
			const closestY = y + dy * proj;

			const distSq = (closestX - c.cx)**2 + (closestY - c.cy)**2;
			if (distSq > BULLET_R * BULLET_R) continue;

			const t = proj - Math.sqrt(BULLET_R * BULLET_R - distSq);
			if (t > 0 && t < tMin) {
				tMin = t;
				hitX = x + dx * t;
				hitY = y + dy * t;

				const nx = hitX - c.cx;
				const ny = hitY - c.cy;
				const len = Math.hypot(nx, ny);
				normal = {x: nx/len, y: ny/len};
			}
		}

		if (tMin === Infinity) return null;

		// --- 法線方向に半径ぶん押し戻す ---
		hitX -= normal.x * BULLET_R;
		hitY -= normal.y * BULLET_R;

		return { x: hitX, y: hitY, dist: tMin, normal };
	}*/
	rayRect(x, y, dx, dy, rect) {
		const BULLET_R = 2.5;

		const x1 = rect.x;
		const y1 = rect.y;
		const x2 = rect.x + rect.width;
		const y2 = rect.y + rect.height;

		let tMin = Infinity;
		let hitX = 0, hitY = 0;
		let normal = null;

		// 左
		if (dx !== 0) {
			const t = (x1 - x) / dx;
			const yy = y + dy * t;
			if (t > 0 && yy >= y1 && yy <= y2 && t < tMin) {
				tMin = t; hitX = x1; hitY = yy; normal = {x:1,y:0};
			}
		}

		// 右
		if (dx !== 0) {
			const t = (x2 - x) / dx;
			const yy = y + dy * t;
			if (t > 0 && yy >= y1 && yy <= y2 && t < tMin) {
				tMin = t; hitX = x2; hitY = yy; normal = {x:-1,y:0};
			}
		}

		// 上
		if (dy !== 0) {
			const t = (y1 - y) / dy;
			const xx = x + dx * t;
			if (t > 0 && xx >= x1 && xx <= x2 && t < tMin) {
				tMin = t; hitX = xx; hitY = y1; normal = {x:0,y:1};
			}
		}

		// 下
		if (dy !== 0) {
			const t = (y2 - y) / dy;
			const xx = x + dx * t;
			if (t > 0 && xx >= x1 && xx <= x2 && t < tMin) {
				tMin = t; hitX = xx; hitY = y2; normal = {x:0,y:-1};
			}
		}

		if (tMin === Infinity) return null;

		// AimLite と同じ：法線方向に半径ぶん押し戻す
		const adjX = hitX - normal.x * BULLET_R;
		const adjY = hitY - normal.y * BULLET_R;

		return { x: adjX, y: adjY, dist: tMin - BULLET_R, normal };
	}

	drawDebug() {
		if (this.debugColor == null)
			return;
		// 既存の線を削除
		this.domLines?.forEach(l => l.remove());
		this.domLines = [];

		for (const s of this.segments) {
			const line = createLine(s.x1, s.y1, s.x2, s.y2, this.debugColor, this.lineWidth);
			this.domLines.push(line);
		}
	}

	remove() {
		this.domLines.forEach(l => l.remove());
		this.domLines = [];

		const idx = RefAimLite.collection.indexOf(this);
		if (idx >= 0) RefAimLite.collection.splice(idx, 1);
	}
}


function findBestHitAngle(ref, from, category, num, target) {

	const originalRot = from.rotation;
	const aim = new RefAimLite(ref, from, category, num);
	aim.color = null;

	let hitAngles = [];

	// --- Step1: 粗スキャン（10°刻み） ---
	for (let deg = 0; deg < 360; deg += 10) {
		const hit = checkHit(deg, aim, from, target);
		if (hit) hitAngles.push(hit);
	}

	// 粗スキャンで命中角度が無ければ終了
	if (hitAngles.length === 0) {
		aim.remove();
		from.rotation = originalRot;
		return NaN;
	}

	// --- Step2: 中スキャン（5°刻み） ---
	let midAngles = [];
	for (const h of hitAngles) {
		for (let d = h.deg - 10; d <= h.deg + 10; d += 5) {
			const deg = (d + 360) % 360;
			const hit = checkHit(deg, aim, from, target);
			if (hit) midAngles.push(hit);
		}
	}

	if (midAngles.length === 0) midAngles = hitAngles;

	// --- Step3: 細スキャン（砲塔の回転速度刻み） ---
	let fineAngles = [];
	const rotSpeed = Categorys.CannonRotSpeed[category]; // ★ 砲塔の回転速度

	for (const h of midAngles) {
		for (let d = h.deg - 5; d <= h.deg + 5; d += rotSpeed) {
			const deg = (d + 360) % 360;
			const hit = checkHit(deg, aim, from, target);
			if (hit) fineAngles.push(hit);
		}
	}

	if (fineAngles.length === 0) fineAngles = midAngles;

	aim.remove();
	from.rotation = originalRot;

	// --- 命中角度の中から最適角度を選ぶ ---
	return selectBestAngle(fineAngles, originalRot);
}


/* 照準クラス */
var RefCursor = Class.create(Sprite, {
	initialize: function(from, scene) {
		Sprite.call(this, 1, 1);
		//if(DebugFlg)this.backgroundColor = "white";
		this.num = from.num;
		this.moveTo(from.x + (from.width / 2), from.y + (from.height / 2))
		this.time = 0;
		worldGroup.addChild(this);
	}
})
