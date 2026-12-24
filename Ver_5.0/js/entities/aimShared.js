// 敵弾・自弾の軌道予測の共通部分
class BulletAimBase {
	update() {
		this.time++;
	
		const fc = Get_Center(this.target);
		const rad = Rot_to_Rad(this.target.rotation - 90);
	
		this.rad = rad;
	
		const cos = Math.cos(rad);
		const sin = Math.sin(rad);
	
		// BulAim と同じ速度
		this.dx = cos * 24;
		this.dy = sin * 24;
	
		// 初期位置（Sprite と同じ）
		this.x = fc.x + cos - this.w;
		this.y = fc.y + sin - this.h;
	
		// RayCast で軌道を計算
		this.computeRay();
	}

	computeRay() {
		this.segments = [];
	
		const x1 = this.x + this.w / 2;
		const y1 = this.y + this.h / 2;
	
		const dx = this.dx / 24; // 方向ベクトル（正規化）
		const dy = this.dy / 24;
	
		const hit = this.raycast(x1, y1, dx, dy, this.maxLength);
		//new Point({ x: x1, y: y1 });
		//new Point({ x: hit.x, y: hit.y });
	
		this.segments.push({
			x1: x1,
			y1: y1,
			x2: hit.x,
			y2: hit.y
		});
	}

	raycast(x, y, dx, dy, maxDist) {
		let nearest = null;
		// レイのバウンディングボックス
		const minX = Math.min(x, x + dx * maxDist);
		const maxX = Math.max(x, x + dx * maxDist);
		const minY = Math.min(y, y + dy * maxDist);
		const maxY = Math.max(y, y + dy * maxDist);
	
		// ★ 戦車で遮る（生存のみ）
		for (let i = 0; i < tankEntity.length; i++) {
			const t = tankEntity[i];
			//if (t.num === this.num) continue;
			if (deadFlgs[t.num]) continue;
			if (t.x > maxX || t.x + t.width < minX) continue;
			if (t.y > maxY || t.y + t.height < minY) continue;
	
			// t は {x,y,width,height} を持っている前提
			const hit = this.rayRect(x, y, dx, dy, t);
			if (hit && hit.dist <= maxDist) {
				if (!nearest || hit.dist < nearest.dist){
					nearest = hit;
				} 
			}
		}
		/*for (const w of Wall.collection) {
			if (w.x > maxX || w.x + w.width < minX) continue;
			if (w.y > maxY || w.y + w.height < minY) continue;
			const hit = this.rayRect(x, y, dx, dy, w);
			if (hit && hit.dist <= maxDist) {
				if (!nearest || hit.dist < nearest.dist){
					nearest = hit;
				} 
			}
		}
		for (const w of Block.collection) {
			if (w.x > maxX || w.x + w.width < minX) continue;
			if (w.y > maxY || w.y + w.height < minY) continue;
			const hit = this.rayRect(x, y, dx, dy, w);
			if (hit && hit.dist <= maxDist) {
				if (!nearest || hit.dist < nearest.dist){
					nearest = hit;
				}
			}
		}*/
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
				dist: maxDist
			};
		}
	
		return {
			x: nearest.x,
			y: nearest.y,
			dist: nearest.dist
		};
	}

	rayRect(x, y, dx, dy, rect) {
		const x1 = rect.x;
		const y1 = rect.y;
		const x2 = rect.x + rect.width;
		const y2 = rect.y + rect.height;
	
		let tMin = Infinity;
		let hitX = 0, hitY = 0;
	
		// 左
		if (dx !== 0) {
			const t = (x1 - x) / dx;
			const yy = y + dy * t;
			if (t > 0 && yy >= y1 && yy <= y2 && t < tMin) {
				tMin = t; hitX = x1; hitY = yy;
			}
		}
	
		// 右
		if (dx !== 0) {
			const t = (x2 - x) / dx;
			const yy = y + dy * t;
			if (t > 0 && yy >= y1 && yy <= y2 && t < tMin) {
				tMin = t; hitX = x2; hitY = yy;
			}
		}
	
		// 上
		if (dy !== 0) {
			const t = (y1 - y) / dy;
			const xx = x + dx * t;
			if (t > 0 && xx >= x1 && xx <= x2 && t < tMin) {
				tMin = t; hitX = xx; hitY = y1;
			}
		}
	
		// 下
		if (dy !== 0) {
			const t = (y2 - y) / dy;
			const xx = x + dx * t;
			if (t > 0 && xx >= x1 && xx <= x2 && t < tMin) {
				tMin = t; hitX = xx; hitY = y2;
			}
		}
	
		if (tMin === Infinity) return null;
	
		return { x: hitX, y: hitY, dist: tMin };
	}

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
}
