// ステージと同じ大きさの空マップ
function createNullMap() {
	let map = [];
	for (let i = 0; i < Stage_H; i++) {
		map[i] = [];
		for (let j = 0; j < Stage_W; j++) {
			map[i][j] = -1;
		}
	}
	return map;
}
