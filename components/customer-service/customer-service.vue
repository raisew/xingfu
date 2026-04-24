<template>
	<!-- 可拖拽区域容器 -->
	<movable-area class="movable-area">
		<!-- 可拖拽的悬浮按钮 -->
		<movable-view class="movable-view" direction="all" :x="x" :y="y" @change="onChange" @touchend="onTouchEnd"
			damping="30">
			<!-- 客服按钮内容 -->
			<view class="kefu-btn">
				<image src="/static/kefu-icon.png" mode="widthFix" class="kefu-icon"></image>
				<text class="kefu-text">客服</text>
				<!-- 微信小程序客服会话按钮（透明覆盖层） -->
				<button open-type="contact" class="contact-btn"></button>
			</view>
		</movable-view>
	</movable-area>
</template>

<script setup>
	import {
		ref,
		onMounted
	} from 'vue'

	// 按钮位置坐标
	const x = ref(0)
	const y = ref(0)
	// 屏幕尺寸
	const screenWidth = ref(0)
	const screenHeight = ref(0)
	// 按钮尺寸（px，需与CSS保持一致）
	const btnSize = 70

	// 初始化位置：右下角
	onMounted(() => {
		const systemInfo = uni.getSystemInfoSync()
		screenWidth.value = systemInfo.windowWidth
		screenHeight.value = systemInfo.windowHeight

		// 初始位置：距离右边20px，距离底部100px
		x.value = screenWidth.value - btnSize - 20
		y.value = screenHeight.value - btnSize - 100
	})

	// 拖拽过程中触发
	const onChange = (e) => {
		if (e.detail.source === 'touch') {
			// 实时更新位置
			x.value = e.detail.x
			y.value = e.detail.y
		}
	}

	// 拖拽结束，自动吸附边缘
	const onTouchEnd = () => {
		// 水平方向吸附：判断按钮中心点位置，自动靠左或靠右
		if (x.value + btnSize / 2 < screenWidth.value / 2) {
			// 吸附到左侧
			x.value = 10
		} else {
			// 吸附到右侧
			x.value = screenWidth.value - btnSize - 10
		}

		// 垂直方向限制在安全区域内
		const minY = 80 // 顶部安全距离（避开状态栏）
		const maxY = screenHeight.value - btnSize - 50 // 底部安全距离
		y.value = Math.max(minY, Math.min(y.value, maxY))
	}
</script>

<style scoped>
	.movable-area {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		/* 让区域不拦截页面点击事件 */
		z-index: 999;
	}

	.movable-view {
		width: 70px;
		height: 70px;
		pointer-events: auto;
		/* 按钮本身可点击 */
	}

	.kefu-btn {
		position: relative;
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		background: linear-gradient(135deg, #07c160, #06ae56);
		border-radius: 50%;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
	}

	.kefu-icon {
		width: 32px;
		height: 32px;
	}

	.kefu-text {
		font-size: 10px;
		color: #fff;
		margin-top: 2px;
	}

	/* 客服按钮透明覆盖层 - 点击打开客服会话 */
	.contact-btn {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		opacity: 0;
		background: transparent;
		border: none;
		padding: 0;
		margin: 0;
	}
</style>