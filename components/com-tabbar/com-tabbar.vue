<template>
	<view>
		<view
			class="position-fixed left-0  bottom-0 w-100 bgc-footer box-shadow-footer backdrop-blur will-change-transform">
			<view class="safe-area-inset-bottom">
				<view class="w-100 h-132px  flex">
					<view class="flex-1 h-100 flex flex-column flex-align-center flex-justify-center position-relative"
						v-for="(item,index) in list" :key="`tabbar_${index}`" @click="changePage(item,index)">
						<uv-icon :name="pageIndex == index?item.selectedIconPath:item.iconPath" size="48rpx"
							class="animate__animated position-relative z-index-3"
							:class="{'animate__flipInX': pageIndex == index}"></uv-icon>
						<text class="c-footer pdt-6" :class="{'c-primary': pageIndex == index}">{{item.text}}</text>
						<view class="position-absolute top-12 left-100 flex flex-column flex-align-center align-center"
							v-if="index == 2 && Number($store.state.cartNum) > 0">
							<uv-badge type="error" max="99" :value="$store.state.cartNum"></uv-badge>
						</view>
						<!-- <view
							class="position-absolute w-100 z-index-0 top-0 flex flex-column flex-align-center align-center"
							style="left:50%;transform: translateX(-50%);" v-if="pageIndex == index">
							<view class="w-60px h-6px bgc-c-primary" style="border-radius: 0 0 6rpx 6rpx;"></view>
						</view> -->

					</view>
				</view>
			</view>
		</view>
		<view>
			<view class="safe-area-inset-bottom">
				<view class="w-100 h-132px"></view>
			</view>
		</view>
	</view>
</template>

<script setup>
	import {
		ref,
		getCurrentInstance,
		onMounted,
		watch
	} from "vue"
	const {
		proxy
	} = getCurrentInstance();
	const props = defineProps({
		index: String | Number,
		isPlaceholder: {
			type: Boolean,
			default: true,
		}
	})
	const pageIndex = ref(props.index || 0)
	const list = ref([{
			iconPath: '/static/theme_light/tabbar/home.png',
			selectedIconPath: '/static/theme_light/tabbar/home_active.png',
			text: '首页',
			customIcon: false,
			pagePath: '/pages/index/index',
		},
		{
			iconPath: '/static/theme_light/tabbar/category.png',
			selectedIconPath: '/static/theme_light/tabbar/category_active.png',
			text: '分类',
			customIcon: false,
			pagePath: '/pages/category/category',
		},
		{
			iconPath: '/static/theme_light/tabbar/cart.png',
			selectedIconPath: '/static/theme_light/tabbar/cart_active.png',
			text: '购物车',
			customIcon: false,
			pagePath: '/pages/cart/cart',
		},
		{
			iconPath: '/static/theme_light/tabbar/star.png',
			selectedIconPath: '/static/theme_light/tabbar/star_active.png',
			text: '素材',
			customIcon: false,
			pagePath: '/pages/star/star',
		},
		{
			iconPath: '/static/theme_light/tabbar/mine.png',
			selectedIconPath: '/static/theme_light/tabbar/mine_active.png',
			text: '我的',
			customIcon: false,
			pagePath: '/pages/mine/mine',
		}
	])
	const changePage = (item, index) => {
		if (props.index == index) return false;
		// if (index == 2) {
		// 	let serviceLink = proxy.Pub.getStore('configData').im_link;
		// 	if (serviceLink) {
		// 		return proxy.Pub.openLink(serviceLink);
		// 	}
		// 	return false;
		// }
		if (index == 0) {
			uni.$emit('update_index');
		}
		if (index == 1) {
			uni.$emit('update_goods');
		}
		uni.switchTab({
			url: item.pagePath
		})

	}
	watch(() => props.index, (val) => {
		pageIndex.value = val;
	})
	onMounted(() => {

	})
</script>

<style lang="scss" scoped>

</style>