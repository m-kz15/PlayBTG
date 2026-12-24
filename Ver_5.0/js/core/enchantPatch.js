(function() {

    const FIXED_FPS   = 60;
    const FIXED_DT    = 1000 / FIXED_FPS;
    const MAX_ACCUM   = 100;
    const MIN_RENDER_INTERVAL = 1000 / 40;

    enchant.Core.prototype.enableHybridFixedLoop = function(options) {
        const core = this;

        const opt = Object.assign({
            useCanvas: false,
            autoRenderSkip: true
        }, options || {});

        core._requestNextFrame = function() {};

        let lastTime   = performance.now();
        let accumulator = 0;

        let lastRenderTime = 0;
        let lastRenderCost = 0;
        let renderSkip = 0;

        // --- CSSStyleSheet（高速） ---
        const sheet = new CSSStyleSheet();
        document.adoptedStyleSheets.push(sheet);

        // --- prev 保存 ---
        function storePrevPositions(scene) {
            const children = scene.childNodes;
            for (let i = 0; i < children.length; i++) {
                const node = children[i];
                node._prevX = node.x;
                node._prevY = node.y;
                node._prevRotation = node.rotation;
                node._prevOriginX = node.originX ?? 0;
                node._prevOriginY = node.originY ?? 0;
            }
        }

        // --- DOM 補間描画（originX/Y 対応・スケールなし） ---
        function renderDOM(scene, alpha) {
            const children = scene.childNodes;
            let css = "";

            for (let i = 0; i < children.length; i++) {
                const node = children[i];
                const el = node._element;
                if (!el || node._prevX == null) continue;

                // --- 位置補間 ---
                const drawX = node._prevX + (node.x - node._prevX) * alpha;
                const drawY = node._prevY + (node.y - node._prevY) * alpha;

                // --- 回転補間 ---
                const drawRot = node._prevRotation + (node.rotation - node._prevRotation) * alpha;
                const rad = drawRot * Math.PI / 180;

                // --- origin 補間 ---
                const ox = node._prevOriginX + ((node.originX ?? 0) - node._prevOriginX) * alpha;
                const oy = node._prevOriginY + ((node.originY ?? 0) - node._prevOriginY) * alpha;

                // --- dirty check（微小変化は無視） ---
                if (Math.abs(drawX - node._lastDrawX) < 0.01 &&
                    Math.abs(drawY - node._lastDrawY) < 0.01 &&
                    Math.abs(drawRot - node._lastDrawRot) < 0.01 &&
                    Math.abs(ox - node._lastDrawOX) < 0.01 &&
                    Math.abs(oy - node._lastDrawOY) < 0.01) {
                    continue;
                }

                node._lastDrawX = drawX;
                node._lastDrawY = drawY;
                node._lastDrawRot = drawRot;
                node._lastDrawOX = ox;
                node._lastDrawOY = oy;

                if (!el.id) {
                    el.id = "_enchant_node_" + (renderDOM._idSeed = (renderDOM._idSeed || 0) + 1);
                }

                // --- 回転行列（scale=1） ---
                const cos = Math.cos(rad);
                const sin = Math.sin(rad);

                const a =  cos;
                const b =  sin;
                const c = -sin;
                const d =  cos;

                // --- pivot 補正 ---
                const tx = drawX + ox - (a * ox + c * oy);
                const ty = drawY + oy - (b * ox + d * oy);

                const m = `matrix3d(
                    ${a}, ${b}, 0, 0,
                    ${c}, ${d}, 0, 0,
                    0,   0,   1, 0,
                    ${tx}, ${ty}, 0, 1
                )`;

                css += `#${el.id}{transform:${m};}`;
            }

            sheet.replaceSync(css);
        }

        // --- Canvas 補間描画 ---
        function renderCanvas(scene, alpha) {
            if (typeof scene._interpolateDraw === 'function') {
                scene._interpolateDraw(alpha);
            } else if (typeof scene._draw === 'function') {
                scene._draw();
            }
        }

        function loop() {
            const now = performance.now();
            let delta = now - lastTime;
            lastTime = now;

            accumulator += delta;

            // ★ ラグ発生時は accumulator を即リセット
            if (accumulator > MAX_ACCUM) {
                accumulator = 0;
                renderSkip = 2; // ★ ラグ直後は描画スキップ
            }

            const scene = core.currentScene;

            // --- ロジック更新前に prev を保存 ---
            if (scene && accumulator >= FIXED_DT) {
                storePrevPositions(scene);
            }

            // --- 固定ロジック更新（★ 1フレームあたり最大2回） ---
            while (accumulator >= FIXED_DT) {
                core._tick();
                accumulator -= FIXED_DT;
            }

            let alpha = Math.min(Math.max(accumulator / FIXED_DT, 0), 1);

			// ★ enchant.js 全体で使えるラグフラグ
			core.isLagging = (accumulator > FIXED_DT * 2);

			if (core.isLagging) {
				alpha = 0; // 補間揺れ防止
			}

            // --- 描画スキップ（描画コストベース） ---
            let doRender = true;

            if (opt.autoRenderSkip) {
                if (lastRenderCost > MIN_RENDER_INTERVAL) {
                    if (renderSkip < 5) renderSkip++;
                } else {
                    if (renderSkip > 0) renderSkip--;
                }

                if (renderSkip > 0) {
                    doRender = false;
                    renderSkip--;
                }
            }

            if (scene && doRender) {
                const t0 = performance.now();

                if (opt.useCanvas) {
                    renderCanvas(scene, alpha);
                } else {
                    renderDOM(scene, alpha);
                }

                lastRenderCost = performance.now() - t0;
                lastRenderTime = now;
            }

            requestAnimationFrame(loop);
        }

        requestAnimationFrame(loop);
    };

    // --- will-change 最適化 ---
    const _initialize = enchant.Node.prototype._initialize;
    enchant.Node.prototype._initialize = function() {
        _initialize.call(this);
        if (this._element) {
            this._element.style.willChange = "transform";
        }
    };

	// --- 全 Node の enterframe を共通フック ---
	const _dispatchEvent = enchant.Node.prototype.dispatchEvent;
	enchant.Node.prototype.dispatchEvent = function(e) {

		// ★ enterframe のときだけラグ判定を挟む
		if (e.type === 'enterframe') {
			const core = enchant.Core.instance;

			// ★ ラグ中は enterframe をスキップ（共通化）
			if (core.isLagging) {
				return; // ← ここで止める
			}
		}

		return _dispatchEvent.call(this, e);
	};
})();
