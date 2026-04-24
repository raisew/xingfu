import md5Libs from "./modules/md5.js"


export default function(res) {
	let lsRes = JSON.parse(JSON.stringify(res))
	let sign = ''
	let secrect = 'edUuCnsNyspRRObmP22TlO0bGY7l4td6i4fQN1GbEb5mCc1pHb'
	let reg = /^([hH][tT]{2}[pP]:\/\/|[hH][tT]{2}[pP][sS]:\/\/)(([A-Za-z0-9-~]+).)+([A-Za-z0-9-~\/])+$/;

	lsRes.client_key = 195265694483
	lsRes.time_stamp = parseInt((new Date()).getTime() / 1000)

	Object.keys(lsRes).sort().forEach(key => {
		if (Array.isArray(lsRes[key])) {
			sign += key
			lsRes[key].forEach((item, index) => {
				if (!item) {
					lsRes[key].splice(index, 1)
				} else {
					if (item.constructor === Object) {
						Object.keys(item).sort().forEach(nestedKey => {
							sign += nestedKey + item[nestedKey].toString().trim()
						})
					} else {
						sign += index === 0 ? '' : ','
						sign += typeof item === 'string' ? item.trim() : item.toString()
					}
				}
			})
		} else {
			if (lsRes[key] === "") {
				delete lsRes[key]
			} else {
				sign += key + (typeof lsRes[key] === 'string' ? lsRes[key].toString().trim() : lsRes[key]
					.toString())
			}
		}
	})

	sign = secrect + sign + secrect
	lsRes.sign = md5Libs.md5(sign).toUpperCase()
	return lsRes
}