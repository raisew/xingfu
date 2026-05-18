<template>
	<mypage2 class-name="bgc-primary">
		<mynavbar title="商品详情" headerClass="bgc-primary"></mynavbar>
		<uv-swiper :displayMultipleItems="0" :list="imgList" :loading="loadingImgs" key-name="url"
			@change="e => imgIndex = e.current" :autoplay="false"
			indicatorStyle="{'left':'50%', 'transform':'translateX(-50%)'}" height="750rpx" bg-color="#ffffff">
			<template v-slot:indicator>
				<view class="pdl-10 pdr-10 h-36px border-radius-36 flex flex-align-center"
					style="background-color: rgba(0,0,0,0.3);">
					<text class="c-white">{{ imgIndex + 1 }} / {{ imgList.length }}</text>
				</view>
			</template>
		</uv-swiper>
		<view class="pd-32 flex flex-column">
			<text class="font-48 font-bold c-price">￥{{data.line_price || 0}}</text>
			<text class="font-36 font-middle mgt-12">{{data.name}}</text>
			<text class="font-28 c-text-4 mgt-20">{{Pub.html2text(data.explain)}}</text>
		</view>
		<view class="h-20px bgc-base"></view>
		<view class="pdl-32 pdr-32 pdt-32 pdb-20 box-shadow-header">
			<text class="font-36 font-middle">商品详情</text>
		</view>
		<view>
			<uv-parse :content="data.detail" class="html-content" :tagStyle="{
        img: 'display: block; margin: 0; padding: 0;'
      }"></uv-parse>
		</view>
		<myfooter>
			<view class="w-100 h-132px flex">
				<view class="h-100 flex-4 flex pdt-26">
					<view class="flex-1 flex flex-column flex-align-center pdl-4 pdr-4">
						<uv-icon
							:name="data.is_love == 1?Pub.getThemeImg('icon/icon_collectioned.png'):Pub.getThemeImg('icon/icon_collection.png')"
							size="48rpx" @tap="Pub.throttle(()=>collection(data))"></uv-icon>
						<text class="mgt-4">收藏</text>
					</view>
					<view class="flex-1 flex flex-column flex-align-center pdl-4 pdr-4 position-relative"
						@tap="serviceStatus = true">
						<uv-icon :name="Pub.getThemeImg('icon/service.png')" size="48rpx"></uv-icon>
						<text class="mgt-4">客服</text>
						<!-- <button open-type="contact" class="w-100 h-100 position-absolute top-0 left-0 hidden">

						</button> -->
					</view>
					<view class="flex-1 flex flex-column flex-align-center pdl-4 pdr-4" @tap="share">
						<uv-icon :name="Pub.getThemeImg('icon/share.png')" size="48rpx"></uv-icon>
						<text class="mgt-4">分享</text>
					</view>
				</view>
				<view class="h-100 flex-5 flex flex-align-center pdr-32 pdl-10">
					<view class="w-100 h-76px border-radius-76 overflow-hidden flex">
						<view class="flex-1 btn-default h-100 flex flex-align-center flex-justify-center" @tap="buy(1)">
							<text class="font-30">加入购物车</text>
						</view>
						<view class="flex-1 btn-primary h-100 flex flex-align-center flex-justify-center" @tap="buy(2)">
							<text class="font-30">立即购买</text>
						</view>
					</view>
				</view>
			</view>
		</myfooter>
		<dialog-share :status="dialogShareStatus" @on-moment="handleShareMoment" @on-save="handleSaveImage"
			@on-close="handleShareClose" />
		<dialog-add-cart :status="dialogBuyStatus" :data="data" :isBuy="isBuy"
			@close="dialogBuyStatus = 'hide'"></dialog-add-cart>
		<dialog-service :status="serviceStatus" @on-close="serviceStatus = false"></dialog-service>
		<!-- 用于生成长图的canvas -->
		<canvas canvas-id="longImageCanvas" id="longImageCanvas"
			style="width: 100%; height: 100%; position: fixed; left: -9999px; top: -9999px;"></canvas>
	</mypage2>
</template>

<script setup>
	import {
		reactive,
		ref,
		getCurrentInstance,
		computed
	} from 'vue'
	import {
		onLoad,
		onShow,
		onShareAppMessage,
		onShareTimeline
	} from '@dcloudio/uni-app'
	import dialogShare from '@/components/widget/dialog-share.vue'
	import dialogAddCart from '@/components/widget/dialog-add-cart.vue'
	import dialogService from '@/components/widget/dialog-service.vue'

	// 引入全局封装的多图保存方法
	import {
		saveMultipleImages
	} from '@/utils/modules/saveImages.js'

	import {
		useWxShare
	} from '@/hooks/useWxShare.js'

	const {
		proxy
	} = getCurrentInstance();
	const props = defineProps({
		id: [String, Number]
	});

	const serviceStatus = ref(false);

	// 页面数据
	const loadingImgs = ref(true);
	const imgIndex = ref(0);
	const imgList = ref([]);
	const data = ref({})
	const longImagePath = ref('');
	const dialogBuyStatus = ref('hide');
	const isBuy = ref(false);
	// 分享弹窗状态
	const dialogShareStatus = ref('hide');

	// ==================== 商品业务逻辑 ====================
	const getGoodsDetail = async () => {
		let params = {
			goods_id: props.id
		}
		const res = await proxy.$api.goodsDetail(params);
		if (res.code == 1) {
			const resData = res.data;
			data.value = resData;
			let imgs = proxy.Pub.splitImgs(res.data.banner_pic);
			imgs = imgs.map(item => proxy.Pub.getImgUrl(item))
			imgList.value = imgs;
			if (imgList.value.length === 0 && resData.main_pic) {
				imgList.value.push(proxy.Pub.getImgUrl(resData.main_pic));
			}
			loadingImgs.value = false;
		}
	}

	const buy = (type) => {
		if (!proxy.Pub.hasLogin()) {
			return proxy.Pub.tipsToLogin();
		}
		isBuy.value = type === 2;
		dialogBuyStatus.value = 'show';
	}

	const share = () => {
		dialogShareStatus.value = 'show';
		// 打开弹窗时自动生成长图
		generateLongImage();
	}

	// ==================== 分享弹窗逻辑（父组件统一处理） ====================
	// 1. 微信好友分享
	const handleShareWechat = () => {
		// 小程序原生分享，自动触发onShareAppMessage
		dialogShareStatus.value = false;
	};

	// 2. 朋友圈分享
	const handleShareMoment = () => {
		if (!data.value) {
			uni.showToast({
				title: '暂无分享内容',
				icon: 'none'
			});
			return;
		}
		uni.showModal({
			title: '分享到朋友圈',
			content: '请点击右上角菜单，选择"分享到朋友圈"',
			showCancel: false
		});
		dialogShareStatus.value = false;
	};

	// 3. 保存图片（父组件处理：优先长图，其次商品主图）
	const handleSaveImage = async () => {
		dialogShareStatus.value = false;

		if (longImagePath.value) {
			// 保存生成的长图
			await saveMultipleImages([longImagePath.value]);
		} else if (data.value.main_pic) {
			// 无长图时保存商品主图
			const mainImg = proxy.Pub.getImgUrl(data.value.main_pic);
			await saveMultipleImages([mainImg]);
		} else {
			uni.showToast({
				title: '暂无图片可保存',
				icon: 'none'
			});
		}
	};

	// 4. 关闭分享弹窗
	const handleShareClose = () => {
		dialogShareStatus.value = false;
	};

	// ==================== 生成长图（原有逻辑不动，保留在父组件） ====================
	const generateLongImage = () => {
		// 你原有生成长图代码，完全不变
		uni.showLoading({
			title: '生成长图中...'
		});
		const systemInfo = uni.getSystemInfoSync();
		const canvasWidth = systemInfo.windowWidth;

		if (imgList.value.length > 0) {
			const firstImageUrl = imgList.value[0];
			uni.getImageInfo({
				src: firstImageUrl,
				success: function(imgInfo) {
					let detailText = data.value.detail || '';
					detailText = detailText.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
					const descText = proxy.Pub.html2text(data.value.explain);
					const name = data.value.name || '商品名称';
					const maxWidth = canvasWidth - 40;

					let totalHeight = canvasWidth + 50 + 60 + 44 + 44 + 44 + 40;
					const ctx = uni.createCanvasContext('longImageCanvas');

					ctx.setFillStyle('#ffffff');
					ctx.fillRect(0, 0, canvasWidth, totalHeight);
					let currentY = 0;

					// 绘制图片
					ctx.drawImage(imgInfo.path, 0, 0, canvasWidth, canvasWidth);
					currentY = canvasWidth + 50;

					// 绘制价格
					ctx.setFillStyle('#ff6633');
					ctx.setFontSize(32);
					ctx.fillText('￥' + (data.value.line_price || 0), 20, currentY);
					currentY += 60;

					// 绘制名称
					ctx.setFillStyle('#333333');
					ctx.setFontSize(24);
					let line = '';
					for (let i = 0; i < name.length; i++) {
						const testLine = line + name[i];
						const metrics = ctx.measureText(testLine);
						if (metrics.width > maxWidth && i > 0) {
							ctx.fillText(line, 20, currentY);
							line = name[i];
							currentY += 30;
						} else line = testLine;
					}
					ctx.fillText(line, 20, currentY);
					currentY += 44;

					// 绘制描述 + 详情（原有逻辑不变）
					ctx.setFillStyle('#666666');
					ctx.setFontSize(16);
					line = '';
					for (let i = 0; i < descText.length; i++) {
						const testLine = line + descText[i];
						const metrics = ctx.measureText(testLine);
						if (metrics.width > maxWidth && i > 0) {
							ctx.fillText(line, 20, currentY);
							line = descText[i];
							currentY += 24;
						} else line = testLine;
					}
					ctx.fillText(line, 20, currentY);
					currentY += 44;

					ctx.setFillStyle('#333333');
					ctx.setFontSize(18);
					ctx.fillText('商品详情', 20, currentY);
					currentY += 44;

					ctx.setFillStyle('#666666');
					ctx.setFontSize(16);
					line = '';
					for (let i = 0; i < detailText.length; i++) {
						const testLine = line + detailText[i];
						const metrics = ctx.measureText(testLine);
						if (metrics.width > maxWidth && i > 0) {
							ctx.fillText(line, 20, currentY);
							line = detailText[i];
							currentY += 24;
						} else line = testLine;
					}
					ctx.fillText(line, 20, currentY);

					ctx.draw(false, function() {
						uni.canvasToTempFilePath({
							canvasId: 'longImageCanvas',
							success: function(res) {
								uni.hideLoading();
								longImagePath.value = res.tempFilePath;
							},
							fail: function(err) {
								uni.hideLoading();
								uni.showToast({
									title: '生成长图失败',
									icon: 'none'
								});
							}
						});
					});
				},
				fail: function(err) {
					uni.hideLoading();
					uni.showToast({
						title: '获取图片失败',
						icon: 'none'
					});
				}
			});
		} else {
			uni.hideLoading();
			uni.showToast({
				title: '暂无商品图片',
				icon: 'none'
			});
		}
	}

	// ==================== 收藏/分享原生配置 ====================
	const collection = async (data) => {
		let params = {
			goods_id: data.id
		}
		const res = data.is_love == 1 ?
			await proxy.$api.delLoveGoods(params) :
			await proxy.$api.goodsStore(params);
		if (res.code == 1) {
			proxy.Pub.msg(data.is_love == 1 ? '已取消收藏' : '收藏成功');
			getGoodsDetail();
		} else {
			if (res.code == 401) {
				return proxy.Pub.msg(res.msg || '登录已过期，请重新登录').then(() => {
					proxy.Pub.toLogin();
				});
			}
			proxy.Pub.msg(res.msg);
		}
	}

	useWxShare(() => ({
		title: data.value.name,
		imageUrl: proxy.Pub.getImgUrl(data.value.main_pic),
		path: `/pages-sub/goods/goods-detail?id=${props.id}`,
		query: `id=${props.id}`
	}))


	onLoad(() => {})
	onShow(() => {
		getGoodsDetail();
	})
</script>

<style lang="scss" scoped>

</style>