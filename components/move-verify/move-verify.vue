<template>
	<view class="move-path" @touchend="handleOnTouchEnd">
		<view class="move-content">
			<view v-if="vertify" class="success">验证通过</view>
			<view style="color: #999;" v-else>拖动滑块验证</view>
		</view>
		<movable-area :animation="true">
			<view class="h-100px bgc-btn-1" :style="{'width': (oldx + 5) + 'px'}"></view>
			<movable-view class="move-view" :x="x" direction="horizontal" @change="handleOnMoving" :disabled="vertify"
				:class="{'active':vertify}"></movable-view>
		</movable-area>
	</view>
</template>

<script>
	export default {
		name: 'move-vertify',
		data() {
			return {
				x: 0,
				oldx: 0,
				vertify: false,
				size: {},
				isMove: false
			};
		},
		mounted() {
			this.init()
		},
		methods: {
			init() {
				this.getSize(".move-path").then((pathway) => {
					this.size.pathway = pathway;
					this.getSize(".move-view").then((track) => {
						this.size.track = track;
					});
				})
			},
			/**
			 * 获取元素宽度
			 */
			getSize(selector) {
				return new Promise((resolve, reject) => {
					const view = uni.createSelectorQuery().in(this).select(selector);
					view.fields({
						size: true,
					}, (res) => {
						resolve(res.width);
					}).exec();
				});
			},
			/**
			 * 滑动过程
			 */
			handleOnMoving(e) {
				this.oldx = e.detail.x;
			},
			/**
			 * 滑动结束
			 */
			handleOnTouchEnd() {
				if (this.vertify || this.oldx < 1) return;
				this.x = this.oldx;
				if ((this.oldx + 10) >= (this.size.pathway - this.size.track)) this.vertify = true;
				else {
					this.$nextTick(() => {
						this.x = 0;
						this.oldx = 0;
					});
				}
				this.$emit("vertify", this.vertify);
			},
		}
	}
</script>

<style scoped lang="scss">
	.move-path {
		color: #333;
		height: 100rpx;
		width: 100%;
		border-radius: 16rpx;
		// background: linear-gradient(to right, #FEEF3C, #F3CD34);
		border: 1px solid #d9e4ff;
		box-sizing: border-box;
		position: relative;
		overflow: hidden;

		.move-content {
			position: absolute;
			top: 0;
			left: 0;
			width: 100%;
			line-height: 100rpx;
			text-align: center;
			color: #666;
			font-size: 32rpx;
			z-index: 3;

			.success {
				color: #257def;
			}
		}

		movable-area {
			position: absolute;
			top: 0;
			left: 0;
			height: 100%;
			width: 100%;
			background: none;
			z-index: 5;
		}

		movable-view {
			width: 100rpx;
			height: 100rpx;
			box-sizing: border-box;
			background-position: center;
			background-repeat: no-repeat;
			background-size: 100% 100%;
			background-image: url('./arrow.png');
		}

		movable-view.active {
			background-size: 100% 100%;
			background-image: url('./success.png');
		}
	}
</style>