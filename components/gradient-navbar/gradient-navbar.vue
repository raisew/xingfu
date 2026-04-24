<template>
	<view class="gradient-navbar-wrapper">
		<!-- 固定的导航栏容器 -->
		<view class="gradient-navbar" :class="navbarClass" :style="navbarStyle">
			<!-- 内容插槽 - 完全自定义 -->
			<slot></slot>
		</view>

		<!-- 占位元素，防止内容被导航栏遮挡 -->
		<!-- <view class="navbar-placeholder" :style="{ height: (actualNavbarHeight + statusBarHeight) + 'px' }"></view> -->
	</view>
</template>

<script>
	export default {
		name: 'GradientNavbar',
		props: {
			// 滚动阈值高度（px），超过这个高度后完全显示targetBgColor
			thresholdHeight: {
				type: Number,
				default: 100
			},
			// 目标背景色（滚动完成后的颜色）
			targetBgColor: {
				type: String,
				default: '#ffffff'
			},
			// 初始背景色
			initialBgColor: {
				type: String,
				default: 'rgba(255, 255, 255, 0)'
			},
			// 背景色过渡时间（毫秒）
			transitionDuration: {
				type: Number,
				default: 0
			},
			// 透明度变化阈值（超过此值添加特定样式类）
			opacityThreshold: {
				type: Number,
				default: 0.5
			},
			// 导航栏高度（px），默认44
			navbarHeight: {
				type: Number,
				default: 40
			},
			// 外部传入的滚动位置（用于手动控制）
			scrollTop: {
				type: Number,
				default: 0
			}
		},
		data() {
			return {
				// 导航栏背景色
				navbarBgColor: this.initialBgColor,
				// 导航栏样式类
				navbarClass: 'navbar-transparent',
				// 状态栏高度
				statusBarHeight: 0,
				// 导航栏实际高度
				actualNavbarHeight: this.navbarHeight,
				// 当前滚动位置
				currentScrollTop: 0
			}
		},
		computed: {
			// 导航栏样式
			navbarStyle() {
				const style = {
					backgroundColor: this.navbarBgColor,
					zIndex: 999,
					position: 'fixed',
					top: '0px',
					left: '0px',
					right: '0px'
				}

				// 状态栏高度处理
				if (this.statusBarHeight > 0) {
					style.paddingTop = this.statusBarHeight + 'px'
					// 调整导航栏高度以包含状态栏
					style.height = (this.actualNavbarHeight + this.statusBarHeight) + 'px'
				} else {
					style.height = this.actualNavbarHeight + 'px'
				}

				return style
			}
		},
		watch: {
			// 监听外部传入的scrollTop变化
			scrollTop: {
				handler(newVal) {
					this.currentScrollTop = newVal
					this.updateOpacity(newVal)
				},
				immediate: true
			},
			thresholdHeight: {
				handler(newVal) {
					this.currentScrollTop = newVal
					this.updateOpacity(this.currentScrollTop)
				},
				immediate: true
			},
			navbarHeight(newVal) {
				this.actualNavbarHeight = newVal
			}
		},
		mounted() {
			this.init()
		},
		methods: {
			init() {
				// 获取系统信息
				try {
					const systemInfo = uni.getWindowInfo()
					// 获取状态栏高度
					this.statusBarHeight = systemInfo.statusBarHeight || 0
				} catch (e) {
					this.statusBarHeight = 0
				}

				// 获取导航栏实际高度
				this.actualNavbarHeight = this.navbarHeight

				// 初始化透明度
				this.updateOpacity(this.scrollTop)

			},

			// 更新透明度
			updateOpacity(scrollTop) {
				// 保存当前滚动位置
				this.currentScrollTop = scrollTop

				// 计算透明度比例
				let alpha = scrollTop / this.thresholdHeight
				alpha = Math.min(1, Math.max(0, alpha))

				// 解析目标背景色
				let r = 255,
					g = 248,
					b = 245
				if (this.targetBgColor !== '#ffffff' && this.targetBgColor !== 'white') {
					if (this.targetBgColor.startsWith('#')) {
						// 处理十六进制颜色
						const hex = this.targetBgColor.replace('#', '')
						if (hex.length === 6) {
							r = parseInt(hex.substring(0, 2), 16)
							g = parseInt(hex.substring(2, 4), 16)
							b = parseInt(hex.substring(4, 6), 16)
						} else if (hex.length === 3) {
							r = parseInt(hex[0] + hex[0], 16)
							g = parseInt(hex[1] + hex[1], 16)
							b = parseInt(hex[2] + hex[2], 16)
						}
					} else if (this.targetBgColor.startsWith('rgb')) {
						// 处理rgb/rgba颜色
						const rgbMatch = this.targetBgColor.match(/\d+/g)
						if (rgbMatch && rgbMatch.length >= 3) {
							r = parseInt(rgbMatch[0])
							g = parseInt(rgbMatch[1])
							b = parseInt(rgbMatch[2])
						}
					}
				}

				// 更新背景色
				this.navbarBgColor = `rgba(${r}, ${g}, ${b}, ${alpha})`

				// 根据透明度更新样式类
				let newClass = ''
				if (alpha >= this.opacityThreshold) {
					newClass = 'navbar-opaque'
				} else {
					newClass = 'navbar-transparent'
				}

				// 完全白色时添加阴影
				if (alpha >= 0.95) {
					newClass += ' navbar-shadow'
				}

				this.navbarClass = newClass

				// 触发透明度变化事件
				this.$emit('opacityChange', {
					alpha,
					isTransparent: alpha < this.opacityThreshold,
					scrollTop
				})
			}
		}
	}
</script>

<style scoped>
	.gradient-navbar-wrapper {
		width: 100%;
	}

	/* 固定导航栏 */
	.gradient-navbar {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		background-color: rgba(255, 255, 255, 0);
		/* transition: background-color 0.3s ease; */
		/* 启用硬件加速，解决iOS抖动问题 */
		transform: translate3d(0, 0, 0);
		-webkit-transform: translate3d(0, 0, 0);
		will-change: background-color;
	}

	/* 透明状态 */
	.navbar-transparent {
		/* 透明状态下可以通过插槽内容自定义样式 */
	}

	/* 非透明状态 */
	.navbar-opaque {
		/* 非透明状态下可以通过插槽内容自定义样式 */
	}

	/* 阴影效果 */
	.navbar-shadow {
		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
	}

	/* 占位元素，防止内容被遮挡 */
	.navbar-placeholder {
		width: 100%;
		background-color: transparent;
	}
</style>