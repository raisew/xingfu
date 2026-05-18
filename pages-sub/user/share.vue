<template>
	<mypage>
		<view class="flex flex-column h-100vh overflow-hidden">
			<mynavbar title="星分享"></mynavbar>
			<view class="flex-1 position-relative">
				<uv-image :src="Pub.getImgUrl(data.url)" width="100%" height="100%"></uv-image>
				<view class="position-absolute" style="top: 770rpx; left: 450rpx;">
					<uv-image :src="Pub.getImgUrl($store.state.userinfo.qr_code)" width="240rpx" height="240rpx"
						v-if="$store.state.userinfo.qr_code"></uv-image>
				</view>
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

		<!-- 合成图片专用画布 - 移出视口且不占用空间 -->
		<canvas id="shareCanvas" canvas-id="shareCanvas" class="share-canvas"
			:style="{ width: canvasWidth + 'px', height: canvasHeight + 'px' }"></canvas>
	</mypage>
</template>

<script setup>
	import {
		reactive,
		ref,
		getCurrentInstance
	} from 'vue'

	import {
		onLoad,
		onShow
	} from '@dcloudio/uni-app'

	import {
		saveMultipleImages
	} from '@/utils/modules/saveImages.js'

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
	const canvasWidth = ref(375); // 默认750rpx = 375px
	const canvasHeight = ref(500); // 默认高度

	// 获取页面数据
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
		uni.showShareMenu({
			withShareTicket: true,
			menus: ['shareTimeline']
		});
		uni.showModal({
			title: '分享到朋友圈',
			content: '请点击右上角菜单，选择"分享到朋友圈"',
			showCancel: false
		});
	}

	// ===================== 核心：合成图片保存 =====================
	const savePageImage = async () => {
		if (!data.value.url) return proxy.Pub.msg('暂无内容可保存');
		const userinfo = proxy.Pub.getStore('userinfo');
		if (!userinfo?.qr_code) return proxy.Pub.msg('未获取到二维码');

		try {
			uni.showLoading({
				title: '保存中...',
				mask: true
			});

			// 1. 获取背景图片信息（计算等比例高度）
			const bgInfo = await uni.getImageInfo({
				src: proxy.Pub.getImgUrl(data.value.url)
			});

			// 2. 获取二维码图片信息
			const qrInfo = await uni.getImageInfo({
				src: proxy.Pub.getImgUrl(userinfo.qr_code)
			});

			// 3. 绘制并导出图片
			const tempImg = await drawAndExportImage(
				bgInfo.path,
				qrInfo.path,
				bgInfo.width,
				bgInfo.height
			);

			// 4. 保存到相册
			await saveMultipleImages([tempImg]);

			uni.hideLoading();
			proxy.Pub.msg('保存成功');
		} catch (error) {
			uni.hideLoading();
			proxy.Pub.msg('保存失败');
			console.error('保存失败：', error);
		}
	};

	// 绘制合成图片并导出
	const drawAndExportImage = (bgPath, qrPath, imgW, imgH) => {
		return new Promise((resolve, reject) => {
			// 固定宽度：750rpx 转换为 px
			const calcWidth = 750 / 2;
			// 按背景图比例计算高度
			const calcHeight = (imgH / imgW) * calcWidth;
			
			// 二维码尺寸：240rpx 转换为 px
			const qrSize = 240 / 2;
			// 二维码位置：top: 770rpx, left: 450rpx 转换为 px
			const qrX = 450 / 2;
			const qrY = 770 / 2;
			
			// 先更新canvas元素的实际尺寸（关键！）
			canvasWidth.value = calcWidth;
			canvasHeight.value = calcHeight;
			
			// 延迟一下让canvas尺寸生效
			setTimeout(() => {
				// 创建canvas上下文
				const ctx = uni.createCanvasContext('shareCanvas');
				
				// 设置canvas尺寸（通过设置宽高属性）
				ctx.setFillStyle('#ffffff');
				ctx.fillRect(0, 0, calcWidth, calcHeight);
				
				// 绘制背景图（等比例铺满）
				ctx.drawImage(bgPath, 0, 0, calcWidth, calcHeight);
				
				// 绘制二维码（按模板位置）
				ctx.drawImage(qrPath, qrX, qrY, qrSize, qrSize);
				
				// 绘制完成后导出
				ctx.draw(false, () => {
					uni.canvasToTempFilePath({
						canvasId: 'shareCanvas',
						success: (res) => {
							resolve(res.tempFilePath);
						},
						fail: (err) => {
							reject(err);
						}
					}, proxy);
				});
			}, 50);
		});
	};


	onLoad(() => {})
	onShow(() => {
		getData();
	})
</script>

<style lang="scss" scoped>
	/* 隐藏画布，移出视口且不占用空间 */
	.share-canvas {
		position: fixed;
		left: -9999px;
		top: -9999px;
		overflow: hidden;
		pointer-events: none;
		opacity: 0;
	}
</style>