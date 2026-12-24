var MainMap = Class.create(Map, {
	initialize: function(scene) {
		Map.call(this, PixelSize, PixelSize);
		this.image = game.assets['../image/MapImage/map0.png']
		this.loadData(stageData[0], this._setNullMap());
		this.collisionData = stageData[2];
		this.x = StageOffsetX;
		this.y = StageOffsetY;
		scene.addChild(this);
		return this;
	},
	_setNullMap: createNullMap
});
var FillterMap = Class.create(Map, {
	initialize: function(scene) {
		Map.call(this, PixelSize, PixelSize);
		this.image = game.assets['../image/MapImage/map0.png']
		this.loadData(this._setNullMap(), this._resetMap());
		// 重なり順を保つため WorldGroup に入れる（位置はグループ側でずれる）
		worldGroup.addChild(this);
		return this;
	},
	_setNullMap: createNullMap,
	_resetMap: function() {
		let map = [];
		for (let i = 0; i < Stage_H; i++) {
			map[i] = [];
			for (let j = 0; j < Stage_W; j++) {
				if (stageData[0][i][j] == 7) {
					map[i][j] = 7
				} else if (i < Stage_H - 1 && ((stageData[0][i][j] != 7 && stageData[0][i + 1][j] == 7) || (stageData[0][i][j] != 23 && stageData[0][i + 1][j] == 23))) {
					map[i][j] = 45;
				} else if (stageData[0][i][j] == 23) {
					map[i][j] = 39;
				} else {
					map[i][j] = -1;
				}
			};
		};
		return map;
	}
});

function isFullScreen() {
	if ((document.fullscreenElement !== undefined && document.fullscreenElement !== null) || // HTML5 標準
		(document.mozFullScreenElement !== undefined && document.mozFullScreenElement !== null) || // Firefox
		(document.webkitFullscreenElement !== undefined && document.webkitFullscreenElement !== null) || // Chrome・Safari
		(document.webkitCurrentFullScreenElement !== undefined && document.webkitCurrentFullScreenElement !== null) || // Chrome・Safari (old)
		(document.msFullscreenElement !== undefined && document.msFullscreenElement !== null)) { // IE・Edge Legacy
		return true; // fullscreenElement に何か入ってる = フルスクリーン中
	} else {
		return false; // フルスクリーンではない or フルスクリーン非対応の環境（iOS Safari など）
	}
}
