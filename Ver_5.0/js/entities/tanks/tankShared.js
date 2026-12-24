// 弾を撃ち切ったら、全弾が消えるまで次を撃たない
function reloadAfterEmpty() {
	let bulletCnt = BulletCountByTank(this.num);
	if (!this.bulReloadFlg) {
		if (bulletCnt === this.bulMax) this.bulReloadFlg = true;
	} else {
		if (this.bulReloadTime < this.reload) {
			this.bulReloadTime++;
			if (!this.shotNGflg) this.shotNGflg = true;
		} else {
			if (bulletCnt <= 0){
				this.shotNGflg = false;
				this.bulReloadFlg = false;
				this.bulReloadTime = 0;
			}
		}
	}
}

// 迎撃による防御
function defendByInterception() {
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
			const c = BulletBase.collection[i];

			if ((c.num === 0 && !this.defFlg[0]) ||
				(c.num === this.num && !this.defFlg[1]) ||
				(c.num !== 0 && c.num !== this.num && !this.defFlg[2])) continue;

			const dist = getCloserDistance(this.weak, this.attackTarget, c);
			if (dist == null) continue;

			switch (c.num) {
				case 0:
					if (dist < this.defRange[0]) {
						if (this._match1.has(c)){
							this.attackTarget = c; //  迎撃のためにターゲット変更
						}
						if (this.escRange[0] && this.escRange[1] != 0) {
							if (dist < this.escRange[1]) {
								this.escapeTarget = c;
								this.escapeFlg = true;
							}
						}
					}
					break;

				case this.num:
					if (this.ref == 0) break;
					if (dist < this.defRange[1] && dist > 100) {
						if (this._match2.has(c)) {
							if (this.escRange[0] && this.escRange[2] != 0) {
								if (dist < this.escRange[2]) {
									this.escapeTarget = c;
									this.escapeFlg = true;
								}
							}
							this.attackTarget = c; //  迎撃のためにターゲット変更
						}
					}
					break;

				default:
					if (dist < this.defRange[2]) {
						if (this._match2.has(c)){
							this.attackTarget = c; //  迎撃のためにターゲット変更
						}
						if (this.escRange[0] && this.escRange[3] != 0) {
							if (dist < this.escRange[3]) {
								this.escapeTarget = c;
								this.escapeFlg = true;
							}
						}
					}
					break;
			}
		}
	}
}
