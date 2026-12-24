//----------------------------------------------------------------------------------------


class InputManager {
	constructor() {
		//方向入力チェック用定数
		this.keyDirections = {
			UP: 1,
			UP_RIGHT: 3,
			RIGHT: 2,
			DOWN_RIGHT: 6,
			DOWN: 4,
			DOWN_LEFT: 12,
			LEFT: 8,
			UP_LEFT: 9,
		};
		//キーの状態管理定数
		this.keyStatus = {
			HOLD: 2,
			DOWN: 1,
			UNDOWN: 0,
			RELEASE: -1,
		};
		//キーの状態管理用変数
		this.input = {
			//入力されたキーのチェック用
			keys: {
				Up: false,
				Right: false,
				Down: false,
				Left: false,
				A: false,
				B: false,
				Start: false
			},
			//一つ前のキーの状態管理用
			keysPrev: {
				Up: false,
				Right: false,
				Down: false,
				Left: false,
				A: false,
				B: false,
				Start: false
			},
		};

		//スマホ・タブレットの時だけv-pad表示
		if (navigator.userAgent.match(/iPhone|iPad|Android/)) {
			this.vpad = new Vpad(this.input);
		}

		//キーを押した時
		document.addEventListener('keydown', (e) => {
			switch (e.key) {
				case Config.Keys.Up:
					this.input.keys.Up = true;
					break;
				case Config.Keys.Down:
					this.input.keys.Down = true;
					break;
				case Config.Keys.Right:
					this.input.keys.Right = true;
					break;
				case Config.Keys.Left:
					this.input.keys.Left = true;
					break;
				case Config.Keys.A:
					this.input.keys.A = true;
					break;
				case Config.Keys.B:
					this.input.keys.B = true;
					break;
				case Config.Keys.Start:
					this.input.keys.Start = true;
					break;
			}
		});

		//キーを離したとき
		document.addEventListener('keyup', (e) => {
			switch (e.key) {
				case Config.Keys.Up:
					this.input.keys.Up = false;
					break;
				case Config.Keys.Down:
					this.input.keys.Down = false;
					break;
				case Config.Keys.Right:
					this.input.keys.Right = false;
					break;
				case Config.Keys.Left:
					this.input.keys.Left = false;
					break;
				case Config.Keys.A:
					this.input.keys.A = false;
					break;
				case Config.Keys.B:
					this.input.keys.B = false;
					break;
				case Config.Keys.Start:
					this.input.keys.Start = false;
					break;
			}
		});
	}

	//方向キー入力チェック
	checkDirection() {
		let direction = 0; //初期化
		if (this.input.keys.Up) {
			direction += this.keyDirections.UP;
		}
		if (this.input.keys.Right) {
			direction += this.keyDirections.RIGHT;
		}
		if (this.input.keys.Down) {
			direction += this.keyDirections.DOWN;
		}
		if (this.input.keys.Left) {
			direction += this.keyDirections.LEFT;
		}
		return direction;
	}

	//ボタンの入力状態をチェックして返す
	checkButton(key) {
		if (this.input.keys[key]) {
			if (this.input.keysPrev[key] == false) {
				this.input.keysPrev[key] = true;
				return this.keyStatus.DOWN; //押されたとき
			}
			return this.keyStatus.HOLD; //押しっぱなし
		} else {
			if (this.input.keysPrev[key] == true) {
				this.input.keysPrev[key] = false;
				return this.keyStatus.RELEASE; //ボタンを離した時
			}
			return this.keyStatus.UNDOWN; //押されていない
		}
	}
}

/******************************************************
 * バーチャルパッド（最適化版）
 ******************************************************/
class Vpad {
    constructor(input) {
        this.input = input;
        this.resizePad();

        // リサイズイベント
        const evt = navigator.userAgent.match(/iPhone/) ? "orientationchange" : "resize";
        window.addEventListener(evt, () => this.resizePad(), { passive: true });
    }

    //画面サイズが変わるたびにvpadも作り変える
    resizePad() {

        let styleDisplay = "block";

        // pad が既にある場合は中身だけクリア（DOM 再生成しない）
        if (this.pad) {
            styleDisplay = this.pad.style.display;
            this.pad.innerHTML = "";
        } else {
            this.pad = document.createElement('div');
            document.body.appendChild(this.pad);
        }

        const pad = this.pad;
        pad.id = "pad";
        pad.style.width = PixelSize * View_W / 2;
        pad.style.display = styleDisplay;

        //タッチで拡大とか起こるのを防ぐ
        pad.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
        pad.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });

        //横長の場合位置変更
        if (navigator.userAgent.match(/iPhone/)) {
            let _orientation = getOrientation(screen, window);
            if (_orientation.includes("landscape")) {
                pad.style.width = `${window.innerWidth}px`;
                pad.style.position = "absolute";
                pad.style.backgroundColor = "transparent";
                pad.style.top = `${window.innerHeight - (Number(PixelSize * View_H / 2.65) * 0.5)}px`;
                document.addEventListener('touchmove', noscroll, { passive: false });
                document.addEventListener('wheel', noscroll, { passive: false });
            } else {
                document.removeEventListener('touchmove', noscroll);
                document.removeEventListener('wheel', noscroll);
            }
        } else {
            if (window.innerWidth > window.innerHeight) {
                pad.style.width = `${window.innerWidth}px`;
                pad.style.position = "absolute";
                pad.style.backgroundColor = "transparent";
                pad.style.bottom = "0px";
            }
        }

        const height = Number(PixelSize * View_H / 2.65) * 0.5;
        pad.style.height = `${height}px`;

        //方向キー作成
        new DirKey(this.pad, this.input, height);

        //Bボタン
        let style = {
            width: `${height * 0.5}px`,
            height: `${height * 0.5}px`,
            right: `${height * 0.35}px`,
            top: `${height * 0.4}px`,
            borderRadius: "50%",
            borderColor: '#88f',
            color: '#fff'
        }
        new ActBtn(this.pad, this.input, "A", "B", style);

        //Aボタン
        style = {
            width: `${height * 0.45}px`,
            height: `${height * 0.45}px`,
            right: `${height * 0.05}px`,
            top: `${height * 0}px`,
            borderRadius: "50%",
            borderColor: '#f44',
            color: '#fff'
        }
        new ActBtn(this.pad, this.input, "B", "A", style);

        //STARTボタン
        style = {
            width: `${height * 0.3}px`,
            height: `${height * 0.15}px`,
            right: `${height * 0.5}px`,
            top: `${height * -0.05}px`,
            borderRadius: `${height * 0.15 * 0.5}px`,
            borderColor: '#aaa',
            color: '#fff'
        }
        new ActBtn(this.pad, this.input, "Start", "PAUSE", style);
    }
}

/******************************************************
 * 方向キー（最適化版）
 ******************************************************/
class DirKey {
    constructor(parent, input, padHeight) {
        this.isTouching = false;
        this.originX = 0;
        this.originY = 0;

        const div = document.createElement('div');
        parent.appendChild(div);
        div.className = "dir-key";
        div.style.width = div.style.height = `${padHeight * 0.8}px`;
        div.style.left = `${padHeight * 0.05}px`;
        div.style.top = `${padHeight * 0.05}px`;

        this.maxRadius = padHeight * 0.15;
        this.emptySpace = padHeight * 0.05;

        //十字キーの見た目
        ["up","left","right","down","mid"].forEach(cls=>{
            const d = document.createElement('div');
            d.className = "dir " + cls;
            div.appendChild(d);
            if(cls==="mid"){
                const circle = document.createElement('div');
                circle.className = "circle";
                d.appendChild(circle);
            }
        });

        // dirReset をインスタンスに保持（毎回生成しない）
        this.dirReset = () => {
            input.keys.Right = input.keys.Left = input.keys.Up = input.keys.Down = false;
        };

        //タッチ開始
        div.addEventListener("touchstart", (e) => {
            e.preventDefault();
            this.isTouching = true;
            this.originX = e.targetTouches[0].clientX;
            this.originY = e.targetTouches[0].clientY;
        }, { passive: false });

        //タッチ移動（軽量化版）
        div.addEventListener("touchmove", (e) => {
            e.preventDefault();
            if (!this.isTouching) return;

            this.dirReset();

            const posX = e.targetTouches[0].clientX;
            const posY = e.targetTouches[0].clientY;

            const dx = posX - this.originX;
            const dy = posY - this.originY;

            const absX = Math.abs(dx);
            const absY = Math.abs(dy);

            //遊び
            if (absX < this.emptySpace && absY < this.emptySpace) return;

            //最大半径を超えたら origin を更新
            if (absX * absX + absY * absY > this.maxRadius * this.maxRadius) {
                const len = Math.sqrt(absX * absX + absY * absY);
                this.originX = posX - dx / len * this.maxRadius;
                this.originY = posY - dy / len * this.maxRadius;
            }

            //左右優先
            if (absX > absY) {
                input.keys.Left  = dx < 0;
                input.keys.Right = dx > 0;

                if (absY * 2 > absX) {
                    input.keys.Up   = dy < 0;
                    input.keys.Down = dy > 0;
                }
            } else {
                input.keys.Up   = dy < 0;
                input.keys.Down = dy > 0;

                if (absX * 2 > absY) {
                    input.keys.Left  = dx < 0;
                    input.keys.Right = dx > 0;
                }
            }
        }, { passive: false });

        //タッチ終了
        div.addEventListener("touchend", () => {
            this.dirReset();
            this.isTouching = false;
        }, { passive: true });
    }
}

/******************************************************
 * アクションボタン（最適化版）
 ******************************************************/
class ActBtn {
    constructor(parent, input, key, name, style) {
        const div = document.createElement('div');
        div.className = "button";
        parent.appendChild(div);

        div.style.width = style.width;
        div.style.height = style.height;
        div.style.right = style.right;
        div.style.top = style.top;
        div.style.borderRadius = style.borderRadius;
        div.style.borderColor = style.borderColor;

        const p = document.createElement('p');
        p.innerHTML = name;
        p.style.color = style.color;
        div.appendChild(p);

        div.addEventListener("touchstart", (e) => {
            e.preventDefault();
            input.keys[key] = true;
        }, { passive: false });

        div.addEventListener("touchend", () => {
            input.keys[key] = false;
        }, { passive: true });
    }
}
