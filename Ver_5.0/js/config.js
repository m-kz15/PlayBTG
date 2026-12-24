// ======================================================================
// config.js : 定数・設定値（ゲーム中に書き換えないもの）
// ======================================================================

// ----- 画面サイズ・デバッグ -----

const Cell = 4;
const Quarter = 16;
const PixelSize = Quarter * Cell;
// 画面(描画)サイズ：マス数
const View_W = 20;
const View_H = 15;
// ステージサイズ：マス数（当たり判定・経路探索はこちらを使う）
const Stage_W = 21;
const Stage_H = 16;
// ステージ全体を画面の左上へずらす量(px)
const StageOffsetX = -32;
const StageOffsetY = -32;
const DebugFlg = false;

// ----- 保存データのキー -----

var key = "BTG_PlayData_Ver5";
var totalKey = "BTG_TotalData_Ver5";

// ----- 戦車の表示名・表示色・解放条件 -----

var colorsName = [ //各戦車の表示名格納配列
	"Player", //0
	"Brown", //1
	"Gray", //2
	"Green", //3
	"Red", //4
	"EliteGray ", //5
	"EliteGreen", //6
	"Snow", //7
	"EliteRed", //8
	"Pink", //9
	"Sand", //10
	"Black", //11
	"Dazzle", //12
	"Abysal" //13
]
let fontColor = [ //各戦車の表示色格納配列
	'blue',
	'saddlebrown',
	'lightslategray',
	'lime',
	'red',
	'darkslategray',
	'green',
	'lightcyan',
	'crimson',
	'pink',
	'coral',
	'black',
	'maroon',
	'darkblue'
];
let changePermitNum = [
	0,	//0
	0,	//1
	2,	//2
	4,	//3
	7,	//4
	9,	//5
	14,	//6
	15,	//7
	39,	//8
	30,	//9
	47,	//10
	79,	//11
	99,	//12
	99	//13
];

// ----- BGM -----

var BGMs = [ //bgm指定用配列
	'../sound/FIRST.mp3', //brown
	'../sound/SECOND.mp3', //gray
	'../sound/THIRD.mp3', //green
	'../sound/FOURTH.mp3', //red
	'../sound/SEVENTH.mp3', //elitegray
	'../sound/TENTH.mp3', //elitegreen
	'../sound/SIXTH.mp3', //snow
	'../sound/FIVE.mp3', //elitered
	'../sound/NINTH.mp3', //pink
	'../sound/EIGHTH.mp3', //sand
	'../sound/TENTH.mp3', //black
	'../sound/ELEVENTH.mp3', //dazzle
	'../sound/ELEVENTH.mp3' //abysal
];

//---ステータス----------------------------------------------------------------------------
const Categorys = {
	Image: [
		{ tank: '../image/ObjectImage/tank2.png', cannon: '../image/ObjectImage/cannon.png' }, //player
		{ tank: '../image/ObjectImage/brown.png', cannon: '../image/ObjectImage/browncannon.png' }, //brown
		{ tank: '../image/ObjectImage/gray.png', cannon: '../image/ObjectImage/graycannon.png' }, //gray
		{ tank: '../image/ObjectImage/green.png', cannon: '../image/ObjectImage/greencannon.png' }, //green
		{ tank: '../image/ObjectImage/red.png', cannon: '../image/ObjectImage/redcannon.png' }, //red
		{ tank: '../image/ObjectImage/elite.png', cannon: '../image/ObjectImage/elitecannon.png' }, //elitegray
		{ tank: '../image/ObjectImage/elitegreen.png', cannon: '../image/ObjectImage/elitegreencannon.png' }, //elitegreen
		{ tank: '../image/ObjectImage/snow.png', cannon: '../image/ObjectImage/snowcannon.png' }, //snow
		{ tank: '../image/ObjectImage/elitered.png', cannon: '../image/ObjectImage/eliteredcannon.png' }, //elitered
		{ tank: '../image/ObjectImage/pink.png', cannon: '../image/ObjectImage/pinkcannon.png' }, //pink
		{ tank: '../image/ObjectImage/sand.png', cannon: '../image/ObjectImage/sandcannon.png' }, //sand
		{ tank: '../image/ObjectImage/abnormal.png', cannon: '../image/ObjectImage/abnormalcannon.png' }, //black
		{ tank: '../image/ObjectImage/meisai.png', cannon: '../image/ObjectImage/meisaicannon.png' }, //dazzle
		{ tank: '../image/ObjectImage/Abyssal.png', cannon: '../image/ObjectImage/AbyssalCannon.png' } //abysal
	],
	BodyScale: [
		[1.0, 1.0], //Player
		[1.0, 1.0], //brown
		[1.0, 1.0], //gray
		[1.0, 1.0], //green
		[1.0, 1.0], //red
		[1.0, 1.0], //elitegray
		[1.0, 1.0], //elitegreen
		[1.0, 1.0], //snow
		[1.0, 1.0], //elitered
		[1.0, 1.0], //pink
		[1.0, 1.0], //sand
		[1.0, 1.0], //random
		[1.1, 1.1], //dazzle
		[1.1, 1.1] //abysal
	],
	CannonScale: [
		[1.0, 1.0], //Player
		[1.0, 1.0], //brown
		[1.0, 1.0], //gray
		[1.0, 1.0], //green
		[1.0, 1.0], //red
		[1.0, 1.0], //elitegray
		[1.0, 1.0], //elitegreen
		[1.0, 1.0], //snow
		[1.0, 1.0], //elitered
		[1.0, 1.0], //pink
		[1.0, 1.0], //sand
		[1.0, 1.0], //random
		[1.1, 1.1], //dazzle
		[1.3, 1.1] //abysal
	],
	WeakScale: [
		[0.6, 0.6], //Player
		[1.0, 1.0], //brown
		[1.0, 1.0], //gray
		[1.0, 1.0], //green
		[1.0, 1.0], //red
		[1.0, 1.0], //elitegray
		[1.0, 1.0], //elitegreen
		[1.0, 1.0], //snow
		[1.0, 1.0], //elitered
		[1.0, 1.0], //pink
		[1.0, 1.0], //sand
		[1.0, 1.0], //random
		[0.8, 0.8], //dazzle
		[0.8, 0.8] //abysal
	],
	AroundScale: [
		[1.0, 1.0], //Player
		[1.0, 1.0], //brown
		[1.0, 1.0], //gray
		[1.0, 1.0], //green
		[1.0, 1.0], //red
		[1.5, 1.5], //elitegray
		[1.0, 1.0], //elitegreen
		[1.0, 1.0], //snow
		[1.4, 1.4], //elitered
		[1.0, 1.0], //pink
		[1.0, 1.0], //sand
		[1.6, 1.6], //random
		[1.5, 1.5], //dazzle
		[1.6, 1.6] //abysal
	],
	// 体力制モード用のHP値（useLifeSystem == true のとき使用）
	LifeHP: [
		50, //Player
		10, //brown
		10, //gray
		15, //green
		20, //red
		28, //elitegray
		10, //elitegreen
		23, //snow
		18, //elitered
		42, //pink
		30, //sand
		20, //random
		50, //dazzle
		60 //abysal
	],
	// 撃破制モード用の耐久値（useLifeSystem == false のとき使用）
	LifeCount: [
		1, //Player
		1, //brown
		1, //gray
		1, //green
		1, //red
		1, //elitegray
		1, //elitegreen
		1, //snow
		1, //elitered
		1, //pink
		1, //sand
		1, //random
		3, //dazzle
		3 //abysal
	],
	// 実行時参照用（useLifeSystemで切り替え）
	get Life() {
		return useLifeSystem ? this.LifeHP : this.LifeCount;
	},
	MaxBullet: [
		5, //Player
		1, //brown
		2, //gray
		1, //green
		5, //red
		4, //elitegray
		3, //elitegreen
		2, //snow
		3, //elitered
		6, //pink
		3, //sand
		1, //random
		5, //dazzle
		4 //abysal
	],
	MaxRef: [
		1, //Player
		1, //brown
		1, //gray
		0, //green
		0, //red
		1, //elitegray
		2, //elitegreen
		1, //snow
		1, //elitered
		0, //pink
		0, //sand
		0, //random
		1, //dazzle
		0 //abysal
	],
	ShotSpeed: [
		10, //Player
		8, //brown
		8, //gray
		16, //green
		10, //red
		12, //elitegray
		18, //elitegreen
		14, //snow
		10, //elitered
		11, //pink
		12, //sand
		28, //random
		13, //dazzle
		13 //abysal
	],
	FireLate: [
		9, //Player
		30, //brown
		40, //gray
		25, //green
		20, //red
		45, //elitegray
		10, //elitegreen
		30, //snow
		16, //elitered
		6, //pink
		36, //sand
		10, //random
		30, //dazzle
		24 //abysal
	],
	MaxBom: [
		2, //Player
		0, //brown
		0, //gray
		0, //green
		0, //red
		0, //elitegray
		0, //elitegreen
		0, //snow
		1, //elitered
		0, //pink
		1, //sand
		0, //random
		0, //dazzle
		0 //abysal
	],
	MoveSpeed: [
		2.4, //Player
		0.0, //brown
		1.0, //gray
		1.2, //green
		2.0, //red
		1.6, //elitegray
		0.0, //elitegreen
		1.2, //snow
		1.7, //elitered
		0.0, //pink
		2.6, //sand
		2.5, //random
		2.0, //dazzle
		3.0 //abysal
	],
	BodyRotSpeed: [
		15, //Player
		5, //brown
		10, //gray
		10, //green
		15, //red
		15, //elitegray
		5, //elitegreen
		10, //snow
		8, //elitered
		10, //pink
		15, //sand
		15, //random
		10, //dazzle
		8 //abysal
	],
	CannonRotSpeed: [
		15, //Player
		1.5, //brown
		3, //gray
		5, //green
		15, //red
		8, //elitegray
		1.2, //elitegreen
		5, //snow
		8, //elitered
		5, //pink
		10, //sand
		1.2, //random
		10, //dazzle
		15 //abysal
	],
	Reload: [
		10, //Player
		12, //brown
		120, //gray
		120, //green
		240, //red
		180, //elitegray
		90, //elitegreen
		360, //snow
		150, //elitered
		180, //pink
		90, //sand
		90, //random
		210, //dazzle
		180 //abysal
	],
	Critical: [
		5, //Player
		8, //brown
		10, //gray
		12, //green
		10, //red
		10, //elitegray
		10, //elitegreen
		8, //snow
		10, //elitered
		6, //pink
		10, //sand
		12, //random
		8, //dazzle
		10 //abysal
	],
	DefenceFlg: [
		[true, true, true], //Player
		[false, false, false], //brown
		[true, true, false], //gray
		[true, true, true], //green
		[true, false, true], //red
		[true, true, true], //elitegray
		[false, false, false], //elitegreen
		[true, true, true], //snow
		[true, true, true], //elitered
		[false, false, false], //pink
		[true, false, false], //sand
		[true, false, true], //random
		[true, true, true], //dazzle
		[true, true, true] //abysal
	],
	DefenceRange: [
		[400, 300, 400], //Player
		[0, 0, 0], //brown
		[300, 200, 200], //gray
		[400, 200, 150], //green
		[260, 0, 300], //red
		[360, 250, 200], //elitegray
		[0, 0, 0], //elitegreen
		[300, 200, 200], //snow
		[420, 300, 360], //elitered
		[0, 0, 0], //pink
		[250, 0, 0], //sand
		[500, 0, 300], //random
		[250, 300, 200], //dazzle
		[300, 300, 300] //abysal
	],
	EscapeRange: [
		[true, 400, 300, 400], //Player
		[false, 0, 0, 0], //brown
		[true, 200, 0, 0], //gray
		[true, 300, 180, 120], //green
		[true, 200, 0, 0], //red
		[true, 320, 230, 180], //elitegray
		[false, 0, 0, 0], //elitegreen
		[true, 200, 200, 180], //snow
		[true, 380, 240, 300], //elitered
		[false, 0, 0, 0], //pink
		[true, 280, 0, 0], //sand
		[true, 400, 0, 280], //random
		[true, 240, 200, 160], //dazzle
		[true, 280, 200, 160] //abysal
	],
	Distances: [
		196, //Player
		0, //brown
		0, //gray
		300, //green
		0, //red
		200, //elitegray
		0, //elitegreen
		300, //snow
		250, //elitered
		0, //pink
		150, //sand
		280, //random
		250, //dazzle
		224 //abysal
	]
};

// ----- ステージファイル -----

const stagePath = [
	'../js/stages/stage0.js',
	'../js/stages/stage1.js',
	'../js/stages/stage2.js',
	'../js/stages/stage3.js',
	'../js/stages/stage4.js',
	'../js/stages/stage5.js',
	'../js/stages/stage6.js',
	'../js/stages/stage7.js',
	'../js/stages/stage8.js',
	'../js/stages/stage9.js',
	'../js/stages/stage10.js',
	'../js/stages/stage11.js',
	'../js/stages/stage12.js',
	'../js/stages/stage13.js',
	'../js/stages/stage14.js',
	'../js/stages/stage15.js',
	'../js/stages/stage16.js',
	'../js/stages/stage17.js',
	'../js/stages/stage18.js',
	'../js/stages/stage19.js'/*,
	'../js/stages/stage20.js',
	'../js/stages/stage21.js',
	'../js/stages/stage22.js',
	'../js/stages/stage23.js',
	'../js/stages/stage24.js',
	'../js/stages/stage25.js',
	'../js/stages/stage26.js',
	'../js/stages/stage27.js',
	'../js/stages/stage28.js',
	'../js/stages/stage29.js',
	'../js/stages/stage30.js',
	'../js/stages/stage31.js',
	'../js/stages/stage32.js',
	'../js/stages/stage33.js',
	'../js/stages/stage34.js',
	'../js/stages/stage35.js',
	'../js/stages/stage36.js',
	'../js/stages/stage37.js',
	'../js/stages/stage38.js',
	'../js/stages/stage39.js',
	'../js/stages/stage40.js',
	'../js/stages/stage41.js',
	'../js/stages/stage42.js',
	'../js/stages/stage43.js',
	'../js/stages/stage44.js',
	'../js/stages/stage45.js',
	'../js/stages/stage46.js',
	'../js/stages/stage47.js',
	'../js/stages/stage48.js',
	'../js/stages/stage49.js',
	'../js/stages/stage50.js',
	'../js/stages/stage51.js',
	'../js/stages/stage52.js',
	'../js/stages/stage53.js',
	'../js/stages/stage54.js',
	'../js/stages/stage55.js',
	'../js/stages/stage56.js',
	'../js/stages/stage57.js',
	'../js/stages/stage58.js',
	'../js/stages/stage59.js',
	'../js/stages/stage60.js',
	'../js/stages/stage61.js',
	'../js/stages/stage62.js',
	'../js/stages/stage63.js',
	'../js/stages/stage64.js',
	'../js/stages/stage65.js',
	'../js/stages/stage66.js',
	'../js/stages/stage67.js',
	'../js/stages/stage68.js',
	'../js/stages/stage69.js',
	'../js/stages/stage70.js',
	'../js/stages/stage71.js',
	'../js/stages/stage72.js',
	'../js/stages/stage73.js',
	'../js/stages/stage74.js',
	'../js/stages/stage75.js',
	'../js/stages/stage76.js',
	'../js/stages/stage77.js',
	'../js/stages/stage78.js',
	'../js/stages/stage79.js'*/
];

// ----- 画面レイアウト -----

const ViewConfig = {
	'Title': {
		Head: {
			position: {
				x: PixelSize * 2,
				y: PixelSize * 1
			},
			size: {
				width: PixelSize * 16,
				height: PixelSize * 13
			},
			color: '#a00'
		},
		Body: {
			position: {
				x: PixelSize * 2 + Quarter,
				y: PixelSize * 3
			},
			size: {
				width: PixelSize * 15.5,
				height: PixelSize * 10
			},
			color: '#eea'
		}
	},
	'TankList': {
		Head: {
			position: {
				x: PixelSize * 0.5,
				y: PixelSize * 0.5
			},
			size: {
				width: PixelSize * 19,
				height: PixelSize * 14
			},
			color: '#a00'
		},
		Body: {
			position: {
				x: PixelSize * 0.5,
				y: PixelSize * 3
			},
			size: {
				width: PixelSize * 19,
				height: PixelSize * 9.5
			},
			color: '#eea'
		}
	},
	'Start': {
		Head: {
			position: {
				x: PixelSize * 2,
				y: PixelSize * 3
			},
			size: {
				width: PixelSize * 16,
				height: PixelSize * 9
			},
			color: '#a00'
		},
		Body: {
			position: {
				x: PixelSize * 2,
				y: PixelSize * 3
			},
			size: {
				width: PixelSize * 16,
				height: PixelSize * 9
			},
			color: '#eea'
		}
	},
	'Bonus': {
		Head: {
			position: {
				x: PixelSize * 2,
				y: PixelSize * 3
			},
			size: {
				width: PixelSize * 16,
				height: PixelSize * 9
			},
			color: '#a00'
		},
		Body: {
			position: {
				x: PixelSize * 2,
				y: PixelSize * 3
			},
			size: {
				width: PixelSize * 16,
				height: PixelSize * 9
			},
			color: '#eea'
		}
	},
	'Result': {
		Head: {
			position: {
				x: PixelSize * 1.5,
				y: PixelSize * 0.5
			},
			size: {
				width: PixelSize * 17,
				height: PixelSize * 2.5
			},
			color: '#a00'
		},
		Body: {
			position: {
				x: PixelSize * 1.5,
				y: PixelSize * 3
			},
			size: {
				width: PixelSize * 17,
				height: PixelSize * 12
			},
			color: '#eea'
		}
	},
	'Pause': {
		Head: {
			position: {
				x: PixelSize * 0,
				y: PixelSize * 0
			},
			size: {
				width: PixelSize * 0,
				height: PixelSize * 0
			},
			color: '#000'
		},
		Body: {
			position: {
				x: PixelSize * 0,
				y: PixelSize * 9
			},
			size: {
				width: PixelSize * 20,
				height: PixelSize * 8
			},
			color: '#00000000'
		}
	}
}

//設定用
const Config = {
	//画面の解像度
	Screen: {
		Width: PixelSize * View_W, //幅
		Height: PixelSize * View_H, //高さ
		BackGroundColor: 0x444444, //背景色
	},
	Keys: { //キーボード入力
		Up: "w",
		Right: "d",
		Down: "s",
		Left: "a",
		A: "Space",
		B: "e",
		Start: "Escape"
	},
}
