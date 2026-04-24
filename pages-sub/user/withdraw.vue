<template>
	<mypage>
		<mynavbar title="提现" immersive isOpacity :scrollTop="scrollTop">
		</mynavbar>
		<view class="position-relative">
			<view class="position-absolute top-0 left-0 w-100 h-100 z-index-1">
				<uv-image :src="Pub.getThemeImg('image/bg_wallet.png')" width="100%" height="442rpx"></uv-image>
			</view>
			<view class="position-relative z-index-5">
				<view class="status-bar"></view>
				<view class="h-160px"></view>
				<view class="pd-24 pdr-24">
					<view class="w-100 border-radius-16 bd-white pdl-30 pdr-30 pdt-30 pdb-24"
						style="background-color: rgba(255,255,255,0.9);">
						<view>
							<text class="font-36 font-middle">提现金额</text>
						</view>
						<view class="h-100px bd-second-bottom">
							<uv-input type="digit" v-model="formData.amount" placeholder="请输入提现金额" class="h-100"
								border="none" font-size="48rpx" clearable
								:placeholder-style="'color: #7D5941; font-size: 48rpx; opacity: 0.4'"
								@input="handleInput"></uv-input>
						</view>
						<view class="flex flex-between flex-align-center mgt-22">
							<text class="font-32 c-text-3">可提现金额：{{$store.state.userinfo.money || '0.00'}}元</text>
							<view class="w-168px h-64px">
								<view class="btn-primary w-168px h-100 round bgc-com-btn"
									@tap="Number($store.state.userinfo.money)>0?formData.amount = Number($store.state.userinfo.money):formData.amount =''">
									<text class="font-28 font-normal">全部提现</text>
								</view>
							</view>
						</view>
					</view>
					<view class="h-128px mgt-20 bgc-primary border-radius-16 flex flex-align-center pdl-32 pdr-32">
						<uv-icon :name="Pub.getThemeImg('icon/wechat_wallet.png')" size="42rpx"></uv-icon>
						<text class="font-32 font-middle pdl-16">微信钱包</text>
					</view>
					<view class="pd-20 mgt-20 flex flex-justify-center"
						@tap="Pub.toPage('/pages-sub/user/withdraw-record')">
						<text class="c-text-5 font-28">提现记录</text>
						<uv-icon name="arrow-right" size="28rpx" color="#999"></uv-icon>
					</view>
				</view>



			</view>
		</view>
		<myfooter>
			<view class="pdl-32 pdr-32 pdt-24 pdb-24">
				<button class="btn-primary bgc-com-btn round"
					:class="{'disabled': !(formData.amount && Number(formData.amount) > 0)}"
					@tap="Pub.throttle(()=>clickSubmit())">
					<text class="font-34">提交</text>
				</button>
			</view>
		</myfooter>
	</mypage>
</template>

<script setup>
	import {
		reactive,
		ref,
		getCurrentInstance,
		nextTick,
	} from 'vue'

	import {
		onLoad,
		onShow,
		onReachBottom,
		onPageScroll
	} from '@dcloudio/uni-app'

	const {
		proxy
	} = getCurrentInstance();

	const scrollTop = ref(0);
	const statusType = ref('white');
	// 处理透明度变化
	const onOpacityChange = (event) => {
		// console.log('透明度变化:', event);
		if (scrollTop.value > 100) {
			if (statusType.value == 'black') {
				return;
			}
			statusType.value = 'black';
			uni.setNavigationBarColor({
				frontColor: '#000000', // 文字颜色：仅支持 '#ffffff' 白色 或 '#000000' 黑色
				backgroundColor: '#ffffff', // 背景色：任意十六进制颜色

			})
		} else {
			if (statusType.value == 'white') {
				return;
			}
			statusType.value = 'white';
			uni.setNavigationBarColor({
				frontColor: '#ffffff', // 文字颜色：仅支持 '#ffffff' 白色 或 '#000000' 黑色
				backgroundColor: '#000', // 背景色：任意十六进制颜色
			})
		}
	};


	const formData = reactive({
		amount: ''
	})

	const handleInput = (value) => {
		// 空输入 → 置空
		if (value === '') {
			setTimeout(() => formData.amount = '', 0);
			return;
		}

		// 1. 只保留数字和小数点
		let val = value.replace(/[^\d.]/g, '');
		const dotIndex = val.indexOf('.');

		// 2. 只保留第一个小数点
		if (dotIndex !== -1) {
			val = val.slice(0, dotIndex + 1) + val.slice(dotIndex + 1).replace(/\./g, '');
		}

		// 3. 限制小数最多2位
		if (dotIndex !== -1 && val.length > dotIndex + 3) {
			val = val.substring(0, dotIndex + 3);
		}

		if (dotIndex === -1) {
			val = val.replace(/^0+/, '') || '0';
		} else {
			let [left, right] = val.split('.');
			left = left.replace(/^0+/, '') || '0';
			val = left + '.' + right;
		}

		if (val === '.') val = '';

		setTimeout(() => {
			formData.amount = val;
		}, 0);
	}

	const clickSubmit = async () => {
		const userinfo = proxy.Pub.getStore('userinfo');
		if (!formData.amount || formData.amount == '' || formData.amount == 0) {
			return proxy.Pub.msg('请输入提现金额');
		}
		if (Number(formData.amount) > Number(userinfo.money)) {
			return proxy.Pub.msg('不能大于可提现金额');
		}
		const res = await proxy.$api.withdraw(formData);
		if (res.code == 1) {
			proxy.Pub.msg('提现申请成功', 'success');
			formData.amount = '';
			uni.$emit('update_userinfo')
		}
	}



	// 监听页面滚动
	onPageScroll((e) => {
		scrollTop.value = e.scrollTop;
		onOpacityChange();
		// console.log('页面滚动位置：', scrollTop.value);
	});

	onLoad(() => {})
	onShow(() => {})
</script>

<style lang="scss" scoped>

</style>