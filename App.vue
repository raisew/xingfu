<script setup>
	import {
		onLoad,
		onLaunch,
		onShow,
		onHide,

	} from "@dcloudio/uni-app"
	import {
		ref,
		getCurrentInstance
	} from "vue"


	const {
		proxy
	} = getCurrentInstance();



	const getUserInfo = async () => {
		const token = proxy.Pub.getStore('token');
		if (!token) return false;
		const res = await proxy.$api.userDetail();
		console.log(res);
		if (res.code == 1) {
			proxy.Pub.setStore('setUserinfo', res.data);
		}
	}
	const getCartNum = async () => {
		const token = proxy.Pub.getStore('token');
		if (!token) return false;
		const res = await proxy.$api.shopCarNum();
		if (res.code == 1) {
			proxy.Pub.setStore('setCartNum', res.data);
		}
	}

	const getSceneParam = (sceneStr, name) => {
		const reg = new RegExp(`(^|&)${name}=([^&]*)(&|$)`);
		const result = sceneStr.match(reg);
		return result ? result[2] : "";
	}



	onLaunch((options) => {
		console.log('App Launch')
		console.log("小程序启动参数：", options);
		let inviteCode = "";
		// ======================================
		// 【最高优先级】扫太阳码进入
		// 只有扫码才会有：options.query.scene（字符串）
		// ======================================
		if (options.query && options.query.scene) {
			try {
				// 解码扫码参数
				const sceneStr = decodeURIComponent(options.query.scene);
				// 解析邀请码
				inviteCode = getSceneParam(sceneStr, "invite_code");
				console.log('解析邀请码', inviteCode);
			} catch (e) {}
		} else if (options.query && options.query.invite_code) {
			inviteCode = options.query.invite_code;
		}
		console.log("获取到邀请码：", inviteCode);
		if (inviteCode) {
			console.log("获取到邀请码：", inviteCode);
			uni.setStorageSync("invite_code", inviteCode);
		}

		uni.$on('update_userinfo', () => {
			getUserInfo();
		})
		uni.$on('update_cartNum', () => {
			getCartNum();
		})

	})

	onShow(() => {
		console.log('App Show')
		getCartNum();

	})
	onHide(() => {
		console.log('App Hide')
	})
</script>


<style>
	@import 'animate.css';

	page {
		background-color: transparent;
		min-height: 100%;
		/* max-width: 540px;
		margin-left: auto;
		margin-right: auto; */

	}
</style>
<style lang="scss">
	@import '@/uni_modules/uv-ui-tools/index.scss';
	@import "@/styles/scss/global.scss";
	@import "@/styles/scss/theme.scss";
	@import "@/styles/scss/custom.scss";

	:deep(view),
	:deep(text) {
		box-sizing: border-box;
	}


	:deep(input) {
		background-color: transparent;
	}

	:deep(.uv-input__content) {
		height: 100%;

		.uv-input__content__field-wrapper {
			height: 100%;
		}

		.uv-input__content__field-wrapper__field {
			height: 100% !important;
		}
	}

	button::after {
		border: none;
		border-radius: 0;
	}


	.uni-tabbar,
	.uni-tabbar__placeholder,
	.uni-placeholder {
		display: none !important;
		height: 0 !important;
		opacity: 0 !important;
		pointer-events: none !important;
	}

	.uni-app--showtabbar uni-page-wrapper::after {
		display: none !important;
		height: 0 !important;
		opacity: 0 !important;
		pointer-events: none !important;
	}

	/* 修复页面内容高度 */
	.uni-page-body {
		padding-bottom: 0 !important;
	}


	// .bg-main {
	// 	background: url('/static/images/img/bg_main.png') no-repeat;
	// 	background-size: 100% auto;
	// 	background-position: 50% 0;
	// 	background-attachment: fixed;

	// }

	// .bg-lead {
	// 	background: url('/static/images/img/bg_lead.png') no-repeat;
	// 	background-size: 100% 100%;
	// 	background-position: 50% 0;
	// 	background-attachment: fixed;
	// }

	// .bg-login {
	// 	background: url('/static/images/img/bg_login.png') no-repeat;
	// 	background-size: 100% auto;
	// 	background-position: 50% 0;
	// 	background-attachment: fixed;
	// }

	// .bg-invite {
	// 	background: url('/static/images/img/bg_invite.png') no-repeat;
	// 	background-size: 100% auto;
	// 	background-position: 50% 0;
	// 	background-attachment: fixed;
	// }

	// @media (min-width: 540px) {

	// 	.bg-main,
	// 	.bg-lead,
	// 	.bg-login,
	// 	.bg-invite {
	// 		background-attachment: scroll !important;
	// 	}
	// }
</style>