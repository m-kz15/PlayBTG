window.onload = function() {
	game = new Core(View_W * PixelSize, View_H * PixelSize);
	game.fps = 60; //画面の更新頻度
	game.time = 0;
	game.preload(
		'../image/ObjectImage/tank2.png',
		'../image/ObjectImage/cannon.png',
		'../image/ObjectImage/brown.png',
		'../image/ObjectImage/browncannon.png',
		'../image/ObjectImage/gray.png',
		'../image/ObjectImage/graycannon.png',
		'../image/ObjectImage/green.png',
		'../image/ObjectImage/greencannon.png',
		'../image/ObjectImage/elitered.png',
		'../image/ObjectImage/eliteredcannon.png',
		'../image/ObjectImage/red.png',
		'../image/ObjectImage/redcannon.png',
		'../image/ObjectImage/elite.png',
		'../image/ObjectImage/elitecannon.png',
		'../image/ObjectImage/elitegreen.png',
		'../image/ObjectImage/elitegreencannon.png',
		'../image/ObjectImage/snow.png',
		'../image/ObjectImage/snowcannon.png',
		'../image/ObjectImage/sand.png',
		'../image/ObjectImage/sandcannon.png',
		'../image/ObjectImage/pink.png',
		'../image/ObjectImage/pinkcannon.png',
		'../image/ObjectImage/abnormal.png',
		'../image/ObjectImage/abnormalcannon.png',
		'../image/ObjectImage/meisai.png',
		'../image/ObjectImage/meisaicannon.png',
		'../image/ObjectImage/Abyssal.png',
		'../image/ObjectImage/AbyssalCannon.png',
		'../image/ObjectImage/R2.png',
		'../image/ObjectImage/R3.png',
		'../image/ObjectImage/mark.png',
		'../image/ObjectImage/block.png',
		'../image/ObjectImage/block_top.png',
		'../image/MapImage/map0.png',
		'../sound/mini_bomb1.mp3',
		'../sound/mini_bomb2.mp3',
		'../sound/putting_a_book2.mp3',
		'../sound/putting_a_large_bag2.mp3',
		'../sound/car_door_C1.mp3',
		'../sound/s_car_door_O2.wav',
		'../sound/s_car_trunk_O.wav',
		'../sound/Sample_0000.wav',
		'../sound/Sample_0003.wav',
		'../sound/Sample_0004.wav',
		'../sound/Sample_0009.wav',
		'../sound/Sample_0010.wav',
		'../sound/start.mp3',
		'../sound/end.mp3',
		'../sound/success.mp3',
		'../sound/failed.mp3',
		'../sound/result.mp3',
		'../sound/RoundStart.mp3',
		'../sound/ExtraTank.mp3',
		'../sound/powerup.wav',
		'../sound/base.mp3',
		'../sound/fire.mp3',
		'../sound/TITLE.mp3',
		'../sound/FIRST.mp3',
		'../sound/SECOND.mp3',
		'../sound/THIRD.mp3',
		'../sound/FOURTH.mp3',
		'../sound/FIVE.mp3',
		'../sound/SIXTH.mp3',
		'../sound/SEVENTH.mp3',
		'../sound/EIGHTH.mp3',
		'../sound/NINTH.mp3',
		'../sound/TENTH.mp3',
		'../sound/ELEVENTH.mp3'
	);
	game.enableHybridFixedLoop({
		useCanvas: false,
        autoRenderSkip: true
	});

	inputManager = new InputManager();

	let vh = (window.innerHeight / ((PixelSize * View_H)));
	if (window.innerWidth < game.width * vh) {
		vh = (window.innerWidth / ((PixelSize * View_W) + 128));
	}
	game.scale = vh;

	stageScreen = document.getElementById('enchant-stage');
	stageScreen.style.display = "block";

	ScreenMargin = ((window.innerWidth - stageScreen.clientWidth) / 2);
	stageScreen.style.position = "absolute";
	stageScreen.style.left = ScreenMargin + "px";
	game._pageX = ScreenMargin;

	var canStart = false;

	if (navigator.userAgent.match(/iPhone|iPad|Android/)) {
		if (Math.abs(window.orientation) == 90) {
			canStart = true;
		} else {
			alert("このゲームは横向きで遊んで下さい\r\n※画面を横向きにしないとゲームは始まりません。");
		}
	} else {
		canStart = true;
	}

	if (canStart) {
		decodeAllImages(game).then(() => {
			if (DebugFlg) {
			game.debug();
			} else {
				game.start();
			}
		});
	}

	game.onload = function() {
		var script = document.createElement("script");
		script.src = stagePath[stageNum];
		script.id = 'stage_' + stageNum;
		head[0].appendChild(script);

		BGM = game.assets['../sound/TITLE.mp3'];
		// 起動時に設定を読み込む
		AudioManager.loadSettings();

		game.replaceScene(new SetUpScene());
	};

	game.onenterframe = function() {
		if (game.time % 10 == 0 && WorldFlg) {
			window.focus();
		}
	}
};
/*if (navigator.userAgent.match(/iPhone/)) {
	window.addEventListener('orientationchange', function() {
		stageScreen = document.getElementById('enchant-stage');
		let vh = (window.innerHeight / ((PixelSize * View_H)));
		if (window.innerWidth < game.width * vh) {
			vh = (window.innerWidth / ((PixelSize * View_W) + 128));
		}
		//console.log(vh);
		game.scale = vh;
		ScreenMargin = ((window.innerWidth - stageScreen.clientWidth) / 2);
		stageScreen.style.position = "absolute";
		stageScreen.style.left = ScreenMargin + "px";
		game._pageX = ScreenMargin;
	})
}
window.onresize = function() {
	stageScreen = document.getElementById('enchant-stage');
	let vh = (window.innerHeight / ((PixelSize * View_H)));
	if (window.innerWidth < game.width * vh) {
		vh = (window.innerWidth / ((PixelSize * View_W) + 128));
	}
	//console.log(vh);
	game.scale = vh;
	ScreenMargin = ((window.innerWidth - stageScreen.clientWidth) / 2);
	stageScreen.style.position = "absolute";
	stageScreen.style.left = ScreenMargin + "px";
	game._pageX = ScreenMargin;
};*/
// --- iOS 100vh 問題対策（必須） ---
function fixViewport() {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
}
window.addEventListener('resize', fixViewport);
fixViewport();

// --- 画面リサイズ処理を1つに統合 ---
function adjustGameScreen() {
    stageScreen = document.getElementById('enchant-stage');

    // iOS Safari の innerHeight が不安定な場合はリトライ
    if (window.innerHeight < 50) {
        setTimeout(adjustGameScreen, 100);
        return;
    }

    // ゲーム画面のスケール計算
    let vh = window.innerHeight / (PixelSize * View_H);

    // 横幅が足りない場合の補正（+128 はあなたのUI幅）
    const needWidth = (PixelSize * View_W) + 128;
    if (window.innerWidth < needWidth * vh) {
        vh = window.innerWidth / needWidth;
    }

    // スケール適用
    game.scale = vh;

    // DOM 反映後に margin を計算（1フレーム遅らせる）
    requestAnimationFrame(() => {
        const w = stageScreen.clientWidth;
        const margin = (window.innerWidth - w) / 2;

        stageScreen.style.position = "absolute";
        stageScreen.style.left = margin + "px";
        game._pageX = margin;
    });
}

// --- iOS / Android / PC 全対応のイベント設定 ---
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);

if (isIOS) {
    window.addEventListener('orientationchange', () => {
        // iOS は回転直後に innerHeight が不安定 → 少し待つ
        setTimeout(adjustGameScreen, 200);
    });
}

window.addEventListener('resize', adjustGameScreen);

// --- 初回実行 ---
window.addEventListener('load', adjustGameScreen);
