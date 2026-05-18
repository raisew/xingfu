<template>
	<uv-popup ref="serviceRef" round="30rpx" :closeable="true" @change="handleChange">
		<view class="w-640px" style="background: linear-gradient(180deg, #F6D5BE 0%, #FFFFFF 11.46%);">
			<view class="pdl-24 pdr-24 pdt-60 pdb-60">
				<view class="flex flex-column flex-align-center">
					<view class="flex flex-justify-center">
						<uv-icon :name="Pub.getThemeImg('icon/stars.png')" size="36rpx"></uv-icon>
						<text class="font-40 font-middle mgt-10 pdl-10 pdr-10">联系客服</text>
						<uv-icon :name="Pub.getThemeImg('icon/stars.png')" size="36rpx"></uv-icon>
					</view>
					<text class="font-26 c-text-4 mgt-4">CONTACT CUSTOMER SERVICE</text>
				</view>
				<view class="flex flex-justify-center mgt-30">
					<uv-image :src="Pub.getImgUrl(server.server_qrcode)" width="250rpx" height="250rpx"></uv-image>
				</view>
				<view class="mgt-24 flex flex-justify-center" v-if="server.server_phone">
					<view
						class="flex flex-align-center flex-justify-center bd-c-primary-light-top bd-c-primary-light-bottom pdt-16 pdb-16">
						<view class="flex flex-column" style="line-height: 22rpx;">
							<text class="font-20">咨询</text>
							<text class="font-20">热线</text>
						</view>
						<view class="flex-align-self-start pdl-10 pdr-10 pdt-4">
							<uv-icon :name="Pub.getThemeImg('icon/icon_tel.png')" size="24rpx"></uv-icon>
						</view>
						<text class="font-44 font-bold c-primary"
							@tap="uni.makePhoneCall({phoneNumber:server.server_phone})">{{server.server_phone}}</text>
					</view>
				</view>
			</view>
		</view>
	</uv-popup>
</template>

<script setup>
	import {
		ref,
		getCurrentInstance,
		onMounted,
		watch
	} from 'vue';
	const {
		proxy
	} = getCurrentInstance()

	const props = defineProps(['status']);
	const emit = defineEmits(['on-close'])
	const serviceRef = ref(null);
	watch(() => props.status, (newVal) => {
		if (newVal) {
			serviceRef.value?.open();
		} else {
			serviceRef.value?.close();
		}
	}, {
		deep: true
	})
	// 弹窗状态变化
	const handleChange = (e) => {
		if (!e.show) emit('on-close');
	};

	const server = ref({});
	const getServer = async () => {
		const res = await proxy.$api.getServer();
		if (res.code == 1) {
			server.value = res.data;
		}
	}
	onMounted(() => {
		getServer();
	})
</script>

<style>
</style>