import config from '../config/index.js';
import Pub from "../utils/index.js"
import store from "../store/index.js"
import sign from "../utils/sign.js"

const http = {
	interceptor: {
		request: (config) => {
			return config;
		},
		response: (response) => {
			console.log(response)
			let {
				statusCode,
				errMsg,
				data
			} = response;

			// 仅解析数据，无异常捕获
			if (typeof data == 'string') {
				try {
					data = JSON.parse(data)
				} catch (e) {}
			}

			// 401自动处理 + 返回原始数据
			// if (statusCode === 401) {
			// 	Pub.setStore('rmStore');
			// 	Pub.msg(data?.msg || '登录已过期，请重新登录').then(() => {
			// 		Pub.toLogin();
			// 	});
			// 	return data;
			// }

			// 非200仅提示，不修改数据
			if (statusCode !== 200 && statusCode != 401) {
				console.log(errMsg);
				data?.msg && Pub.msg(data.msg);
			}

			// 原封不动返回后端所有数据
			return data;
		}
	},
	request(options) {
		if (options.url && options.url.indexOf('http') == -1) {
			options.url = config.apiUrl + config.apiRoot + options.url;
		}
		let header = {
			"content-type": "application/x-www-form-urlencoded",
			token: store.state.token
		}
		options.method = options.method || 'GET';
		options.data = options.data || {};
		options.data.token = store.state.token;
		options.header = {
			...options.header,
			...header
		};
		options.loading = !options.loading ? false : true;
		options.requestTime = options.requestTime || 60000;
		options.dataType = options.dataType || 'json';

		const needLoading = options.loading === true;
		if (needLoading) uni.showLoading({
			mask: true
		});

		// 只resolve，永不reject
		return new Promise((resolve) => {
			if (!this.interceptor.request(options)) return;




			uni.request({
				...options,
				success: (response) => {
					const res = this.interceptor.response(response);
					resolve(res);
					//接口请求响应日志
					_reqlog(options)
					_reslog(res)
				},
				// 网络异常返回标准格式，不报错
				fail(error) {
					Pub.msg('网络连接错误，请稍后重试');
					console.log(error);
					resolve({
						code: -1,
						msg: '网络异常'
					});
				},
				complete: () => needLoading && uni.hideLoading()
			})
		});
	},

	// ===================== 业务方法 100% 原样保留 =====================
	get(url, data, options) {
		if (!options) options = {}
		options.url = url
		options.data = data
		options.method = 'GET'
		return this.request(options)
	},
	delete(url, data, options) {
		if (!options) options = {}
		options.url = url
		options.data = data
		options.method = 'DELETE'
		return this.request(options)
	},
	put(url, data, options) {
		if (!options) options = {}
		options.url = url
		options.data = data
		options.method = 'PUT'
		return this.request(options)
	},
	post(url, data, options) {
		if (!options) options = {}
		options.url = url;
		options.data = data;
		options.header = options.header || {
			'content-type': 'application/json;charset=UTF-8'
		}
		options.method = 'POST'
		return this.request(options)
	},
	postForm(url, data) {
		return this.post(url, data, {
			header: {
				'content-type': 'application/x-www-form-urlencoded; charset=UTF-8'
			}
		})
	},
	postFile(file, params, url, options = {}) {
		let _this = this;
		const needLoading = options.loading !== false;
		if (needLoading) uni.showLoading({
			mask: true
		});

		const globalHeader = {
			token: store.state.token
		}
		let header = {
			...globalHeader,
			...options.header
		}
		let fileParams = {}
		// #ifdef H5
		fileParams = {
			file: file
		}
		// #endif
		// #ifndef H5
		fileParams = {
			filePath: file,
			fileType: 'image'
		}
		// #endif
		let data = params || {};
		data.token = store.state.token;

		return new Promise((resolve) => {
			uni.uploadFile({
				url: `${config.apiUrl}${config.apiRoot}${url}`,
				name: data.fileName || 'file',
				...fileParams,
				header: header,
				formData: data,
				success: (response) => {
					const res = _this.interceptor.response(response);
					//接口响应日志
					_reslog(res)
					resolve(res)
				},
				fail: (err) => {
					resolve({
						code: -1,
						msg: '上传异常'
					});
				},
				complete: () => needLoading && uni.hideLoading()
			});
		})
	},
}

const _reqlog = (req) => {
	if (process.env.NODE_ENV === 'development') {
		console.log("请求地址：" + req.url)
		if (req.data) console.log("请求参数：" + JSON.stringify(req.data))
	}
}
const _reslog = (res) => {
	if (process.env.NODE_ENV === 'development') console.log("响应结果：" + JSON.stringify(res))
}

export default http