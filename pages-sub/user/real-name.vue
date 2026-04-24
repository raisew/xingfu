<template>
	<mypage>
		<mynavbar title="实名认证"></mynavbar>
		<view class="pd-24">
			<!-- 姓名输入 -->
			<view class="h-110px bgc-primary border-radius-16 flex flex-align-center">
				<text class="pdl-30 font-30">姓名</text>
				<view class="flex-1">
					<uv-input v-model="form.name" placeholder="请输入真实姓名" border="none" inputAlign="right"
						:clearable="true" font-size="30rpx"
						:custom-style="{'padding-right': '30rpx','height': '110rpx'}">
					</uv-input>
				</view>
			</view>

			<!-- 身份证上传区域 -->
			<view class="bgc-primary border-radius-16 pd-30 mgt-20">
				<view class="pdt-4">
					<text class="font-36 font-middle">请拍摄您的身份证正反面</text>
				</view>
				<view class="pdt-18">
					<text class="c-text-3">(为了防止洗钱风险，请提交该微信本人的身份信息)</text>
				</view>

				<!-- 身份证正面 -->
				<view class="flex flex-column flex-align-center overflow-hidden">
					<view class="w-600px h-382px position-relative border-radius-12 overflow-hidden mgt-36"
						@click="uploadIdCard('front')">
						<uv-image :src="Pub.getThemeImg('image/idcard_front.png')" width="600rpx"
							height="382rpx"></uv-image>
						<view v-if="!form.front_pictrue"
							class="position-absolute top-0 left-0 w-100 h-100 z-index-1 flex flex-column flex-align-center flex-justify-center">
							<uv-icon :name="Pub.getThemeImg('image/icon_photo.png')" size="108rpx"></uv-icon>
							<text class="font-30 c-primary font-middle pdt-12">拍摄身份证正面</text>
						</view>
						<view v-else class="position-absolute top-0 left-0 w-100 h-100 z-index-3">
							<uv-image :src="Pub.getImgUrl(form.front_pictrue)" width="600rpx" height="382rpx"
								mode="aspectFill"></uv-image>
						</view>
						<view v-if="form.front_pictrue"
							class="inline-block pd-18 position-absolute top-0 right-0  z-index-5"
							@click.stop="delImage('front')">
							<uv-icon :name="Pub.getThemeImg('image/icon_close.png')" size="42rpx"></uv-icon>
						</view>
					</view>

					<!-- 身份证反面 -->
					<view class="w-600px h-382px position-relative border-radius-12 overflow-hidden mgt-36"
						@click="uploadIdCard('back')">
						<uv-image :src="Pub.getThemeImg('image/idcard_back.png')" width="600rpx"
							height="382rpx"></uv-image>
						<view v-if="!form.back_pictrue"
							class="position-absolute top-0 left-0 w-100 h-100 z-index-1 flex flex-column flex-align-center flex-justify-center">
							<uv-icon :name="Pub.getThemeImg('image/icon_photo.png')" size="108rpx"></uv-icon>
							<text class="font-30 c-primary font-middle pdt-12">拍摄身份证反面</text>
						</view>
						<view v-else class="position-absolute top-0 left-0 w-100 h-100 z-index-103">
							<uv-image :src="Pub.getImgUrl(form.back_pictrue)" width="600rpx" height="382rpx"
								mode="aspectFill"></uv-image>
						</view>
						<view v-if="form.back_pictrue"
							class="inline-block pd-18 position-absolute top-0 right-0 z-index-105"
							@click.stop="delImage('back')">
							<uv-icon :name="Pub.getThemeImg('image/icon_close.png')" size="42rpx"></uv-icon>
						</view>
					</view>
				</view>
			</view>
		</view>

		<myfooter>
			<view class="pdl-32 pdr-32 pdt-24 pdb-24">
				<button :class="['btn-primary bgc-com-btn round', !canSubmit ? 'disabled' : '']" @click="submitAuth">
					<text class="font-34">提交</text>
				</button>
			</view>
		</myfooter>
	</mypage>
</template>

<script setup>
	import {
		ref,
		reactive,
		computed,
		getCurrentInstance
	} from 'vue'
	import {
		onLoad
	} from '@dcloudio/uni-app'

	const {
		proxy
	} = getCurrentInstance();

	// 表单数据
	const formData = ref({});
	const form = reactive({
		name: '', // 姓名
		front_pictrue: '', // 身份证正面（网络地址）
		back_pictrue: '' // 身份证反面（网络地址）
	})

	// ==================== 1. 选择并压缩图片（调用封装好的方法） ====================
	const uploadIdCard = async (type) => {
		try {
			// 仅获取【压缩后的本地临时路径】，不上传
			const tempFilePath = await proxy.Pub.chooseImage()

			// ==================== 2. 自己写上传逻辑（完全可控） ====================

			const uploadRes = await proxy.$api.upload(tempFilePath);

			// 解析后端返回结果
			if (uploadRes.code === 1) {
				// 赋值图片网络地址
				if (type === 'front') {
					form.front_pictrue = uploadRes.data.url
				} else {
					form.back_pictrue = uploadRes.data.url
				}
			} else {
				uni.showToast({
					title: '上传失败',
					icon: 'none'
				})
			}
		} catch (err) {
			console.log('操作取消/失败', err)
		}
	}

	// ==================== 删除图片 ====================
	const delImage = (type) => {
		uni.showModal({
			title: '提示',
			content: '确定删除该图片吗？',
			success: (res) => {
				if (res.confirm) {
					type === 'front' ? (form.front_pictrue = '') : (form.back_pictrue = '')
				}
			}
		})
	}

	// 提交按钮可用状态
	const canSubmit = computed(() => {
		return form.name.trim() && form.front_pictrue && form.back_pictrue && formData.value.status != 0
	})

	const getData = async () => {
		const res = await proxy.$api.getApply();
		if (res.code == 1) {
			formData.value = res.data || {};
			form.name = formData.value.id_name || '';
			form.front_pictrue = formData.value.front_pictrue || '';
			form.back_pictrue = formData.value.back_pictrue || '';
			console.log(form);
		}
	}

	// ==================== 提交实名认证 ====================
	const submitAuth = async () => {
		const rules = [{
				key: 'name',
				msg: '请输入真实姓名'
			},
			{
				key: 'front_pictrue',
				msg: '请上传身份证正面'
			}, // 修复拼写
			{
				key: 'back_pictrue',
				msg: '请上传身份证反面'
			} // 修复拼写
		]
		// 统一循环验证
		for (let item of rules) {
			if (!form[item.key]) {
				return proxy.Pub.msg(item.msg)
			}
		}
		const res = await proxy.$api.idcardApply(form);
		if (res.code == 1) {
			proxy.Pub.msg('提交成功');
			getData();
			uni.$emit('update_userinfo');
		}

	}

	onLoad(() => {
		getData();
	})
</script>

<style lang="scss" scoped>
</style>