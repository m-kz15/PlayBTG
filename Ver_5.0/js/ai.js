// ======================================================================
// ai.js : 敵の思考（回避・経路探索・照準）
// ======================================================================

// ----- 経路探索用の作業バッファ -----

let searchId = 1;
const visited = Array.from({ length: Stage_H }, () => Array(Stage_W).fill(0));

const qy = new Array(Stage_H * Stage_W);
const qx = new Array(Stage_H * Stage_W);
const qParent = new Array(Stage_H * Stage_W);
const qMove = new Array(Stage_H * Stage_W);

// ----- 弾の回避 -----

function Escape_Rot4(from, to, value) {
    const t1 = Get_Center(from);
    const t2 = Get_Center(to);

    // 初期候補方向の決定
    const arrMap = {
        'left-up': [1, 2],
        'left-down': [0, 1],
        'right-up': [2, 3],
        'right-down': [0, 3]
    };
    const key = t1.x > t2.x
        ? (t1.y > t2.y ? 'left-up' : 'left-down')
        : (t1.y > t2.y ? 'right-up' : 'right-down');
    let arr = arrMap[key].slice();

    // 回転角から相対方向を計算
    const v = Rot_to_Vec(to.rotation, -90);
    v.x = v.x * 96 + t2.x;
    v.y = v.y * 96 + t2.y;

    const dx = t1.x - v.x;
    const dy = t1.y - v.y;
    let angle = (Math.atan2(-dy, -dx) * 180 / Math.PI + 360) % 360;

    // ランダム初期化
    if (from.time % 60 === 0) {
        value = Math.floor(Math.random() * 4);
    }

    // 除外方向の計算
    const angleRemovals = [
        { range: [0, 23], remove: 0 },
        { range: [24, 46], remove: 0 },
        { range: [47, 68], remove: 1 },
        { range: [69, 90], remove: 1 },
        { range: [91, 113], remove: 1 },
        { range: [114, 136], remove: 2 },
        { range: [137, 158], remove: 2 },
        { range: [159, 180], remove: 2 },
        { range: [181, 203], remove: 2 },
        { range: [204, 226], remove: 3 },
        { range: [227, 248], remove: 3 },
        { range: [249, 270], remove: 3 },
        { range: [271, 293], remove: 3 },
        { range: [294, 316], remove: 3 },
        { range: [317, 338], remove: 0 },
        { range: [339, 360], remove: 0 }
    ];

    for (const { range, remove } of angleRemovals) {
        if (angle >= range[0] && angle <= range[1]) {
            arr = arr.filter(dir => dir !== remove);
            break;
        }
    }

    // 候補に value がなければランダム選択
    if (!arr.includes(value)) {
        value = arr[Math.floor(Math.random() * arr.length)];
    }

    return value;
}

function Escape_Rot4_Elite(from, to, value) {
    const t1 = Get_Center(from);
    const t2 = Get_Center(to);

    // 4方向ベクトル
    const dirVec = [
        {x: 0,  y:-1}, // 0 上 (0°)
        {x: 1,  y: 0}, // 1 右 (90°)
        {x: 0,  y: 1}, // 2 下 (180°)
        {x:-1, y: 0}  // 3 左 (270°)
    ];

    const dirAngleList = [
        0,   // 上
        90,  // 右
        180, // 下
        270  // 左
    ];

    // ★ 迎撃ロジックと同じ進行方向ベクトルを復元
    const bulletVec = Rot_to_Vec(to.rotation, -90);

    // 弾の未来位置（速度48前提）
    const bulletFuture = {
        x: t2.x + bulletVec.x * 48,
        y: t2.y + bulletVec.y * 48
    };

    // ランダム初期化
    if (from.time % 60 === 0) {
        value = Math.floor(Math.random() * 4);
    }

    let bestDir = value;
    let bestScore = Infinity;

    for (let d = 0; d < 4; d++) {
        const vec = dirVec[d];

        // 仮位置
        const nx = t1.x + vec.x * 32;
        const ny = t1.y + vec.y * 32;

        let score = 0;

        // 1. 壁チェック（即アウト）
        const gy = Math.floor(ny / PixelSize);
        const gx = Math.floor(nx / PixelSize);
        if (now_scene.grid[gy]?.[gx] === 1) {
            score = Infinity;
            continue;
        }

        // 2. 弾の未来位置に近づく方向は危険
        const distFuture = Math.hypot(nx - bulletFuture.x, ny - bulletFuture.y);
        score += (200 - distFuture);

        // 3. 弾の進行方向と同じ方向は危険
        const dirAngle = dirAngleList[d];
        const bulletDeg = (Math.atan2(bulletVec.y, bulletVec.x) * 180 / Math.PI + 360) % 360;
        const diff = Math.abs(bulletDeg - dirAngle);
        score += (45 - Math.min(diff, 360 - diff));

        // 4. 弾との距離が縮まる方向は危険
        const distNow = Math.hypot(t1.x - t2.x, t1.y - t2.y);
        const distNext = Math.hypot(nx - t2.x, ny - t2.y);
        if (distNext < distNow) score += 50;

        // 5. 弾の軌道線に近い方向は危険
        const bulletLineDist = Math.abs(
            (nx - t2.x) * bulletVec.y -
            (ny - t2.y) * bulletVec.x
        );
        score += (100 - bulletLineDist);

        // 6. 現在の方向を少し優遇
        if (d === value) score -= 5;

        // 最小スコアを更新
        if (score < bestScore) {
            bestScore = score;
            bestDir = d;
        }
    }

    return bestDir;
}

function Escape_Rot8(from, to, value) {
    const t1 = Get_Center(from);
    const t2 = Get_Center(to);

    // 初期候補方向の決定
    const arrMap = {
        'left-up': [1, 2, 4, 5, 6],
        'left-down': [0, 1, 4, 5, 7],
        'right-up': [2, 3, 5, 6, 7],
        'right-down': [0, 3, 4, 6, 7]
    };
    const key = t1.x > t2.x
        ? (t1.y > t2.y ? 'left-up' : 'left-down')
        : (t1.y > t2.y ? 'right-up' : 'right-down');
    let arr = arrMap[key].slice();

    // 回転角から相対方向を計算
    const v = Rot_to_Vec(to.rotation, -90);
    v.x = v.x * 96 + t2.x;
    v.y = v.y * 96 + t2.y;

    const dx = t1.x - v.x;
    const dy = t1.y - v.y;
    let angle = (Math.atan2(-dy, -dx) * 180 / Math.PI + 360) % 360;

    // ランダム初期化
    if (from.time % 60 === 0) {
        value = Math.floor(Math.random() * 4);
    }

    // 除外方向の計算
    const angleRemovals = [
        { range: [0, 23], remove: [0, 4, 2] },
        { range: [24, 46], remove: [0, 4, 6] },
        { range: [47, 68], remove: [1, 4, 6] },
        { range: [69, 90], remove: [1, 4, 3] },
        { range: [91, 113], remove: [1, 5, 3] },
        { range: [114, 136], remove: [1, 5, 7] },
        { range: [137, 158], remove: [2, 5, 7] },
        { range: [159, 180], remove: [2, 5, 0] },
        { range: [181, 203], remove: [2, 6, 0] },
        { range: [204, 226], remove: [2, 6, 4] },
        { range: [227, 248], remove: [3, 6, 4] },
        { range: [249, 270], remove: [3, 6, 1] },
        { range: [271, 293], remove: [3, 7, 1] },
        { range: [294, 316], remove: [3, 7, 5] },
        { range: [317, 338], remove: [0, 7, 5] },
        { range: [339, 360], remove: [0, 7, 2] }
    ];

    for (const { range, remove } of angleRemovals) {
        if (angle >= range[0] && angle <= range[1]) {
            const backup = arr.slice();
            arr = arr.filter(i => !remove.includes(i));
            if (arr.length === 0) arr = backup;
            break;
        }
    }

    // 候補に value がなければランダム選択
    if (!arr.includes(value)) {
        value = arr[Math.floor(Math.random() * arr.length)];
    }

    return value;
}

function Escape_Rot8_Elite(from, to, value) {
    const t1 = Get_Center(from);
    const t2 = Get_Center(to);

    // 8方向ベクトル
    const dirVec = [
		{x: 0,  y:-1}, // 0 上 (0°)
		{x: 1,  y: 0}, // 1 右 (90°)
		{x: 0,  y: 1}, // 2 下 (180°)
		{x:-1, y: 0}, // 3 左 (270°)
		{x: 1,  y:-1}, // 4 右上 (45°)
		{x: 1,  y: 1}, // 5 右下 (135°)
		{x:-1, y: 1}, // 6 左下 (225°)
		{x:-1, y:-1}  // 7 左上 (315°)
	];

	const dirAngleList = [
		0,   // 0 上
		90,  // 1 右
		180, // 2 下
		270, // 3 左
		45,  // 4 右上
		135, // 5 右下
		225, // 6 左下
		315  // 7 左上
	];

    // ★ 迎撃ロジックと同じ進行方向ベクトルを復元
    const bulletVec = Rot_to_Vec(to.rotation, -90);
    //const bulletRad = Math.atan2(bulletVec.y, bulletVec.x);

    // 弾の未来位置（速度48前提）
    const bulletFuture = {
        x: t2.x + bulletVec.x * 48,
        y: t2.y + bulletVec.y * 48
    };

    // ランダム初期化
    if (from.time % 60 === 0) {
        value = Math.floor(Math.random() * 8);
    }

    let bestDir = value;
    let bestScore = Infinity;

    for (let d = 0; d < 8; d++) {
        const vec = dirVec[d];

        // 仮位置
        const nx = t1.x + vec.x * 32;
        const ny = t1.y + vec.y * 32;

        let score = 0;

        // 1. 壁チェック（即アウト）
        const gy = Math.floor(ny / PixelSize);
        const gx = Math.floor(nx / PixelSize);
        if (now_scene.grid[gy]?.[gx] === 1) {
            score = Infinity;
            continue;
        }

        // 2. 弾の未来位置に近づく方向は危険
        const distFuture = Math.hypot(nx - bulletFuture.x, ny - bulletFuture.y);
        score += (200 - distFuture);

        // 3. 弾の進行方向と同じ方向は危険
        const dirAngle = dirAngleList[d];
        const bulletDeg = (Math.atan2(bulletVec.y, bulletVec.x) * 180 / Math.PI + 360) % 360;
        const diff = Math.abs(bulletDeg - dirAngle);
        score += (45 - Math.min(diff, 360 - diff));

        // 4. 弾との距離が縮まる方向は危険
        const distNow = Math.hypot(t1.x - t2.x, t1.y - t2.y);
        const distNext = Math.hypot(nx - t2.x, ny - t2.y);
        if (distNext < distNow) score += 50;

        // 5. 弾の軌道線に近い方向は危険
        const bulletLineDist = Math.abs(
            (nx - t2.x) * bulletVec.y -
            (ny - t2.y) * bulletVec.x
        );
        score += (100 - bulletLineDist);

        // 6. 現在の方向を少し優遇
        if (d === value) score -= 5;

        // 最小スコアを更新
        if (score < bestScore) {
            bestScore = score;
            bestDir = d;
        }
    }

    return bestDir;
}

function Escape_Rot8_Multi(from, toList, value) {
    const t1 = Get_Center(from);
    const dangerScores = Array(8).fill(0);

    const directionVectors = [
        { dir: 0, x: 0, y: -1 },   // 上
        { dir: 1, x: 1, y: 0 },    // 右
        { dir: 2, x: 0, y: 1 },    // 下
        { dir: 3, x: -1, y: 0 },   // 左
        { dir: 4, x: 1, y: -1 },   // 右上
        { dir: 5, x: 1, y: 1 },    // 右下
        { dir: 6, x: -1, y: 1 },   // 左下
        { dir: 7, x: -1, y: -1 }   // 左上
    ];

    for (const to of toList) {
        const t2 = Get_Center(to);

        // 弾の進行方向ベクトル
        const rotRad = to.rotation * Math.PI / 180;
        const vx = Math.cos(rotRad);
        const vy = Math.sin(rotRad);

        // プレイヤーとの相対ベクトル
        const dx = t1.x - t2.x;
        const dy = t1.y - t2.y;
        const len = Math.hypot(dx, dy);
        const ux = dx / len;
        const uy = dy / len;

        // 弾の進行方向とプレイヤー位置の一致度
        const dot = vx * ux + vy * uy;
        if (dot > 0.7) {
            const angle = (Math.atan2(-vy, -vx) * 180 / Math.PI + 360) % 360;
            const dir = Math.round(angle / 45) % 8;
            dangerScores[dir] += 100;
        }

        // 弾の進行方向に対して各方向の角度を評価
        for (const vec of directionVectors) {
            const len2 = Math.hypot(vec.x, vec.y);
            const dot2 = (vx * vec.x + vy * vec.y) / len2;
            const cross = (vx * vec.y - vy * vec.x) / len2;
            const angle = Math.atan2(cross, dot2) * 180 / Math.PI;
            const absAngle = (angle + 360) % 360;

			if ((absAngle >= 24 && absAngle <= 68) || (absAngle >= 294 && absAngle <= 338)) {
				dangerScores[vec.dir] += 5; // 優遇
			} else if ((absAngle >= 114 && absAngle <= 158) || (absAngle >= 204 && absAngle <= 248)) {
				dangerScores[vec.dir] -= 5; // 優遇
			} else if ((absAngle >= 69 && absAngle <= 113) || (absAngle >= 249 && absAngle <= 293)) {
                dangerScores[vec.dir] -= 15; // 優遇
            } else {
                dangerScores[vec.dir] += 10;  // やや危険
            }
        }

        // 角度ベースの除外方向（従来ロジック）
        const v = Rot_to_Vec(to.rotation, -90);
        v.x = v.x * 96 + t2.x;
        v.y = v.y * 96 + t2.y;

        const dx2 = t1.x - v.x;
        const dy2 = t1.y - v.y;
        const angle2 = (Math.atan2(-dy2, -dx2) * 180 / Math.PI + 360) % 360;

        const angleRemovals = [
            { range: [0, 23], remove: [0, 4] },
            { range: [24, 46], remove: [0, 4] },
            { range: [47, 68], remove: [1, 4] },
            { range: [69, 90], remove: [1, 4] },
            { range: [91, 113], remove: [1, 5] },
            { range: [114, 136], remove: [1, 5] },
            { range: [137, 158], remove: [2, 5] },
            { range: [159, 180], remove: [2, 5] },
            { range: [181, 203], remove: [2, 6] },
            { range: [204, 226], remove: [2, 6] },
            { range: [227, 248], remove: [3, 6] },
            { range: [249, 270], remove: [3, 6] },
            { range: [271, 293], remove: [3, 7] },
            { range: [294, 316], remove: [3, 7] },
            { range: [317, 338], remove: [0, 7] },
            { range: [339, 360], remove: [0, 7] }
        ];

        for (const { range, remove } of angleRemovals) {
            if (angle2 >= range[0] && angle2 <= range[1]) {
                remove.forEach(dir => dangerScores[dir] += 15);
                break;
            }
        }
    }

    // 障害物による除外方向
    const obstacleSet = new Set();
    if (from.category === 11) {
        //const grid = JSON.parse(JSON.stringify(now_scene.grid));
		const grid = Array.from({ length: Stage_H }, () => new Array(Stage_W));
		for (let y = 0; y < Stage_H; y++) {
			for (let x = 0; x < Stage_W; x++) {
				grid[y][x] = now_scene.grid[y][x];
			}
		}
        const rad = (from.rotation - 90) * Math.PI / 180;
        const tx = t1.x - Math.cos(rad) * from.width;
        const ty = t1.y - Math.sin(rad) * from.height;
        const y = Math.floor(ty / PixelSize);
        const x = Math.floor(tx / PixelSize);

        const obstacleDirs = [
            [y - 1, x, 0], [y, x + 1, 1], [y + 1, x, 2], [y, x - 1, 3],
            [y - 1, x + 1, 4], [y + 1, x + 1, 5], [y + 1, x - 1, 6], [y - 1, x - 1, 7]
        ];

        obstacleDirs.forEach(([yy, xx, dir]) => {
            if (grid[yy]?.[xx] === 1) {
                obstacleSet.add(dir);
                dangerScores[dir] += 1000;
            }
        });
    }

    // 候補方向の中で最も危険度が低い方向を選択
    const candidates = [...Array(8).keys()].filter(i => !obstacleSet.has(i));
    if (candidates.length === 0) return value;

    const sorted = candidates
        .map(dir => ({ dir, score: dangerScores[dir] }))
        .sort((a, b) => a.score - b.score);

    const top3 = sorted.slice(0, 2).map(item => item.dir);

	// 現在の回避方向が候補に含まれていれば優先
    if (top3.includes(value)) return value;

    // 含まれていなければランダム選択
    return top3[Math.floor(Math.random() * top3.length)];
}

// ======================================================================
// 【追加】座標 [y][x] からキューのインデックス(head/tail)を引くためのバッファ
// ※コピペ時に他の変数（qy, qxなど）が定義されている場所の近くに配置してください。
// ======================================================================
const gridToQueueIdx = Array.from({ length: Stage_H }, () => new Int32Array(Stage_W).fill(-1));

// ------------------------------------------------------
// 数値版の DIRS（文字列 move はそのまま変更なし）
// ------------------------------------------------------
const DIRS = [
	{ dy: -1, dx: 0, move: "North" },
	{ dy: 0, dx: 1, move: "East" },
	{ dy: 1, dx: 0, move: "South" },
	{ dy: 0, dx: -1, move: "West" }
];

// ------------------------------------------------------
// locationStatusFast（インライン化に伴い、互換性維持のため残存）
// ------------------------------------------------------
const locationStatusFast = (y, x, grid) => {
	if (y < 0 || y >= Stage_H || x < 0 || x >= Stage_W) return 0;

	const cell = grid[y][x];
	if (cell === 0 || cell === 3) return 2;
	if (cell === 2) return 3;
	return 1;
};

// ------------------------------------------------------
// reconstructPathFast（変更なし・互換性維持）
// ------------------------------------------------------
const reconstructPathFast = (idx) => {
	const path = [];
	let p = idx;

	while (qParent[p] !== -1) {
		path[path.length] = qMove[p];
		p = qParent[p];
	}

	path.reverse();
	return path;
};

// ------------------------------------------------------
// BFS（findShortestPath）※他クラスからの単体呼び出し完全対応版
// ------------------------------------------------------
const findShortestPath = (startCoordinates, grid, scene, goalCoordinates = null) => {
	const startY = startCoordinates[0];
	const startX = startCoordinates[1];

	let goalY = null, goalX = null;
	if (goalCoordinates) {
		goalY = goalCoordinates[0];
		goalX = goalCoordinates[1];
	}

	searchId++;

	let head = 0;
	let tail = 0;

	qy[0] = startY;
	qx[0] = startX;
	qParent[0] = -1;
	visited[startY][startX] = searchId;
	gridToQueueIdx[startY][startX] = 0;

	// スタート地点がすでにゴールのチェック
	if (goalCoordinates && startY === goalY && startX === goalX) {
		return reconstructPathFast(0);
	}
	if (!goalCoordinates && grid[startY][startX] === 2) {
		return reconstructPathFast(0);
	}

	while (head <= tail) {
		const y = qy[head];
		const x = qx[head];
		const curIndex = head;
		head++;

		for (let i = 0; i < 4; i++) {
			const ny = y + DIRS[i].dy;
			const nx = x + DIRS[i].dx;

			if (ny < 0 || ny >= Stage_H || nx < 0 || nx >= Stage_W) continue;
			if (visited[ny][nx] === searchId) continue;

			// 【大前提】障害物チェック (1=Obstacle は絶対に進入しない)
			const cell = grid[ny][nx];
			if (cell === 1) continue; 

			visited[ny][nx] = searchId;

			tail++;
			qy[tail] = ny;
			qx[tail] = nx;
			qParent[tail] = curIndex;
			qMove[tail] = DIRS[i].move;
			gridToQueueIdx[ny][nx] = tail;

			// 特定のゴール指定がある場合の即時切り上げ
			if (goalCoordinates) {
				if (ny === goalY && nx === goalX) {
					return reconstructPathFast(tail);
				}
			} else {
				if (cell === 2) { // 2=Goal
					return reconstructPathFast(tail);
				}
			}
		}
	}

	return false;
};

// ------------------------------------------------------
// 可視判定（高速版・変更なし）
// ------------------------------------------------------
const isVisibleFast = (fromY, fromX, toY, toX, grid) => {
	let x0 = fromX, y0 = fromY;
	const x1 = toX, y1 = toY;

	const dx = Math.abs(x1 - x0);
	const dy = Math.abs(y1 - y0);
	const sx = x0 < x1 ? 1 : -1;
	const sy = y0 < y1 ? 1 : -1;

	let err = dx - dy;

	while (true) {
		if (grid[y0][x0] === 1) return false; 

		if (x0 === x1 && y0 === y1) return true;

		const e2 = err << 1;

		if (e2 > -dy) {
			err -= dy;
			x0 += sx;
		}
		if (e2 < dx) {
			err += dx;
			y0 += sy;
		}
	}
};

// ------------------------------------------------------
// findVisibleAccessibleTile（1回スキャン超高速版）
// ------------------------------------------------------
const findVisibleAccessibleTile = (goal, grid, map, start, scene) => {
	const goalY = goal[0];
	const goalX = goal[1];

	let bestLen = Infinity;
	let bestQueueIdx = -1;

	const minY = Math.max(0, goalY - 8);
	const maxY = Math.min(Stage_H - 1, goalY + 8);
	const minX = Math.max(0, goalX - 8);
	const maxX = Math.min(Stage_W - 1, goalX + 8);

	// 絶対に衝突しない座標 [-1, -1] を指定して、障害物を避けた全域の移動経路木を1回で構築
	findShortestPath(start, grid, scene, [-1, -1]);

	for (let y = minY; y <= maxY; y++) {
		for (let x = minX; x <= maxX; x++) {
			// 1. 障害物を避けた上で、そもそも到達できているか
			if (visited[y][x] !== searchId) continue;

			// 2. マンハッタン距離
			const dist = Math.abs(x - goalX) + Math.abs(y - goalY);
			if (dist > 8) continue;

			// 3. 経路長の算出とPruning（親を遡って瞬時に長さを計算）
			const currentIdx = gridToQueueIdx[y][x];
			let pathLen = 0;
			let p = currentIdx;
			while (p !== -1) {
				pathLen++;
				p = qParent[p];
			}
			if (pathLen >= bestLen) continue;

			// 4. 重い可視判定を最後に実行
			if (!isVisibleFast(y, x, goalY, goalX, grid)) continue;

			bestLen = pathLen;
			bestQueueIdx = currentIdx;
		}
	}

	return bestQueueIdx !== -1 ? reconstructPathFast(bestQueueIdx) : null;
};

// ------------------------------------------------------
// getPathToGoalOrVisibleTile（構造維持・引数最適化）
// ------------------------------------------------------
const getPathToGoalOrVisibleTile = (start, goal, grid, map, scene) => {
	// 最初に null ではなく goal を渡すことで、直接行けるなら全域探索せず最速で返るように最適化
	let path = findShortestPath(start, grid, scene, goal); 
	if (!path) {
		path = findVisibleAccessibleTile(goal, grid, map, start, scene);
	}
	return path && path.length > 0 ? path : false;
};

// ------------------------------------------------------
// RefreshGrid（変更なし）
// ------------------------------------------------------
function RefreshGrid(target, grid) {
	for (let y = 0; y < Stage_H; y++) {
		for (let x = 0; x < Stage_W; x++) {
			target[y][x] = grid[y][x];
		}
	}
}

// ----- 照準・索敵 -----

function checkHit(deg, aim, from, target) {
	from.rotation = deg;
	aim.update(from);

	const segments = aim.segments;
	const len = segments.length;
	if (len === 0) return null;

	const last = segments[len - 1];

	// ★ AABB命中判定
	if (!lineIntersectsRect(last.x1, last.y1, last.x2, last.y2, target)) {
		return null;
	}

	return {
		deg,
		reflectCount: len - 1
	};
}

function selectBestAngle(hitAngles, currentRot) {

	// ① 反射回数が最小の角度だけ残す
	const minReflect = Math.min(...hitAngles.map(h => h.reflectCount));
	const filtered = hitAngles.filter(h => h.reflectCount === minReflect);

	// ② 現在角度からの旋回量が最小の角度を選ぶ
	let best = filtered[0];
	let bestTurn = Infinity;

	for (const h of filtered) {
		const turn = Math.min(
			Math.abs(h.deg - currentRot),
			360 - Math.abs(h.deg - currentRot)
		);
		if (turn < bestTurn) {
			bestTurn = turn;
			best = h;
		}
	}

	return best.deg;
}

function Search(from, to, angle, length) {
	const inRange = from.within(to, length);
	if (!inRange) return false;

	let relativeAngle = (Vec_to_Rot(from, to) - from.rotation + 360) % 360;
	return relativeAngle < angle || relativeAngle > (360 - angle);
}

function getCloserDistance(weak, target1, target2) {
	const dist1 = Get_Distance(weak, target1);
	const dist2 = Get_Distance(weak, target2);
	return dist1 >= dist2 ? dist2 : null;
}
