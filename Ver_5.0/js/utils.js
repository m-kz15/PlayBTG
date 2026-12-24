// ======================================================================
// utils.js : 汎用関数（ベクトル・角度・幾何・画面まわり）
// ======================================================================

class Vector2 {
	constructor(x = 0, y = 0) {
		this.x = x;
		this.y = y;
	}
	get Length() {
		return Math.sqrt(this.x * this.x + this.y * this.y);
	}
	get LengthSquared() {
		return this.x * this.x + this.y * this.y;
	}
	Set(x, y) {
		this.x = x;
		this.y = y;
		return this;
	}
	Clone() {
		return new Vector2(this.x, this.y);
	}
	Copy(v) {
		this.x = v.x;
		this.y = v.y;
		return this;
	}
	Add(v) {
		this.x = this.x + v.x;
		this.y = this.y + v.y;
		return this;
	}
	Subtract(v) {
		this.x = this.x - v.x;
		this.y = this.y - v.y;
		return this;
	}
	Multiply(v) {
		this.x = this.x * v.x;
		this.y = this.y * v.y;
		return this;
	}
	Divide(v) {
		this.x = this.x / v.x;
		this.y = this.y / v.y;
		return this;
	}
	Negate() {
		this.x = -this.x;
		this.y = -this.y;
		return this;
	}
	Dot(v) {
		return this.x * v.x + this.y * v.y;
	}
	Cross(v) {
		return this.x * v.x - this.y * v.y;
	}
	Length() {
		let ls = this.x * this.x + this.y * this.y;
		return Math.sqrt(ls);
	}
	LengthSquared() {
		return this.x * this.x + this.y * this.y;
	}
	Distance(left, right) {
		let dx = left.x - right.x;
		let dy = left.y - right.y;
		let ls = dx * dx + dy * dy;
		return Math.sqrt(ls);
	}
	DistanceSquared(left, right) {
		let dx = left.x - right.x;
		let dy = left.y - right.y;
		return dx * dx + dy * dy;
	}
	Normal(p1, p2) {
		const dx = p2.x - p1.x;
		const dy = p2.y - p1.y;
		return new Vector2(-dy, dx); // 90度回転（時計回り）
	}
	Normalize() {
		const length = Math.sqrt(this.x * this.x + this.y * this.y);
		if (length > 0) {
			return new Vector2(this.x / length, this.y / length);
		}
		return new Vector2(0, 0);
	}
	Reflect(vector, normal) {
		let dot = vector.x * normal.x + vector.y * normal.y;
		return new Vector2(vector.x - 2.0 * dot * normal.x, vector.y - 2.0 * dot * normal.y);
	}
	Equals(other) {
		return other instanceof Vector2 && this.x === other.x && this.y === other.y;
	}
	static Add(left, right) {
		return left + right;
	}
	static Subtract(left, right) {
		return left - right;
	}
	static Multiply(left, right) {
		return left * right;
	}
	static Divide(left, right) {
		return left / right;
	}
	static Negate(value) {
		return -value;
	}
	static Dot(left, right) {
		return left.x * right.x + left.y * right.y;
	}
	static Cross(left, right) {
		return left.x * right.x - left.y * right.y;
	}
	static Distance(left, right) {
		let difference = left - right;
		let ls = Vector2.Dot(difference, difference);
		return Math.sqrt(ls);
	}
	static DistanceSquared(left, right) {
		let difference = left - right;
		return Vector2.Dot(difference, difference);
	}
}

function delStageFile() {
	if (stageNum > 0) {
		for (let elem of head[0].childNodes) {
			if (elem.id == 'stage_' + (stageNum - 1)) {
				elem.remove();
			};
		};
	};
};

function Get_Center(obj) {
	var pos = { x: obj.x + (obj.width / 2), y: obj.y + (obj.height / 2) };
	return pos;
};

function Get_Distance(from, to) {
	let vector = Pos_to_Vec(from, to);
	let magnitude = Get_Magnitude(vector);
	return magnitude;
};

function Get_Magnitude(vector) {
	return Math.sqrt(vector.x ** 2 + vector.y ** 2);
};

function Pos_to_Vec(from, to) {
	let v1 = Get_Center(from);
	let v2 = Get_Center(to);
	let vector = {
		x: v1.x - v2.x,
		y: v1.y - v2.y
	};
	return vector;
};

function Vec_Distance(from, to) {
	const dx = from.x - to.x;
    const dy = from.y - to.y;
    return Math.sqrt(dx * dx + dy * dy);
}

function Vec_to_Rad(vector) {
	let rad = Math.atan2(vector.y, vector.x);
	return rad;
}

function Rot_to_Rad(rot) {
	if (Math.abs(rot) >= 360) {
		rot = rot % 360;
	}
	if (rot < 0) {
		rot = 360 + rot;
	}
	var rad = rot * (Math.PI / 180);
	return rad;
};

function Rad_to_Rot(rad) {
	var rot = ((Math.atan2(Math.cos(rad), Math.sin(rad)) * 180) / Math.PI) * -1;
	if (Math.abs(rot) >= 360) {
		rot = rot % 360;
	}
	if (rot < 0) {
		rot = 360 + rot;
	}
	return rot;
};

function Rot_to_Vec(rot, add) {
	let newRot = (rot + add);
	if (Math.abs(newRot) >= 360) {
		newRot = newRot % 360;
	}
	if (newRot < 0) {
		newRot = 360 + newRot;
	}
	let rad = newRot * (Math.PI / 180.0);
	let vector = {
		x: Math.cos(rad) * 1,
		y: Math.sin(rad) * 1
	};
	return vector;
};

function Rad_to_Tan(rad) {
    return Math.tan(rad);
}

function Vec_to_Rot(from, to) {
    let rad = Vec_to_Rad({ x: from.x - to.x, y: from.y - to.y });
    let rot = Rad_to_Rot(rad);

    if (Math.abs(rot) >= 360) rot = rot % 360;
    if (rot < 0) rot = 360 + rot;

    return rot;
}

function Set_Arg(from, to, rad, range) {
    let v1 = Get_Center(from);
    let v2 = { x: (from.width - to.width) / 2, y: (from.height - to.height) / 2 };
    let pos = { x: v1.x + Math.cos(rad) * range - v2.x, y: v1.y + Math.sin(rad) * range - v2.y };
    return pos;
}


// 🔧 角度関連の補助関数
function normalizeRotation(angle) {
	return (angle % 360 + 360) % 360;
}

function normalizeAngle(diff) {
	//return Math.abs(diff) >= 180 ? -diff : diff;
	diff = (diff + 540) % 360 - 180;
	return diff;
}

// ----- 線分と矩形の交差判定 -----

function lineIntersectsRect(x1, y1, x2, y2, rect) {
	const rx1 = rect.x;
	const ry1 = rect.y;
	const rx2 = rect.x + rect.width;
	const ry2 = rect.y + rect.height;

	// 1. 端点が矩形内
	if (x1 >= rx1 && x1 <= rx2 && y1 >= ry1 && y1 <= ry2) return true;
	if (x2 >= rx1 && x2 <= rx2 && y2 >= ry1 && y2 <= ry2) return true;

	// 2. 線分と矩形の4辺が交差するか
	if (segmentsIntersect(x1, y1, x2, y2, rx1, ry1, rx2, ry1)) return true; // 上
	if (segmentsIntersect(x1, y1, x2, y2, rx1, ry2, rx2, ry2)) return true; // 下
	if (segmentsIntersect(x1, y1, x2, y2, rx1, ry1, rx1, ry2)) return true; // 左
	if (segmentsIntersect(x1, y1, x2, y2, rx2, ry1, rx2, ry2)) return true; // 右

	return false;
}

/*function segmentsIntersect(x1, y1, x2, y2, x3, y3, x4, y4) {

	const ccw = (ax, ay, bx, by, cx, cy) =>
		(cy - ay) * (bx - ax) > (by - ay) * (cx - ax);

	return (
		ccw(x1, y1, x3, y3, x4, y4) !== ccw(x2, y2, x3, y3, x4, y4) &&
		ccw(x1, y1, x2, y2, x3, y3) !== ccw(x1, y1, x2, y2, x4, y4)
	);
}*/
function ccw(ax, ay, bx, by, cx, cy) {
	return (cy - ay) * (bx - ax) > (by - ay) * (cx - ax);
}

function segmentsIntersect(x1, y1, x2, y2, x3, y3, x4, y4) {
	return (
		ccw(x1, y1, x3, y3, x4, y4) !== ccw(x2, y2, x3, y3, x4, y4) &&
		ccw(x1, y1, x2, y2, x3, y3) !== ccw(x1, y1, x2, y2, x4, y4)
	);
}

// ----- 端末の向き・スクロール抑止 -----

function getOrientation(screen, window) {
	// 新しいAPIが利用可能な場合は、screen.orientationを使用
	if (screen && screen.orientation && screen.orientation.type) {
		return screen.orientation.type;
	}
	// 古いAPIを使う必要がある場合はwindow.orientationを使用
	if ("orientation" in window) {
		return Math.abs(window.orientation) === 90 ? "landscape" : "portrait";
	}
	// どちらも利用できない場合は、デフォルトを'portrait'とする
	return "portrait";
}

function noscroll(e) {
	e.preventDefault();
}
