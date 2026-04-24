import {
	onShareAppMessage,
	onShareTimeline
} from '@dcloudio/uni-app'
import {
	useStore
} from 'vuex'

export function useWxShare(customConfig = {}) {
	const store = useStore()

	// 修复：兼容多平台，防止wx未定义报错
	// #ifdef MP-WEIXIN
	wx.showShareMenu({
		menus: ['shareAppMessage', 'shareTimeline']
	})
	// #endif


	// 纯实时获取Vuex邀请码
	const getInviteCode = () => {
		return store.state.userinfo?.code || ''
	}

	// 获取最新配置
	const getConfig = () => {
		return typeof customConfig === 'function' ? customConfig() : customConfig
	}

	// ==============================================
	// ✅ 修复：首页 getCurrentPages 容错 + 强制兜底路径
	// ==============================================
	const getSharePath = () => {
		const config = getConfig()
		let path = config.path || ''

		// 无自定义path时，安全获取当前页面（修复首页BUG）
		if (!path) {
			try {
				const pages = getCurrentPages()
				// 兜底：如果页面数组为空，直接赋值首页路径
				if (!pages || pages.length === 0) {
					path = '/pages/index/index'
				} else {
					const currentPage = pages[pages.length - 1]
					path = '/' + currentPage.route
				}
			} catch (e) {
				// 报错直接兜底首页
				path = '/pages/index/index'
			}
		}

		// 拼接邀请码（code一定存在，必执行）
		const code = getInviteCode()
		console.log('获取到验证码', code);
		if (code) {
			path = path.includes('?') ? `${path}&invite_code=${code}` : `${path}?invite_code=${code}`
		}

		console.log('【分享好友最终路径】', path)
		return path
	}

	// 朋友圈query（不变）
	const getShareQuery = () => {
		const config = getConfig()
		let query = config.query || ''
		const code = getInviteCode()
		if (code) {
			query = query ? `${query}&invite_code=${code}` : `invite_code=${code}`
		}
		return query
	}

	// 默认配置
	const defaultConfig = {
		title: '星肤计划',
		imageUrl: ''
	}

	// 分享给好友
	onShareAppMessage(() => {
		const config = getConfig()
		return {
			title: config.title || defaultConfig.title,
			path: getSharePath(),
			imageUrl: config.imageUrl || defaultConfig.imageUrl
		}
	})

	// 分享朋友圈
	onShareTimeline(() => {
		const config = getConfig()
		return {
			title: config.title || defaultConfig.title,
			query: getShareQuery(),
			imageUrl: config.imageUrl || defaultConfig.imageUrl
		}
	})
}