// 物理スプライトを破棄しつつ子要素を全削除
function removeAllChildren() {
	while (this.firstChild) {
		if (this.firstChild instanceof enchant.box2d.PhySprite) {
			this.firstChild.destroy();
		}
		this.removeChild(this.firstChild);
	}
}
