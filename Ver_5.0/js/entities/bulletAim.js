class BulAimLite extends BulletAimBase {
	static list = [];

	constructor(from) {
		super();
		this.time = 0;
		this.target = from;
		this.num = from.num;
		this.id = from.id;

		this.w = 8;
		this.h = 8;

		const fc = Get_Center(from);
		const rad = Rot_to_Rad(from.rotation - 90);

		this.rad = rad;

		const cos = Math.cos(rad);
		const sin = Math.sin(rad);

		// BulAim と同じ速度
		this.dx = cos * 24;
		this.dy = sin * 24;

		// 初期位置（Sprite と同じ）
		this.x = fc.x + cos - this.w;
		this.y = fc.y + sin - this.h;

		// RayCast 用
		this.maxLength = 3600;
		this.segments = []; // {x1,y1,x2,y2}

		BulAimLite.list.push(this);
	}

	remove() {
		const idx = BulAimLite.list.indexOf(this);
		if (idx >= 0) BulAimLite.list.splice(idx, 1);
	}
}

class PlayerBulAimLite extends BulletAimBase {
	static list = [];

	constructor(from) {
		super();
		this.time = 0;
		this.target = from;
		this.num = from.num;
		this.id = from.id;

		this.w = 8;
		this.h = 8;

		const fc = Get_Center(from);
		const rad = Rot_to_Rad(from.rotation - 90);

		this.rad = rad;

		const cos = Math.cos(rad);
		const sin = Math.sin(rad);

		// BulAim と同じ速度
		this.dx = cos * 24;
		this.dy = sin * 24;

		// 初期位置（Sprite と同じ）
		this.x = fc.x + cos - this.w;
		this.y = fc.y + sin - this.h;

		// RayCast 用
		this.maxLength = 3600;
		this.segments = []; // {x1,y1,x2,y2}

		PlayerBulAimLite.list.push(this);
	}

	remove() {
		const idx = PlayerBulAimLite.list.indexOf(this);
		if (idx >= 0) PlayerBulAimLite.list.splice(idx, 1);
	}
}
