import store from '../store'
import queryParams from "./modules/queryParams.js"
import config from "../config/index.js"
import numCount from "./modules/numCount.js"
import throttle from '@/uni_modules/uv-ui-tools/libs/function/throttle.js';
import debounce from '@/uni_modules/uv-ui-tools/libs/function/debounce.js';
import {
	compressBase64,
	compressImg,
	dataURLtoFile
} from "./modules/imageProcess.js"



class methods {
	static setLang(lang) {
		// locale.value = lang;
		store.commit('setLang', lang);
	}

	static platform() {
		// #ifdef APP-PLUS
		return 'app';
		// #endif
		// #ifdef H5
		return 'h5';
		// #endif
		// #ifdef MP-WEIXIN
		return 'mp-weixin';
		// #endif
	}

	static msg(title, icon = 'none', duration = 1500) {
		return new Promise((resolve, reject) => {
			uni.showToast({
				title: title,
				icon: icon,
				duration,
				complete: function() {
					setTimeout(() => {
						resolve()
					}, duration + 50);
				}
			})

		})
	}
	static confirm(content, title = '提示') {
		return new Promise((resolve, reject) => {
			uni.showModal({
				title: title,
				content: content,
				cancelText: '取消',
				confirmText: '确认',
				confirmColor: '#7D5941',
				success: function(res) {
					if (res.confirm) {
						resolve()
					} else if (res.cancel) {
						console.log('cancel');
					}
				}
			});
		})
	}
	static alert(content, title = '提示') {
		return new Promise((resolve, reject) => {
			uni.showModal({
				title: title,
				content: content,
				showCancel: false,
				confirmText: '确认',
				success: function(res) {
					if (res.confirm) {
						resolve()
					} else if (res.cancel) {
						console.log('cancel');
					}
				}
			});
		})
	}
	static setStore(name, params) {
		console.log(params);
		store.commit(name, params)
	}
	static getStore(name) {
		return store.state[name];
	}
	static getThemeImg(img) {
		const themeName = store.state.themeName;
		return `/static/theme_${themeName}/${img}`;
		// return new URL(`@/static/images/theme_${themeName}/${img}`, import.meta.url).href
	}
	static getImgUrl(img) {
		if (img && img.indexOf('http') == -1 && img.indexOf('data:image/') == -1) {
			img = config.imgUrl + img;
		}
		return img;
	}
	static getUrl(url, params) {
		// 使用正则匹配，主要依据是判断是否有"/","?","="等，如“/page/index/index?name=mary"
		// 如果有url中有get参数，转换后无需带上"?"
		let query = ''
		if (!params) {
			return url;
		}
		if (/.*\/.*\?.*=.*/.test(url)) {
			// object对象转为get类型的参数
			query = queryParams(params, false);
			// 因为已有get参数,所以后面拼接的参数需要带上"&"隔开
			return url += "&" + query
		} else {
			// 直接拼接参数，因为此处url中没有后面的query参数，也就没有"?/&"之类的符号
			query = queryParams(params);
			return url += query
		}
	}
	static toBack(num) {
		const pages = getCurrentPages()
		if (pages.length === 1) {
			if (typeof num === 'number') {
				history.go(-num)
			} else {
				history.back()
			}
		} else {
			uni.navigateBack({
				delta: num || 1
			})
		}
	}
	static toPage(url, params) {
		console.log(url);
		if (!url || url.length == 0) return;
		return uni.navigateTo({
			url: this.getUrl(url, params)
		})
	}
	static replacePage(url, params) {
		if (!url || url.length == 0) return;
		return uni.redirectTo({
			url: this.getUrl(url, params)
		})
	}
	static toUserPage(url, params, isRedirect = false) {
		if (!store.state.token) return this.msg('请登录后操作').then(() => {
			uni.navigateTo({
				url: '/pages-sub/user/login'
			})
		});
		if (!url || url.length == 0) return;
		if (isRedirect) {
			return uni.redirectTo({
				url: this.getUrl(url, params)
			})
		}
		uni.navigateTo({
			url: this.getUrl(url, params)
		})
	}
	static toRootPage(url, params) {
		url && uni.switchTab({
			url: url + queryParams(params)
		})
	}
	static relaunchPage(url, params) {
		url && uni.reLaunch({
			url: url + queryParams(params)
		})
	}
	static tipsToLogin() {
		return this.msg('请登录后操作').then(() => {
			this.toLogin();
		});
	}
	static hasLogin() {
		if (!store.state.token) {
			return false;
		}
		return true;
	}
	static toLogin() {
		let pages = getCurrentPages().reverse();
		console.log(pages)
		if (pages.length > 0) {
			let currentPage = pages[pages.length - 1]?.route;
			console.log(currentPage)
			if (currentPage == 'pages-sub/user/login') {
				return;
			}
		}
		uni.navigateTo({
			url: '/pages-sub/user/login',
		})

	}
	static goRealname() {
		this.confirm('您还未完成实名认证，去认证？').then(() => {
			this.toPage('/pages/mine/realname');
		});
	}
	static checkRealname() {
		return new Promise(resolve => {
			if (store.state.userinfo.certification_status != 1) {
				this.goRealname();
			} else {
				resolve();
			}
		})
	}
	static copy(text, callback) {
		if (typeof text == 'number') {
			text = text.toString();
		}
		uni.setClipboardData({
			data: text,
			success: function() {
				if (callback && typeof callback) {
					callback();
				} else {
					uni.showToast({
						icon: 'success',
						title: '复制成功'
					})
				}

			}
		});
	}
	static formatAddress(address, ellipsis = "......") {
		if (address.length <= 12) {
			return address;
		}
		const prefix = address.slice(0, 6);
		const suffix = address.slice(-6);
		return `${prefix}${ellipsis}${suffix}`;
	}
	static formatIdCard(str) {
		return str?.replace(/^(.{4})(?:\d+)(.{4})$/, "$1 **** **** $2");
	}
	static formatBankCard(str) {
		if (str.length < 6) return str;
		const lastFourDigits = str.slice(-3);
		const mask = '*'.repeat(str.length - 3);
		return mask + lastFourDigits;
	}
	static formatCard(str) {
		return str?.replace(/^(.{3})(?:\d+)(.{3})$/, "$1 **** **** $2");
	}
	static formatPhone(phone) {
		if (!phone) return ''
		const str = String(phone)
		// 长度小于7位直接返回原值
		if (str.length < 7) return str
		// 替换中间4位为*
		return str.slice(0, 3) + '****' + str.slice(-4)
	}
	static randomString(length) {
		let result = '';
		const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
		const charactersLength = characters.length;
		for (let i = 0; i < length; i++) {
			result += characters.charAt(Math.floor(Math.random() * charactersLength));
		}
		return result;
	}

	static showAssetNum(num) {
		let text = '';
		if (store.state.assetVisible) {
			text = '****';
		} else {
			text = num;
		}
		return text;
	}

	static exitApp() {
		// #ifdef APP-PLUS
		let main = plus.android.runtimeMainActivity();
		//为了防止快速点按返回键导致程序退出重写quit方法改为隐藏至后台
		plus.runtime.quit = function() {
			main.moveTaskToBack(false);
		};
		//重写toast方法如果内容为 ‘再按一次退出应用’ 就隐藏应用，其他正常toast  
		plus.nativeUI.toast = (function(str) {
			if (str == 'exit') {
				main.moveTaskToBack(false);
				return false;
			} else {
				uni.showToast({
					title: '再按一次返回退出APP',
					icon: 'none',
				})
			}
		});
		// #endif
	}

	static stickyTop() {
		// #ifdef APP-PLUS
		let systemInfo = uni.getWindowInfo();
		let pxNum = systemInfo.statusBarHeight + 44;
		return pxNum / systemInfo.windowWidth * 750
		// #endif
		// #ifdef H5
		return 0
		// #endif
	}

	static getNodeInfo(node, context = null) {
		return new Promise((resolve) => {
			try {
				const query = uni.createSelectorQuery();
				if (context && typeof context.$scope !== 'undefined') {
					query.in(context);
				}
				query.select(node).boundingClientRect(data => {
					resolve(data || {});
				}).exec();
			} catch (err) {
				resolve({});
			}
		});
	}
	static getSystemInfo() {
		return uni.getSystemInfoSync();
	}
	static winInfo() {
		return uni.getWindowInfo();
	}
	static toNumber(str) {
		if (str?.indexOf(',') == -1) return str;
		const numStr = str.replace(/,/g, '');
		const num = parseFloat(numStr);
		return isNaN(num) ? str : num;
	}
	static formatNumber(val) {
		if (!val) {
			val = 0;
		}
		return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
	}
	static tofix(value, ex, lt) {
		ex = typeof ex != 'undefined' ? ex : ''
		lt = typeof lt != 'undefined' ? lt : ''
		if (value < 1000) {
			return ex + Number((value / 1).toFixed(2)).toLocaleString() + ' ' + lt;
		} else if (value < 1000000) {
			return ex + Number((value / 1000).toFixed(2)).toLocaleString() + 'K ' + lt;
		} else {
			return ex + Number((value / 1000000).toFixed(2)).toLocaleString() + 'M ' + lt;
		}
	}
	static html2text(cont) {
		if (cont != null && cont != "") {
			var re1 = new RegExp("<.+?>|&.+?;", "g"); //匹配html标签的正则表达式，"g"是搜索匹配多个符合的内容
			var msg = cont.replace(re1, ""); //执行替换成空字符
			msg = msg.replace(/\s/g, ""); //去掉所有的空格（中文空格、英文空格都会被替换）
			msg = msg.replace(/[\r\n]/g, ""); //去掉所有的换行符
			return msg.substr(0, 100); //获文本文字内容的前100个字符
		} else return ''
	}
	static openLink(url) {
		if (!url) return false;
		// #ifdef APP-PLUS
		plus.runtime.openURL(url)
		// #endif
		// #ifdef H5
		let link = window.open(url, '_blank');
		if (!link) {
			window.location.href = url;
		}
		// #endif
		// #ifdef MP
		this.copy(url);
		// #endif
	}
	static toDate(timestamp) {
		const time = Number(timestamp) * 1000;
		const date = new Date(time);
		const year = date.getFullYear();
		const month = ("0" + (date.getMonth() + 1)).slice(-2); //月份从0开始，所以要加1
		const day = ("0" + date.getDate()).slice(-2);
		return `${year}-${month}-${day}`;
	}
	static toDateTime(timestamp) {
		if (!timestamp) return '';
		const time = Number(timestamp) * 1000;
		const date = new Date(time);
		const year = date.getFullYear();
		const month = String(date.getMonth() + 1).padStart(2, '0');
		const day = String(date.getDate()).padStart(2, '0');
		const hours = String(date.getHours()).padStart(2, '0');
		const minutes = String(date.getMinutes()).padStart(2, '0');
		const seconds = String(date.getSeconds()).padStart(2, '0');
		const formattedTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
		return formattedTime;
	}
	static getUrlParams(url) {
		const params = {};
		const paramStr = url.split('?')[1];
		if (paramStr) {
			const paramArr = paramStr.split('&');
			paramArr.forEach(param => {
				const [key, value] = param.split('=');
				params[key] = decodeURIComponent(value);
			});
		}
		return params;
	};
	static splitImgs(imgStr) {
		if (!imgStr) return [];
		return imgStr.split(',').filter(item => item.trim() !== '');
	}
	static formatParams(obj) {
		// 非对象直接返回空对象（容错处理）
		if (typeof obj !== 'object' || obj === null) {
			return {};
		}
		const result = {};
		// 遍历对象自有属性
		for (const [key, value] of Object.entries(obj)) {
			// 核心：只排除值为 空字符串'' 的字段，其余全部保留
			if (value !== '') {
				result[key] = value;
			}
		}
		return result;
	}
	static chooseImage = async () => {
		return new Promise((resolve, reject) => {
			uni.chooseImage({
				count: 1,
				sizeType: ['compressed'],
				sourceType: ['album', 'camera'],
				maxWidth: 1080,
				maxHeight: 1080,
				quality: 0.7,
				success: (res) => {
					try {
						let fileType = '';
						// ==============================================
						// 🔥 H5 端：返回 File 二进制对象（上传必需）
						// ==============================================
						// #ifdef H5
						const fileObj = res.tempFiles[0]; // H5 真实File对象(二进制)
						fileType = fileObj.type.split('/')[1]?.toLowerCase();
						// 格式校验
						const allowFormats = ['jpg', 'jpeg', 'png', 'webp'];
						if (!allowFormats.includes(fileType)) {
							Pub.msg('仅支持JPG/PNG/JPEG/WEBP格式');
							reject('格式错误');
							return;
						}
						resolve(fileObj); // H5 返回File对象
						// #endif

						// ==============================================
						// 🔥 小程序/App 端：返回本地路径
						// ==============================================
						// #ifndef H5
						const filePath = res.tempFilePaths[0]; // 小程序标准路径
						fileType = filePath.split('.').pop()?.toLowerCase();
						// 格式校验
						const allowFormats = ['jpg', 'jpeg', 'png', 'webp'];
						if (!allowFormats.includes(fileType)) {
							Pub.msg('仅支持JPG/PNG/JPEG/WEBP格式');
							reject('格式错误');
							return;
						}
						resolve(filePath); // 小程序返回路径
						// #endif
					} catch (e) {
						console.error('选图异常：', e);
						reject('选图失败');
					}
				},
				fail: () => {
					reject('取消选择图片');
				}
			})
		})
	}
	static numCount = numCount;
	static compressBase64 = compressBase64;
	static compressImg = compressImg;
	static dataURLtoFile = dataURLtoFile;
	static throttle = throttle;
	static debounce = debounce;


}

export default methods