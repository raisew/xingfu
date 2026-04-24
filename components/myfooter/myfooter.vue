<template>
	<view>
		<!-- 底部固定栏 -->
		<view class="myfooter safe-area-inset-bottom" ref="footerRef" :style="{'z-index': zIndex}" :class="[className]">
			<slot></slot>
		</view>
		<!-- 动态占位符 -->
		<view class="footer-placeholder">
			<view :style="{'height': myfooterH + 'px'}"></view>
		</view>
	</view>
</template>

<script setup>
	import {
		ref,
		onMounted,
		nextTick,
		getCurrentInstance
	} from "vue"

	const instance = getCurrentInstance()
	const props = defineProps({
		zIndex: [String, Number],
		className: {
			type: String,
			default: 'bgc-primary box-shadow-footer'
		},
	})

	// 响应式高度
	const myfooterH = ref(0)
	// 组件DOM引用
	const footerRef = ref(null)

	// ✅ 封装获取高度方法（小程序兼容版）
	const getFooterHeight = () => {
		// 双重等待：确保DOM100%渲染完成
		nextTick(() => {
			// 小程序必加延时，否则获取不到节点
			setTimeout(() => {
				const query = uni.createSelectorQuery().in(instance.proxy)
				query.select('.myfooter')
					.boundingClientRect((res) => {
						if (res && res.height > 0) {
							myfooterH.value = res.height
							console.log('✅ 获取底部高度成功：', res.height)
						}
					})
					.exec()
			}, 100)
		})
	}

	onMounted(() => {
		getFooterHeight()
	})

	// 这里给父页面暴露刷新方法
	defineExpose({
		refreshHeight: getFooterHeight
	})
</script>

<style lang="scss" scoped>
	.myfooter {
		position: fixed;
		bottom: 0;
		left: 0;
		z-index: 990;
		width: 100%;
		box-sizing: border-box;
	}

	.footer-placeholder {
		width: 100%;
	}
</style>