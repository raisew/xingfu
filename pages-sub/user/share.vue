<template>
	<mypage>
		<view class="flex flex-column h-100vh overflow-hidden">
			<mynavbar title="星分享"></mynavbar>
			<view class="flex-1">
				<uv-image :src="Pub.getImgUrl(data.url)" width="100%" height="100%"></uv-image>
			</view>
		</view>
		<view class="position-fixed w-100 bottom-0 left-0 bgc-primary" style="border-radius: 30rpx 30rpx 0 0;">
			<view class="flex pdt-20 pdl-30 pdr-30">
				<view class="flex-1 flex flex-column flex-align-center  pdt-30 pdb-30 pdl-10 pdr-10 position-relative">
					<uv-icon :name="Pub.getThemeImg('icon/wechat.png')" size="52rpx"></uv-icon>
					<text class="c-text-3 mgt-20">微信好友</text>
					<button open-type="share" class="position-absolute w-100 h-100 top-0 left-0 hidden"></button>
				</view>
				<view class="flex-1 flex flex-column flex-align-center  pdt-30 pdb-30 pdl-10 pdr-10" @tap="shareMoment">
					<uv-icon :name="Pub.getThemeImg('icon/friend_circle.png')" size="52rpx"></uv-icon>
					<text class="c-text-3 mgt-20">朋友圈</text>
				</view>
				<view class="flex-1 flex flex-column flex-align-center  pdt-30 pdb-30 pdl-10 pdr-10"
					@tap="savePageImage">
					<uv-icon :name="Pub.getThemeImg('icon/save.png')" size="52rpx"></uv-icon>
					<text class="c-text-3 mgt-20">保存</text>
				</view>
			</view>
			<view class="safe-area-inset-bottom"></view>
		</view>
	</mypage>
</template>

<script setup>
	import {
		reactive,
		ref,
		getCurrentInstance,
		onMounted
	} from 'vue'

	import {
		onLoad,
		onShow,
		onShareAppMessage,
		onShareTimeline
	} from '@dcloudio/uni-app'

	import {
		saveMultipleImages
	} from '@/utils/modules/saveImages.js';

	import {
		useWxShare
	} from '@/hooks/useWxShare';



	useWxShare({
		path: '/pages/index/index',
	})

	const {
		proxy
	} = getCurrentInstance();

	const data = ref({});
	const getData = async () => {
		const res = await proxy.$api.share();
		if (res.code == 1) {
			data.value = res.data;
		}
	}

	// 分享到朋友圈
	const shareMoment = () => {
		if (!data.value.url) {
			uni.showToast({
				title: '暂无分享内容',
				icon: 'none'
			});
			return;
		}

		// 显示分享菜单
		uni.showShareMenu({
			withShareTicket: true,
			menus: ['shareTimeline']
		});

		// 提示用户点击右上角分享
		uni.showModal({
			title: '分享到朋友圈',
			content: '请点击右上角菜单，选择"分享到朋友圈"',
			showCancel: false,
			success: function() {
				close();
			}
		});
	}

	// 保存商品详情页为图片
	const savePageImage = () => {
		if (!data.value.url) {
			return proxy.Pub.msg('暂无内容可保存');
		}
		saveMultipleImages([proxy.Pub.getImgUrl(data.value.url)]).catch((err) => {
			console.log('保存出错', err);
		});
	}



	onLoad(() => {

	})
	onShow(() => {
		getData();
	})
</script>

<style lang="scss" scoped>

</style>