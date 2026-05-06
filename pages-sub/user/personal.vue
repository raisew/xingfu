<template>
	<mypage>
		<mynavbar title="个人信息"></mynavbar>
		<view class="pdt-24 pdb-24">
			<view class="bgc-primary pdl-32">
				<view class="h-112px bd-base-bottom flex flex-align-center flex-between pdr-32">
					<text class="font-30">头像</text>
					<view class="flex-1 h-100 flex flex-align-center flex-end">
						<view class="w-80px h-80px position-relative">
							<button
								class="flex flex-align-center flex-justify-center bg-transparent w-80px h-80px bd-none"
								open-type="chooseAvatar" @chooseavatar="onChooseAvatar">
								<uv-image
									:src="formData.avatar ? Pub.getImgUrl(formData.avatar) : Pub.getThemeImg('image/icon_photo.png')"
									width="80rpx" height="80rpx" radius="80rpx"></uv-image>
							</button>
							<view class="position-absolute bottom-0 right-0">
								<uv-icon :name="Pub.getThemeImg('icon/personal_edit.png')" size="30rpx"></uv-icon>
							</view>
						</view>
					</view>
				</view>
				<view class="h-112px bd-base-bottom flex flex-align-center flex-between pdr-32">
					<text class="font-30">昵称</text>
					<view class="flex flex-align-center">
						<input v-model="formData.nickname" class="font-30 c-text-3 pdr-12 flex-1 align-right"
							type="nickname" placeholder="请选择微信昵称" />
						<uv-icon name="arrow-right" size="32rpx" color="#C1BEBC"></uv-icon>
					</view>
				</view>

				<view class="h-112px bd-base-bottom flex flex-align-center flex-between pdr-32">
					<text class="font-30">手机号</text>
					<button class="flex-1 flex flex-align-center flex-end bg-transparent pd-0"
						open-type="getPhoneNumber" @getphonenumber="getPhoneNumber">
						<text
							class="font-30 c-text-3 pdr-12">{{formData.phone ? Pub.formatPhone(formData.phone) : '未绑定'}}</text>
						<uv-icon name="arrow-right" size="32rpx" color="#C1BEBC"></uv-icon>
					</button>
				</view>

			</view>
		</view>
		<myfooter>
			<view class="pdl-32 pdr-32 pdt-24 pdb-24">
				<button class="btn-primary bgc-com-btn round" @tap="Pub.throttle(()=>clickSubmit())">
					<text class="font-34">保存</text>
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
	} from 'vue'

	import {
		onLoad,
		onShow,
	} from '@dcloudio/uni-app'

	const {
		proxy
	} = getCurrentInstance();

	const nickname = ref('');
	const formData = reactive({
		avatar: '',
		nickname: '',
		phone: '',
	});

	const onChooseAvatar = async (e) => {
		console.log('头像选择结果:', e);
		// e.detail.avatarUrl 是微信头像临时路径
		const avatarUrl = e.detail.avatarUrl;
		if (!avatarUrl) {
			proxy.Pub.msg('获取头像失败');
			return;
		}
		// 上传头像到服务端
		const res = await proxy.$api.upload(avatarUrl);
		if (res.code == 1) {
			formData.avatar = res.data.url;
		} else {}
	}

	const getPhoneNumber = (e) => {
		if (e.detail.errMsg !== 'getPhoneNumber:ok') {
			proxy.Pub.msg('需要授权手机号');
			return;
		}

		const phoneCode = e.detail.code;
		// 将 phoneCode 发送给后端换取手机号
		getPhone(phoneCode);
	}

	const getPhone = async (phoneCode) => {
		let params = {
			phone_code: phoneCode
		}
		// 这里需要根据后端接口调整，假设后端有获取手机号的接口
		// 如果没有单独接口，可以在登录时已经获取了手机号，直接从 store 中获取
		const res = await proxy.$api.wxPhone(params);
		if (res.code == 1) {
			formData.phone = res.data.mobile || '';
			if (!formData.phone) {
				proxy.Pub.msg('当前账号未绑定手机号');
			}
		}
	}

	const getUserInfo = () => {
		const userinfo = proxy.Pub.getStore('userinfo')
		formData.avatar = userinfo.avatar || '';
		formData.nickname = userinfo.nickname || '';
		formData.phone = userinfo.mobile || '';
	}

	const clickSubmit = async () => {

		const res = await proxy.$api.profile(formData);
		if (res.code == 1) {
			proxy.Pub.msg('保存成功').then(() => {
				uni.navigateBack();
			});
		}
	}

	onLoad(() => {
		getUserInfo();
	})
	onShow(() => {})
</script>

<style lang="scss" scoped>

</style>