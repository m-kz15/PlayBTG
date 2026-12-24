var Point = Class.create(Sprite, {
	initialize: function(v) {
		Sprite.call(this, 1, 1);
		this.moveTo(v.x + 4, v.y + 4);
		this.backgroundColor = '#ff0';
		this.opacity = 0.5;
		this.scale(8.0, 8.0);
		this.onenterframe = function() {
			this.opacity -= 0.05;
			if (this.opacity < 0) {
				removeFromWorld(this);
			}
		}
		worldGroup.addChild(this);
	}
})

var FadeIn = Class.create(Sprite, {
	initialize: function(scene) {
		Sprite.call(this, scene.width, scene.height)
		this.backgroundColor = "#222"
		this.opacity = 1.0;
		this.time = 0;
		this.moveTo(0, 0);
		this.onenterframe = function() {
			this.time++;
			if (this.time > 15) {
				this.opacity -= 0.25
			}
			if (this.opacity <= 0) {
				scene.removeChild(this)
			}
		}
		scene.addChild(this)
	}
})

/* フェードアウトクラス */
var FadeOut = Class.create(Sprite, {
	initialize: function(scene) {
		Sprite.call(this, scene.width, scene.height)
		this.backgroundColor = "#222"
		this.opacity = 0.0;
		this.time = 0;
		this.moveTo(0, 0);
		this.onenterframe = function() {
			this.time++;
			if (this.time > 15) {
				this.opacity += 0.25
				if (this.time == 30) {
					scene.removeChild(this);
				}
			}
		}
		scene.addChild(this)
	}
})

/* プレイヤー位置表示クラス */
var PlayerLabel = Class.create(Label, {
	initialize: function(player) {
		Label.call(this, 1, 1)
		this.x = player.x - ((player.width * 2))
		this.y = player.y - PixelSize;
		this.time = 0
		this.text = "Player<br><br>↓"
		this.textAlign = 'center';
		this.font = '32px sans-serif';
		this.color = 'aliceblue'
		var flg = false;
		this.onenterframe = function() {
			if (game.time >= 170) {
				this.time++
				if (this.time % 2 == 0) {
					this.opacity -= 0.1
					if (this.opacity <= 0) {
						removeFromWorld(this)
					}
				}
			} else {
				if (game.time % 20) {
					if (flg == true) {
						flg = false;
					} else if (flg == false) {
						flg = true
					}
				} else {
					if (flg == true) {
						this.scaleX += 0.1
						this.scaleY += 0.1
					} else {
						this.scaleX -= 0.1
						this.scaleY -= 0.1
					}
				}
			}
		}
		worldGroup.addChild(this)
	}
})

var ViewCountDown = Class.create(Label, {
	initialize: function() {
		Label.call(this);
		this.time = 0;
		this.cnt = 3.3;
		this.opacity = 0;
		this.width = PixelSize * 6;
		this.height = 48;
		this.moveTo(PixelSize * 7.5, PixelSize * 0.5);
		this.text = "ゲーム開始まで...";
		this.font = 'bold 40px "Arial"';
		this.color = '#fffd';
		this.textAlign = 'left';

		let cntText = new ViewText(now_scene, 'cnt', { width: PixelSize * 2.5, height: 64 }, { x: PixelSize * 9, y: PixelSize * 1.5 }, (this.cnt) + ' 秒', 'bold 48px "Arial', '#fffd', 'left', true);
		cntText.opacity = 0;
		this.onenterframe = function() {
			this.time++;
			if (this.cnt > 0) {
				if (this.time % 6 == 0) {
					this.cnt = Math.round((this.cnt - 0.1) * 10) / 10;
					cntText.text = (this.cnt.toFixed(1)) + ' 秒';
				}
				if (this.time > 12) {
					if (this.opacity < 1.0) {
						this.opacity = Math.round((this.opacity + 0.2) * 10) / 10;
						cntText.opacity = Math.round((cntText.opacity + 0.2) * 10) / 10;
					}
				}
			} else {
				if (this.opacity > 0.0) {
					this.opacity = Math.round((this.opacity - 0.1) * 10) / 10;
					cntText.opacity = Math.round((cntText.opacity - 0.1) * 10) / 10;
				} else {
					now_scene.removeChild(cntText);
					now_scene.removeChild(this);
				}

			}
		}
		now_scene.addChild(this);
	}
})

var ViewScore = Class.create(Sprite, {
	initialize: function(scene) {
		Sprite.call(this, 320, 240)
		this.x = 480
		this.y = 480
		this.time = 0
		this.opacity = 0
		this.backgroundColor = "#000c";
		var title = new ViewText(scene, 'Title', { width: 240, height: 32 }, { x: this.x + 40, y: this.y + 60 }, 'トータル撃破数', '32px sans-serif', 'white', 'center', false);
		var value = new ViewText(scene, 'Title', { width: 192, height: 48 }, { x: this.x + 64, y: this.y + 120 }, (score + destruction), 'bold 48px sans-serif', 'lightblue', 'center', false);
		title.opacity = this.opacity;
		value.opacity = this.opacity;

		this.onenterframe = function() {
			this.time++
			title.opacity = this.opacity
			value.opacity = this.opacity
			if (this.time > 30 && this.time < 45 && this.time % 3 == 0) {
				this.opacity += 0.2;
			}
			if (this.time > 180 && this.time % 3 == 0) {
				this.opacity -= 0.2;
			}
			if (this.opacity <= 0 && this.time > 45) {
				this.opacity = 0;
				scene.removeChild(this)
				scene.removeChild(title)
				scene.removeChild(value)
			}
		}
		scene.addChild(this)
		scene.addChild(title)
		scene.addChild(value)
	}
});

var ViewRemaining = Class.create(Label, {
	initialize: function() {
		Label.call(this);
		this.backgroundColor = "#0008";
		this.time = 0

		this.width = useLifeSystem ? PixelSize * 12 : PixelSize * 8;
		this.height = 48;
		this.moveTo(useLifeSystem ? PixelSize * 4 : PixelSize * 6, PixelSize * 14);
		this.text = useLifeSystem
			? '敵残数：' + (tankEntity.length - 1 - destruction) + '　耐久値：' + tankEntity[0].life + '　残機：' + zanki
			: '敵残数：' + (tankEntity.length - 1 - destruction) + '　　　残機：' + zanki;
		this.font = 'bold 36px "Arial"';
		this.color = '#fffd';
		this.textAlign = 'center';

		this.onenterframe = function() {
			if (WorldFlg) {
				this.time++;
				if (this.time % 6 == 0) {
					this.text = useLifeSystem
						? '敵残数：' + (tankEntity.length - 1 - destruction) + '　耐久値：' + tankEntity[0].life + '　残機：' + zanki
						: '敵残数：' + (tankEntity.length - 1 - destruction) + '　　　残機：' + zanki;
				}
			}
		}
	},
	_Add: function() {
		now_scene.addChild(this);
	}
})

/* 自機ステータス表示クラス（パワーアップアイテム有効時） */
var ViewPlayerStatus = Class.create(Label, {
	initialize: function() {
		Label.call(this);
		this.backgroundColor = "#0008";
		this.time = 0;

		this.width = PixelSize * 9;
		this.height = 48;
		this.moveTo(PixelSize * (View_W - 9) - Quarter, PixelSize * 0.5); // 画面右上
		this.font = 'bold 32px "Arial"';
		this.color = '#fffd';
		this.textAlign = 'center';
		this._Update();

		this.onenterframe = function() {
			if (WorldFlg) {
				this.time++;
				if (this.time % 6 == 0) this._Update();
			}
		}
	},
	_Update: function() {
		const player = tankEntity[0];
		this.text = '弾数：' + player.bulMax
			+ '　弾速：' + player.shotSpeed.toFixed(1)
			+ '　移動：' + player.moveSpeed.toFixed(1);
	},
	_Add: function() {
		this._Update();
		now_scene.addChild(this);
	}
})

var ViewText = Class.create(Label, {
	initialize: function(from, type, size, position, text, font, color, align, flg) {
		Label.call(this);
		this.from = from;
		this.type = type;
		//this.backgroundColor = '#fff2';
		this.width = size.width;
		this.height = size.height;
		this.moveTo(position.x, position.y);
		this.text = text;
		this.font = font;
		this.color = color;
		this.textAlign = align;
		if (flg) this._Output();
	},
	_Output: function() {
		this.from.addChild(this);
	}
})

function roundedRect(ctx, x, y, width, height, radius) {
	ctx.beginPath();
	ctx.moveTo(x, y + radius);
	ctx.arcTo(x, y + height, x + radius, y + height, radius);
	ctx.arcTo(x + width, y + height, x + width, y + height - radius, radius);
	ctx.arcTo(x + width, y, x + width - radius, y, radius);
	ctx.arcTo(x, y, x, y + radius, radius);

	ctx.fill();
	ctx.stroke();
}

var ViewButton = Class.create(Sprite, {
	initialize: function(from, type, size, position, text, font, color, align, lineColor, backColor) {
		Sprite.call(this, size.width, size.height);
		this.from = from;
		this.text = new ViewText(from, type, size, position, text, font, color, align, true);
		//this.backgroundColor = '#fff2';
		var image = new Surface(size.width, size.height);
		image.context.fillStyle = backColor;
		image.context.lineWidth = 4;
		image.context.strokeStyle = lineColor;
		roundedRect(image.context, 0, 0, size.width, size.height, 10);
		this.image = image;
		this.moveTo(position.x, position.y);
		this._Output();
	},
	_Output: function() {
		this.from.addChild(this);
	}
})

var ViewMessage = Class.create(ViewText, {
	initialize: function(from, type, size, position, text, font, color, align, delTime) {
		ViewText.call(this, from, type, size, position, text, font, color, align, true);
		this.time = 0;
		this.opacity = 0.25;

		this.onenterframe = function() {
			this.time++;
			if (this.time < 12 && this.time % 3 == 0) {
				this.opacity += 0.25;
			} else if (this.time > delTime + 15 && this.time % 3 == 0) {
				this.opacity -= 0.2;
			}
			if (this.time == delTime + 30) {
				this._Remove();
			}
		}
	},
	_Remove: function() {
		this.from.removeChild(this);
	}
})

var ViewDamage = Class.create(Label, {
	initialize: function(from, damage, critical) {
		Label.call(this);
		this.time = 0;
		this.opacity = 1.0;
		this.from = from;
		this.width = 64;
		this.height = 32;

		const offsetX = ((Math.floor(Math.random() * 5) - 2) * 3);
		const offsetY = ((Math.floor(Math.random() * 5) - 2) * 2);
		const startX = from.x + offsetX;
		const startY = from.y - 32 + offsetY;

		this.moveTo(startX, startY);
		this.text = damage;
		this.font = '32px sans-serif';
		this.color = critical ? 'yellow' : 'white';
		this.textAlign = 'center';

		if (critical) this.scale(1.5, 1.5);

		const hopX = (Math.random() * 10 - 5); // -5〜+5 のランダム横移動

		// 跳ねるようなアニメーション（上に移動 → 下に落ちる）
		this.tl
			.moveBy(hopX, -10, 6, enchant.Easing.SIN_EASEOUT)  // 上に跳ねる
			.moveBy(hopX, 5, 40, enchant.Easing.EXP_EASEOUT)    // 少し戻る
			.and()
			.fadeOut(40)         // フェードアウト
			.then(() => {
				removeFromWorld(this);
			});
		
		this.onenterframe = function(){
			this.time++;
			if(this.time == 15){
				this.color = 'red';
			}
		}

		worldGroup.addChild(this);
	}
});

function createSlidingStripeBar(isTop) {
	const screenWidth = game.width;
	const barHeight = 120;

	// 表示用のバー（固定サイズ）
	const bar = new Sprite(screenWidth, barHeight);

	// 斜線を描いた大きな Surface
	const patternWidth = screenWidth * 2;
	const patternSurface = new Surface(patternWidth, barHeight);
	const ctx = patternSurface.context;

	// 赤背景
	ctx.fillStyle = 'rgba(255,255,255,0.0)';
	ctx.fillRect(0, 0, patternWidth, barHeight);

	// 白い斜線
	ctx.fillStyle = 'rgba(255,0,0,1)';
	const stripeWidth = 40;
	const stripeHeight = barHeight;
	const stripeSkew = 40;

	for (let x = -patternWidth; x < patternWidth * 2; x += stripeWidth + 10) {
		ctx.beginPath();
		ctx.moveTo(x, isTop ? 0 : 25);
		ctx.lineTo(x + stripeSkew, isTop ? 0 : 25);
		ctx.lineTo(x + stripeSkew + stripeWidth, isTop ? stripeHeight - 25 : stripeHeight);
		ctx.lineTo(x + stripeWidth, isTop ? stripeHeight - 25 : stripeHeight);
		ctx.closePath();
		ctx.fill();
	}

	ctx.strokeStyle = 'rgba(255,0,0,1)';
	ctx.lineWidth = 30;
	ctx.beginPath();
	ctx.moveTo(0, isTop ? barHeight : 0);
	ctx.lineTo(patternWidth, isTop ? barHeight : 0);
	ctx.stroke();

	// パターンを描画するための内部スプライト
	const patternSprite = new Sprite(patternWidth, barHeight);
	patternSprite.image = patternSurface;
	patternSprite.x = 0;
	patternSprite.y = 0;
	patternSprite.opacity = 0;
	patternSprite.time = 0;
	patternSprite.time2 = 0;

	let opaVal = 0.1;

	patternSprite.tl
		.fadeTo(1.0,30,enchant.Easing.EXP_EASEOUT)
		.delay(120)
		.fadeOut(30,enchant.Easing.SIN_EASEOUT);

	// パターンをスライドさせる
	patternSprite.onenterframe = function () {
		const t = patternSprite.time / (180 - 1);
		const alpha = 1.0 - t;
		patternSprite.time++;
		patternSprite.x -= isTop ? (12 * alpha + 1) : -(12 * alpha + 1);
		if(isTop){
			if (patternSprite.x <= -screenWidth) patternSprite.x = -(16 * alpha + 1);
		}else{
			if (patternSprite.x >= screenWidth) patternSprite.x = (16 * alpha + 1);
		}
	};

	// グループとしてまとめる
	const group = new Group();
	group.addChild(patternSprite);
	group.addChild(bar); // 表示枠として使う（透明）

	group.y = isTop ? 0 : game.height - barHeight;
	group.x = isTop ? 0 : game.width - patternWidth;
	return group;
}


function showEmergencyAlert(scene) {
	const screenWidth = game.width;
	const screenHeight = game.height;

	// 中央の「EMERGENCY」テキスト
	const label = new Label('EMERGENCY');
	label.font = '128px Arial Black';
	label.color = 'yellow';
	label.textAlign = 'center';
	label.width = screenWidth;
	label.y = screenHeight / 2 - 64;
	label.opacity = 0;

	label.tl
		.delay(5)
		.fadeIn(15, enchant.Easing.EXP_EASEOUT)
		.delay(20)
		.fadeOut(15,enchant.Easing.SIN_EASEOUT)
		.fadeIn(15, enchant.Easing.EXP_EASEOUT)
		.delay(20)
		.fadeOut(15,enchant.Easing.SIN_EASEOUT)
		.fadeIn(15, enchant.Easing.EXP_EASEOUT)
		.delay(20)
		.fadeOut(15,enchant.Easing.SIN_EASEOUT)
		.then(() => {
			scene.removeChild(label);
			scene.removeChild(topBar);
			scene.removeChild(bottomBar);
		});

	const topBar = createSlidingStripeBar(true);
    	const bottomBar = createSlidingStripeBar(false);

	scene.addChild(label);
	scene.addChild(topBar);
	scene.addChild(bottomBar);
}

var ViewFrame = Class.create(Sprite, {
	initialize: function(from, type, size, position, color) {
		Sprite.call(this, size.width, size.height);

		this.from = from;
		this.type = type;

		this.moveTo(position.x, position.y);
		this.backgroundColor = color;

		from.addChild(this);
	}
})

var ViewArea = Class.create(Group, {
	initialize: function(position, name) {
		Group.call(this);
		this.moveTo(position.x, position.y);
		this.name = name;
		this.head = new Group();
		this.body = new Group();

		this.addChild(this.head);
		this.addChild(this.body);

		now_scene.addChild(this);
	}
});
