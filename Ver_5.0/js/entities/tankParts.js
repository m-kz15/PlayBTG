var Cursor = Class.create(Sprite, {
	initialize: function(scene) {
		Sprite.call(this, 16, 16);
		this.backgroundColor = "#6afc";
		this.x = 0;
		this.y = 0;
		var cur = this;

		const isMobile = /iPhone|iPad|Android/.test(navigator.userAgent);

		if (isMobile) {
			scene.addEventListener('touchstart', function(e) {
				cur.x = e.x - StageOffsetX;
				cur.y = e.y - StageOffsetY;
			});
			scene.addEventListener('touchmove', function(e) {
				cur.x = e.x - StageOffsetX;
				cur.y = e.y - StageOffsetY;
			});
		} else {
			document.addEventListener('mousemove', function(e) {

				// ステージ左上の表示位置（adjustGameScreen が設定）
				const offsetX = game._pageX || 0;
				const offsetY = game._pageY || 0;

				// スケール後の見た目 → スケール前のゲーム座標へ変換
				const gx = (e.pageX - offsetX) / game.scale;
				const gy = (e.pageY - offsetY) / game.scale;

				cur.x = gx - StageOffsetX - (cur.width / 2);
				cur.y = gy - StageOffsetY - (cur.height / 2);
			});
		}

		worldGroup.addChild(this);
		return this;
	}
});


var Tank = Class.create(Sprite, {
	initialize: function(area, category) {
		Sprite.call(this, 56, 70);
		//this.backgroundColor = "#fff";
		this.image = game.assets[Categorys.Image[category].tank];
		this.pos = { x: (area.width - this.width) / 2, y: (area.height - this.height) / 2 };
		this.x = area.x + this.pos.x;
		this.y = area.y + this.pos.y;
		this.scaleX = 0.95;
		this.scaleY = 0.87;
		this.rotation = 0;
		this.onenterframe = function() {
			this.x = area.x + this.pos.x;
			this.y = area.y + this.pos.y;
		}
		now_scene.TankGroup.addChild(this);
		return this;
	}
});

var Cannon = Class.create(Sprite, {
	initialize: function(area, category) {
		Sprite.call(this, 72, 144);
		this.image = game.assets[Categorys.Image[category].cannon];
		this.x = (area.x + area.width / 2) - this.width / 2;
		this.y = (area.y + area.height / 2) - this.height / 2;
		this.rotation = 0;

		this._setSize();

		this.onenterframe = function() {
			this.x = (area.x + area.width / 2) - this.width / 2;
			this.y = (area.y + area.height / 2) - this.height / 2;
		}
		now_scene.CannonGroup.addChild(this);
	},
	_setSize: function() {
		this.originX = 36;
		this.originY = 72;
		this.scaleX = 0.675
		this.scaleY = 0.675
	}
});

var Weak = Class.create(Sprite, {
	initialize: function(from, num) {
		Sprite.call(this, 40, 40);
		//this.backgroundColor = "#f00a";
		this.num = num;
		this.x = from.x + 10;
		this.y = from.y + 10;

		this.onenterframe = function() {
			if (WorldFlg) {
				let f = Get_Center(from);
				this.x = f.x - this.width / 2;
				this.y = f.y - this.height / 2;
			}

		}
		worldGroup.addChild(this);
	}
});

var Mark = Class.create(Sprite, {
	initialize: function(from) {
		Sprite.call(this, 48, 48);
		this.image = game.assets['../image/ObjectImage/mark.png'];
		this.x = (from.x + from.width / 2) - this.width / 2;
		this.y = ((from.y + from.height / 2) - this.height / 2) + 6;
		this.scaleY = 0.8;

		now_scene.MarkGroup.addChild(this);
	}
});
