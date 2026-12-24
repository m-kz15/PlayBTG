// ======================================================================
// state.js : 状態変数（ゲーム中に値が変わるもの）
// ======================================================================

// ----- サウンド -----

var BGM;

var BNum = 0; //現在のbgmの番号変数

// ----- プレイヤー・モード -----

var zanki = 5;
var gameMode = 0;
var score = 0;
var playerType = 0;
var playerLife = 0;
var useLifeSystem = false; // true: 体力制モード / false: 撃破数制モード
var usePowerUpItem = false; // true: パワーアップアイテム有効 / false: パワーアップアイテム無効

// ----- ステージ進行 -----

var stageNum = 0;
var totalStageNum = -1;
var stageData;
var stageRandom = -1;

var gameStatus = 0;

var destruction = 0; //ステージごとの撃破数

// パワーアップ値
var itemBonus = { bulMax: 0, shotSpeed: 0, moveSpeed: 0 };

// ----- 画面・システム -----

var head = document.getElementsByTagName("head");

var game;
var now_scene;
var inputManager;
var stageScreen;
var worldGroup; // ステージ上の物体をまとめるグループ（TestSceneで生成）
var ScreenMargin = 120;

// ----- 各種フラグ -----

var WorldFlg = false;
var complete = false;
var victory = false;
var defeat = false;
var resultFlg = false;
var titleFlg = false;
var retryFlg = false;

var ActiveFlg = false;

// ----- 戦車の管理 -----

var tankEntity = []; //敵味方の戦車情報を保持する配列
var deadFlgs = [];
var deadTank = [false];
var colors = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; //戦車の色を数える配列
var tankColorCounts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; //配色ごとの敵戦車残数格納配列

// ----- 当たり判定の更新予約 -----

let collisionUpdates = [];

function scheduleCollisionUpdate(x, y, value) {
    collisionUpdates.push({ x, y, value });
}
