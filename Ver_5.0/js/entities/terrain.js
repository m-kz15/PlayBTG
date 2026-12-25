var Wall = Class.create(PhyBoxSprite, {
	initialize: function(width, height, x, y, name, scene) {
		PhyBoxSprite.call(this, width * PixelSize, height * PixelSize, enchant.box2d.STATIC_SPRITE, 10, 0.0, 1.0, true);
		//this.backgroundColor = "#ddd4";
		this.x = x * PixelSize;
		this.y = y * PixelSize - Quarter;
		this.name = name;
		worldGroup.addChild(this);
		RefObjects.collection.push(this);
	}
});

var Block = Class.create(PhyBoxSprite, {
	initialize: function(x, y, scene) {
		PhyBoxSprite.call(this, PixelSize, PixelSize, enchant.box2d.STATIC_SPRITE, 10, 0.0, 1.0, true);
		//this.backgroundColor = "#ddd4";
		this.name = 'block';
		this.x = x * PixelSize;
		this.y = y * PixelSize - Quarter;
		this.tilePath = { x: x, y: y };
		this.frontimage = new Block_Imgage(this);
		this.topimage = new Block_Imgage_Top(this, this.tilePath);
		this.obs = BlockObs(this);
		worldGroup.addChild(this);
		RefObjects.collection.push(this);
	},
	_Destroy: function() {
		scheduleCollisionUpdate(this.tilePath.x, this.tilePath.y, 0);
		now_scene.grid[this.tilePath.y][this.tilePath.x] = 0;

		this.obs.forEach(elem => removeFromWorld(elem));
		this.frontimage._Destroy();
		this.topimage._Destroy();

		// パワーアップアイテムのドロップ
		if (Math.floor(Math.random() * 5) == 0 && usePowerUpItem){
			let center = Get_Center(this);
			worldGroup.addChild(new PowerUpItem(center.x - 8, center.y - 8));
		}

		RefObjRemove(this);

		new BlockDestroyEffect(this.tilePath.x, this.tilePath.y);
		this.destroy();
	}
})

var BlockFragment  = Class.create(Sprite, {
	initialize: function(x, y, size) {
		Sprite.call(this, size, size);
		this.x = x + ((Math.floor(Math.random() * 3) - 1) * 8) + 32;
		this.y = y + ((Math.floor(Math.random() * 3) - 1) * 8) + 32;
		this.vx = (Math.random() - 0.5) * 4; // 横方向速度
		this.vy = (Math.random() - 0.5) * 4 - 2; // 縦方向初速（重力上向き）

		this.rotationSpeed = (Math.random() - 0.5) * 20;

		this.image = new Surface(size, size);
		this.image.context.fillStyle = `rgba(${55 + Math.floor(Math.random() * 80) }, ${20 + Math.floor(Math.random() * 30) }, ${Math.floor(Math.random() * 20) }, ${(7 + Math.floor(Math.random() * 4)) / 10})`;
		this.image.context.fillRect(0, 0, size, size);

		this.life = 30; // 寿命フレーム数
		this.addEventListener("enterframe", function() {
			this.vy += 0.1; // 擬似重力
			this.x += this.vx;
			this.y += this.vy;
			this.rotation += this.rotationSpeed;
			this.opacity -= 1 / this.life;

			if (this.opacity <= 0) {
				this.parentNode.removeChild(this);
			}
		});
	}
});

var BlockDestroyEffect = Class.create(Group, {
	initialize: function(x, y) {
		Group.call(this);
		this.x = x * PixelSize;
		this.y = y * PixelSize - Quarter;

		for (let i = 0; i < 10; i++) {
			let frag = new BlockFragment(0, 0, (3 + Math.floor(Math.random() * 5)) * 4);
			this.addChild(frag);
		}

		// 全体の削除（保険）
		this.life = 30;
		this.addEventListener("enterframe", function() {
			if (--this.life <= 0) {
				if (this.parentNode) this.parentNode.removeChild(this);
			}
		});
		now_scene.SparkGroup.addChild(this);
	}
});

var Block_Imgage = Class.create(Sprite, {
	initialize: function(from) {
		Sprite.call(this, 64, 64);
		this.from = from;
		this.image = game.assets['../image/ObjectImage/block.png'];
		this.moveTo(this.from.x, this.from.y + 16);

		worldGroup.addChild(this);
	},
	_Destroy: function() {
		removeFromWorld(this);
	}
})

var Block_Imgage_Top = Class.create(Sprite, {
	initialize: function(from, tilePath) {
		Sprite.call(this, 64, 64);
		this.from = from;
		this.image = game.assets['../image/ObjectImage/block_top.png'];
		this.moveTo(this.from.x, this.from.y - 16);

		now_scene.BlockGroup.addChild(this);
	},
	_Destroy: function() {
		now_scene.BlockGroup.removeChild(this);
	}
})

var Hole = Class.create(Sprite, {
	initialize: function(x, y, scene) {
		Sprite.call(this, (PixelSize), (PixelSize));
		//this.backgroundColor = "#0004";
		this.x = x * PixelSize;
		this.y = y * PixelSize - Quarter;
		this.image = createHoleSurface();

		worldGroup.addChild(this);
	}
});

function createHoleSurface() {
	const size = 64;
	const surface = cachedSurface('hole', size, size, ctx => {
		ctx.clearRect(0, 0, size, size);

		// グラデーションで縁取り付きの楕円を描画
		const centerX = size / 2;
		const centerY = size / 2 + 8; // 少し下に寄せる
		const radiusX = 30;
		const radiusY = 24;

		// 楕円の縁取りグラデーション
		const grad = ctx.createRadialGradient(centerX, centerY + 15, 15, centerX, centerY, radiusX);
		grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
		grad.addColorStop(0.6, 'rgba(0, 0, 0, 0.6)');
		grad.addColorStop(1, 'rgba(0, 0, 0, 0.4)');

		ctx.fillStyle = grad;
		ctx.beginPath();
		ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
		ctx.fill();
	});
	/*const surface = new Surface(size, size);
	const ctx = surface.context;

	ctx.clearRect(0, 0, size, size);

	// グラデーションで縁取り付きの楕円を描画
	const centerX = size / 2;
	const centerY = size / 2 + 8; // 少し下に寄せる
	const radiusX = 30;
	const radiusY = 24;

	// 楕円の縁取りグラデーション
	const grad = ctx.createRadialGradient(centerX, centerY + 15, 15, centerX, centerY, radiusX);
	grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
	grad.addColorStop(0.6, 'rgba(0, 0, 0, 0.6)');
	grad.addColorStop(1, 'rgba(0, 0, 0, 0.4)');

	ctx.fillStyle = grad;
	ctx.beginPath();
	ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
	ctx.fill();*/

	return surface;
}

var Avoid = Class.create(Sprite, {
	initialize: function(x, y, scene) {
		Sprite.call(this, PixelSize / 2, PixelSize / 2);
		//this.backgroundColor = "#fdda";
		this.x = x * PixelSize + (4 * 4);
		this.y = y * PixelSize - (3 * 2);

		worldGroup.addChild(this);
	}
});

var Obstracle = Class.create(Sprite, {
	initialize: function(name, scene) {
		switch (name) {
			case 0:
			case 2:
				Sprite.call(this, 60, 4);
				break;
			case 1:
			case 3:
				Sprite.call(this, 4, 60);
				break;
		}
		if(DebugFlg) this.debugColor= 'blue';
		this.name = name;
		worldGroup.addChild(this);
	}
});

function SetObs(scene, grid) {
	let g1 = grid;
	let g2 = grid[0].map((_, c) => grid.map(r => r[c]));
	let wsp1 = null;
	let wsp2 = null;
	let hsp1 = null;
	let hsp2 = null;
	let wcnt1 = 0;
	let wcnt2 = 0;
	let hcnt1 = 0;
	let hcnt2 = 0;

	for (let i = 0; i < g1.length; i++) {
		for (let j = 0; j < g1[i].length; j++) {
			if (g1[i][j] == 1 || g1[i][j] == 3 || g1[i][j] == 4) {
				if (wsp1 == null) {
					if (i > 0 && !(g1[i - 1][j] == 1 || g1[i - 1][j] == 3 || g1[i - 1][j] == 4)) {
						wsp1 = new Obstracle(0, scene);
						wsp1.moveTo(PixelSize * j + 2, PixelSize * i - 20);
						wcnt1++;
					}

				} else {
					if (i > 0 && !(g1[i - 1][j] == 1 || g1[i - 1][j] == 3 || g1[i - 1][j] == 4)) {
						wsp1.width = PixelSize * (wcnt1 + 1) - 4;
						wcnt1++;
					} else {
						wsp1 = null;
						wcnt1 = 0;
					}

				}
				if (wsp2 == null) {
					if (i < g1.length - 1 && !(g1[i + 1][j] == 1 || g1[i + 1][j] == 3 || g1[i + 1][j] == 4)) {
						wsp2 = new Obstracle(2, scene);
						wsp2.moveTo(PixelSize * j + 2, PixelSize * i + 44);
						wcnt2++;
					}

				} else {
					if (i < g1.length - 1 && !(g1[i + 1][j] == 1 || g1[i + 1][j] == 3 || g1[i + 1][j] == 4)) {
						wsp2.width = PixelSize * (wcnt2 + 1) - 4;
						wcnt2++;
					} else {
						wsp2 = null;
						wcnt2 = 0;
					}

				}
			} else {
				wcnt1 = 0;
				wcnt2 = 0;
				wsp1 = null;
				wsp2 = null;
			}
		}
		wcnt1 = 0;
		wcnt2 = 0;
		wsp1 = null;
		wsp2 = null;
	};
	for (let i = 0; i < g2.length; i++) {
		for (let j = 0; j < g2[i].length; j++) {
			if (g2[i][j] == 1 || g2[i][j] == 3 || g2[i][j] == 4) {
				if (hsp1 == null) {
					if (i > 0 && !(g2[i - 1][j] == 1 || g2[i - 1][j] == 3 || g2[i - 1][j] == 4)) {
						hsp1 = new Obstracle(3, scene);
						hsp1.moveTo(PixelSize * i - 2, PixelSize * j - 16);
						hcnt1++;
					}

				} else {
					if (i > 0 && !(g2[i - 1][j] == 1 || g2[i - 1][j] == 3 || g2[i - 1][j] == 4)) {
						hsp1.height = PixelSize * (hcnt1 + 1) - 4;
						hcnt1++;
					} else {
						hsp1 = null;
						hcnt1 = 0;
					}

				}
				if (hsp2 == null) {
					if (i < g2.length - 1 && !(g2[i + 1][j] == 1 || g2[i + 1][j] == 3 || g2[i + 1][j] == 4)) {
						hsp2 = new Obstracle(1, scene);
						hsp2.moveTo(PixelSize * i + 62, PixelSize * j - 16);
						hcnt2++;
					}

				} else {

					if (i < g2.length - 1 && !(g2[i + 1][j] == 1 || g2[i + 1][j] == 3 || g2[i + 1][j] == 4)) {
						hsp2.height = PixelSize * (hcnt2 + 1) - 4;
						hcnt2++;
					} else {
						hsp2 = null;
						hcnt2 = 0;
					}
				}
			} else {
				hcnt1 = 0;
				hcnt2 = 0;
				hsp1 = null;
				hsp2 = null;
			}
		}
		hcnt1 = 0;
		hcnt2 = 0;
		hsp1 = null;
		hsp2 = null;
	}
};

function BlockObs(from) {
	var arr = [];

	arr.push(new Obstracle(0, now_scene));
	arr.push(new Obstracle(2, now_scene));
	arr.push(new Obstracle(3, now_scene));
	arr.push(new Obstracle(1, now_scene));

	arr[0].moveTo(from.x + 2, from.y - 4);
	arr[1].moveTo(from.x + 2, from.y + 60);
	arr[2].moveTo(from.x - 2, from.y);
	arr[3].moveTo(from.x + 62, from.y);

	return arr;
}

var TankObstracle = Class.create(Sprite, {
	initialize: function(from, num, name, scene) {
		switch (name) {
			case 0:
			case 2:
				Sprite.call(this, PixelSize - 12, 2);
				break;
			case 1:
			case 3:
				Sprite.call(this, 2, PixelSize - 12);
				break;
		}
		this.num = num;
		this.name = name;
		this.scaleX = 1.0;
		this.scaleY = 1.0;
		this.moveTo(0, 0);
		this.onenterframe = function() {
			if (WorldFlg) {
				if (deadFlgs[num]) removeFromWorld(this);
				switch (name) {
					case 0:
						if (from.rotation == 0) {
							this.x = from.x + 4;
							this.y = from.y - 1;
							if (this.scaleY != 2 && from.moveSpeed > 0) this.scaleY = 2;
							if(DebugFlg){
								if (this.debugColor != "yellow") this.debugColor = "yellow";
							}
							
						} else {
							this.x = from.x + 4;
							this.y = from.y;
							if (this.scaleY != 1 && from.moveSpeed > 0) this.scaleY = 1;
							if(DebugFlg){
								if (this.debugColor != "white") this.debugColor = "white";
							}
						}
						break;
					case 2:
						if (from.tank.rotation == 180) {
							this.x = from.x + 4;
							this.y = from.y + 60;
							if (this.scaleY != 2 && from.moveSpeed > 0) this.scaleY = 2;
							if(DebugFlg){
								if (this.debugColor != "yellow") this.debugColor = "yellow";
							}
						} else {
							this.x = from.x + 4;
							this.y = from.y + 60 - 2;
							if (this.scaleY != 1 && from.moveSpeed > 0) this.scaleY = 1;
							if(DebugFlg){
								if (this.debugColor != "blue") this.debugColor = "blue";
							}
						}
						break;
					case 1:
						if (from.tank.rotation == 90) {
							this.x = from.x + 60;
							this.y = from.y + 4;
							if (this.scaleX != 2 && from.moveSpeed > 0) this.scaleX = 2;
							if(DebugFlg){
								if (this.debugColor != "yellow") this.debugColor = "yellow";
							}
						} else {
							this.x = from.x + 60 - 1;
							this.y = from.y + 4;
							if (this.scaleX != 1 && from.moveSpeed > 0) this.scaleX = 1;
							if(DebugFlg){
								if (this.debugColor != "red") this.debugColor = "red";
							}
						}
						break;
					case 3:
						if (from.tank.rotation == 270) {
							this.x = from.x - 2;
							this.y = from.y + 4;
							if (this.scaleX != 2 && from.moveSpeed > 0) this.scaleX = 2;
							if(DebugFlg){
								if (this.debugColor != "yellow") this.debugColor = "yellow";
							}
						} else {
							this.x = from.x - 1;
							this.y = from.y + 4;
							if (this.scaleX != 1 && from.moveSpeed > 0) this.scaleX = 1;
							if(DebugFlg){
								if (this.debugColor != "green") this.debugColor = "green";
							}
						}
						break;
				}
			}

		}
		worldGroup.addChild(this);
	}
});

function TankFrame(from, num, scene) {
	let arr = [];
	arr.push(new TankObstracle(from, num, 0, scene));
	arr.push(new TankObstracle(from, num, 2, scene));
	arr.push(new TankObstracle(from, num, 3, scene));
	arr.push(new TankObstracle(from, num, 1, scene));
	return arr;
}
