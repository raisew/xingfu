<template>
	<mypage class-name="flex flex-column">
		<mynavbar title="登录"></mynavbar>
		<view class="flex-1 flex flex-align-center flex-justify-center flex-column" style="padding-bottom: 300rpx;">
			<uv-image :src="Pub.getThemeImg('image/logo.png')" width="400rpx" height="400rpx"></uv-image>
			<!-- #ifdef MP-WEIXIN -->

			<view class="w-600px mgt-60">
				<button class="btn-primary com-btn-bgc round" open-type="agreePrivacyAuthorization|getPhoneNumber"
					@agreeprivacyauthorization="handleAgreePrivacy" @getphonenumber="getPhoneNumber">
					<text>手机快捷登录</text>
				</button>
			</view>
			<!-- #endif -->
			<view class="w-600px mgt-30">
				<view class="btn-default bd-c-primary round" @tap="Pub.toBack()"><text>暂不登录</text></view>
			</view>
			<!-- <view class="w-580px mgt-40">
				<view class="flex flex-align-center flex-shrink-0">
					<check-box :checked="agreeStatus"></check-box>
					<view class="c-text-5 pdl-10">
						<text>我已阅读并同意</text><text class="c-primary">《服务协议》</text>与<text class="c-primary">《隐私政策》</text>
					</view>
				</view>
			</view> -->
		</view>
	</mypage>
</template>

<script setup>
	import {
		reactive,
		ref,
		getCurrentInstance,
	} from 'vue'

	import {
		onLoad,
		onShow,
	} from '@dcloudio/uni-app'

	const {
		proxy
	} = getCurrentInstance();

	const loginRef = ref(null);
	const toLogin = () => {
		loginRef.value.open();
	}

	const agreeStatus = ref(true);

	const handleAgreePrivacy = (e) => {
		console.log(e)
		if (e.detail.errMsg === 'agreePrivacyAuthorization:ok') {
			console.log('用户已同意隐私协议');
			// 不需要额外逻辑，同意后微信会自动继续执行 getPhoneNumber
		}
	}

	const getPhoneNumber = (e) => {
		console.log(e)
		// 首先检查用户是否点击了“拒绝”
		if (e.detail.errMsg !== 'getPhoneNumber:ok') {
			uni.showToast({
				title: '需要授权手机号才能登录',
				icon: 'none'
			});
			return;
		}

		// 用户同意授权后，e.detail.code 就是用于换取手机号的临时凭证 (phoneCode)
		const phoneCode = e.detail.code;
		const iv = e.detail.code;

		// 2. 获取微信登录凭证 (loginCode)
		uni.login({
			provider: 'weixin', // 使用微信登录
			success: (loginRes) => {
				// loginRes.code 是用于换取 openid 的凭证
				const loginCode = loginRes.code;
				console.log('微信code:', loginCode);
				console.log('手机号code:', phoneCode);
				console.log('IV:', iv);
				// 3. 将两个凭证一起发送给后端
				login(loginCode, phoneCode);
			},
			fail: (err) => {
				console.error('获取登录凭证失败', err);
				uni.showToast({
					title: '获取登录信息失败，请重试',
					icon: 'none'
				});
			}
		});
	}

	const login = async (loginCode, phoneCode) => {
		let params = {
			platform: 'wechat',
			login_code: loginCode,
			phone_code: phoneCode,
			invite_code: uni.getStorageSync('invite_code') || ''
		}
		const res = await proxy.$api.wechatLogin(params);
		if (res.code == 1) {
			proxy.Pub.msg('登录成功');
			const data = res.data;
			proxy.Pub.setStore('setToken', data.userinfo.token);
			proxy.Pub.setStore('setUserInfo', data.userinfo);
			uni.reLaunch({
				url: '/pages/mine/mine'
			})
		}
	}

	const getUserProfile = () => {
		uni.getUserProfile({
			desc: '用于完善用户资料', // 必填，说明用途
			success: (res) => {
				// 用户点击允许后，res.userInfo 包含头像和昵称
				console.log('头像:', res.userInfo.avatarUrl);
				console.log('昵称:', res.userInfo.nickName);
				// 这里可以把信息发给后端保存
			},
			fail: (err) => {
				console.log('用户拒绝授权', err);
			}
		});
	}

	onLoad(() => {

	})
	onShow(() => {

	})
</script>

<style lang="scss" scoped>

</style>