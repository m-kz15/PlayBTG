class RefObjects {
	static collection = [];
}
function RefObjRemove(obj) {
	const idx = RefObjects.collection.indexOf(obj);
	if (idx >= 0) RefObjects.collection.splice(idx, 1);
}

function intersectsAnyRefObject(target) {
	const arr = RefObjects.collection;
	for (let i = 0; i < arr.length; i++) {
		const obj = arr[i];
		if (obj === target) continue;
		if (target.intersectStrict(obj)) return true;
	}
	return false;
}

const SurfaceCache = {};
function cachedSurface(key, w, h, draw) {
	if (!SurfaceCache[key]) {
		const s = new Surface(w, h);
		draw(s.context);
		SurfaceCache[key] = s;
	}
	return SurfaceCache[key];
}
/* Surfaceキャッシュ化の例
this.image = cachedSurface('smoke', 12, 12, ctx => {
	ctx.beginPath();
	ctx.fillStyle = 'rgba(192,192,192,1)';
	ctx.arc(6, 6, 6, 0, Math.PI * 2, true);
	ctx.fill();
}); */

// ステージ上の物体（戦車・弾・壁・当たり判定など）の親グループ。
// 中の座標はこれまで通りステージ座標で、画面上の表示位置だけがずれる。
var WorldGroup = Class.create(Group, {
	initialize: function() {
		Group.call(this);
		this.moveTo(StageOffsetX, StageOffsetY);
	}
});

// 親がどのグループでも取り外せるようにする
function removeFromWorld(node) {
	if (node.parentNode) node.parentNode.removeChild(node);
}

// グループ内（入れ子を含む）の物理スプライトを破棄する
function destroyPhySprites(group) {
	group.childNodes.slice().forEach(function(child) {
		if (child instanceof enchant.box2d.PhySprite) {
			child.destroy();
		} else if (child.childNodes) {
			destroyPhySprites(child);
		}
	});
}
