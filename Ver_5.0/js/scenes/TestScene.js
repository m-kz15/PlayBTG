var TestScene = Class.create(Scene, {

        initialize: function () {
            Scene.call(this);
            this.backgroundColor = "white";
            this.time = 0;
		this.area = null;
		this.dcnt = 1;
            this.skipcnt = 0;
            now_scene = this;

            // -----------------------------
            // 可視状態変化イベント登録
            // -----------------------------
            this.setupVisibilityHandler();

            // -----------------------------
            // ステージデータ読み込み
            // -----------------------------
            stageData = expandStageData(LoadStage()[stageRandom]);

            // -----------------------------
            // 物理ワールド
            // -----------------------------
            this.world = new PhysicsWorld(0, 0);

            // -----------------------------
            // グループ生成
            // -----------------------------
            this.createGroups();

            // -----------------------------
            // マップ生成
            // -----------------------------
            this.backgroundMap = new MainMap(this);

            // -----------------------------
            // 壁・障害物生成
            // -----------------------------
            this.createWallsAndObstacles();

            // -----------------------------
            // グループをシーンに追加
            // -----------------------------
            this.addGroupsToScene();

            // -----------------------------
            // フィルターマップ
            // -----------------------------
            this.filterMap = new FillterMap(this);
            if (DebugFlg) this.filterMap.opacity = 0;

            SetObs(this, this.backgroundMap.collisionData);
            //SetRefs(this, this.backgroundMap.collisionData);

            // -----------------------------
            // プレイヤー生成
            // -----------------------------
            this.spawnPlayer();

            // -----------------------------
            // 敵戦車生成
            // -----------------------------
            this.spawnEnemies();

            // -----------------------------
            // UI 生成
            // -----------------------------
            this.createUI();

            // -----------------------------
            // BGM 再生
            // -----------------------------
            this.startBGM();

            // -----------------------------
            // フェードイン
            // -----------------------------
            new FadeIn(this);

            // -----------------------------
            // メインループ
            // -----------------------------
            this.onenterframe = this.mainLoop.bind(this);

            return this;
        },
        // -----------------------------
        // 可視状態変化イベント登録
        // -----------------------------
        setupVisibilityHandler: function () {

            const onHidden = () => {

                if (document.hidden) {
                    // ポーズ条件
                    if (gameStatus == 0 && game.time > 250) {
                        if (!(game.currentScene instanceof PauseScene)) {
                            new PauseScene(this);
                        }
                    }

                }
            };

            // TestScene 入場時にイベント登録
            this.addEventListener("enter", () => {
                document.addEventListener("visibilitychange", onHidden);
            });

            // TestScene 退出時にイベント解除
            this.addEventListener("exit", () => {
                document.removeEventListener("visibilitychange", onHidden);
            });
        },

        // -----------------------------
        // グループ生成
        // -----------------------------
        createGroups: function () {
            worldGroup = new WorldGroup();
            this.MarkGroup = new Group();
            this.BomGroup = new Group();
            this.TankGroup = new Group();
            this.BulletGroup = new Group();
            this.FireGroup = new Group();
            this.CannonGroup = new Group();
            this.BlockGroup = new Group();
            this.SparkGroup = new Group();
        },

        // -----------------------------
        // 壁・障害物生成
        // -----------------------------
        createWallsAndObstacles: function () {

            this.grid = [];
            let fy = 0;

            // 外枠の壁
            new Wall(Stage_W - 2, 1, 1, 1, 'Top', this);
            new Wall(Stage_W - 2, 1, 1, Stage_H - 1, 'Bottom', this);
            new Wall(1, Stage_H - 2, 0, 1, 'Left', this);
            new Wall(1, Stage_H - 2, Stage_W - 1, 1, 'Right', this);

            // マップデータから壁・障害物生成
            this.backgroundMap.collisionData.forEach(row => {

                this.grid[fy] = [];
                let wallStartX = null;
                let wallLength = 0;

                row.forEach((col, j) => {

                    this.grid[fy][j] = (col === 0) ? 0 : 1;

                    if (col === 1) {

                        // 連続壁の開始
                        if (wallStartX === null) {
                            wallStartX = j;
                            wallLength = 1;
                        } else {
                            wallLength++;
                        }

                    } else {

                        // 連続壁の終了 → まとめて生成
                        if (wallStartX !== null) {
                            new Wall(wallLength, 1, wallStartX, fy, 'block', this);
                            wallStartX = null;
                            wallLength = 0;
                        }

                        // その他障害物
                        if (DebugFlg){
						if (col === 2) new Avoid(j, fy, this);
					}
                        if (col === 3) new Hole(j, fy, this);
                        if (col === 5) new Block(j, fy, this);
                    }
                });

                // 行末の連続壁処理
                if (wallStartX !== null) {
                    new Wall(wallLength, 1, wallStartX, fy, 'block', this);
                }

                fy++;
            });
        },

        // -----------------------------
        // グループをシーンに追加
        // -----------------------------
        addGroupsToScene: function () {
            this.addChild(worldGroup); // MainMap より上に重ねる
            worldGroup.addChild(this.MarkGroup);
            worldGroup.addChild(this.BomGroup);
            worldGroup.addChild(this.TankGroup);
            worldGroup.addChild(this.BulletGroup);
            worldGroup.addChild(this.FireGroup);
            worldGroup.addChild(this.CannonGroup);
            worldGroup.addChild(this.SparkGroup);
            worldGroup.addChild(this.BlockGroup);
        },
            // -----------------------------
        // プレイヤー生成
        // -----------------------------
        spawnPlayer: function () {
            // プレイヤー戦車
            tankEntity.push(
                new Entity_Type0(
                    stageData[3][0],
                    stageData[3][1],
                    playerType,
                    0,
                    this
                )
            );
        },

        // -----------------------------
        // 敵戦車生成
        // -----------------------------
        spawnEnemies: function () {

            for (let i = 4; i < Object.keys(stageData).length; i++) {

                // 特殊条件：ランダムで11番戦車に差し替え
                if (
                    (Math.floor(Math.random() * 10) == 0 &&
                        stageNum > 10 &&
                        i == 4 &&
                        stageNum % 5 != 4) ||
                    stageData[i][2] == 11
                ) {
                    stageData[i][2] = 11;
                }

                // リトライでない場合
                if (!retryFlg) {
                    this.spawnEnemyNormal(i);
                }
                // リトライ時
                else {
                    this.spawnEnemyRetry(i);
                }
            }
		const cats = new Set([playerType]);
		for (let i = 4; i < Object.keys(stageData).length; i++) cats.add(stageData[i][2]);
		let k = 0;
		cats.forEach(c => setTimeout(() => getExplosionFrames(c), 300 * (k++)));
        },

        // -----------------------------
        // 通常時の敵生成
        // -----------------------------
        spawnEnemyNormal: function (i) {

            let x = stageData[i][0];
            let y = stageData[i][1];
            let type = stageData[i][2];
            let idx = i - 3;

            switch (type) {
                case 0:
                case 8:
                    tankEntity.push(new Entity_Type10(x, y, type, idx, this));
                    break;
                case 1:
                case 6:
                    tankEntity.push(new Entity_Type5(x, y, type, idx, this));
                    break;
                case 2:
                case 4:
                    tankEntity.push(new Entity_Type1(x, y, type, idx, this));
                    break;
                case 3:
                case 7:
                    tankEntity.push(new Entity_Type2(x, y, type, idx, this));
                    break;
                case 5:
                    tankEntity.push(new Entity_Type3(x, y, type, idx, this));
                    break;
                case 9:
                    tankEntity.push(new Entity_Type4(x, y, type, idx, this));
                    break;
                case 10:
                    tankEntity.push(new Entity_Type6(x, y, type, idx, this));
                    break;
                case 11:
                    tankEntity.push(new Entity_Type7(x, y, type, idx, this));
                    break;
                case 12:
                    tankEntity.push(new Entity_Type8(x, y, type, idx, this));
                    break;
                case 13:
                    tankEntity.push(new Entity_Type9(x, y, type, idx, this));
                    break;
            }

            tankColorCounts[type]++;
        },

        // -----------------------------
        // リトライ時の敵生成
        // -----------------------------
        spawnEnemyRetry: function (i) {

            let x = stageData[i][0];
            let y = stageData[i][1];
            let type = stageData[i][2];
            let idx = i - 3;

            // すでに倒した敵は復活しない
            if (deadTank[idx] === false) {
                this.spawnEnemyNormal(i);
            } else {
                // ダミーを置いておく
                tankEntity.push(new Sprite({ width: 1, height: 1, x: -100, y: -100 }));
                deadFlgs.push(true);
                destruction++;
            }
        },

        // -----------------------------
        // UI 生成
        // -----------------------------
        createUI: function () {
            new PlayerLabel(tankEntity[0]);

            // カウントダウン
            new ViewCountDown();

            // 残機表示
            this.remaining = new ViewRemaining();

            // 自機ステータス表示（アイテム有効時のみ）
            this.playerStatus = usePowerUpItem ? new ViewPlayerStatus() : null;

            // ポーズ説明
            this.pauseText = new ViewText(
                this,
                'Pause',
                { width: 28 * 13.5, height: 28 },
                { x: 32, y: 16 },
                '',
                'bold 28px sans-serif',
                'white',
                'left',
                false
            );

            if (navigator.userAgent.match(/iPhone|iPad|Android/)) {
                this.pauseText.text = 'PAUSEボタンで一時停止<br>操作方法確認';
            } else {
                this.pauseText.text = 'Escキーで一時停止<br>操作方法確認';
            }
        },

        // -----------------------------
        // BGM 開始
        // -----------------------------
        startBGM: function () {
            BGM = game.assets['../sound/start.mp3'];
		AudioManager.playBgm(BGM, 0.2);
        },
        // -----------------------------
        // メインループ
        // -----------------------------
        mainLoop: function () {
            game.time++;

            // BGM 切替（敵の色で決定）
            this.updateBGMIndex();

            // 開始演出
            this.handleStartSequence();

            // BGM ループ処理
            this.handleBGMLoop();

            // 物理処理
            if (WorldFlg) {
                this.world.step(game.fps);
                this.time++;

                // ポーズ
                this.handlePauseInput();

                // 勝敗判定
                if (!resultFlg) {
                    this.handleGameProgress();
                }
                // リザルト処理
                else {
                    this.handleResultSequence();
                }

                // 衝突更新
                this.handleCollisionUpdates();

			BulAimLite.list.forEach(a => a.update());
			PlayerBulAimLite.list.forEach(a => a.update());
            }
        },

        // -----------------------------
        // BGM インデックス更新
        // -----------------------------
        updateBGMIndex: function () {

            if (tankColorCounts[13] > 0) BNum = 12;
            else if (tankColorCounts[12] > 0) BNum = 11;
            else if (tankColorCounts[11] > 0) BNum = 10;
            else if (tankColorCounts[8] > 0) BNum = 7;
            else if (tankColorCounts[6] > 0) BNum = 5;
            else if (tankColorCounts[10] > 0) BNum = 9;
            else if (tankColorCounts[9] > 0) BNum = 8;
            else if (tankColorCounts[7] > 0) BNum = 6;
            else if (tankColorCounts[5] > 0) BNum = 4;
            else if (tankColorCounts[4] > 0) BNum = 3;
            else if (tankColorCounts[3] > 0) BNum = 2;
            else if (tankColorCounts[2] > 0) BNum = 1;
            else BNum = 0;
        },

        // -----------------------------
        // 開始演出
        // -----------------------------
        handleStartSequence: function () {

            if (game.time == 210 &&
                !complete && !victory && !defeat && !resultFlg) {

                WorldFlg = true;
                this.remaining._Add();
                if (this.playerStatus) this.playerStatus._Add();

                new ViewMessage(
                    this,
                    'Message',
                    { width: 640, height: 64 },
                    { x: PixelSize * 5, y: PixelSize * 6 },
                    'S T A R T',
                    'bold 64px "Arial"',
                    'yellow',
                    'center',
                    60
                );

                this.pauseText._Output();
            }
        },

        // -----------------------------
        // BGM ループ処理
        // -----------------------------
        handleBGMLoop: function () {

            if (gameStatus == 0) {
                if (BGM.currentTime == BGM.duration) {
                    BGM = game.assets[BGMs[BNum]];
                    BGM.currentTime = 0;
				AudioManager.playBgm(BGM);
                    if (game.time > 250) BGM.currentTime = 0.01;
                }
            }
        },

        // -----------------------------
        // ポーズ入力
        // -----------------------------
        handlePauseInput: function () {

            if (inputManager.checkButton("Start") == inputManager.keyStatus.DOWN &&
                gameStatus == 0 &&
                game.time > 250) {

                new PauseScene(this);
            }
        },

        // -----------------------------
        // ゲーム進行（勝敗判定）
        // -----------------------------
        handleGameProgress: function () {

            // 勝利条件
            if (gameStatus == 0) {

                // 全敵撃破
                if (destruction == tankEntity.length - 1 &&
                    zanki > 0 &&
                    !deadFlgs[0]) {

                    this.handleVictory();
                }

                // プレイヤー死亡
                else if (deadFlgs[0]) {
                    this.handleDefeat();
                }
			/*else{
				var x = (game.width / 2) - (tankEntity[0].x + tankEntity[0].width / 2);
				var y = (game.height / 2) - (tankEntity[0].y + tankEntity[0].height / 2);

				// 40x30マスの端より外側が表示されないようにカメラ位置を制限
				var mapWidth = this.backgroundMap.width;  // 2560px
				var mapHeight = this.backgroundMap.height; // 1920px

				x = Math.min(0, Math.max(game.width - mapWidth, x));
				y = Math.min(0, Math.max(game.height - mapHeight, y));

				// ステージグループの位置を更新
				this.x = x;
				this.y = y;
			}*/
            }

            // 勝利後の遷移
            else if (gameStatus == 1) {
                this.handleVictoryTransition();
            }

            // 敗北後の遷移
            else if (gameStatus == 2) {
                this.handleDefeatTransition();
            }
        },

        // -----------------------------
        // 勝利処理
        // -----------------------------
        handleVictory: function () {

            playerLife = tankEntity[0].life % Categorys.Life[tankEntity[0].category];
		AudioManager.stopBgm();

            // 色カウント加算
            for (let i = 4; i < Object.keys(stageData).length; i++) {
                colors[stageData[i][2]] += 1;
            }

            // 次ステージ読み込み
            let script = document.createElement("script");
            script.src = stagePath[stageNum + 1];
            script.id = 'stage_' + (stageNum + 1);
            head[0].appendChild(script);

            gameStatus = 1;

            // 20ステージごとのボスクリア
            if (stageNum % 20 == 19) {

                this.removeChild(this.remaining);
                if (this.playerStatus) this.removeChild(this.playerStatus);
                this.removeChild(this.pauseText);

                complete = true;
                resultFlg = true;
                score += destruction;
                this.time = 0;

                this.area = new SetArea({ x: 0, y: 0 }, 'Result');
                new ViewText(
                    this.area.head,
                    'Title',
                    { width: 784, height: 60 },
                    { x: 146, y: 64 },
                    'ミッションコンプリート！',
                    'bold 60px "Arial"',
                    'yellow',
                    'center',
                    true
                );
            }

            // 通常クリア
            else {
                victory = true;
                this.time = 0;

                new ViewText(
                    this,
                    'Title',
                    { width: 720, height: 64 },
                    { x: 360, y: 300 },
                    'ミッションクリア！',
                    'bold 60px "Arial"',
                    'red',
                    'left',
                    true
                );

                new ViewScore(this);
            }

            // クリアステージ更新
            if (TotalRepository.data.ClearStageNum < stageNum) {
                TotalRepository.data.ClearStageNum = stageNum;
                TotalRepository.save();
            }
        },

        // -----------------------------
        // 敗北処理
        // -----------------------------
        handleDefeat: function () {

            playerLife = 0;
		AudioManager.stopBgm();
            defeat = true;
            gameStatus = 2;

            // 残機なし → リザルトへ
            if (zanki <= 0) {

                this.removeChild(this.remaining);
                if (this.playerStatus) this.removeChild(this.playerStatus);
                this.removeChild(this.pauseText);

                for (let i = 4; i < Object.keys(stageData).length; i++) {
                    if (deadFlgs[i - 3]) {
                        colors[stageData[i][2]] += 1;
                    }
                }

                resultFlg = true;
                score += destruction;
                this.time = 0;

                this.area = new SetArea({ x: 0, y: 0 }, 'Result');
                new ViewText(
                    this.area.head,
                    'Title',
                    { width: 784, height: 60 },
                    { x: 146, y: 64 },
                    'ミッション終了！',
                    'bold 60px "Arial"',
                    'yellow',
                    'center',
                    true
                );
            }

            // 残機あり → リトライ
            else {
                this.time = 0;
            }
        },

        // -----------------------------
        // 勝利後の遷移
        // -----------------------------
        handleVictoryTransition: function () {

            if (this.time == 15) {
			BGM = game.assets['../sound/success.mp3'];
			AudioManager.playBgm(BGM);
            }

            if (this.time == 150) {
                new FadeOut(this);
            }

            if (this.time == 180) {

                retryFlg = false;
                score += destruction;
                deadTank = [false];
                stageNum++;
                stageRandom = -1;

                this._Remove();

                if ((stageNum + 1) % 5 == 0) {
                    game.replaceScene(new BonusScene());
                } else {
                    game.replaceScene(new StartScene());
                }
            }
        },

        // -----------------------------
        // 敗北後の遷移
        // -----------------------------
        handleDefeatTransition: function () {

            if (this.time == 15) {
			BGM = game.assets['../sound/failed.mp3'];
			AudioManager.playBgm(BGM);
            }

            if (this.time == 150) {
                new FadeOut(this);
            }

            if (this.time == 180) {
                retryFlg = true;
                this._Remove();
                game.replaceScene(new StartScene());
            }
        },

        // -----------------------------
        // リザルト処理
        // -----------------------------
        handleResultSequence: function () {

            // BGM 切替
            this.handleResultBGM();

            // リザルトフレーム表示
            if (this.time == 120) {
                new ViewFrame(this.area.body, 'Result', this.area.type.Body.size, { x: 0, y: 0 }, this.area.type.Body.color);
                new ViewFrame(this.area.body, 'Back', { width: 460, height: 56 * 13.5 }, { x: 0, y: 0 }, '#dd9');
            }

            // 色別撃破数の表示
            this.handleColorScore();

            // 総合スコア表示
            this.handleTotalScore();

            // タイトルへ / 次ステージへ
            this.handleResultButtons();
        },

        // -----------------------------
        // リザルト BGM
        // -----------------------------
        handleResultBGM: function () {

            if (this.time == 15) {
                BGM = game.assets['../sound/end.mp3'];
			AudioManager.playBgm(BGM);
                this.chgBgm = true;
            }

            else if (this.time > 100 && this.chgBgm && BGM.currentTime == BGM.duration) {
                BGM.currentTime = 0;
			AudioManager.stopBgm();
                BGM = game.assets['../sound/result.mp3'];
			AudioManager.playBgm(BGM);
                this.chgBgm = false;
            }

            else if (this.time > 100 && !this.chgBgm && BGM.currentTime == BGM.duration) {
                BGM = game.assets['../sound/result.mp3'];
                BGM.currentTime = 0;
			AudioManager.playBgm(BGM);
            }
        },

        // -----------------------------
        // 色別撃破数表示
        // -----------------------------
        handleColorScore: function () {

            if (this.time >= 120 && this.time % 15 == 0 && this.dcnt + this.skipcnt < colors.length) {

                while (colors[this.dcnt + this.skipcnt] == 0 && this.dcnt + this.skipcnt < colors.length - 1) {
                    this.skipcnt++;
                }

                if (colors[this.dcnt + this.skipcnt] > 0) {
                    new ViewText(this.area.body, 'Name',
                        { width: 280, height: 48 },
                        { x: 44, y: 52 * (this.dcnt) - 32 },
                        colorsName[this.dcnt + this.skipcnt],
                        '48px "Arial"',
                        fontColor[this.dcnt + this.skipcnt],
                        'left',
                        true
                    );

                    new ViewText(this.area.body, 'Score',
                        { width: 180, height: 48 },
                        { x: 324, y: 52 * (this.dcnt) - 32 },
                        '：' + colors[this.dcnt + this.skipcnt],
                        '48px "Arial"',
                        '#400',
                        'left',
                        true
                    );
                }

                this.dcnt++;
            }
        },

        // -----------------------------
        // 総合スコア表示
        // -----------------------------
        handleTotalScore: function () {

            if (this.time == 120 + 15 * (this.dcnt + 3)) {

                if (defeat) {
                    new ViewText(this.area.body, 'Score',
                        { width: 570, height: 64 },
                        { x: 520, y: 220 },
                        '撃破数：' + score,
                        'bold 64px "Arial"',
                        '#622',
                        'left',
                        true
                    );
                } else {
                    new ViewText(this.area.body, 'Score',
                        { width: 570, height: 64 },
                        { x: 520, y: 220 },
                        '撃破数+残機：' + (score + zanki),
                        'bold 64px "Arial"',
                        '#622',
                        'left',
                        true
                    );
                }
            }
        },

        // -----------------------------
        // リザルトボタン
        // -----------------------------
        handleResultButtons: function () {

            if (this.time >= 120 + 15 * (this.dcnt + 5)) {

                retryFlg = false;
                deadTank = [false];

                let toTitle = new ViewText(
                    this.area.body,
                    'toTitle',
                    { width: 520, height: 48 },
                    { x: 620, y: 570 },
                    '➡タイトル画面へ',
                    '40px "Arial"',
                    '#400',
                    'center',
                    false
                );

                let toProceed = new ViewText(
                    this.area.body,
                    'toProceed',
                    { width: 520, height: 48 },
                    { x: 620, y: 670 },
                    '➡さらなるステージへ...',
                    '40px "Arial"',
                    'red',
                    'center',
                    false
                );

                if (this.time == 120 + 15 * (this.dcnt + 5)) {
                    this.addChild(toTitle);
                    if (stageNum != (stagePath.length - 1) && defeat == false) {
                        this.addChild(toProceed);
                    }
                }

                toTitle.addEventListener(Event.TOUCH_START, function () {
                    game.stop();
                    location.href = "./game_unified.html";
                });

                toProceed.addEventListener(Event.TOUCH_START, function () {
                    complete = false;
				AudioManager.stopBgm();
                    new FadeOut(now_scene);
                    stageNum++;
                    now_scene._Remove();
                    game.replaceScene(new StartScene());
                });
            }
        },

        // -----------------------------
        // 衝突更新
        // -----------------------------
        handleCollisionUpdates: function () {

            if (collisionUpdates.length > 0) {

                collisionUpdates.forEach(u => {
                    now_scene.backgroundMap.collisionData[u.y][u.x] = u.value;
                });

                collisionUpdates = [];
            }
        },
            // -----------------------------
        // 子要素削除（元コード完全維持）
        // -----------------------------
        _Remove: function () {
            destroyPhySprites(this);
            while (this.firstChild) {
                if (this.firstChild instanceof enchant.box2d.PhySprite) {
                    this.firstChild.destroy();
                }
                this.removeChild(this.firstChild);
            }
		RefAimLite.collection.forEach(e => e.remove());
		RefAimLite.collection.length = 0;
		BulAimLite.list.forEach(e => e.remove());
		BulAimLite.list.length = 0;
		PlayerBulAimLite.list.forEach(e => e.remove());
		PlayerBulAimLite.list.length = 0;
		AimLite.list.forEach(e => e.remove());
		AimLite.list.length = 0;
		RefObjects.collection.length = 0;
        }
    });
