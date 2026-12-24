// 戦車の種類ごとの弾ブレ
function getRandomOffset(category) {
	const ranges = { 4: 10, 9: 6, 13: 4 };
	const r = ranges[category];
	if (!r) return [0, 0];
	return [
		(Math.floor(Math.random() * (r * 2)) - r) / 2,
		(Math.floor(Math.random() * (r * 2)) - r) / 2
	];
}
