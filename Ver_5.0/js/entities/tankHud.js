var LifeBar = Class.create(Sprite, {
	initialize: function(from, max) {
		Sprite.call(this, 64, 8);
		this.from = from;
		this.max = max;
		var image = new Surface(64, 8);
		image.context.fillStyle = 'rgba(0, 255, 0, 1)';
		image.context.fillRect(0, 0, 64, 8);
		image.context.lineWidth = 4;
		image.context.strokeStyle = 'rgba(180, 180, 180, 1)';
		image.context.strokeRect(0, 0, 64, 8);
		this.image = image;

		this.onenterframe = function() {
			this.moveTo(from.x - 2, from.y - 32);
		}

		worldGroup.addChild(this);
	},
	Change: function(life) {
		var percent = (life / this.max);
		//console.log(percent);
		var barSize = Math.round(64 * percent);
		var image = new Surface(64, 64);
		image.context.fillStyle = 'rgba(32, 32, 32, 0.5)';
		image.context.fillRect(0, 0, 64, 8);
		if (percent > 0.5) {
			image.context.fillStyle = 'rgba(0, 255, 0, 1)';
		} else if (percent > 0.25) {
			image.context.fillStyle = 'rgba(255, 255, 0, 1)';
		} else {
			image.context.fillStyle = 'rgba(255, 0, 0, 1)';
		}

		image.context.fillRect(0, 0, barSize, 8);
		image.context.lineWidth = 4;
		image.context.strokeStyle = 'rgba(180, 180, 180, 1)';
		image.context.strokeRect(0, 0, 64, 8);
		this.image = image;
	},
	Reset: function(from, max) {
		this.max = max;
		var percent = (from.life / this.max);
		//console.log(percent);
		var barSize = Math.round(64 * percent);
		var image = new Surface(64, 64);
		image.context.fillStyle = 'rgba(32, 32, 32, 0.5)';
		image.context.fillRect(0, 0, 64, 8);
		if (percent > 0.5) {
			image.context.fillStyle = 'rgba(0, 255, 0, 1)';
		} else if (percent > 0.25) {
			image.context.fillStyle = 'rgba(255, 255, 0, 1)';
		} else {
			image.context.fillStyle = 'rgba(255, 0, 0, 1)';
		}
		image.context.fillRect(0, 0, barSize, 8);
		image.context.lineWidth = 4;
		image.context.strokeStyle = 'rgba(180, 180, 180, 1)';
		image.context.strokeRect(0, 0, 64, 8);
		this.image = image;
	}
})

var InterceptAround = Class.create(Sprite, {
	initialize: function(from) {
		Sprite.call(this, 96, 96);
		//this.backgroundColor = "#0ff2";
		this.rotation = 45;
		this.onenterframe = function() {
			let f = Get_Center(from);
			//this.moveTo(area.x - 48 + 32, area.y - 48 + 30);
			this.moveTo(f.x - this.width / 2, f.y - this.height / 2);
			this.rotation = from.rotation + 45;
		}
		worldGroup.addChild(this);
	}
});

var InterceptFront = Class.create(Sprite, {
	initialize: function(from) {
		Sprite.call(this, 8, from.height / 2);
		this.debugColor = "#0f0";

		let rad;
		this.onenterframe = function() {
			rad = Rot_to_Rad(from.rotation + 90);
			this.moveTo((from.x + (from.width / 2) - this.width / 2) + Math.cos(rad) * (-from.height / 4), (from.y + (from.height / 2) - this.height / 2) + Math.sin(rad) * (-from.height / 4));
			this.rotation = from.rotation;
		}
		worldGroup.addChild(this);
	}
});
